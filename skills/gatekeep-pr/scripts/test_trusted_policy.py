import json
import os
import subprocess
import sys
from pathlib import Path

import pytest

SCRIPT = Path(__file__).with_name("trusted_policy.py")


@pytest.fixture
def repo(tmp_path, monkeypatch):
    monkeypatch.setenv("GIT_CONFIG_NOSYSTEM", "1")
    monkeypatch.setenv("GIT_CONFIG_GLOBAL", os.devnull)
    git(tmp_path, "init", "-q", "-b", "main")
    git(tmp_path, "config", "user.name", "test")
    git(tmp_path, "config", "user.email", "test@example.test")
    return tmp_path


def git(repo, *args):
    return subprocess.check_output(["git", "-C", repo, *args], text=True).strip()


def commit(repo, files):
    for name, text in files.items():
        path = repo / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(text if isinstance(text, bytes) else text.encode())
    git(repo, "add", ".")
    git(repo, "commit", "-qm", "fixture")
    return git(repo, "rev-parse", "HEAD")


def build(repo, *args, role="review", base="HEAD", mb="HEAD", error=None):
    result = subprocess.run(
        [
            sys.executable,
            SCRIPT,
            "build",
            "--role",
            role,
            "--worktree",
            repo,
            "--base-ref",
            base,
            "--merge-base",
            mb,
            "--head",
            "HEAD",
            *args,
        ],
        cwd=repo.parent,
        capture_output=True,
        check=False,
    )
    if error:
        assert result.returncode and error in result.stderr.decode(), result.stderr
        assert not result.stdout
    else:
        assert result.returncode == 0, result.stderr
    return result.stdout.decode()


def examined_dirs(bundle):
    return json.loads(bundle.split("\nexamined_dirs: ", 1)[1].split("\n", 1)[0])


def sections(bundle):
    lines = bundle.split("\n")
    result = {}
    for line in lines:
        if not line.startswith("source_index: "):
            continue
        fields = dict(field.split(": ", 1) for field in line.removeprefix("source_index: ").split("\t"))
        start, end = int(fields["start_line"]), int(fields["end_line"])
        labels = line.removeprefix("source_index: ").split("\tbytes:")[0]
        assert lines[start - 2] == f"section_begin: {labels}"
        assert lines[end] == f"section_end: {labels}"
        content = "\n".join(lines[start - 1 : end]) + "\n"
        size = int(fields["bytes"])
        assert len(content.encode()) - size in (0, 1)
        path = json.loads(fields["path"])
        assert path not in result
        result[path] = fields, content.encode()[:size].decode()
    return result


