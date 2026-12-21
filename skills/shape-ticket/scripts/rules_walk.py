# /// script
# requires-python = ">=3.14"
# dependencies = []
# ///

import argparse
import json
import os
import shutil
import subprocess
from pathlib import Path

WALKER = Path(__file__).resolve().parents[3] / "bin" / "gauntlet-rules-walk.mjs"


def main() -> None:
    parser = argparse.ArgumentParser(description="Collect ticket audit rules for one checkout.")
    parser.add_argument("--root", required=True, help="Primary or sibling checkout")
    parser.add_argument("--path", action="append", default=[], help="Repo-relative candidate touched path")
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
        "AGENTS.md,CLAUDE.md,ARCHITECTURE.md,REVIEW.md",
        "--exclude-name",
        "review-baseline.md",
        "--include-review",
        "--format",
        "json",
    ]
    for path in args.path:
        normalized = os.path.normpath(path)
        if not path or os.path.isabs(path) or normalized == ".." or normalized.startswith("../"):
            parser.error(f"--path must stay relative to --root: {path!r}")
        command.append(f"--path={path}")

    try:
        result = subprocess.run(command, capture_output=True, text=True)
        if result.returncode:
            parser.error(result.stderr.strip() or "check the checkout and retry the rule walk")
        data = json.loads(result.stdout)
    except (OSError, ValueError) as error:
        parser.error(f"check the bundled walker: {error}")
    rules = data["rules"]
    if data["review"]:
        rules.append(data["review"])
    lines = [f"Rule: {path}" for path in rules] or ["Rule: none"]
    lines.extend(f"Missing: {path}" for path in data["missing"])
    if any("\n" in line or "\r" in line for line in lines):
        parser.error("cannot forward multiline rule paths; use single-line names")
    print("\n".join(lines))


if __name__ == "__main__":
    main()
