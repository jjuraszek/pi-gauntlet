# Design-start lookup replay

Consumers A and B combined. Recall and precision are fractions. Characters count admitted spec passages and their row headers; for today they count index snippets and spec text returned by the read tool. Incomplete confirmation handoffs stay in the case and reference totals but supply no entries to the precision calculation. The tuning rows retain their historical scores and were not checked for completeness.

| Stage | Variant | Cases | Reference specs | Recall | Precision | Median nominations | Characters read | Incomplete |
|---|---|---|---|---|---|---|---|---|
| 1 | N1/passage/rank | 55 | 77 | 0.6753 | - | 386 | 4735440 | - |
| 1 | N1/passage/rarity | 55 | 77 | 0.6753 | - | 386 | 4735271 | - |
| 1 | N1/block/rank | 55 | 77 | 0.6494 | - | 386 | 4771346 | - |
| 1 | N1/block/rarity | 55 | 77 | 0.6623 | - | 386 | 4771227 | - |
| 1 | N2/passage/rank | 55 | 77 | 0.6753 | - | 433 | 4468493 | - |
| 1 | N2/passage/rarity | 55 | 77 | 0.6623 | - | 433 | 4467946 | - |
| 1 | N2/block/rank | 55 | 77 | 0.6364 | - | 449 | 4498073 | - |
| 1 | N2/block/rarity | 55 | 77 | 0.6234 | - | 449 | 4497195 | - |
| 1 | N3/passage/rank | 55 | 77 | 0.6883 | - | 421 | 5147981 | - |
| 1 | N3/passage/rarity | 55 | 77 | 0.6494 | - | 455 | 5148750 | - |
| 1 | N3/block/rank | 55 | 77 | 0.6364 | - | 449 | 5171546 | - |
| 1 | N3/block/rarity | 55 | 77 | 0.6234 | - | 450 | 5171327 | - |
| 2 | N3/passage/rank/E1 | 55 | 77 | 0.3896 | 0.6371 | 408 | 4509174 | - |
| 2 | N3/passage/rank/E2 | 55 | 77 | 0.4156 | 0.6463 | 437 | 4798488 | - |
| 2 | N1/passage/rank/E1 | 55 | 77 | 0.3766 | 0.7419 | 427 | 4866954 | - |
| 2 | N1/passage/rank/E2 | 55 | 77 | 0.4416 | 0.6450 | 397 | 5069881 | - |
| 3 | today | 57 | 99 | 34/99 (0.3434) | 76/95 (0.8000) | 2 | 1403850 | 0 |
| 3 | N1/passage/rank/E1 | 57 | 99 | 0/99 (0.0000) | 1/1 (1.0000) | 404 | 4805801 | 48 |
| 3 | N1/passage/rank/E2 | 57 | 99 | 0/99 (0.0000) | 1/1 (1.0000) | 377 | 4719443 | 46 |

The confirmation half includes the consumer B case added by session deduplication, with three reference specs. Its selected-arm rerun also returned a blocked handoff, so the case remains incomplete and supplied no entries to judge.

N1/passage/rank/E2 was selected in tuning but does not confirm: its recall is 0/99 versus 34/99 for today's lookup. Neither candidate arm beats today's recall; each precision fraction is based on one entry.
