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
from pathlib import Path

WALKER = Path(__file__).resolve().parents[3] / "bin" / "gauntlet-rules-walk.mjs"


def main() -> None:
    parser = argparse.ArgumentParser(description="Collect hotfix rules from the worktree and committed changes.")
    parser.add_argument("--root", required=True, help="Hotfix worktree")
    parser.add_argument("--path", action="append", default=[], help="Repo-relative implicated or prospective path")
    parser.add_argument("--base-sha", help="Include files changed from this commit to HEAD")
    args = parser.parse_args()
    if not shutil.which("node"):
        parser.error("put node on PATH and retry")
    if not WALKER.is_file():
        parser.error(f"restore the bundled walker at {WALKER}")
    if not args.root or not Path(args.root).is_dir():
        parser.error(f"--root must name an existing directory: {args.root!r}")

    command = [
        "node",
        str(WALKER),
        "--worktree",
        args.root,
        "--link-from",
        "AGENTS.md,CLAUDE.md,ARCHITECTURE.md",
        "--exclude-name",
        "REVIEW.md",
        "--exclude-name",
        "review-baseline.md",
        "--include-overrides",
        "--format",
        "json",
    ]
    for path in args.path:
        normalized = os.path.normpath(path)
        if not path or os.path.isabs(path) or normalized == ".." or normalized.startswith("../"):
            parser.error(f"--path must stay relative to --root: {path!r}")
        command.append(f"--path={path}")
    if args.base_sha is not None:
        if not re.fullmatch(r"[0-9a-fA-F]+", args.base_sha):
            parser.error("--base-sha must be a commit SHA")
        command.extend(["--diff", f"{args.base_sha}..HEAD"])

    try:
        result = subprocess.run(command, capture_output=True, text=True)
        if result.returncode:
            parser.error(result.stderr.strip() or "check the worktree and base SHA and retry the rule walk")
        data = json.loads(result.stdout)
    except (OSError, ValueError) as error:
        parser.error(f"check the bundled walker: {error}")
    rules = data["rules"]
    if data["overrides"] and data["overrides"] not in rules:
        rules.append(data["overrides"])
    lines = [f"Rules: {path}" for path in rules] or ["Rules: none"]
    lines.extend(f"Missing: {path}" for path in data["missing"])
    if data["pathsUnresolved"]:
        lines.append("Unresolved: true")
    if any("\n" in line or "\r" in line for line in lines):
        parser.error("cannot forward multiline rule paths; use single-line names")
    print("\n".join(lines))


if __name__ == "__main__":
    main()
