import os
import subprocess
import sys
from pathlib import Path

import pytest


def walk(root: Path, *args: str) -> subprocess.CompletedProcess[str]:
    adapter = Path(__file__).with_name("rules_walk.py")
    assert adapter.is_file()
    return subprocess.run(
        [sys.executable, adapter, "--root", root, *args],
        capture_output=True,
        text=True,
    )


def test_hotfix_rules(tmp_path: Path, monkeypatch: pytest.MonkeyPatch):
    monkeypatch.setenv("GIT_CONFIG_GLOBAL", os.devnull)
    monkeypatch.setenv("GIT_CONFIG_NOSYSTEM", "1")

    def git(*args: str) -> str:
        return subprocess.check_output(
            ["git", "-c", "user.name=test", "-c", "user.email=test@example.test", *args], cwd=tmp_path, text=True
        ).strip()

    for name, text in {
        "AGENTS.md": "[review](REVIEW.md) [overrides](.pi/gauntlet.md)",
        "CLAUDE.md": "",
        "ARCHITECTURE.md": "[guide](guide.md)",
        "guide.md": "[second hop](ignored.md)",
        "REVIEW.md": "[rubric](ignored.md)",
        ".pi/gauntlet.md": "",
        "web/AGENTS.md": "[baseline](review-baseline.md)",
        "web/CLAUDE.md": "[missing](missing.md)",
        "web/ARCHITECTURE.md": "[local](local.md)",
        "web/local.md": "",
        "web/review-baseline.md": "",
        "tests/ARCHITECTURE.md": "",
    }.items():
        path = tmp_path / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text)
    git("init", "-q")
    git("add", ".")
    git("commit", "-qm", "Base")
    base = git("rev-parse", "HEAD")
    (tmp_path / "tests/regression.py").touch()
    git("add", ".")
    git("commit", "-qm", "Retain regression test")

    result = walk(tmp_path, "--path", "web/package.json", "--path", "package-lock.json", "--base-sha", base)
    assert result.returncode == 0, result.stderr
    lines = result.stdout.splitlines()
    assert lines[-1] == "Missing: web/missing.md"
    assert sorted(lines[:-1]) == [
        "Rules: .pi/gauntlet.md",
        "Rules: AGENTS.md",
        "Rules: ARCHITECTURE.md",
        "Rules: CLAUDE.md",
        "Rules: guide.md",
        "Rules: tests/ARCHITECTURE.md",
        "Rules: web/AGENTS.md",
        "Rules: web/ARCHITECTURE.md",
        "Rules: web/CLAUDE.md",
        "Rules: web/local.md",
    ]


@pytest.mark.parametrize("target", [None, "gauntlet.md", "REVIEW.md", "review-baseline.md"])
def test_root_only(tmp_path: Path, target: str | None):
    if target:
        (tmp_path / target).touch()
        if target != "gauntlet.md":
            (tmp_path / "gauntlet.md").symlink_to(target)
    result = walk(tmp_path)
    assert result.returncode == 0, result.stderr
    assert result.stdout.splitlines() == [
        "Rules: gauntlet.md" if target == "gauntlet.md" else "Rules: none",
        "Unresolved: true",
    ]


@pytest.mark.parametrize(
    "args", [("--path", "/outside"), ("--path", "web/../../outside"), ("--base-sha", ""), ("--base-sha", "deadbeef")]
)
def test_invalid_inputs(tmp_path: Path, args: tuple[str, str]):
    (tmp_path / "AGENTS.md").touch()
    result = walk(tmp_path, "--path", "file", *args)
    assert result.returncode != 0
    assert result.stderr.strip()
    assert not result.stdout


@pytest.mark.parametrize("truncated", [False, True])
def test_missing_node_or_truncated_output(tmp_path: Path, monkeypatch: pytest.MonkeyPatch, truncated: bool):
    monkeypatch.setenv("PATH", str(tmp_path))
    if truncated:
        node = tmp_path / "node"
        node.write_text('#!/bin/sh\necho \'{"rules": ["AGENTS.md"]\'\n')
        node.chmod(0o755)
    result = walk(tmp_path)
    assert result.returncode != 0
    assert result.stderr.strip()
    assert not result.stdout
