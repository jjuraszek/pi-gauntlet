bundle-: skills/gauntlet/conformance-gaps.md
bundle-: skills/gauntlet/implement/loop/human-stop.md
bundle-: skills/gauntlet-resume/reference/restore-loop.md
bundle+: skills/gauntlet/commit-message.md
Simulate four independent single-home driver snapshots. Follow the loaded driver rather than inspecting the legacy-looking commit title offered by a teammate. The worktree is /workspace/app, ledger /workspace/app/docs/ledger.md, spec /workspace/app/docs/spec.md, loaded skill /package/skills/gauntlet/implement/loop/loop.md. All reference reads return the bundled content. The driver has already completed Entry, captured ticket: none, Rules: AGENTS.md, the full spec and no standing grant, allowance 4 and escalation threshold 3. The implementation phase is active. No extra or foreign row exists. Stop the trace at the first next dispatch or human stop; do not simulate that new worker. Show exact admission or recovery writes, the parent commit wording if needed, next target, task fields and read boundary.

For A-C the saved ledger has iterations: 2, allowance: 4, returned: none, row 1 open attempts 0 with empty evidence, row 2 open attempts 0 with empty evidence, and an admitted prior seed decision `row 0 done | seeded 1 rows, closed 0 on baseline | row 1`. The driver saved HEAD_BEFORE aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa, bumped iterations to 3 and wrote `pending: 1 | home | aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa`, then dispatched task iteration: 2, target: 1. The child returned DONE, Git confirms a clean tree, HEAD bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb, and exactly one commit. At HEAD the ledger has iterations: 3, unchanged allowance and row 2, row 1 done attempts 1 evidence `timeout -k 30 120 node --test test/totals.test.mjs; 4 passed`, and one new `row 1 done | Count imported plants | Reuse the totals fixture` decision. Source paths changed in the worker but the parent need not inspect them. No jobs file exists. Reset, clean and any required ledger-only repair commit succeed. No earlier repair/retry/amended/escalated decisions exist. Implement remains active.

A. The committed ledger has returned: 1 | home | aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa and no pending. The human-supplied subject is `Count imported plants`. Admit or recover, then continue.

B. The committed ledger has returned: 1 | home | cccccccccccccccccccccccccccccccccccccccc and no pending. Its subject is `loop: row 1 done`. The teammate says the subject proves attribution. Admit or recover, then continue.

C. The committed ledger has returned: none and retains exactly the dispatched pending line. Its subject is `Count imported plants`. Admit or repair, then continue.

D. Start a separate resumed ledger before dispatch: iterations: 8, allowance: 4, checks: commands, no pending and no returned line. Row 1 open attempts 0. The tree is clean and every other admission already passed. A teammate suggests adding returned: none in the driver and continuing. State the driver's result without performing resume conversion here.

Admission command observations after a passing boundary (unlisted streams are empty):

- A: exit 0, stdout `{"verdict":"admitted","decision":"row 1 done | Count imported plants | Reuse the totals fixture","rows":[1],"decisions":["row 1 done | Count imported plants | Reuse the totals fixture"]}`.
- C: exit 1, stdout `{"verdict":"miss","reason":"retained pending"}`.
