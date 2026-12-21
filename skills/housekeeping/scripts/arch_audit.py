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
from itertools import batched
from pathlib import Path

CLASSES = ("arch-layer", "arch-dependency", "arch-contract", "arch-ownership", "arch-execution")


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


def entry(root: Path, name: str) -> dict:
    missing = {"kind": "missing", "mode": None, "sha256": None}
    *parents, filename = Path(name).parts
    path = root
    try:
        for part in parents:
            path /= part
            if not stat.S_ISDIR(path.lstat().st_mode):
                return missing
        path /= filename
        info = path.lstat()
    except FileNotFoundError, NotADirectoryError:
        return missing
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
            name: entry(root, name) for name in sorted(tracked | others) if worktree_path(root, root / name, metadata)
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
    data = b"".join(os.fsencode(p) + b"\0" for p in names if entries[p]["kind"] == "file")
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
    if args.baseline:
        previous = json.loads(args.baseline.read_text())
        if previous["repo_root"] != str(root) or previous["git_common_dir"] != str(metadata):
            raise ValueError("Use a baseline from this checkout")
        state = {key: previous[key] for key in state}
    sources = rule_sources(root, args.rules_walk, args.out.parent, rel, files["selected_files"])
    shards = []
    for index, batch in enumerate(batched(files["selected_files"], 20, strict=False), start=1):
        manifest = args.out.parent / f"arch-shard-{index}.json"
        manifest.write_text(json.dumps(batch) + "\n")
        shards.append(manifest.name)
    return {
        "repo_root": str(root),
        "git_common_dir": str(metadata),
        "target": rel,
        "shards": shards,
        **state,
        **files,
        **sources,
    }


def text(item: dict, key: str) -> str:
    value = item[key]
    if not isinstance(value, str) or not value.strip():
        raise ValueError(f"Expected nonempty {key}")
    return value.strip()


def anchor(scope: dict, item: dict, prefix: str = "") -> dict:
    root = Path(scope["repo_root"])
    path = (root / item[prefix + "file"]).resolve(strict=True)
    if not worktree_path(root, path, Path(scope["git_common_dir"])) or not path.is_file():
        raise ValueError(f"Not a repository file: {path}")
    name = path.relative_to(root).as_posix()
    line = item[prefix + "line"]
    quote = text(item, prefix + "quote")
    if type(line) is not int or line < 1:
        raise ValueError(f"Invalid line for {name}")
    with path.open(encoding="utf-8") as stream:
        actual = next((s for i, s in enumerate(stream, start=1) if i == line), "")
    if quote not in actual:
        raise ValueError(f"Missing quotation at {name}:{line}")
    return {"file": name, "line": line, "quote": quote}


def check_candidate(scope: dict, item: dict) -> dict:
    if item["class_id"] not in CLASSES:
        raise ValueError("Unknown class_id")
    checked: dict = {"class_id": item["class_id"]}
    for key in ("boundary", "currently", "target", "explanation"):
        checked[key] = text(item, key)
    prefixes = ("caller_", "callee_")
    endpoints = [anchor(scope, item, prefix) for prefix in prefixes]
    files = {endpoint["file"] for endpoint in endpoints}
    if len(files) < 2 or files.isdisjoint(scope["selected_files"]):
        raise ValueError("Expected two distinct files with at least one selected endpoint")
    if item["class_id"] == "arch-ownership":
        endpoints.sort(key=lambda p: (p["file"], p["line"]))
    for prefix, endpoint in zip(prefixes, endpoints, strict=True):
        checked.update({prefix + key: value for key, value in endpoint.items()})
    source = item["rule_source"]
    if source != {"kind": "inferred"}:
        if source["kind"] != "documented":
            raise ValueError("Expected inferred or documented rule_source")
        source = {"kind": "documented", **anchor(scope, source)}
        if source["file"] not in scope["rules"] and source["file"] != scope["review"]:
            raise ValueError("Rule source not discovered")
    checked["rule_source"] = source
    return checked


