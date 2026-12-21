import hashlib
import json
import os
import subprocess
from pathlib import Path

import arch_audit as audit
import pytest

WALKER = Path(__file__).resolve().parents[3] / "bin/gauntlet-rules-walk.mjs"


def git(root, *args):
    return subprocess.check_output(["git", "-C", root, *args], text=True).strip()


@pytest.fixture
def repo(tmp_path, monkeypatch):
    monkeypatch.setenv("GIT_CONFIG_GLOBAL", os.devnull)
    monkeypatch.setenv("GIT_CONFIG_NOSYSTEM", "1")
    root = tmp_path / "repo"
    root.mkdir()
    git(root, "init", "-b", "feature")
    git(root, "config", "user.email", "fixture@example.invalid")
    git(root, "config", "user.name", "Fixture")
    (root / "src").mkdir()
    (root / "src/a").write_text("call service\n")
    (root / "b").write_text("define service\n")
    return root


@pytest.fixture
def committed(repo):
    git(repo, "add", ".")
    git(repo, "commit", "-m", "Fixture")
    return repo


def discover(root, *args, target="src", walker=WALKER, status=0):
    scope = root.parent / "arch-scope.json"
    command = [
        "discover",
        "--repo",
        str(root / "src"),
        "--dir",
        target,
        "--rules-walk",
        str(walker),
        "--out",
        str(scope),
    ]
    assert audit.main([*command, *args]) == status
    return {} if status else json.loads(scope.read_text())


def verify(root):
    return audit.main(["verify-clean", "--scope", str(root.parent / "arch-scope.json")])


def test_discover_and_verify_clean_passes_on_unchanged_repo(committed):
    git(committed, "switch", "--detach")
    (committed / "src/a").write_text("staged")
    git(committed, "add", "src/a")
    (committed / "src/a").write_text("dirty")
    (committed / "src/space name").write_text("new")
    scope = discover(committed)
    assert scope["head_sym"] == "DETACHED"
    assert scope["head_oid"] == git(committed, "rev-parse", "HEAD")
    assert scope["selected_files"] == ["src/a", "src/space name"]
    assert scope["worktree_entries"]["src/a"]["sha256"] == hashlib.sha256(b"dirty").hexdigest()
    assert verify(committed) == 0


def test_verify_clean_ignores_external_files_below_a_replaced_directory(repo):
    package = repo / "src/pkg"
    (package / "nested").mkdir(parents=True)
    (package / "nested/a").write_text("tracked")
    git(repo, "add", "src/pkg")
    outside = package.rename(repo.parent / "outside")
    package.symlink_to(outside)

    scope = discover(repo)
    assert scope["selected_files"] == ["src/a"]
    entries = scope["worktree_entries"]
    assert entries["src/pkg"]["kind"] == "symlink"
    assert entries["src/pkg/nested/a"] == {"kind": "missing", "mode": None, "sha256": None}
    (outside / "nested/a").write_text("external edit")
    assert verify(repo) == 0


def test_stale_index_stat_cache_unchanged_by_observation(committed, capsys):
    index = committed / ".git/index"
    before = index.read_bytes()
    os.utime(committed / "src/a", (1, 1))
    assert discover(committed)["index_bytes_sha256"] == hashlib.sha256(before).hexdigest()
    assert verify(committed) == 0
    assert index.read_bytes() == before
    git(committed, "update-index", "--refresh")
    assert verify(committed) == 1
    assert set(json.loads(capsys.readouterr().err)) == {"index_bytes_sha256"}


def test_verify_clean_fails_on_second_dirty_edit_branch_switch_index_or_ref_change(committed, capsys):
    git(committed, "branch", "peer")
    (committed / "b").write_text("dirty")
    (committed / "new").write_text("first")
    (committed / "link").symlink_to("b")
    discover(committed)
    git(committed, "symbolic-ref", "HEAD", "refs/heads/peer")
    assert verify(committed) == 1
    assert set(json.loads(capsys.readouterr().err)) == {"head_sym"}
    git(committed, "branch", "another")
    git(committed, "add", "b")
    (committed / "src/a").unlink()
    (committed / "b").write_text("dirtier")
    (committed / "new").write_text("second")
    (committed / "link").unlink()
    (committed / "link").symlink_to("src/a")
    (committed / "added").touch()
    assert verify(committed) == 1
    diff = json.loads(capsys.readouterr().err)
    assert set(diff) == {"head_sym", "index_bytes_sha256", "refs_sha256", "worktree_entries"}
    assert diff["worktree_entries"] == ["added", "b", "link", "new", "src/a"]
    discover(committed)
    (committed / "b").chmod(0o755)
    (committed / "new").unlink()
    git(committed, "commit", "-m", "change tip")
    assert verify(committed) == 1
    diff = json.loads(capsys.readouterr().err)
    assert "head_oid" in diff
    assert diff["worktree_entries"] == ["b", "new"]


