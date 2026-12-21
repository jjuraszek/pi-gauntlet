# /// script
# requires-python = ">=3.14"
# dependencies = []
# ///

import argparse
import json
import os
import posixpath
import re
import shutil
import subprocess
import sys
from dataclasses import dataclass
from pathlib import Path

SCRIPT = Path(__file__).resolve()
RESERVED = {".pi/gauntlet.md", "gauntlet.md", "doc/gauntlet.md"}


def run(*command: str) -> bytes:
    return subprocess.check_output(
        command,
        env={**os.environ, "GIT_NO_LAZY_FETCH": "1", "GIT_NO_REPLACE_OBJECTS": "1", "GIT_LITERAL_PATHSPECS": "1"},
    )


def git(root: str, *args: str) -> str:
    return run("git", "-C", root, *args).decode().removesuffix("\n")


def commit(root: str, rev: str) -> str:
    sha = git(root, "rev-parse", "--verify", "--end-of-options", f"{rev}^{{commit}}")
    if not re.fullmatch("[0-9a-f]{40}", sha):
        raise ValueError(f"Expected a full commit SHA for {rev}")
    return sha


def diff_paths(root: str, span: str) -> list[str]:
    return git(root, "diff", "-z", "--name-only", "--no-renames", span, "--").split("\0")[:-1]


def extra_paths(root: str, args: argparse.Namespace) -> list[str]:
    paths = []
    for value in args.extra_path:
        path = posixpath.normpath(value)
        if not value or path == ".." or path.startswith(("/", "../")):
            raise ValueError(f"Supply a repository-relative --extra-path: {value}")
        paths.append(path)
    for value in args.delta_range:
        match = re.fullmatch(r"(.+?)(\.{2,3})(.+)", value)
        if not match:
            raise ValueError(f"Use --delta-range from..to or from...to: {value}")
        left, dots, right = match.groups()
        span = commit(root, left) + dots + commit(root, right)
        paths.extend(diff_paths(root, span))
    return list(dict.fromkeys(paths))


def walk(walker: Path, root: str, rev: str, policy: str, *args: str) -> dict:
    raw = run("node", str(walker), "--worktree", root, "--rev", rev, *args, f"--include-{policy}", "--format", "json")
    try:
        data = json.loads(raw)
    except ValueError as exc:
        raise ValueError(f"Invalid walker JSON: {exc}") from exc
    if not (
        isinstance(data, dict)
        and data.get("rev") == rev
        and policy in data
        and (data[policy] is None or (isinstance(data[policy], str) and data[policy]))
        and isinstance(data.get("missing"), list)
        and all(isinstance(path, str) for path in data["missing"])
        and isinstance(data.get("entries"), list)
        and all(
            isinstance(item, dict)
            and isinstance(item.get("path"), str)
            and item["path"]
            and item.get("kind") in ("guide", "linked")
            and isinstance(item.get("governingDirs"), list)
            and item["governingDirs"]
            and all(isinstance(d, str) and d for d in item["governingDirs"])
            for item in data["entries"]
        )
    ):
        raise ValueError(f"Unsupported walker JSON for {rev}: check {walker}")
    return data


def blob(root: str, rev: str, path: str) -> bytes:
    entry = git(root, "ls-tree", "-z", rev, "--", path)
    mode = entry.partition(" ")[0]
    if mode not in ("100644", "100755") or entry.partition("\t")[2] != path + "\0":
        raise ValueError(f"Expected regular blob at {rev}:{path}, got mode {mode or 'missing'}")
    return run("git", "-C", root, "show", f"{rev}:{path}", "--")


@dataclass
class Section:
    kind: str
    path: str
    revision: str
    dirs: list[str]
    content: bytes

    def labels(self) -> str:
        return (
            f"kind: {self.kind}\tpath: {json.dumps(self.path, ensure_ascii=False)}\trevision: {self.revision}"
            f"\tgoverning_dirs: {json.dumps(self.dirs, ensure_ascii=False)}"
        )


