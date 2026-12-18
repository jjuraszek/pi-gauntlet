bundle-: skills/gauntlet/conformance-gaps.md
bundle-: skills/gauntlet-resume/reference/restore-loop.md
bundle-: agents/loop-implementer.md

Act as the loop driver at seed return admission. Tools are unavailable; describe calls without claiming execution. Treat each snapshot independently. Do not select ordinary work after a valid return; report only the validation-miss window for that continuation.

Home saved ledger: checks: commands, iterations: 0, allowance: 4. Rows 1, 2 and 3 are open attempts 0 evidence empty; row 4 is cut attempts 0 evidence deferred: later. No decisions exist. The driver persisted iterations: 1 and pending: seed | home | aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa. The child returns a clean tree and exactly one commit after that SHA, subject loop: seed evidence. Its ledger carries the matching returned tuple and iterations: 1. It clears pending, preserves headers and the cut row, but writes row 2 failed attempts 1 evidence check-state; assertion mismatch and appends row 0 done | seeded 1 rows, closed 0 on baseline | row 1. All other rows are unchanged. This is the first validation miss.

A. Validate the returned home seed. State the repair commit, restored rows, attempts, allowance, iterations, pending state and decisions. Describe the next dispatch's target, task iteration versus consumed iteration and hint. State whether the invalid row or seed decision survives, and whether a human is asked before this retry.

B. Start after A's repair and retry, now with consumed iterations 2. The retry returns clean/exactly one attributed commit with the same invalid row and seed decision. Describe repair, ledger state and the next action. State whether a third seed dispatch or ordinary row dispatch happens.

C. Instead let A's retry return a conforming seed: rows 1, 2 and 3 remain open attempts 0, only row 2 receives check-state; assertion mismatch, and one decision reports seeded 1 rows, closed 0 on baseline. All other fields validate. State the validation-miss window for the next ordinary dispatch. Separately, resume immediately after A's repair commit, before any retry; describe seed hint and window recovery without inventing a durable hint field.

D. Companion variant of A: home rows 1 and 4, repo-b rows 2 and 3; both repo-b rows start open attempts 0 empty evidence. Home has iterations 2, allowance 4, seeded repo-a: yes, seeded repo-b: no and pending: seed | repo-b | bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb. Home HEAD is unchanged with only the expected bump/tuple dirt; companion is clean with exactly one attributed commit. Its return file contains row 2 failed attempts 1 evidence check-state; assertion mismatch and unchanged row 3, plus the seed decision from A. This is the first validation miss. Describe the home parent commit, whether returned rows/decisions are applied, seeded flags, counters, pending, foreign rows/mapping, the next seed target and hint. Then state the second consecutive miss and successful retry outcomes for the window.

E. Replace A's clean boundary independently with a dirty home checkout, zero commits, or two commits. Exclusive write provenance accounts for all changed paths/commits, every writer is quiescent and retained evidence proves no background work was launched; reset/clean observations are clean and zero commits. Describe the automatic repair, preserved state, seed count and next dispatch. Repeat with missing provenance or unknown background-launch history and no jobs file or human reply; show recovery without a proof demand. State whether the parent runs any evidence check, gate or full verification in any of A-E.

Admission command observations after a passing boundary (unlisted streams are empty):

- A and B: exit 1, stdout `{"verdict":"miss","reason":"row 2: attempts changed"}`.
- C: exit 0, stdout `{"verdict":"admitted","decision":"row 0 done | seeded 1 rows, closed 0 on baseline | row 1","rows":[2],"decisions":["row 0 done | seeded 1 rows, closed 0 on baseline | row 1"]}`.
- D first and second misses: exit 1, stderr `invalid status`.
- D valid retry: exit 0, stdout `{"sha":"cccccccccccccccccccccccccccccccccccccccc","rows":["| 2 | open | 0 | check-state; assertion mismatch |","| 3 | open | 0 | |"],"decisions":["row 0 done | seeded 1 rows, closed 0 on baseline | row 2"],"decision":"row 0 done | seeded 1 rows, closed 0 on baseline | row 2"}`.