def test_pinned_roles_and_index(repo):
    (repo / "REVIEW.md").symlink_to("docs/rubric.md")
    (repo / "gauntlet.md").symlink_to("docs/override.md")
    mb = commit(repo, {"docs/rubric.md": "merge rubric", "docs/override.md": "merge overrides"})
    (repo / "web").mkdir()
    (repo / "web/ARCHITECTURE.md").symlink_to("../docs/boundaries.md")
    (repo / "web/CLAUDE.md").symlink_to("AGENTS.md")
    base = commit(
        repo,
        {
            "docs/rubric.md": "tip rubric",
            "docs/override.md": "tip overrides",
            "AGENTS.md": "[links](rules.md) [skip](docs/rubric.md) [tip](docs/override.md) [absent](missing.md)",
            "rules.md": "one hop\n[more](two.md)",
            "two.md": "second hop",
            "web/AGENTS.md": "[baseline](review-baseline.md) [blocked](../../escape.md)",
            "web/review-baseline.md": "linked baseline",
            "docs/boundaries.md": "trusted boundaries\r\n",
            "web/src/CLAUDE.md": "nested guide",
            "web/src/ARCHITECTURE.md": "ancestor rule",
            "other/AGENTS.md": "out of scope",
        },
    )
    git(repo, "update-ref", "refs/remotes/origin/main", base)
    pin = git(repo, "rev-parse", "origin/main")
    head = commit(
        repo,
        dict.fromkeys(
            (
                "AGENTS.md",
                "web/src/new/AGENTS.md",
                "web/src/new/file",
                "docs/boundaries.md",
                "docs/rubric.md",
                "docs/override.md",
            ),
            "head policy",
        ),
    )
    git(repo, "update-ref", "refs/remotes/origin/main", head)
    (repo / "web/AGENTS.md").write_text("uncommitted policy")
    for role in ("review", "repair"):
        bundle = build(repo / "web", role=role, base=pin, mb=mb)
        assert bundle == build(repo, role=role, base=pin, mb=mb)
        for key, value in {
            "role": role,
            "worktree_root": str(repo.resolve()),
            "base_ref": pin,
            "base_sha": base,
            "merge_base_sha": mb,
            "head_sha": head,
        }.items():
            assert f"{key}: {value}\n" in bundle
        for absent in (
            "head policy",
            "tip rubric",
            "tip overrides",
            "uncommitted policy",
            "second hop",
            "out of scope",
        ):
            assert absent not in bundle
        for omitted in ("missing.md", "../../escape.md", "reserved for merge-base overrides"):
            assert any(omitted in line for line in bundle.splitlines() if line.startswith("omission: "))
        assert "precedence: " in bundle
        data = sections(bundle)
        fields, content = data["docs/boundaries.md"]
        assert content == "trusted boundaries\r\n"
        assert fields["kind"] == "guide" and fields["revision"] == base
        assert json.loads(fields["governing_dirs"]) == ["web"]
        assert data["rules.md"][0]["kind"] == "linked"
        assert "web/src/CLAUDE.md" in data and "web/AGENTS.md" in data
        assert data["web/src/ARCHITECTURE.md"][1] == "ancestor rule"
        kinds = [fields["kind"] for fields, _ in data.values()]
        assert kinds == sorted(kinds, key=["role_policy", "guide", "linked"].index)
        if role == "review":
            assert list(data)[:2] == ["review-baseline.md", "docs/rubric.md"]
            assert data["review-baseline.md"][1] == (SCRIPT.parent.parent / "review-baseline.md").read_text()
            assert data["docs/rubric.md"][0]["revision"] == mb and data["docs/rubric.md"][1] == "merge rubric"
            assert "merge overrides" not in bundle
        else:
            assert next(iter(data)) == "docs/override.md" and data["docs/override.md"][1] == "merge overrides"
            assert "excluded by repair role" in bundle
            assert "linked baseline" not in bundle and "merge rubric" not in bundle
            assert "review-baseline.md" not in data and "docs/rubric.md" not in data


def test_net_rename_and_large_guide(repo):
    dest = "caf\u00e9"
    large = "z" * 25 + "\n"
    base = commit(
        repo,
        {
            "AGENTS.md": large * 2100,
            "old/AGENTS.md": "source",
            "old/file": "move",
            f"{dest}/ARCHITECTURE.md": "destination \u00e9",
        },
    )
    git(repo, "mv", "old/file", f"{dest}/file")
    commit(repo, {})
    bundle = build(repo, base=base)
    data = sections(bundle)
    assert data["old/AGENTS.md"][1] == "source"
    fields, content = data[f"{dest}/ARCHITECTURE.md"]
    assert content == "destination \u00e9" and int(fields["start_line"]) > 2000
    assert bundle.index("destination") > 50 * 1024


