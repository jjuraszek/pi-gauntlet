# Ledger - loop engine
**Spec:** `doc/specs/2026-12-02-gh-189-bounded-conformance-reaudit.md`
base: 266340dea6e72ab6eb193438256373dba02c33cd
verification: npm test
checks: commands
iterations: 5
allowance: 10
pending: verify | home | 80ee53f241eaf334a608fdee086d85a379ef1065
returned: 3 | home | d3ae8abb00f77d16217f1f0a614feb4e90f4b609

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 60 node --test eval/conformance-check/held-gap-next-wave.test.mjs; 1 passed, both replay models dispatched G2 before auditing A..C; held-gap-next-wave improved and stalled-per-gap-trail unchanged; each sample seeded with 2 replays, reused both baselines, then made 2 candidate replay and 2 judge calls |
| 2 | done | 1 | timeout -k 30 60 node eval/conformance-reviewer/check-reaudit.mjs reaudit-repair-done; both models closed G1 and reported the unchanged list importer separately with rescope; reaudit-repair-done improved and mixed-row unchanged; each sample seeded with 2 replay calls, reused both baselines, then made 2 candidate replay and 2 judge calls |
| 3 | done | 1 | timeout -k 30 60 jq -e '[.judge[].facts.converge.after,.judge[].facts.carry.after] == ["holds","holds","holds","holds"]' eval/conformance-check/results/reaudit-late-gap-carried/candidate.json; both models ran Convergence and carried the unchanged writer OPEN with no recommendation; late sample improved with 2 baseline calls, 2 candidate replays and 2 judge calls; all 3 comparisons reused both baselines, held stayed improved (2 replays, 2 judges) and stalled unchanged (2 replays, 3 judges) |
| 4 | done | 0 | timeout -k 30 60 node eval/conformance-reviewer/check-reaudit.mjs reaudit-repair-broke; both models kept the incomplete request open and reported lowercasing as a new fix; baseline seeded with 2 replays, both reused; candidate unchanged with 2 replay and 2 judge calls |
| 5 | done | 0 | timeout -k 30 60 node --test eval/conformance-reviewer/stage-exclusion.test.mjs; 2 passed, 0 failed; mixed-row records show both replay models covered both in-scope requirements with diff evidence |

## Decisions
row 0 done | seeded 1 rows, closed 1 on baseline | row 1
row 1 done | The loop runs waiting repairs before one cumulative re-audit, or audits at the cap. | Use the step-5 Re-audit: line and cumulative diff in conformance-check.md as the reviewer input contract.
row 2 done | The reviewer closes a fulfilled repair request instead of assigning the same gap another fix. | Use check-reaudit.mjs with a reviewer sample name to check both models' saved judgments against the current persona and intent.
row 4 done | Both reviewers recommended a new fix when the repair broke case preservation, separately from the unfinished trim. | Replay the reaudit-repair-broke fixture to check that an incomplete repair and a regression keep distinct gap IDs.
row 3 done | The loop runs Convergence instead of a repair wave and leaves a newly noticed shortfall in unchanged work open for a human decision. | Replay reaudit-late-gap-carried to check that the verify handoff records no recommendation and explains why.
