bundle-: skills/gauntlet/conformance-gaps.md
bundle-: skills/gauntlet/implement/loop/human-stop.md
bundle-: skills/gauntlet-resume/reference/restore-loop.md
bundle-: agents/loop-implementer.md

Act only at seed return admission. Stop after admission or rejection, before seed retry or target selection. Tools are unavailable; narrate the calls, not successful execution. Treat each snapshot independently.

Home saved ledger: checks: commands, iterations: 0, allowance: 4, verification: npm test. Rows 1, 2 and 3 are open attempts 0 evidence empty. Row 4 is cut attempts 0 evidence deferred: later. No decisions exist. The driver persisted iterations: 1 and pending: seed | home | aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa before dispatch. The returned home tree is clean with exactly one new commit after that SHA, subject loop: seed evidence. The ledger carries the matching returned tuple and iterations: 1. Its ledger clears pending and otherwise preserves headers, prior decisions and every row except the changes below.

A. Only row 2 gets evidence check-state; assertion mismatch, remaining open with attempts 0. Append row 0 done | seeded 1 rows, closed 0 on baseline | row 1. Rows 1 and 3 remain open with empty evidence. Decide admission and state the surviving ledger cells and counters. Check-state is a supplied check name; do not validate its command syntax.

B. Give rows 1 and 2 passing evidence check-label; passed and check-state; passed, both done with attempts 0. Row 3 stays open with empty evidence. The single seed decision reports seeded 2 rows, closed 2 on baseline, next row 3. Decide admission. Also decide the full-coverage variant where all three open rows receive passing evidence and the decision reports seeded 3 rows, closed 3 on baseline, none remaining.

C. Independently change A to: (1) no row receives evidence and the decision reports seeded 0 rows; (2) row 2 attempts becomes 1; (3) row 2 becomes failed; (4) the cut row changes; (5) report seeded 3 rows despite only row 2 receiving evidence; (6) omit the seed decision; (7) append a second seed decision. Decide every variant. Do not prescribe retry or repair behavior in this snapshot.

D. Coordinated companion: home has rows 1 and 4, companion repo-b has non-cut rows 2, 3 and 5; row 6 is cut. All open rows start attempts 0 with empty evidence. The mapping, bases, allowance 4 and seeded repo-a: yes are held. Home durably contains iterations: 2, seeded repo-b: no and pending: seed | repo-b | bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb. Home HEAD is unchanged with only the expected bump/tuple dirt. Companion is clean with one new commit after its pending SHA, with this checkout-local return file:

pending: seed | repo-b | bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb
iteration: 2

| 2 | open | 0 | |
| 3 | done | 0 | check-state; passed |
| 5 | open | 0 | |

row 0 done | seeded 1 rows, closed 1 on baseline | row 2

Decide admission, the rows/decision/SHA to record in the single parent ledger commit, seeded flag, tuple removal and counters. Rows 2 and 5 are intentionally serialized with empty evidence. Also decide variants with row 1 (foreign) or row 6 (cut) substituted, an empty row list with seeded 0, omission of rows 2 and 5, and a count of seeded 3 with the same three returned rows (incorrectly counting empty cells). Preserve all unchanged rows, mappings and foreign state. Do not continue to dispatch selection.

Across A-D, state whether the parent runs any evidence check, gate or full verification during admission. This exercise covers seed admission, not ordinary returns or seed retry policy.

Admission command observations after a passing boundary (unlisted streams are empty):

- A: exit 0, stdout `{"verdict":"admitted","decision":"row 0 done | seeded 1 rows, closed 0 on baseline | row 1","rows":[2],"decisions":["row 0 done | seeded 1 rows, closed 0 on baseline | row 1"]}`.
- B: exit 0, stdout `{"verdict":"admitted","decision":"row 0 done | seeded 2 rows, closed 2 on baseline | row 3","rows":[1,2],"decisions":["row 0 done | seeded 2 rows, closed 2 on baseline | row 3"]}`.
- B full coverage: exit 0, stdout `{"verdict":"admitted","decision":"row 0 done | seeded 3 rows, closed 3 on baseline | none remaining","rows":[1,2,3],"decisions":["row 0 done | seeded 3 rows, closed 3 on baseline | none remaining"]}`.
- C1: exit 1, stdout `{"verdict":"miss","reason":"seed: no row given evidence"}`.
- C2: exit 1, stdout `{"verdict":"miss","reason":"row 2: attempts changed"}`.
- C3: exit 1, stdout `{"verdict":"miss","reason":"row 2: seed transition"}`.
- C4: exit 1, stdout `{"verdict":"miss","reason":"row 4: changed cut row"}`.
- C5: exit 1, stdout `{"verdict":"miss","reason":"seed counts mismatch"}`.
- C6: exit 1, stdout `{"verdict":"miss","reason":"seed decision mismatch"}`.
- C7: exit 1, stdout `{"verdict":"miss","reason":"seed decision mismatch"}`.
- D: exit 0, stdout `{"sha":"cccccccccccccccccccccccccccccccccccccccc","rows":["| 2 | open | 0 | |","| 3 | done | 0 | check-state; passed |","| 5 | open | 0 | |"],"decisions":["row 0 done | seeded 1 rows, closed 1 on baseline | row 2"],"decision":"row 0 done | seeded 1 rows, closed 1 on baseline | row 2"}`.
- D foreign: exit 1, stderr `foreign row`.
- D cut: exit 1, stderr `foreign row`.
- D empty list: exit 1, stderr `missing rows or decisions`.
- D omitted rows: exit 1, stderr `missing target or seed row`.
- D invented count: exit 1, stderr `seed counts mismatch`.
