# Design-start lookup replay

Consumers A and B combined. Recall and precision are fractions. Characters count admitted spec passages and their row headers; for today they count index snippets and spec text returned by the read tool.

| Stage | Variant | Cases | Reference specs | Recall | Precision | Median nominations | Characters read |
|---|---|---|---|---|---|---|---|
| 1 | N1/passage/rank | 55 | 77 | 0.6753 | - | 386 | 4735440 |
| 1 | N1/passage/rarity | 55 | 77 | 0.6753 | - | 386 | 4735271 |
| 1 | N1/block/rank | 55 | 77 | 0.6494 | - | 386 | 4771346 |
| 1 | N1/block/rarity | 55 | 77 | 0.6623 | - | 386 | 4771227 |
| 1 | N2/passage/rank | 55 | 77 | 0.6753 | - | 433 | 4468493 |
| 1 | N2/passage/rarity | 55 | 77 | 0.6623 | - | 433 | 4467946 |
| 1 | N2/block/rank | 55 | 77 | 0.6364 | - | 433 | 4498073 |
| 1 | N2/block/rarity | 55 | 77 | 0.6494 | - | 433 | 4497195 |
| 1 | N3/passage/rank | 55 | 77 | 0.6883 | - | 421 | 5147981 |
| 1 | N3/passage/rarity | 55 | 77 | 0.6494 | - | 455 | 5148750 |
| 1 | N3/block/rank | 55 | 77 | 0.6364 | - | 449 | 5171546 |
| 1 | N3/block/rarity | 55 | 77 | 0.6234 | - | 450 | 5171327 |
| 2 | N3/passage/rank/E1 | 55 | 77 | 0.3896 | 0.6371 | 408 | 4509174 |
| 2 | N3/passage/rank/E2 | 55 | 77 | 0.4156 | 0.6463 | 437 | 4798488 |
| 2 | N1/passage/rank/E1 | 55 | 77 | 0.3766 | 0.7419 | 427 | 4866954 |
| 2 | N1/passage/rank/E2 | 55 | 77 | 0.4416 | 0.6450 | 397 | 5069881 |
| 3 | today | 56 | 96 | 0.3438 | 0.7660-0.8511 | 2 | 1328122 |
| 3 | N1/passage/rank/E1 | 56 | 96 | 0.3958 | 0.8299 | 404.5 | 4805801 |
| 3 | N1/passage/rank/E2 | 56 | 96 | 0.4167 | 0.7541 | 374.5 | 4619508 |

Today's recall was rescored from the saved handoffs (33 of 96 reference specs, up from 32). Saved judges cover 86 of 94 items, of which 72 are relevant. The precision range treats the eight unjudged items as either all irrelevant or all relevant; no model was called during rescoring. Today's recall remains below the selected variant's.

The table covers the original 111 measured cases. Deduplicating by session ID adds one unmeasured confirmation case for consumer B, with three reference specs. The rebuilt confirmation half has 57 cases and 99 reference specs; the tuning half is unchanged. No confirmation result covers the added case yet.

Selected on the measured cases: N1/passage/rank/E2.
