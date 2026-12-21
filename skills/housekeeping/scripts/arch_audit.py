# /// script
# requires-python = ">=3.14"
# dependencies = []
# ///
import argparse
import hashlib
import json
import os
import shutil
import stat
import subprocess
import sys
from fnmatch import fnmatchcase
from pathlib import Path


def observe(command: list, data: bytes | None = None, *, allow_empty=False) -> bytes:
    result = subprocess.run(
        command,
        env={**os.environ, "GIT_OPTIONAL_LOCKS": "0", "GIT_NO_LAZY_FETCH": "1"},
        input=data,
        capture_output=True,
        check=False,
    )
    if allow_empty and result.returncode == 1 and not result.stdout and not result.stderr:
        return b""
    # Git can warn about unreadable directories while returning success with a partial listing.
    if result.returncode or result.stderr:
        raise ValueError(f"{command}: {result.stderr.decode(errors='replace').strip() or result.returncode}")
    return result.stdout


def git(root: Path, *args: str, **kwargs) -> bytes:
    return observe(["git", "--no-optional-locks", "-C", root, *args], **kwargs)


def git_path(root: Path, *args: str) -> Path:
    return (root / os.fsdecode(git(root, "rev-parse", *args).removesuffix(b"\n"))).resolve()


def paths(data: bytes) -> set[str]:
    return {os.fsdecode(name) for name in data.split(b"\0") if name}


def entry(path: Path) -> dict:
    try:
        info = path.lstat()
    except FileNotFoundError, NotADirectoryError:
        return {"kind": "missing", "mode": None, "sha256": None}
    if stat.S_ISLNK(info.st_mode):
        kind = "symlink"
        digest = hashlib.sha256(os.readlink(os.fsencode(path))).hexdigest()
    elif stat.S_ISREG(info.st_mode):
        kind = "file"
        with path.open("rb") as stream:
            digest = hashlib.file_digest(stream, "sha256").hexdigest()
    else:
        kind, digest = "other", None
    return {"kind": kind, "mode": stat.S_IMODE(info.st_mode), "sha256": digest}


def worktree_path(root: Path, path: Path, metadata: Path) -> bool:
    return (
        path.is_relative_to(root) and ".git" not in path.relative_to(root).parts and not path.is_relative_to(metadata)
    )


def snapshot(root: Path, metadata: Path) -> dict:
    index = git_path(root, "--git-path", "index")
    try:
        index_hash = hashlib.sha256(index.read_bytes()).hexdigest()
    except FileNotFoundError:
        index_hash = "ABSENT"
    sym = git(root, "symbolic-ref", "-q", "HEAD", allow_empty=True)
    oid = git(root, "rev-parse", "--verify", "-q", "HEAD", allow_empty=True)
    refs = git(root, "show-ref", allow_empty=True)
    tracked = paths(git(root, "ls-files", "-z"))
    others = paths(git(root, "ls-files", "--others", "--exclude-standard", "-z"))
    return {
        "index_bytes_sha256": index_hash,
        "head_sym": os.fsdecode(sym).strip() or "DETACHED",
        "head_oid": oid.decode().strip() or "UNBORN",
        "refs_sha256": hashlib.sha256(b"".join(sorted(refs.splitlines(keepends=True)))).hexdigest(),
        "worktree_entries": {
            name: entry(root / name) for name in sorted(tracked | others) if worktree_path(root, root / name, metadata)
        },
    }


def verify_clean(scope: dict) -> dict:
    now = snapshot(Path(scope["repo_root"]), Path(scope["git_common_dir"]))
    files = now.pop("worktree_entries")
    before = scope["worktree_entries"]
    changed: dict[str, object] = {
        key: {"before": scope[key], "after": value} for key, value in now.items() if scope[key] != value
    }
    if files != before:
        changed["worktree_entries"] = sorted(p for p in files.keys() | before.keys() if files.get(p) != before.get(p))
    if changed:
        raise ValueError(json.dumps(changed, separators=(",", ":")))
    return {"clean": True}


