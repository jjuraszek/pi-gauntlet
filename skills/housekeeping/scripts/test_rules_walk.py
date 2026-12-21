import json
import os
import subprocess
import sys
from pathlib import Path

import pytest


def walk(root: Path, *args: str) -> subprocess.CompletedProcess[str]:
    adapter = Path(__file__).with_name("rules_walk.py")
    assert adapter.is_file()
    return subprocess.run([sys.executable, adapter, "--root", root, *args], capture_output=True, text=True)


def test_selected_sources(tmp_path: Path):
    app = "app with\nspaces"
    for name, text in {
        "REVIEW.md": "[review](review-guide.md)",
        "review-guide.md": "",
        "AGENTS.md": "[missing](missing.md)",
        "ARCHITECTURE.md": "[root](root.md)",
        "root.md": "[second](ignored.md)",
        "README.md": "plain.md `code.md`",
        "plain.md": "",
        "code.md": "",
        f"{app}/CLAUDE.md": "[excluded](review-baseline.md)",
        f"{app}/review-baseline.md": "",
        f"{app}/ARCHITECTURE.md": "[local](local.md)",
        f"{app}/local.md": "",
        "pkg/AGENTS.md": "",
        "pkg/ARCHITECTURE.md": "",
        ".pi/gauntlet.md": "",
    }.items():
        path = tmp_path / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text)
    selection = tmp_path / "selected-paths.json"
    file, spec = f"{app}/file", "pkg/doc/specs/new.md"
    selection.write_text(json.dumps({"files": [file], "specs": [spec]}))
    for args in [("--selection-json", str(selection)), ("--path", file, "--path", spec)]:
        result = walk(tmp_path, *args)
        assert result.returncode == 0, result.stderr
        data = json.loads(result.stdout)
        sources = data.pop("sources")
        assert data == {"mode": "checkout", "rev": None, "pathsUnresolved": False, "missing": ["missing.md"]}
        assert [item["tier"] for item in sources] == [2, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 5, 6]
        assert {item["path"]: item["kind"] for item in sources} == {
            "REVIEW.md": "review",
            "AGENTS.md": "agents",
            f"{app}/CLAUDE.md": "agents",
            "pkg/AGENTS.md": "agents",
            "ARCHITECTURE.md": "architecture",
            f"{app}/ARCHITECTURE.md": "architecture",
            "pkg/ARCHITECTURE.md": "architecture",
            "README.md": "readme",
            "root.md": "link",
            f"{app}/local.md": "link",
            "review-guide.md": "link",
            "plain.md": "link",
            "code.md": "link",
            ".pi/gauntlet.md": "overrides",
        }


def test_specs_only_at_merge_base(tmp_path: Path, monkeypatch: pytest.MonkeyPatch):
    monkeypatch.setenv("GIT_CONFIG_GLOBAL", os.devnull)
    monkeypatch.setenv("GIT_CONFIG_NOSYSTEM", "1")

    def git(*args: str) -> str:
        return subprocess.check_output(
            ["git", "-c", "user.name=test", "-c", "user.email=test@example.test", *args], cwd=tmp_path, text=True
        ).strip()

    pkg = tmp_path / "pkg"
    pkg.mkdir()
    (pkg / "ARCHITECTURE.md").symlink_to("design.md")
    (pkg / "design.md").write_text("[path skips](skips.md)")
    (pkg / "skips.md").touch()
    git("init", "-q")
    git("add", ".")
    git("commit", "-qm", "Base")
    rev = git("rev-parse", "HEAD")
    (pkg / "design.md").unlink()
    (pkg / "AGENTS.md").touch()
    selection = tmp_path / "selected-paths.json"
    selection.write_text(json.dumps({"files": [], "specs": ["pkg/doc/specs/new.md"]}))
    result = walk(tmp_path, "--selection-json", str(selection), "--rev", rev)
    assert result.returncode == 0, result.stderr
    assert json.loads(result.stdout) == {
        "mode": "rev",
        "rev": rev,
        "sources": [
            {"tier": 4, "kind": "architecture", "path": "pkg/design.md"},
            {"tier": 5, "kind": "link", "path": "pkg/skips.md"},
        ],
        "pathsUnresolved": False,
        "missing": [],
    }


def test_empty_selection(tmp_path: Path):
    selection = tmp_path / "selected-paths.json"
    selection.write_text('{"files": [], "specs": []}')
    result = walk(tmp_path, "--selection-json", str(selection))
    assert result.returncode == 0, result.stderr
    assert json.loads(result.stdout) == {
        "mode": "checkout",
        "rev": None,
        "sources": [],
        "pathsUnresolved": True,
        "missing": [],
    }


@pytest.mark.parametrize(
    "selection",
    [
        None,
        "{",
        "[]",
        '{"files": []}',
        '{"files": {}, "specs": []}',
        '{"files": [null], "specs": []}',
        '{"files": ["a"], "specs": ["dir/../../outside"]}',
        '{"files": ["/outside"], "specs": []}',
    ],
)
def test_invalid_selection(tmp_path: Path, selection: str | None):
    path = tmp_path / "selected-paths.json"
    if selection is not None:
        path.write_text(selection)
    result = walk(tmp_path, "--selection-json", str(path))
    assert result.returncode != 0
    assert "--selection-json" in result.stderr
    assert not result.stdout


@pytest.mark.parametrize("args", [("--path", "../outside"), ("--path", "/outside"), ("--rev", "invalid")])
def test_invalid_args(tmp_path: Path, args: tuple[str, str]):
    result = walk(tmp_path, "--path", "file", *args)
    assert result.returncode != 0
    assert result.stderr.strip()
    assert not result.stdout


@pytest.mark.parametrize("failure", ["missing", "nonzero", "truncated"])
def test_adapter_failures(tmp_path: Path, monkeypatch: pytest.MonkeyPatch, failure: str):
    monkeypatch.setenv("PATH", str(tmp_path))
    if failure != "missing":
        node = tmp_path / "node"
        output = '{"mode":"checkout","rev":null,"entries":[],"missing":[],"pathsUnresolved":false}'
        script = f"echo '{output}'\nexit 1" if failure == "nonzero" else f"echo '{output[:-1]}'"
        node.write_text(f"#!/bin/sh\n{script}\n")
        node.chmod(0o755)
    result = walk(tmp_path, "--path", "file")
    assert result.returncode != 0
    assert result.stderr.strip()
    assert not result.stdout
