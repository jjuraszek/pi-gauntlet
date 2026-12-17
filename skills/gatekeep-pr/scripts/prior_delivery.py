# /// script
# requires-python = ">=3.14"
# dependencies = []
# ///

import argparse
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path
from urllib.parse import quote

REPO = r"[\w.-]+/[\w.-]+"
OID = r"[0-9a-fA-F]{40}"
SHA = r"[0-9a-fA-F]{7,40}"
PR = rf"({REPO})?#(\d+)"
PULL_URL = rf"https?://github\.com/({REPO})/pull/(\d+)/?"
PARTIAL = "in-scope (partial)"
TRAILER = re.compile(r";\s*(deferred|delivered):")


def parse_disposition(raw: str, spec_dirs: list[str]) -> dict[str, str]:
    text = raw.strip()
    kind, colon, body = text.partition(":")
    kind, body = kind.strip() or "in-scope", body.strip()
    row = {"disposition": kind, "share": "", "ref": "", "trailer": ""}
    if kind == "elsewhere":
        row["ref"] = body
        return row
    if kind not in (PARTIAL, "delivered", "deferred"):
        return row

    destination = kind
    if kind == PARTIAL:
        row["trailer"] = "invalid"
        parts = TRAILER.split(body)
        row["share"] = parts[0].strip()
        if len(parts) != 3 or not row["share"]:
            return row
        _, destination, body = parts
    if kind != "deferred" and (not colon or len(text.splitlines()) != 1 or TRAILER.search(body)):
        return row

    folders = "|".join(re.escape(folder.rstrip("/")) for folder in spec_dirs)
    path = rf"(?:{folders})/(?:(?!\.\./)[\w.-]+/)*[\w.-]+"
    deferred = rf"https?://[^\s,;()`<>]+|{path}|{PR}|[A-Z][A-Z0-9]+-\d+"
    # Match complete URLs and paths before any ticket or SHA embedded in them.
    tokens = re.finditer(rf"(?<![\w/#-])(?:{deferred}|{SHA})(?![\w/-])", body)
    refs = [match.group().rstrip(".") for match in tokens]
    if kind == "deferred":
        if any(re.fullmatch(deferred, ref) for ref in refs):
            row["ref"] = body
        return row
    allowed = deferred if destination == "deferred" else rf"{PR}|{PULL_URL}|{SHA}"
    if len(refs) == 1 and re.fullmatch(allowed, refs[0]):
        row["ref"] = refs[0]
        if kind == PARTIAL:
            row["trailer"] = destination
    return row


def lookup(*args: str) -> dict:
    result = subprocess.run(["gh", *args], capture_output=True, text=True, check=False)
    if result.returncode:
        raise ValueError(f"unresolved: {result.stderr.strip() or 'gh lookup failed'}")
    try:
        data = json.loads(result.stdout)
    except json.JSONDecodeError as exc:
        raise ValueError("unreadable gh response") from exc
    if not isinstance(data, dict):
        raise ValueError("incomplete gh response")
    return data


def resolve(ref: str, base: str) -> str:
    if re.fullmatch(SHA, ref):
        return ref
    match = re.fullmatch(PR, ref) or re.fullmatch(PULL_URL, ref)
    if not match:
        raise ValueError("invalid prior PR or commit citation")
    repo, number = match.groups()
    pr = lookup("pr", "view", number, "-R", repo or base, "--json", "state,mergeCommit")
    if not pr.get("state"):
        raise ValueError("incomplete PR state")
    if pr["state"] != "MERGED":
        raise ValueError(f"unmerged PR: {pr['state']}")
    commit = pr.get("mergeCommit")
    if not isinstance(commit, dict) or not re.fullmatch(OID, str(commit.get("oid"))):
        raise ValueError("missing merge commit OID")
    return commit["oid"]


def verify(base: str, branch: str, worktree: Path, ref: str) -> None:
    if not re.fullmatch(REPO, base) or not branch or not worktree.is_dir():
        raise ValueError("supply the assessed owner/repo, base branch and existing worktree")
    for tool in ("gh", "git"):
        if not shutil.which(tool):
            raise ValueError(f"make {tool} available on PATH")
    oid = resolve(ref, base)
    branch = quote(branch, safe="")
    commit = lookup("api", f"repos/{base}/branches/{branch}").get("commit")
    tip = commit.get("sha") if isinstance(commit, dict) else None
    if not isinstance(tip, str) or not re.fullmatch(OID, tip):
        raise ValueError("missing assessed base tip")

    def git(*args: str) -> subprocess.CompletedProcess[str]:
        return subprocess.run(
            ["git", "-C", str(worktree), *args],
            env={**os.environ, "GIT_NO_LAZY_FETCH": "1", "GIT_NO_REPLACE_OBJECTS": "1"},
            capture_output=True,
            text=True,
            check=False,
        )

    # A short SHA must identify an object, not a similarly named local branch.
    local = oid if len(oid) == 40 else git("rev-parse", f"--disambiguate={oid}").stdout.strip()
    if re.fullmatch(OID, local):
        result = git("merge-base", "--is-ancestor", local, tip)
        if result.returncode == 0:
            return
        # A shallow boundary can make a reachable ancestor look unrelated.
        if result.returncode == 1 and git("rev-parse", "--is-shallow-repository").stdout.strip() == "false":
            raise ValueError(f"{oid} is not an ancestor of {tip}")
    comparison = lookup("api", f"repos/{base}/compare/{branch}...{oid}")
    if type(comparison.get("ahead_by")) is not int or not comparison.get("status"):
        raise ValueError("incomplete base comparison")
    if comparison["ahead_by"] != 0 or comparison["status"] not in ("behind", "identical"):
        raise ValueError(f"{oid} is not an ancestor of the assessed base")


def main(argv: list[str]) -> int:
    parser = argparse.ArgumentParser()
    modes = parser.add_subparsers(dest="mode", required=True)
    parse = modes.add_parser("parse", help="Read one raw disposition block from stdin.")
    parse.add_argument("--spec-dir", action="append", help="trusted spec directory (repeatable)")
    check = modes.add_parser("verify", help="Check one prior delivery against the assessed PR's base.")
    check.add_argument("base", help="assessed owner/repo")
    check.add_argument("branch", help="assessed baseRefName")
    check.add_argument("worktree", type=Path)
    check.add_argument("ref", help="one PR reference or commit SHA")
    args = parser.parse_args(argv)
    if args.mode == "parse":
        row = parse_disposition(sys.stdin.read(), args.spec_dir or ["doc/specs", "docs/specs"])
        print(json.dumps(row))
        if row["trailer"] == "invalid" or (row["disposition"] == "delivered" and not row["ref"]):
            print("Use one line, one valid ref and exactly one trailer for a nonempty partial share.", file=sys.stderr)
            return 1
        return 0
    try:
        verify(args.base, args.branch, args.worktree, args.ref)
    except (ValueError, OSError) as exc:
        print(f"Check {args.ref} on {args.base}/{args.branch}: {exc}", file=sys.stderr)
        print(json.dumps({"prior_verified": False, "reason": str(exc)}))
        return 1
    print(json.dumps({"prior_verified": True}))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
