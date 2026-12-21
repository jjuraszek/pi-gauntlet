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


@pytest.mark.parametrize("overrides", [None, "gauntlet.md"])
def test_root_only(tmp_path: Path, overrides: str | None):
    if overrides:
        (tmp_path / overrides).touch()
    result = walk(tmp_path)
    assert result.returncode == 0, result.stderr
    assert result.stdout.splitlines() == [f"Rules: {overrides or 'none'}", "Unresolved: true"]


@pytest.mark.parametrize("args", [("--path", "/outside"), ("--path", "web/../../outside"), ("--base-sha", "bad")])
def test_invalid_inputs(tmp_path: Path, args: tuple[str, str]):
    (tmp_path / "AGENTS.md").touch()
    result = walk(tmp_path, "--path", "file", *args)
    assert result.returncode != 0
    assert result.stderr.strip()
    assert not result.stdout
