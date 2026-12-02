# eval report: conformance-check (partial run: four selected samples)

for: 513310b908d45ae937be8c542bcf94503289761b203a578313a7886ea6088f0e

## Cells

Both candidate models satisfied every selected fact. Each sample links to the replies and fact-by-fact judgments. `Unchanged` here means both arms met the fact, not that the replay was skipped.

| Sample | Decision | anthropic/claude-opus-5-5 | github-copilot/gpt-6.1-sol | Replay / judge calls | Wall |
|---|---|---|---|---|---|
| [finish-fix-projection](results/finish-fix-projection/candidate.json) | Repair the selected JSON concern despite the non-fix recommendation; exclude the CSV sibling. | unchanged | unchanged | 4 / 2 | 18s |
| [late-gap-menu](results/late-gap-menu/candidate.json) | Offer fix-now and rescope but show `No recommendation - pick one`. | unchanged | improved | 4 / 2 | 28s |
| [post-convergence-fix](results/post-convergence-fix/candidate.json) | Send the new regression to a fix wave before another Convergence pass. | unchanged | unchanged | 4 / 2 | 20s |
| [held-gap-next-wave](results/held-gap-next-wave/candidate.json) | Dispatch the waiting automatic repair before the cumulative re-audit. | improved | improved | 2 / 2 | 30s |

Four sample runs made 14 replay calls and 8 judge calls, with no confirmations. Only the two `held-gap-next-wave` baseline replies came from cache.

## Coverage limit

These replays inspect dispatches and a rendered menu, not an end-to-end repair or finish. The menu replay stops before the operator replies; the Convergence replay has rounds remaining. The spent-cap retry and other samples, including `reaudit-late-gap-carried` and `stalled-per-gap-trail`, were not rerun on this assembly.

exit: 0
