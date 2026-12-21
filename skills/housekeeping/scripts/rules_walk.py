# /// script
# requires-python = ">=3.14"
# dependencies = []
# ///

import argparse
import json
import os
import shutil
import subprocess
from contextlib import ExitStack
from pathlib import Path
from tempfile import NamedTemporaryFile

WALKER = Path(__file__).resolve().parents[3] / "bin" / "gauntlet-rules-walk.mjs"
TIERS = {"review": 2, "agents": 3, "architecture": 4, "readme": 4, "link": 5, "overrides": 6}


def main() -> None:
    parser = argparse.ArgumentParser(description="Collect housekeeping rule sources in check order.")
    parser.add_argument("--root", required=True, help="Checkout containing the selection")
    parser.add_argument("--rev", help="PR merge-base commit (default: working tree)")
    inputs = parser.add_mutually_exclusive_group(required=True)
    inputs.add_argument("--selection-json", type=Path, help="Select's JSON file with files and specs arrays")
    inputs.add_argument("--path", action="append", help="Repo-relative selected path (repeatable)")
    args = parser.parse_args()
    if not shutil.which("node"):
        parser.error("put node on PATH and retry")
    if not WALKER.is_file():
        parser.error(f"restore the bundled walker at {WALKER}")
    if not args.root or not Path(args.root).is_dir():
        parser.error(f"--root must name an existing directory: {args.root!r}")

    paths = args.path
    if args.selection_json:
        try:
            selection = json.loads(args.selection_json.read_text(encoding="utf-8"))
        except (OSError, ValueError) as error:
            parser.error(f"check --selection-json: {error}")
        match selection:
            case {"files": list(files), "specs": list(specs)}:
                paths = files + specs
            case _:
                parser.error("--selection-json requires files and specs arrays")
    for path in paths:
        if not isinstance(path, str) or not path or "\0" in path:
            parser.error(f"--selection-json and --path require nonempty path strings: {path!r}")
        normalized = os.path.normpath(path)
        if os.path.isabs(path) or normalized == ".." or normalized.startswith("../"):
            parser.error(f"--selection-json and --path must stay relative to --root: {path!r}")

    command = [
        "node",
        str(WALKER),
        "--worktree",
        args.root,
        "--link-from",
        "REVIEW.md,AGENTS.md,CLAUDE.md,ARCHITECTURE.md,README.md",
        "--include-review",
        "--include-readme",
        "--include-plain-paths",
        "--include-overrides",
        "--include-entries",
        "--exclude-name",
        "review-baseline.md",
        "--format",
        "json",
    ]
    if args.rev is not None:
        command.extend(["--rev", args.rev])
    try:
        with ExitStack() as stack:
            if args.selection_json:
                selected = stack.enter_context(NamedTemporaryFile("w", dir=args.selection_json.parent))
                json.dump(list(dict.fromkeys(paths)), selected)
                selected.flush()
                command.extend(["--paths-json", selected.name])
            else:
                command.extend(f"--path={path}" for path in paths)
            result = subprocess.run(command, capture_output=True, text=True)
        if result.returncode:
            parser.error(result.stderr.strip() or "check the checkout and retry the rule walk")
        data = json.loads(result.stdout)
    except (OSError, ValueError) as error:
        parser.error(f"check the selection folder and bundled walker: {error}")
    output = {
        "mode": data["mode"],
        "rev": data["rev"],
        "sources": [{"tier": TIERS[entry["kind"]], **entry} for entry in data["entries"]],
        "missing": data["missing"],
        "pathsUnresolved": data["pathsUnresolved"],
    }
    print(json.dumps(output))


if __name__ == "__main__":
    main()
