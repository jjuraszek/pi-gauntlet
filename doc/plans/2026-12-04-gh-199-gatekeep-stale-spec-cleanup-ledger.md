# Ledger - loop engine
**Spec:** `doc/specs/2026-12-04-gh-199-gatekeep-stale-spec-cleanup.md`
base: 7a2b0b5ba790f52bec1dc7197406e2cb318dceaf
verification: npm test
checks: commands
iterations: 14
allowance: 10
returned: 8 | home | a5ce7fcbcd786c40fbb771531168823fa73792fa

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 2 | timeout -k 30 10 python3 -c 'assert [c["facts"]["finding"]["after"] for c in __import__("json").load(open("eval/gatekeep-pr/results/stale-spec-finding/candidate.json"))["judge"].values()] == ["holds", "holds"]'; both gate outputs named export-jobs.md, Queueing exports and the removal of the mail queue; reused the committed stale-spec-finding and mail-queue-export replays |
| 2 | done | 2 | timeout -k 30 10 python3 -c 'assert all([cell["facts"][fact]["after"] for cell in __import__("json").load(open(f"eval/{case}/candidate.json"))["judge"].values()] == ["holds", "holds"] for case, fact in [("stale-spec-judge/results/no-statement-holds", "full-scope"), ("gatekeep-pr/results/stale-spec-finding", "whole-spec")])'; both judge outputs returned fully for signals.md; both gate reports called the whole spec replaced and proposed deleting it |
| 3 | done | 2 | timeout -k 30 10 python3 -c 'assert [cell["facts"].get("trusted-refresh", {}).get("after") for cell in __import__("json").load(open("eval/gatekeep-pr/results/stale-spec-finding/candidate.json"))["judge"].values()] == ["holds", "holds"]'; both gate outputs searched doc/specs and handbook/specs at a51c0de with a run-local cache and merge-base limit 7; reused the committed stale-spec-finding replay and the 45 passing index tests |
| 4 | done | 0 | timeout -k 30 180 node --test bin/gauntlet-spec-index.test.mjs; 44 passed, 0 failed; includes adjacent-phrase matching and warm searches without opening spec files |
| 5 | done | 2 | timeout -k 30 10 node eval/stale-spec-judge/check-sample.mjs pr-body-replaced-stale; all four facts hold in both saved replies; ParcelRouter was the only phrase and doc/specs/dispatch.md the only candidate |
| 6 | done | 2 | timeout -k 30 10 python3 -c 'assert all(__import__("subprocess").run(["node", "eval/stale-spec-judge/check-sample.mjs", case]).returncode == 0 for case in ("pr-body-rename-still-true", "pr-body-replaced-stale", "contract-none")) and [c["facts"]["contract-ladder"]["after"] for c in __import__("json").load(open("eval/gatekeep-pr/results/stale-spec-finding/candidate.json"))["judge"].values()] == ["holds", "holds"]'; both models judged the rename still true and the replacement stale for the same diff; both cited the diff for the no-contract case; both gate replies chose the right contract and successor in all five cases |
| 7 | done | 1 | timeout -k 30 10 python3 -c 'assert all(__import__("subprocess").run(["node", "eval/stale-spec-judge/check-sample.mjs", case]).returncode == 0 for case in ("pr-marked-partial", "candidate-owned-marks")) and all([c["facts"][fact]["after"] for c in __import__("json").load(open("eval/gatekeep-pr/results/stale-spec-left-in-place/candidate.json"))["judge"].values()] == ["holds", "holds"] for fact in ("new-full-mark", "keep-full-mark", "old-or-outside", "settled"))'; both judge replies reported only the uncovered Alarm section; both gate replies proposed deleting the newly fully marked spec without spending a judge slot and skipped it under keep-and-mark |
| 8 | done | 2 | timeout -k 30 10 python3 -c 'assert __import__("subprocess").run(["node", "eval/stale-spec-judge/check-sample.mjs", "name-match-still-true"]).returncode == 0 and [c["facts"].get("still-true", {}).get("after") for c in __import__("json").load(open("eval/gatekeep-pr/results/stale-spec-finding/candidate.json"))["judge"].values()] == ["holds", "holds"]'; both judge replies kept the snapshot design despite the removed cursor; both gate reports omitted the offline reader and proposed no change to it |
| 9 | open | 0 | |
| 10 | open | 0 | |
| 11 | open | 0 | |
| 12 | open | 0 | |
| 13 | open | 0 | |
| 14 | open | 0 | timeout -k 30 10 python3 -c 'assert all(any("staleSpecLimit" in s and "20" in s and "delet" in s.lower() and "REVIEW.md" in s for s in open(f).read().split("\n## ")) for f in ("README.md", "skills/gatekeep-pr/review-baseline.md"))'; assertion failed: the shipped review rules do not describe stale specs or the candidate limit |