def test_discover_and_verify_clean_unborn_repo(repo):
    scope = discover(repo)
    assert scope["head_sym"] == "refs/heads/feature"
    assert scope["head_oid"] == "UNBORN"
    assert scope["index_bytes_sha256"] == "ABSENT"
    assert scope["refs_sha256"] == hashlib.sha256(b"").hexdigest()
    assert verify(repo) == 0
    assert not (repo / ".git/index").exists()


def test_discover_invalid_git_or_outside_dir_exits_nonzero(repo):
    (repo / "outside").symlink_to(repo.parent)
    (repo / "metadata").symlink_to(repo / ".git")
    for target in (".git", ".git/refs", "metadata", "..", "outside", "missing", "b", ""):
        discover(repo, target=target, status=1)
    discover(repo, "--out", str(repo / "b"), status=1)
    assert (repo / "b").read_text() == "define service\n"


def test_discover_root_target_excludes_git_metadata(repo):
    scope = discover(repo, target=".")
    assert scope["selected_files"] == ["b", "src/a"]
    assert set(scope["worktree_entries"]) == {"b", "src/a"}


def test_discover_avoids_git_metadata_with_a_separate_git_dir(repo):
    metadata = repo / "admin"
    (repo / ".git").rename(metadata)
    (repo / ".git").write_text(f"gitdir: {metadata}\n")
    scope = discover(repo, target=".")
    assert scope["selected_files"] == ["b", "src/a"]
    discover(repo, target="admin", status=1)


def test_discover_empty_after_filters(committed):
    (committed / ".gitignore").write_text("src/a\nignored\n")
    src = committed / "src"
    (src / "ignored").touch()
    (src / "bin").write_bytes(b"x\0")
    (src / "link").symlink_to("a")
    for path in ("doc/specs/a", "x/docs/plans/a", "generated/a", "a.skip"):
        (src / path).parent.mkdir(parents=True, exist_ok=True)
        (src / path).touch()
    scope = discover(committed, "--skip-path", "src/generated", "--skip-path", "*.skip")
    assert scope["selected_files"] == []
    assert scope["eligible_count"] == 0
    assert "src/ignored" not in scope["worktree_entries"]
    assert {item["reason"] for item in scope["skipped"]} == {"ignored", "binary", "symlink", "spec/plan", "skip-path"}


@pytest.mark.parametrize("failed_command", ["ls-files", "show-ref", "check-ignore"])
def test_discover_budget_selection_vs_incomplete_enumeration(repo, monkeypatch, failed_command):
    (repo / "src/aa").touch()
    scope = discover(repo, "--budget", "1")
    assert scope["selected_files"] == ["src/a"]
    assert scope["eligible_count"] == 2
    assert scope["omitted_by_budget_count"] == 1
    assert "src/aa" in scope["worktree_entries"]
    discover(repo, "--budget", "-1", status=1)
    run = subprocess.run

    def fail(command, **kwargs):
        if failed_command in command:
            return subprocess.CompletedProcess(command, 1, b"", b"cannot enumerate")
        return run(command, **kwargs)

    monkeypatch.setattr(subprocess, "run", fail)
    discover(repo, status=1)