def rule_sources(root: Path, walker: Path, run: Path, target: str, selected: list[str]) -> dict:
    command = ["node", walker, "--worktree", root, "--include-review", "--format", "json"]
    names = selected + ([] if target == "." else [target])
    if names:
        if any("\n" in name or "\r" in name or not name.strip() for name in names):
            raise ValueError("rules-walk requires one nonblank path per line")
        manifest = run / "arch-walker-paths.txt"
        manifest.write_text("\n".join(names) + "\n", encoding="utf-8")
        command.extend(["--paths-file", manifest])
    try:
        data = json.loads(observe(command))
        for key in ("rules", "missing"):
            if not isinstance(data[key], list) or not all(isinstance(name, str) for name in data[key]):
                raise ValueError(key)
        if not isinstance(data["review"], str | None):
            raise ValueError("review")
    except (KeyError, ValueError, TypeError) as exc:
        raise ValueError(f"Check rules-walk at {walker}: {exc}") from exc
    return {key: data[key] for key in ("rules", "missing", "review")}


def inventory(root: Path, target: Path, entries: dict, args: argparse.Namespace) -> dict:
    dirs = (args.spec_dir or ["doc/specs", "docs/specs"]) + (args.plan_dir or ["doc/plans", "docs/plans"])
    names = [p for p in entries if (root / p).is_relative_to(target)]
    data = b"".join(os.fsencode(p) + b"\0" for p in names)
    ignored = paths(git(root, "check-ignore", "--no-index", "-z", "--stdin", data=data, allow_empty=True))
    eligible, skipped = [], []
    for name in names:
        kind = entries[name]["kind"]
        if kind != "file":
            reason = kind
        elif name in ignored:
            reason = "ignored"
        elif any(f"/{d.strip('/')}/" in f"/{name}" for d in dirs):
            reason = "spec/plan"
        elif any(fnmatchcase(name, s) or name.startswith(s.rstrip("/") + "/") for s in args.skip_path):
            reason = "skip-path"
        elif b"\0" in (root / name).read_bytes():
            reason = "binary"
        else:
            eligible.append(name)
            continue
        skipped.append({"path": name, "reason": reason})
    selected = eligible[: args.budget]
    return {
        "selected_files": selected,
        "eligible_count": len(eligible),
        "omitted_by_budget_count": len(eligible) - len(selected),
        "skipped": skipped,
    }


def discover(args: argparse.Namespace) -> dict:
    for tool in ("git", "node"):
        if not shutil.which(tool):
            raise ValueError(f"Make {tool} available on PATH")
    if not args.rules_walk.is_file():
        raise ValueError(f"Missing rules-walk: {args.rules_walk}; reinstall pi-gauntlet")
    root = git_path(args.repo.resolve(), "--show-toplevel")
    target = (root / args.dir).resolve(strict=True)
    metadata = git_path(root, "--git-common-dir")
    if not args.dir or not target.is_dir() or not worktree_path(root, target, metadata):
        raise ValueError("Supply a repository directory outside Git metadata")
    rel = target.relative_to(root).as_posix()
    if args.budget < 1:
        raise ValueError("Use a positive file budget")
    if args.out.resolve().is_relative_to(root):
        raise ValueError("Use a run folder outside the repository")
    state = snapshot(root, metadata)
    files = inventory(root, target, state["worktree_entries"], args)
    sources = rule_sources(root, args.rules_walk, args.out.parent, rel, files["selected_files"])
    return {"repo_root": str(root), "git_common_dir": str(metadata), "target": rel, **state, **files, **sources}


def main(argv: list[str]) -> int:
    parser = argparse.ArgumentParser(description="Observe a checkout for a read-only architectural audit.")
    modes = parser.add_subparsers(dest="mode", required=True)
    scan = modes.add_parser("discover", help="Snapshot Git state, select files and collect rule paths.")
    scan.add_argument("--repo", type=Path, required=True)
    scan.add_argument("--dir", required=True)
    scan.add_argument("--rules-walk", type=Path, required=True)
    scan.add_argument("--spec-dir", action="append")
    scan.add_argument("--plan-dir", action="append")
    scan.add_argument("--skip-path", action="append", default=[])
    scan.add_argument("--budget", type=int, default=200)
    scan.add_argument("--out", type=Path, required=True)
    check = modes.add_parser("verify-clean", help="Compare the entire checkout with its baseline.")
    check.add_argument("--scope", type=Path, required=True)
    args = parser.parse_args(argv)
    try:
        if args.mode == "discover":
            scope = discover(args)
            args.out.write_text(json.dumps(scope) + "\n")
            result = {k: scope[k] for k in ("eligible_count", "omitted_by_budget_count")}
            result["selected_count"] = len(scope["selected_files"])
        else:
            result = verify_clean(json.loads(args.scope.read_text()))
    except (OSError, ValueError, KeyError, TypeError) as exc:
        print(exc, file=sys.stderr)
        return 1
    print(json.dumps(result, separators=(",", ":")))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