## Decisions
row 0 done | seeded 2 rows, closed 1 on baseline | row 1
row 1 failed | Added the gate's stale-spec finding rule and replay fixture; the mail-queue judge passed, but the new gate fixture was not yet committed for a paid replay. | Run only the committed gatekeep-pr stale-spec-finding sample and check its saved findings; reuse the mail-queue-export results.
row 1 done | Both gate replays named the export spec, its Queueing exports section and the change from the mail queue to the job runner. | Reuse the stale-spec-finding results for the finding; one replay changed the proposed mark's scope wording, so they do not prove exact fixes.
row 2 failed | Both judge outputs classified the signals spec as fully replaced; the gate fixture now asks for its finding and deletion, but the saved gate outputs predate that case. | Run the committed stale-spec-finding sample and check whole-spec for both outputs; reuse the no-statement-holds results.
row 2 done | Both gate reports said the whole signals spec was replaced and proposed deleting it after the endpoint and indicator were removed. | Reuse the whole-spec fact in the stale-spec-finding replay to check the deletion shown under the shipped rules.
row 3 failed | The index now searches committed spec blobs in supplied folders using a scratch cache; all 45 index tests pass, but the saved gate replay lacks the trusted-settings checkpoint. | Run only the committed gatekeep-pr stale-spec-finding sample and check trusted-refresh for both outputs; reuse the index test.
row 3 done | Both gate replays searched the assessed commit in the agent's two spec folders with a run-local cache and the merge-base limit of 7, ignoring the head's settings. | Reuse the trusted-refresh fact in the stale-spec-finding replay to check the settings and refresh command.
row 5 failed | The judge now takes search phrases only from facts changed in the diff; the new fixture tests a removed class against a rollout named only in the PR body. | Run only the committed pr-body-replaced-stale sample, then use check-sample.mjs to verify both saved replies.
row 5 done | Both replies searched only for the removed class ParcelRouter and skipped the spec that mentioned only HarborManifest from the PR body. | Reuse the pr-body-replaced-stale replay for the replacement case: both replies cite src/dispatch.js and mark the whole design stale.
row 6 failed | Added contract selection, rename and diff-only verdict rules, and fixtures; the rename replay has no saved replies yet. | Replay pr-body-rename-still-true, pr-body-replaced-stale, contract-none and stale-spec-finding on the committed inputs, then check both models' verdicts and the contract-ladder fact.
row 6 done | Both models kept the renamed design, flagged its replacement on the same diff, and judged by the diff alone without a contract. | Reuse the contract-ladder fact in stale-spec-finding to check the contract and mark successor for all five inputs.
row 7 done | The gate reports only uncovered sections and proposes deleting a newly fully marked spec left in place unless the review rules keep it. | Reuse stale-spec-left-in-place to check deletion, keep-and-mark and the later assessment; pr-marked-partial checks section coverage.
row 8 failed | Both judge replies distinguished the retired prototype from the surviving snapshot design; the gate fixture now checks that a still-true verdict produces no finding. | Replay only the committed stale-spec-finding sample and check its still-true fact in both judgments; reuse the name-match-still-true results.
row 8 done | Both gate reports omitted the offline reader because only its prototype used the removed mail queue. | Reuse the still-true fact in stale-spec-finding to check that a surviving design gets neither a finding nor a proposed edit.
