# Design-start lookup replay

Consumers A and B combined. Recall and precision are fractions. Characters count admitted spec passages and their row headers; for today they count index snippets and spec text returned by the read tool. Today's row counts every earlier-spec path its handoffs mention unless they report it as not read or not opened. Incomplete confirmation handoffs stay in the case and reference totals but supply no entries to the precision calculation. For the paged arms, nominations count distinct spec paths across delivered `doc` rows and replayed `not read` rows.

The tuning rows retain their historical scores. In 47 of 55 tuning cases, the replay credited N3 configurations with second-pass names their own first pass did not print. The heading-block cutter started a new scored block at a later level-1 heading instead of only ending the previous block. Stage 2 judged entries from handoffs based on partial lookup output. These rows do not establish that N1 beats N3 or that passages beat heading blocks.

| Stage | Variant | Cases | Reference specs | Recall | Precision | Median nominations | Characters read | Incomplete | Handoffs with spec-folder results removed | Handoffs with a phrase mismatch |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | N1/passage/rank | 55 | 77 | 0.6753 | - | 386 | 4735440 | - | - | - |
| 1 | N1/passage/rarity | 55 | 77 | 0.6623 | - | 386 | 4735271 | - | - | - |
| 1 | N1/block/rank | 55 | 77 | 0.6494 | - | 386 | 4771346 | - | - | - |
| 1 | N1/block/rarity | 55 | 77 | 0.6623 | - | 386 | 4771227 | - | - | - |
| 1 | N2/passage/rank | 55 | 77 | 0.6753 | - | 433 | 4468493 | - | - | - |
| 1 | N2/passage/rarity | 55 | 77 | 0.6623 | - | 433 | 4467946 | - | - | - |
| 1 | N2/block/rank | 55 | 77 | 0.6364 | - | 449 | 4498073 | - | - | - |
| 1 | N2/block/rarity | 55 | 77 | 0.6234 | - | 449 | 4477195 | - | - | - |
| 1 | N3/passage/rank | 55 | 77 | 0.6883 | - | 421 | 5147981 | - | - | - |
| 1 | N3/passage/rarity | 55 | 77 | 0.6494 | - | 455 | 5148750 | - | - | - |
| 1 | N3/block/rank | 55 | 77 | 0.6364 | - | 449 | 5171546 | - | - | - |
| 1 | N3/block/rarity | 55 | 77 | 0.6234 | - | 450 | 5171327 | - | - | - |
| 2 | N3/passage/rank/E1 | 55 | 77 | 0.3896 | 0.6371 | 408 | 4509174 | - | - | - |
| 2 | N3/passage/rank/E2 | 55 | 77 | 0.4156 | 0.6463 | 437 | 4798488 | - | - | - |
| 2 | N1/passage/rank/E1 | 55 | 77 | 0.3766 | 0.7419 | 427 | 4866954 | - | - | - |
| 2 | N1/passage/rank/E2 | 55 | 77 | 0.4416 | 0.6450 | 397 | 5069881 | - | - | - |
| 3 | today | 57 | 99 | 35/99 (0.3535) | 68/110 (0.6182) | 2 | 1403850 | 0 | - | - |
| 3 | N1/passage/rank/E1 | 57 | 99 | 41/99 (0.4141) | 160/201 (0.7960) | 363 | 4320928 | 2 | 20 | 0 |
| 3 | N1/passage/rank/E2 | 57 | 99 | 48/99 (0.4848) | 196/251 (0.7809) | 403 | 4802773 | 1 | 17 | 0 |

The first confirmation is void. The tuning half was not rerun.

## Paged confirmation runs

| Run | What differed | E1 recall | E1 relevant items | E2 recall | E2 relevant items |
|---|---|---|---|---|---|
| 1 | scout content searches could return spec-file lines | 43/99 | 150/191 | 45/99 | 193/245 |
| 2 | spec-folder content withheld | 43/99 | 165/195 | 39/99 | 184/242 |
| 3 | spec-folder content withheld, shipped wording | 41/99 | 160/201 | 48/99 | 196/251 |

Run 3 measured the shipped wording except for one clause added afterwards, which keeps the documentation lookup running after a failed spec lookup; no run exercised a failed spec lookup.

Today's lookup scored 35/99 with 68/110 items relevant in each run. The two instructions traded places between runs, so N1/passage/rank/E2 is selected by summed recall across runs 2 and 3 (E1 84/198, E2 87/198), a difference within the variation between runs.