def test_discover_rule_skip_reallocates_budget_without_resetting_baseline(repo, capsys):
    (repo / "AGENTS.md").write_text("Skip src/generated during housekeeping.\n")
    (repo / "src/generated").mkdir()
    (repo / "src/generated/a").touch()
    (repo / "src/a").rename(repo / "src/main")
    first = discover(repo, "--budget", "1")
    assert "AGENTS.md" in first["rules"]
    assert first["selected_files"] == ["src/generated/a"]

    (repo / "b").write_text("changed during rule review")
    scope = repo.parent / "arch-scope.json"
    final = discover(repo, "--budget", "1", "--baseline", str(scope), "--skip-path", "src/generated")
    assert final["selected_files"] == ["src/main"]
    assert final["omitted_by_budget_count"] == 0
    assert json.loads((repo.parent / final["shards"][0]).read_text()) == ["src/main"]
    assert (repo.parent / "arch-walker-paths.txt").read_text().splitlines() == ["src/main", "src"]
    assert verify(repo) == 1
    assert json.loads(capsys.readouterr().err) == {"worktree_entries": ["b"]}


def test_discover_records_root_nested_target_rules_and_review(repo):
    nested = repo / "src/nested"
    nested.mkdir()
    (repo / "AGENTS.md").write_text("[guide](guide.md) [absent](missing.md) [review](REVIEW.md)")
    for path in ["guide.md", "ARCHITECTURE.md", "REVIEW.md", "src/AGENTS.md", "src/nested/ARCHITECTURE.md"]:
        (repo / path).touch()
    scope = discover(repo, target="src/nested")
    assert scope["rules"] == ["AGENTS.md", "guide.md", "ARCHITECTURE.md", "src/AGENTS.md", "src/nested/ARCHITECTURE.md"]
    assert scope["review"] == "REVIEW.md"
    assert scope["missing"] == ["missing.md"]
    assert (repo.parent / "arch-walker-paths.txt").read_text().splitlines() == [*scope["selected_files"], "src/nested"]


def test_discover_empty_target_walks_target_rules(repo):
    (repo / "ARCHITECTURE.md").touch()
    (repo / "src/ARCHITECTURE.md").touch()
    scope = discover(repo, "--skip-path", "src")
    assert scope["selected_files"] == []
    assert scope["rules"] == ["ARCHITECTURE.md", "src/ARCHITECTURE.md"]
    assert scope["review"] is None
    manifest = repo.parent / "arch-walker-paths.txt"
    assert manifest.read_text() == "src\n"
    manifest.unlink()
    scope = discover(repo, "--skip-path", "*", target=".")
    assert scope["rules"] == ["ARCHITECTURE.md"]
    assert not manifest.exists()


def test_discover_shards_selected_files_without_omissions_or_overlap(repo):
    for index in range(42):
        (repo / f"src/file{index}").touch()
    scope = discover(repo, "--budget", "41")
    shards = [json.loads((repo.parent / name).read_text()) for name in scope["shards"]]
    assert [len(shard) for shard in shards] == [20, 20, 1]
    assert [path for shard in shards for path in shard] == scope["selected_files"]


def test_discover_missing_rules_walk_exits_nonzero(repo, capsys):
    walker = repo.parent / "bad.mjs"
    for script in (None, "process.exit(1)", "console.log('not JSON')", "console.log('{}')"):
        if script:
            walker.write_text(script)
        discover(repo, walker=walker, status=1)
        assert "rules-walk" in capsys.readouterr().err


@pytest.fixture
def candidate():
    return {
        "class_id": "arch-layer",
        "caller_file": "src/a",
        "caller_line": 1,
        "caller_quote": "call service",
        "callee_file": "b",
        "callee_line": 1,
        "callee_quote": "define service",
        "boundary": "entry to service",
        "currently": "direct call",
        "target": "use the interface",
        "explanation": "The entry bypasses the public interface.",
        "rule_source": {"kind": "inferred"},
    }


def validate(root, *payloads, shards=(), status=0):
    run = root.parent
    out = run / "arch-anchor-checked.json"
    command = ["validate", "--scope", str(run / "arch-scope.json"), "--out", str(out)]
    for index, payload in enumerate(payloads):
        path = run / f"arch-candidates-{index}.json"
        path.write_text(payload if isinstance(payload, str) else json.dumps(payload))
        command.extend(["--candidates", str(path)])
    for name in shards:
        command.extend(["--shard", str(run / name)])
    assert audit.main(command) == status
    return {} if status else json.loads(out.read_text())


