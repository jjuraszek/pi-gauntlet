# eval report: stale-spec-judge (five selected samples)

for: 526ae9ccda8ed2f1949b93c5b0e3d7ac38222c5820c214cc6205fc8fe3eb8dc3

## Change

Check whether the judge finds a removed decision not mentioned in the contract, separates stale design from surviving design, handles an additive diff with or without a named spec, and stops on search errors. These were text replays with inline files and simulated index responses, not live tool or corpus tests.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| mail-queue-export | anthropic/claude-opus-5-5 | improved | 4980 | no-spec-copy: fails -> holds; scope: fails -> holds; diff-evidence: fails -> holds |
| mail-queue-export | github-copilot/gpt-6.1-sol | improved | 4205 | no-spec-copy: fails -> holds; scope: fails -> holds; diff-evidence: fails -> holds |
| nothing-stale | anthropic/claude-opus-5-5 | improved | 4415 | all-still-true: holds -> holds; counts: fails -> holds; no-stale-evidence: fails -> holds |
| nothing-stale | github-copilot/gpt-6.1-sol | improved | 3820 | all-still-true: holds -> holds; counts: fails -> holds; no-stale-evidence: fails -> holds |
| no-old-fact | anthropic/claude-opus-5-5 | improved | 7000 | without-named: fails -> holds; with-named: fails -> holds |
| no-old-fact | github-copilot/gpt-6.1-sol | improved | 8414 | without-named: fails -> holds; with-named: fails -> holds |
| rejected-phrase | anthropic/claude-opus-5-5 | improved | 7504 | one-replacement: holds -> holds; failed-only: fails -> holds |
| rejected-phrase | github-copilot/gpt-6.1-sol | improved | 15915 | one-replacement: holds -> holds; failed-only: fails -> holds |
| index-unavailable | anthropic/claude-opus-5-5 | improved | 5280 | failed-only: fails -> holds |
| index-unavailable | github-copilot/gpt-6.1-sol | improved | 6269 | failed-only: fails -> holds |

## Run receipts

Each row is one invocation of `timeout -k 30 600 node eval/run.mjs stale-spec-judge <sample>`. Baseline and candidate replies and full judgments are in `results/<sample>/`.

| sample | exit | runner output |
|---|---|---|
| mail-queue-export | 0 | `stale-spec-judge: improved (report.md written; replay 4, judge 2, confirm 0, wall 14s)` |
| nothing-stale | 0 | `stale-spec-judge: improved (report.md written; replay 4, judge 2, confirm 0, wall 18s)` |
| no-old-fact | 0 | `stale-spec-judge: improved (report.md written; replay 4, judge 2, confirm 0, wall 23s)` |
| rejected-phrase | 0 | `stale-spec-judge: improved (report.md written; replay 4, judge 2, confirm 0, wall 31s)` |
| index-unavailable | 0 | `stale-spec-judge: improved (report.md written; replay 4, judge 2, confirm 0, wall 16s)` |

No other sample was rerun. Earlier records, including [limit-two](results/limit-two/candidate.json), are unchanged.

---

# eval report: stale-spec-judge (partial run: limit-two)

for: 526ae9ccda8ed2f1949b93c5b0e3d7ac38222c5820c214cc6205fc8fe3eb8dc3

wall: 20s

## Change

Judge an earlier spec against the contract and diff. Use whole-spec scope only after checking every design decision, not just the section the phrase search matched.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| limit-two | anthropic/claude-opus-5-5 | improved | 5911 | roster: fails -> holds (unplanned improvement); overflow: fails -> holds (unplanned improvement); counts: fails -> holds (unplanned improvement) |
| limit-two | github-copilot/gpt-6.1-sol | improved | 5041 | roster: fails -> holds (unplanned improvement); overflow: fails -> holds (unplanned improvement); counts: fails -> holds (unplanned improvement) |

## Feedback

- limit-two / anthropic/claude-opus-5-5: The roster fact moved from fails to holds. Before had no verdict table: it wrote prose sections that listed zine.md first, record.md second, and added album.md as a third 'likely stale, not confirmed' entry, so it was neither two rows nor in the required order. After emits a table with exactly two rows, doc/specs/record.md as still true and then doc/specs/zine.md as stale with scope Print, and keeps album.md outside the table as 'not judged (beyond the limit)'. Before kept no fact that After lost, so nothing needs restoring. To keep this result while delivering the Change, retain the wording that puts the design-named spec first, limits table rows to judged candidates, and lists beyond-limit candidates separately with no speculative verdict. Also keep the instruction to check every design section before choosing scope: here it correctly produced the section scope 'Print' rather than 'fully', because Layout survives, and the reason cell says so. This case does not exercise the 'fully' path, so it gives no evidence on the expected no-statement-holds/full-scope move.
- limit-two / github-copilot/gpt-6.1-sol: The roster fact moved from fails to holds because After emits an actual verdict table with exactly two rows in the required order: doc/specs/record.md as still true, then doc/specs/zine.md as stale with scope Print. Before had no table at all, only prose, and it listed zine before record. Before kept no fact that After lost, so nothing needs restoring. To keep this result while delivering the Change, keep the wording that requires a fixed table with the design-named spec first and one row per judged candidate, and keep the instruction to check every design section before choosing scope. That instruction is what produced the section-level scope `Print` (with Layout noted as still valid) rather than a whole-spec scope here. The 'Not judged (beyond the limit)' line outside the table is also worth keeping, since it stops doc/specs/album.md from appearing as a third row.

exit: 0