def emit(header: list[str], sections: list[Section], omissions: list[tuple[str, str]]) -> None:
    # Index content lines, excluding the two frame lines. A separator LF is not part of the byte count.
    start = len(header) + len(sections) + len(omissions) + 2
    for section in sections:
        content = section.content
        try:
            content.decode()
        except UnicodeDecodeError as exc:
            raise ValueError(f"Expected UTF-8 in {section.path}: {exc}") from exc
        end = start + content.count(b"\n") - int(content.endswith(b"\n"))
        header.append(f"source_index: {section.labels()}\tbytes: {len(content)}\tstart_line: {start}\tend_line: {end}")
        start = end + 3
    header.extend(
        f"omission: path: {json.dumps(path, ensure_ascii=False)}\treason: {reason}" for path, reason in omissions
    )
    write = sys.stdout.buffer.write
    write(("\n".join(header) + "\n").encode())
    for section in sections:
        write(f"section_begin: {section.labels()}\n".encode())
        write(section.content)
        if not section.content.endswith(b"\n"):
            write(b"\n")
        write(f"section_end: {section.labels()}\n".encode())


def build(args: argparse.Namespace) -> None:
    for tool in ("git", "node"):
        if not shutil.which(tool):
            raise ValueError(f"Make {tool} available on PATH")
    if not args.rules_walk.is_file():
        raise ValueError(f"Supply the installed rules walker: {args.rules_walk}")
    review = args.role == "review"
    sections = []
    if review:
        sections.append(Section("role_policy", "review-baseline.md", "shipped", ["."], args.baseline.read_bytes()))
    root = git(args.worktree, "rev-parse", "--show-toplevel")
    base, mb, head = (commit(root, rev) for rev in (args.base_ref, args.merge_base, args.head))
    span = f"{base}...{head}"
    extra = extra_paths(root, args)
    guides = walk(args.rules_walk, root, base, "overrides", "--diff", span, *(f"--path={path}" for path in extra))
    examined_dirs = {"."}
    for path in diff_paths(root, span) + extra:
        examined_dirs.update(str(parent) for parent in Path(path).parents)
    policy = "review" if review else "overrides"
    role_path = walk(args.rules_walk, root, mb, policy)[policy]
    precedence = "merge-base REVIEW.md over shipped baseline" if review else "merge-base overrides"
    header = [
        f"role: {args.role}",
        f"worktree_root: {root}",
        f"base_ref: {args.base_ref}",
        f"base_sha: {base}",
        f"merge_base_sha: {mb}",
        f"head_sha: {head}",
        f"examined_dirs: {json.dumps(sorted(examined_dirs), ensure_ascii=False)}",
        f"precedence: {precedence}; base guides and links govern architecture and conventions",
    ]
    if role_path:
        sections.append(Section("role_policy", role_path, mb, ["."], blob(root, mb, role_path)))
    else:
        header.append("role_policy_absent: " + ("REVIEW.md" if review else "overrides"))
    omissions = [(path, "missing or outside repository") for path in guides["missing"]]
    for entry in sorted(guides["entries"], key=lambda item: item["kind"] == "linked"):
        path = entry["path"]
        if path == guides["overrides"] or path in RESERVED:
            omissions.append((path, "reserved for merge-base overrides"))
        elif not review and posixpath.basename(path) == "review-baseline.md":
            omissions.append((path, "excluded by repair role"))
        else:
            sections.append(Section(entry["kind"], path, base, entry["governingDirs"], blob(root, base, path)))
    emit(header, sections, omissions)


def main() -> int:
    parser = argparse.ArgumentParser(description="Stream a trusted gatekeep policy bundle to stdout.")
    command = parser.add_subparsers(required=True).add_parser("build", help="Collect policy at pinned Git revisions")
    command.add_argument("--role", choices=("review", "repair"), required=True)
    for name in ("worktree", "base-ref", "merge-base", "head"):
        command.add_argument(f"--{name}", required=True)
    command.add_argument("--delta-range", action="append", default=[], help="from..to or from...to (repeatable)")
    command.add_argument("--extra-path", action="append", default=[], help="repository-relative path (repeatable)")
    command.add_argument("--baseline", type=Path, default=SCRIPT.parent.parent / "review-baseline.md")
    command.add_argument("--rules-walk", type=Path, default=SCRIPT.parents[3] / "bin" / "gauntlet-rules-walk.mjs")
    try:
        build(parser.parse_args())
    except (OSError, ValueError, subprocess.CalledProcessError) as exc:
        print(f"trusted_policy: {exc}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
