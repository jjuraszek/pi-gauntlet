import json
import subprocess
import unittest
from contextlib import redirect_stderr, redirect_stdout
from io import StringIO
from unittest.mock import patch

import prior_delivery

OID = "a" * 40
TIP = "b" * 40
BASE = {"commit": {"sha": TIP}}
MERGED = {"state": "MERGED", "mergeCommit": {"oid": OID}}


class PriorDelivery(unittest.TestCase):
    def check(self, ref: str, responses: list, reason: str = "") -> list[list[str]]:
        commands: list[list[str]] = []

        def run(command, **kwargs):
            commands.append(command)
            response = responses.pop(0)
            code = response if isinstance(response, int) else 0
            output = response if isinstance(response, str) else json.dumps(response)
            return subprocess.CompletedProcess(command, code, output, "lookup failed" if code else "")

        out, err = StringIO(), StringIO()
        with (
            patch("subprocess.run", run),
            patch("shutil.which", return_value="tool"),
            redirect_stdout(out),
            redirect_stderr(err),
        ):
            status = prior_delivery.main(["base/project", "release/x", ".", ref])
        self.assertEqual(status, int(bool(reason)), err.getvalue())
        self.assertEqual(json.loads(out.getvalue())["prior_verified"], not reason)
        self.assertIn(reason, err.getvalue())
        self.assertFalse(responses)
        return commands

    def test_local_ancestor(self):
        for ref, repo in [("#3", "base/project"), ("fork/project#3", "fork/project")]:
            calls = self.check(ref, [MERGED, BASE, 0])
            self.assertEqual(calls[0], ["gh", "pr", "view", "3", "-R", repo, "--json", "state,mergeCommit"])
            self.assertEqual(calls[1][-1], "repos/base/project/branches/release%2Fx")
            self.assertEqual(calls[2][-4:], ["merge-base", "--is-ancestor", OID, TIP])

    def test_remote_comparison_uses_assessed_base(self):
        for comparison, reason in [
            ({"ahead_by": 0, "status": "behind"}, ""),
            ({"ahead_by": 0, "status": "identical"}, ""),
            ({"ahead_by": 1, "status": "diverged"}, "not an ancestor"),
            ({"status": "behind"}, "incomplete"),
        ]:
            calls = self.check("https://github.com/fork/project/pull/3", [MERGED, BASE, 128, comparison], reason)
            self.assertIn("fork/project", calls[0])
            self.assertEqual(calls[-1][-1], f"repos/base/project/compare/release%2Fx...{OID}")

    def test_short_sha(self):
        calls = self.check(OID[:7], [BASE, OID, 0])
        self.assertEqual(calls[-1][-2:], [OID, TIP])
        self.check(OID[:7], [BASE, "", {"ahead_by": 0, "status": "identical"}])

    def test_fail_closed(self):
        for ref, responses, reason in [
            ("#3 #4", [], "invalid"),
            ("#3", [1], "lookup failed"),
            ("#3", ["{"], "unreadable"),
            ("#3", [{"state": "OPEN"}], "unmerged"),
            ("#3", [{"state": "CLOSED"}], "unmerged"),
            ("#3", [{"state": "MERGED", "mergeCommit": None}], "merge commit"),
            ("abcdef0", [{}], "base tip"),
            (OID, [BASE, 1, "false"], "not an ancestor"),
            (OID, [BASE, 1, "true", 1], "lookup failed"),
        ]:
            with self.subTest(ref=ref, reason=reason):
                self.check(ref, responses, reason)
