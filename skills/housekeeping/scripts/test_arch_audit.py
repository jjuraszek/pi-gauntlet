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


def test_discover_missing_rules_walk_exits_nonzero(repo, capsys):
    walker = repo.parent / "bad.mjs"
    for script in (None, "process.exit(1)", "console.log('not JSON')", "console.log('{}')"):
        if script:
            walker.write_text(script)
        discover(repo, walker=walker, status=1)
        assert "rules-walk" in capsys.readouterr().err