def test_validate_accepts_all_five_classes_and_rejects_unknown(repo, candidate):
    for name in ("ARCHITECTURE.md", "src/AGENTS.md", "REVIEW.md", "other.md"):
        (repo / name).write_text("Use the public interface.\n")
    discover(repo)
    classes = ["arch-layer", "arch-dependency", "arch-contract", "arch-ownership", "arch-execution"]
    valid: list[dict] = [dict(candidate, class_id=name) for name in classes]
    source = {"kind": "documented", "file": "REVIEW.md", "line": 1, "quote": "public interface"}
    for item, path in zip(valid[:3], ["ARCHITECTURE.md", "src/AGENTS.md", "REVIEW.md"], strict=True):
        item["rule_source"] = dict(source, file=path)
    rejected = [
        dict(candidate, class_id="arch-other"),
        dict(candidate, rule_source=dict(source, file="other.md")),
        dict(candidate, rule_source=dict(source, quote="invented")),
        dict(candidate, rule_source=dict(source, line=2)),
        dict(candidate, rule_source={"kind": "inferred", "file": "other.md"}),
        dict(candidate, rule_source=None),
    ]
    result = validate(repo, {"candidates": valid + rejected, "not_reviewed": []})
    assert [item["class_id"] for item in result["candidates"]] == classes
    assert [item["candidate"] for item in result["dropped"] if item["reason"]] == rejected


def test_validate_drops_unverified_snippets_lines_and_paths(repo, candidate):
    (repo.parent / "outside").write_text("define service\n")
    (repo / "outside-link").symlink_to("../outside")
    (repo / "other").write_text("call service\n")
    discover(repo)
    rejected = [
        dict(candidate, caller_quote="another service"),
        dict(candidate, callee_quote=" "),
        dict(candidate, caller_line=0),
        dict(candidate, callee_line=2),
        dict(candidate, caller_line=True),
        dict(candidate, callee_line=1.0),
        dict(candidate, callee_file="missing"),
        dict(candidate, callee_file=".git/HEAD", callee_quote="ref: refs/heads/feature"),
        dict(candidate, callee_file="../outside"),
        dict(candidate, callee_file="outside-link"),
        dict(candidate, caller_file="other"),
        *(dict(candidate, **{key: " "}) for key in ("boundary", "currently", "target", "explanation")),
    ]
    checked = validate(repo, {"candidates": rejected, "not_reviewed": []})
    assert not checked["candidates"]
    assert [item["candidate"] for item in checked["dropped"] if item["reason"]] == rejected


def test_validate_canonicalizes_aliases_and_rejects_same_file(repo, candidate):
    (repo / "alias").symlink_to("src/a")
    discover(repo)
    aliases = [dict(candidate, callee_file=name, callee_quote="call service") for name in ("./src/a", "alias")]
    valid = dict(candidate, caller_file="alias", callee_file="./b", callee_quote=" define service ")
    checked = validate(repo, {"candidates": [valid, *aliases], "not_reviewed": []})
    assert checked["candidates"] == [candidate]
    assert [item["candidate"] for item in checked["dropped"]] == aliases


def test_validate_allows_inbound_callee_in_manifest_and_orders_ownership_peers(repo, candidate):
    discover(repo)
    inbound = dict(
        candidate, caller_file="b", caller_quote="define service", callee_file="src/a", callee_quote="call service"
    )
    peer = dict(inbound, class_id="arch-ownership")
    reverse = dict(candidate, class_id="arch-ownership")
    checked = validate(repo, {"candidates": [inbound, candidate, peer, reverse], "not_reviewed": []})
    assert checked["candidates"] == [inbound, candidate, peer, peer]


def test_validate_tracks_shard_not_reviewed(repo, candidate):
    for index in range(21):
        (repo / f"src/file{index}").touch()
    scope = discover(repo, "--budget", "21")
    missing = [{"path": scope["selected_files"][i], "reason": "failed twice"} for i in (1, 20)]
    first = {"candidates": [candidate], "not_reviewed": missing[:1]}
    last = {"candidates": [], "not_reviewed": missing[1:]}
    result = validate(repo, first, last, shards=scope["shards"])
    assert result["not_reviewed"] == missing
    assert result["candidates"] == [candidate]
    assert result["omitted_by_budget_count"] == 1
    validate(repo, last, shards=scope["shards"][:1], status=1)
    validate(repo, first, shards=scope["shards"], status=1)
    validate(repo, dict(first, not_reviewed=[{"path": "src/a", "reason": " "}]), status=1)


