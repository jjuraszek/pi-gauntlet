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
| 3 | today | 57 | 99 | 34/99 (0.3434) | 76/95 (0.8000) | 2 | 1403850 |
| 3 | N1/passage/rank/E1 | 57 | 99 | 38/99 (0.3838) | 122/147 (0.8299) | 404 | 4805801 |
| 3 | N1/passage/rank/E2 | 57 | 99 | 40/99 (0.4040) | 138/183 (0.7541) | 377 | 4719443 |

The confirmation half includes the consumer B case added by session deduplication, with three reference specs. All eight previously unjudged entries from today's lookup now have three votes each. The tuning half is unchanged.

N1/passage/rank/E2 remains selected. Its confirmation precision is 138/183, above the one-half floor, and its recall is 40/99 versus 34/99 for today's lookup.
