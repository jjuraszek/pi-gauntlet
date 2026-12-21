import subprocess
import sys
from pathlib import Path

import pytest


def walk(root: Path, *args: str) -> subprocess.CompletedProcess[str]:
    adapter = Path(__file__).with_name("rules_walk.py")
    assert adapter.is_file()
    return subprocess.run([sys.executable, adapter, "--root", root, *args], capture_output=True, text=True)


def test_audit_rules(tmp_path: Path):
    for name, text in {
        "AGENTS.md": "[review](REVIEW.md)",
        "CLAUDE.md": "",
        "ARCHITECTURE.md": "[guide](guide.md#section)",
        "guide.md": "[second hop](ignored.md)",
        "REVIEW.md": "[policy](policy.md) [excluded](alias.md)",
        "policy.md": "",
        "gauntlet.md": "",
        "web app/AGENTS.md": "[missing](missing.md)",
        "web app/CLAUDE.md": "[excluded](review-baseline.md)",
        "web app/ARCHITECTURE.md": "[local](local.md)",
        "web app/local.md": "",
        "web app/review-baseline.md": "[excluded](ignored.md)",
        "tests/ARCHITECTURE.md": "",
    }.items():
        path = tmp_path / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text)
    (tmp_path / "alias.md").symlink_to("web app/review-baseline.md")
    result = walk(tmp_path, "--path", "web app/file", "--path", "tests/future")
    assert result.returncode == 0, result.stderr
    lines = result.stdout.splitlines()
    assert lines[-1] == "Missing: web app/missing.md"
    assert sorted(lines[:-1]) == [
        "Rule: AGENTS.md",
        "Rule: ARCHITECTURE.md",
        "Rule: CLAUDE.md",
        "Rule: REVIEW.md",
        "Rule: guide.md",
        "Rule: policy.md",
        "Rule: tests/ARCHITECTURE.md",
        "Rule: web app/AGENTS.md",
        "Rule: web app/ARCHITECTURE.md",
        "Rule: web app/CLAUDE.md",
        "Rule: web app/local.md",
    ]


@pytest.mark.parametrize("excluded_review", [False, True])
def test_no_rules(tmp_path: Path, excluded_review: bool):
    if excluded_review:
        (tmp_path / "review-baseline.md").write_text("[excluded](ignored.md)")
        (tmp_path / "REVIEW.md").symlink_to("review-baseline.md")
    result = walk(tmp_path)
    assert result.returncode == 0, result.stderr
    assert result.stdout == "Rule: none\n"


@pytest.mark.parametrize("path", ["", "/outside", "web/../../outside"])
def test_invalid_inputs(tmp_path: Path, path: str):
    (tmp_path / "AGENTS.md").touch()
    result = walk(tmp_path, "--path", "file", "--path", path)
    assert result.returncode != 0
    assert "--path" in result.stderr
    assert not result.stdout


@pytest.mark.parametrize("failure", ["missing", "nonzero", "truncated"])
def test_adapter_failures(tmp_path: Path, monkeypatch: pytest.MonkeyPatch, failure: str):
    monkeypatch.setenv("PATH", str(tmp_path))
    if failure != "missing":
        node = tmp_path / "node"
        output = '{"rules": ["AGENTS.md"], "review": null, "missing": []}'
        script = f"echo '{output}'\nexit 1" if failure == "nonzero" else f"echo '{output[:-1]}'"
        node.write_text(f"#!/bin/sh\n{script}\n")
        node.chmod(0o755)
    result = walk(tmp_path)
    assert result.returncode != 0
    assert result.stderr.strip()
    assert not result.stdout