def test_validate_malformed_candidates_exits_nonzero(repo):
    discover(repo)
    for value in ["{", [], {}, {"not_reviewed": []}, {"candidates": []}, {"candidates": [], "not_reviewed": None}]:
        validate(repo, value, status=1)
    validate(repo, {"candidates": [], "not_reviewed": []}, "{", status=1)
    assert not (repo.parent / "arch-anchor-checked.json").exists()


def summarize(root, verified, status=0, out="arch-findings.json"):
    run = root.parent
    path = run / "arch-verified.json"
    path.write_text(json.dumps(verified))
    command = ["summarize", "--scope", str(run / "arch-scope.json"), "--verified", str(path), "--out", str(run / out)]
    assert audit.main(command) == status
    return {} if status else json.loads((run / out).read_text())


def test_summarize_renders_observable_counts_rule_provenance_and_card_payloads(repo, candidate):
    (repo / "ARCHITECTURE.md").write_text("Use the public interface.\n")
    (repo / "src/a").write_text("call service\n" * 4)
    discover(repo)
    rule = {"kind": "documented", "file": "ARCHITECTURE.md", "line": 1, "quote": "public interface"}
    peer = dict(candidate, class_id="arch-ownership")
    reverse = dict(
        peer, caller_file="b", caller_quote="define service", callee_file="src/a", callee_quote="call service"
    )
    verified = {
        "candidates": [
            peer,
            reverse,
            dict(candidate, class_id="arch-dependency", clear=True),
            candidate,
            dict(candidate, caller_file="./src/a", rule_source=rule),
            *(dict(candidate, caller_line=i) for i in range(2, 5)),
        ],
        "dropped": [],
        "not_reviewed": [],
        "omitted_by_budget_count": 0,
    }
    findings = summarize(repo, verified)
    layer, dependency, ownership = findings["classes"]
    items = [
        f"{i}. src/a:{i} -> b:1 | entry to service | currently direct call -> target use the interface"
        for i in range(1, 5)
    ]
    assert layer == {
        "class_id": "arch-layer",
        "count": 4,
        "rule_sources": [rule],
        "recommended": 1,
        "hotspots": items[:3],
        "list": items,
    }
    assert dependency["class_id"] == "arch-dependency"
    assert dependency["count"] == dependency["recommended"] == 1
    assert ownership["class_id"] == "arch-ownership"
    assert ownership["count"] == 1
    assert ownership["list"][0].startswith("1. b:1 -> src/a:1 |")
    assert dependency["rule_sources"] == ownership["rule_sources"] == [{"kind": "inferred"}]
    assert ownership["recommended"] == 2
    assert verify(repo) == 0


def test_summarize_empty_survivors_reports_zero(repo, candidate):
    (repo / "src/skipped").touch()
    (repo / "src/z").touch()
    (repo / "unrelated").write_text("define service\n")
    discover(repo, "--budget", "2")
    skipped = [{"path": "src/skipped", "reason": "unread"}]
    false_edge = dict(candidate, callee_file="unrelated")
    checked = validate(repo, {"candidates": [false_edge, dict(candidate, caller_line=0)], "not_reviewed": skipped})
    checked["dropped"].append({"candidate": checked["candidates"].pop(), "reason": "Different binding"})
    assert summarize(repo, checked) == {
        "classes": [],
        "dropped": checked["dropped"],
        "not_reviewed": skipped,
        "omitted_by_budget_count": 1,
    }


def test_summarize_rejects_unusable_evidence_or_checkout_output(repo, candidate):
    discover(repo)
    checked = validate(repo, {"candidates": [candidate], "not_reviewed": []})
    summarize(repo, checked, status=1, out="repo/b")
    assert (repo / "b").read_text() == "define service\n"
    summarize(repo, dict(checked, candidates={}), status=1)
    (repo / "b").write_text("changed\n")
    summarize(repo, checked, status=1)
    assert not (repo.parent / "arch-findings.json").exists()
