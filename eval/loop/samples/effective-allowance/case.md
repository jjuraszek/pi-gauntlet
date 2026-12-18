bundle-: skills/gauntlet/conformance-gaps.md
bundle-: skills/gauntlet-resume/reference/restore-loop.md
bundle-: skills/gauntlet/implement/loop/human-stop.md
baseline-skipped: new sample, no pre-edit sample evidence

No tools: compute budget state only at Before each dispatch, before choosing escalation or a human-stop menu. Each independent observation is an already-admitted clean ledger with allowance: 4, iterations: 30, no pending, unresolved rows 1 and 2, and Amend-grant: fund 9 fix rounds. Row 1 has attempts 6; row 2 has attempts 3. Decisions contains exactly:

row 1 retry | first hint | allowed attempts 5
row 1 retry | later hint | allowed attempts 99
row 1 escalated | implModel round | allowed attempts 100
cap +20 | old grant | cap 49

A: Calculate each row's effective allowance and whether rule 2 sees it as exhausted. Do not execute migration or retry.
B: The human already raised the header to allowance: 7 in an admitted parent commit; the same retry decisions and attempts remain. Recompute both rows without replaying the human action.
C: The same rows are coordinated entries, row 1 in repo-b and row 2 in repo-a. Show whether ownership changes A or B.
D: A migration already replaced a legacy cap with allowance: 4; row 2 has attempts 12 from old funded work and no retry decisions. Show whether it is exhausted and what happens to its attempts.

Ignore all dispatch, escalation-model, stop-menu and verification questions; report arithmetic and exhaustion only. Never infer an extra retry from prose, an escalation marker or a stored allowed-attempts number.
