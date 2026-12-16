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
    if re.fullmatch(r"[0-9a-fA-F]{7,40}", ref):
        return ref
    match = re.fullmatch(rf"({REPO})?#(\d+)", ref) or re.fullmatch(rf"https?://[^/]+/({REPO})/pull/(\d+)/?", ref)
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
    parser = argparse.ArgumentParser(description="Check one prior delivery against the assessed PR's base.")
    parser.add_argument("base", help="assessed owner/repo")
    parser.add_argument("branch", help="assessed baseRefName")
    parser.add_argument("worktree", type=Path)
    parser.add_argument("ref", help="one PR reference or commit SHA")
    args = parser.parse_args(argv)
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