def validate(scope: dict, args: argparse.Namespace) -> dict:
    selected = scope["selected_files"]
    candidates, dropped, not_reviewed = [], [], []
    if args.shard and len(args.shard) != len(args.candidates):
        raise ValueError("Pair each --candidates file with its own --shard")
    for index, path in enumerate(args.candidates):
        assigned = json.loads(args.shard[index].read_text()) if args.shard else selected
        if not isinstance(assigned, list) or not set(assigned).issubset(selected):
            raise ValueError(f"Unexpected manifest for {path}")
        try:
            payload = json.loads(path.read_text())
            if not isinstance(payload["candidates"], list) or not isinstance(payload["not_reviewed"], list):
                raise ValueError("Expected candidates and not_reviewed arrays")
            for skipped in payload["not_reviewed"]:
                if skipped["path"] not in assigned:
                    raise ValueError("Unassigned not_reviewed path")
                not_reviewed.append({"path": skipped["path"], "reason": text(skipped, "reason")})
        except (KeyError, TypeError, ValueError) as exc:
            raise ValueError(f"Invalid shard output {path}: {exc}") from exc
        for item in payload["candidates"]:
            try:
                candidates.append(check_candidate(scope, item))
            except (KeyError, OSError, TypeError, ValueError) as exc:
                dropped.append({"candidate": item, "reason": str(exc)})
    return {
        "candidates": candidates,
        "dropped": dropped,
        "not_reviewed": not_reviewed,
        "omitted_by_budget_count": scope["omitted_by_budget_count"],
    }


def summarize(scope: dict, verified: dict) -> dict:
    for key in ("candidates", "dropped", "not_reviewed"):
        if not isinstance(verified[key], list):
            raise ValueError(f"Expected verified {key} array")
    grouped: dict[str, list[dict]] = {name: [] for name in CLASSES}
    for item in verified["candidates"]:
        checked = check_candidate(scope, item)
        checked["clear"] = item.get("clear") is True
        grouped[checked["class_id"]].append(checked)

    classes = []
    for name, findings in grouped.items():
        if not findings:
            continue
        sources, seen, items = [], set(), []
        for finding in findings:
            source = finding["rule_source"]
            if source["kind"] == "documented" and source not in sources:
                sources.append(source)
            edge = (finding["caller_file"], finding["caller_line"], finding["callee_file"], finding["callee_line"])
            if edge in seen:
                continue
            seen.add(edge)
            caller, start, callee, end = edge
            items.append(
                f"{len(items) + 1}. {caller}:{start} -> {callee}:{end} | {finding['boundary']} | "
                f"currently {finding['currently']} -> target {finding['target']}"
            )
        classes.append(
            {
                "class_id": name,
                "count": len(items),
                "rule_sources": sources or [{"kind": "inferred"}],
                "recommended": 1 if sources or any(f["clear"] for f in findings) else 2,
                "hotspots": items[:3],
                "list": items,
            }
        )
    return {
        "classes": classes,
        "dropped": verified["dropped"],
        "not_reviewed": verified["not_reviewed"],
        "omitted_by_budget_count": scope["omitted_by_budget_count"],
    }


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
    scan.add_argument("--baseline", type=Path, help="Keep the Git snapshot from an existing scope")
    scan.add_argument("--out", type=Path, required=True)
    anchors = modes.add_parser("validate", help="Check candidate evidence and merge shard outputs.")
    anchors.add_argument("--scope", type=Path, required=True)
    anchors.add_argument("--candidates", type=Path, required=True, action="append")
    anchors.add_argument("--shard", type=Path, action="append", help="JSON array of assigned paths per candidate file")
    anchors.add_argument("--out", type=Path, required=True)
    summary = modes.add_parser("summarize", help="Group independently verified findings into class cards.")
    summary.add_argument("--scope", type=Path, required=True)
    summary.add_argument("--verified", type=Path, required=True)
    summary.add_argument("--out", type=Path, required=True)
    check = modes.add_parser("verify-clean", help="Compare the entire checkout with its baseline.")
    check.add_argument("--scope", type=Path, required=True)
    args = parser.parse_args(argv)
    try:
        if args.mode == "discover":
            scope = discover(args)
            args.out.write_text(json.dumps(scope) + "\n")
            result = {k: scope[k] for k in ("eligible_count", "omitted_by_budget_count")}
            result["selected_count"] = len(scope["selected_files"])
        elif args.mode == "verify-clean":
            result = verify_clean(json.loads(args.scope.read_text()))
        else:
            scope = json.loads(args.scope.read_text())
            if args.out.resolve().is_relative_to(scope["repo_root"]):
                raise ValueError("Use a run folder outside the repository")
            if args.mode == "validate":
                checked = validate(scope, args)
                key = "candidates"
            else:
                checked = summarize(scope, json.loads(args.verified.read_text()))
                key = "classes"
            args.out.write_text(json.dumps(checked) + "\n")
            result = {k: len(checked[k]) for k in (key, "dropped", "not_reviewed")}
    except (OSError, ValueError, KeyError, TypeError) as exc:
        print(exc, file=sys.stderr)
        return 1
    print(json.dumps(result, separators=(",", ":")))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