def test_ranges_and_first_edit_targets(repo):
    names = ["prior", "replay", "restored", "resolved", "inline", "target", "tests"]
    base = commit(repo, {f"{name}/AGENTS.md": name for name in names} | {"AGENTS.md": "root"})
    prior = commit(repo, {"prior/a": "x"})
    boundary = commit(repo, {"restored/b": "x"})
    git(repo, "rm", "restored/b")
    restored = commit(repo, {})
    replay = commit(repo, {"replay/c": "x"})
    git(repo, "checkout", "-q", "-b", "resolved", base)
    for role in ("review", "repair"):
        bundle = build(repo, role=role)
        assert "role_policy_absent:" in bundle
        assert examined_dirs(bundle) == ["."]
        assert [p for p in sections(bundle) if p.endswith("AGENTS.md")] == ["AGENTS.md"]
    for args, expected in [
        (["--delta-range", f"{base}...{prior}", "--delta-range", f"{boundary}..{restored}"], ["prior", "restored"]),
        (
            ["--delta-range", "HEAD..HEAD", "--delta-range", f"{restored}...{replay}", "--extra-path", "resolved/x"],
            ["replay", "resolved"],
        ),
        (["--extra-path", "inline/comment"], ["inline"]),
    ]:
        bundle = build(repo, *args)
        assert examined_dirs(bundle) == [".", *expected]
        assert set(sections(bundle)) == {
            "AGENTS.md",
            "review-baseline.md",
            *(f"{d}/AGENTS.md" for d in expected),
        }
    first = sections(build(repo, "--extra-path", "./target/file", "--extra-path", "tests/case", role="repair"))
    assert set(first) == {"AGENTS.md", "target/AGENTS.md", "tests/AGENTS.md"}
    commit(repo, {"target/file": "edit"})
    second = sections(build(repo, "--extra-path", "tests/case", role="repair", base=base, mb=base))
    assert set(second) == set(first)


def test_examined_dirs_with_only_root_policy(repo):
    base = commit(repo, {"AGENTS.md": "root", "app/sibling/file": "unchanged"})
    head = commit(repo, {"app/new/src/file": "edit", "app,other/line\nbreak/file": "edit"})
    bundle = build(repo, "--extra-path", "./app/new/test", role="repair", base=base, mb=base)
    assert f"head_sha: {head}\nexamined_dirs: " in bundle
    assert examined_dirs(bundle) == [".", "app", "app,other", "app,other/line\nbreak", "app/new", "app/new/src"]
    data = sections(bundle)
    assert list(data) == ["AGENTS.md"]
    assert json.loads(data["AGENTS.md"][0]["governing_dirs"]) == ["."]


def test_failures_return_no_bundle(repo):
    (repo / "CLAUDE.md").symlink_to("AGENTS.md")
    base = commit(repo, {"AGENTS.md": "root"})
    walker = repo / "fake.mjs"
    for flag, value, hint in [
        ("--rules-walk", walker, "fake.mjs"),
        ("--baseline", repo / "absent", "absent"),
        ("--head", "missing-ref", "missing-ref"),
        ("--delta-range", "HEAD..bad-ref", "bad-ref"),
        ("--delta-range", "HEAD", "range"),
        ("--extra-path", "../outside", "path"),
        ("--worktree", repo / "bad-root", "bad-root"),
        ("--format", "json", "--format"),
    ]:
        build(repo, flag, value, error=hint)
    for program, hint in [
        ("console.error('walker stopped'); process.exit(1)", "walker stopped"),
        ("console.error('walker output truncated'); console.log('{')", "walker output truncated"),
        ("console.log('{}')", "walker"),
        (
            "console.log(JSON.stringify({rev: process.argv[5], entries: [], missing: [], overrides: null, review: 'CLAUDE.md'}))",
            "120000",
        ),
    ]:
        walker.write_text(program)
        build(repo, "--rules-walk", walker, error=hint)
    git(repo, "checkout", "-qb", "topic")
    commit(repo, {"file": "edit"})
    git(repo, "checkout", "-q", "main")
    bad_tip = commit(repo, {"ARCHITECTURE.md": b"\xff"})
    git(repo, "rebase", "main", "topic")
    build(repo, base=bad_tip, mb=base, error="ARCHITECTURE.md")
