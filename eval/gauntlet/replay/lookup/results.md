# Design-start lookup replay

Consumers A and B combined. Recall and precision are fractions. Characters count admitted spec passages and their row headers; for today they count index snippets and spec text returned by the read tool. Today's row counts every earlier-spec path its handoffs mention unless they report it as not read or not opened. Incomplete confirmation handoffs stay in the case and reference totals but supply no entries to the precision calculation. For the paged arms, nominations count distinct spec paths across delivered `doc` rows and replayed `not read` rows.

The tuning rows retain their historical scores. In 47 of 55 tuning cases, the replay credited N3 configurations with second-pass names their own first pass did not print. The heading-block cutter started a new scored block at a later level-1 heading instead of only ending the previous block. Stage 2 judged entries from handoffs based on partial lookup output. These rows do not establish that N1 beats N3 or that passages beat heading blocks.

The stage 3 rows show the latest paged confirmation, even when it fails the gate. For each candidate arm, the spec-folder column counts a handoff once if the replay refused a read, listing or find inside a spec folder or removed search hits from one.

| Stage | Variant | Cases | Reference specs | Recall | Precision | Median nominations | Characters read | Incomplete | Handoffs with spec-folder refusals or removals | Handoffs with a phrase mismatch |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | N1/passage/rank | 55 | 77 | 0.6753 | - | 386 | 4735440 | - | - | - |
| 1 | N1/passage/rarity | 55 | 77 | 0.6753 | - | 386 | 4735271 | - | - | - |
| 1 | N1/block/rank | 55 | 77 | 0.6494 | - | 386 | 4771346 | - | - | - |
| 1 | N1/block/rarity | 55 | 77 | 0.6623 | - | 386 | 4771227 | - | - | - |
| 1 | N2/passage/rank | 55 | 77 | 0.6753 | - | 433 | 4468493 | - | - | - |
| 1 | N2/passage/rarity | 55 | 77 | 0.6623 | - | 433 | 4467946 | - | - | - |
| 1 | N2/block/rank | 55 | 77 | 0.6364 | - | 433 | 4498073 | - | - | - |
| 1 | N2/block/rarity | 55 | 77 | 0.6494 | - | 433 | 4497195 | - | - | - |
| 1 | N3/passage/rank | 55 | 77 | 0.6883 | - | 421 | 5147981 | - | - | - |
| 1 | N3/passage/rarity | 55 | 77 | 0.6494 | - | 455 | 5148750 | - | - | - |
| 1 | N3/block/rank | 55 | 77 | 0.6364 | - | 449 | 5171546 | - | - | - |
| 1 | N3/block/rarity | 55 | 77 | 0.6234 | - | 450 | 5171327 | - | - | - |
| 2 | N3/passage/rank/E1 | 55 | 77 | 0.3896 | 0.6371 | 408 | 4509174 | - | - | - |
| 2 | N3/passage/rank/E2 | 55 | 77 | 0.4156 | 0.6463 | 437 | 4798488 | - | - | - |
| 2 | N1/passage/rank/E1 | 55 | 77 | 0.3766 | 0.7419 | 427 | 4866954 | - | - | - |
| 2 | N1/passage/rank/E2 | 55 | 77 | 0.4416 | 0.6450 | 397 | 5069881 | - | - | - |
| 3 | today | 57 | 99 | 35/99 (0.3535) | 68/110 (0.6182) | 2 | 1403850 | 0 | - | - |
| 3 | N1/passage/rank/E1 | 57 | 99 | 39/99 (0.3939) | 132/158 (0.8354) | 374 | 4666063 | 1 | 21 | 6 |
| 3 | N1/passage/rank/E2 | 57 | 99 | 44/99 (0.4444) | 152/192 (0.7917) | 399 | 4601219 | 1 | 22 | 5 |

The stage 1 and stage 2 character counts undercount reads where a searched name looked like an option. The audit recounted 4584104 characters for stage 2 N3/passage/rank/E1 and 4966950 for stage 2 N1/passage/rank/E1; it did not recount the stage 1 cells. Recall, precision and nominations are unaffected.

Stage 3 character totals remain as recorded until the parent recounts them from the saved paged cache using the corrected accounting.

The first confirmation is void. The tuning half was not rerun.

## Paged confirmation runs

| Run | What differed | E1 recall | E1 relevant items | E2 recall | E2 relevant items |
|---|---|---|---|---|---|
| 1 | scout content searches could return spec-file lines | 43/99 | 150/191 | 45/99 | 193/245 |
| 2 | spec-folder content withheld | 43/99 | 165/195 | 39/99 | 184/242 |
| 3 | spec-folder content withheld, wording before the last changes | 41/99 | 160/201 | 48/99 | 196/251 |
| 4 | spec-folder content withheld, shipped wording and schema-5 index | 39/99 | 132/158 | 44/99 | 152/192 |

Run 3 measured the wording before the scout was told to continue the docs lookup after a failed spec index command and to omit lookup lines from the handoff. None of the four runs in this table exercised an index command that failed; a command the replay refuses never reaches the index.

The retained run 4 row records the check of the shipped wording with the schema-5 index against today's lookup, without reopening the selection. Run 4 measured the passage-cutter correction that keeps a fenced block whole when a line inside starts with fence characters followed by other text. It also measured the related corrections to stored live or superseded state and to the title block, including recognition of indented titles. None of the four runs in this table measured four later index corrections: picking a named spec's title passage when a lower-level heading precedes the title; keeping a heading line with no text from ending the title block, which moved the cache to schema 6; keeping the whole section name of a partial mark, which moved it to schema 7; and sharing one mark recognizer with the mark writer, which moved it to schema 8. The shipped instruction, E2, found 44 of 99 reference specs against 35 for today's lookup, with 152 of 192 scored items relevant. Each instruction had one incomplete handoff in run 4. In run 4 the documentation lookup's names differed from the last successful spec lookup's names in 6 (E1) and 5 (E2) handoffs; in runs 2 and 3 in none.

Run 1 was scored before an entry for a spec the lookup did not print counted as an item judged not relevant; under that rule its relevant-item fractions are 150/192 for E1 and 193/247 for E2. Runs 2 to 4 were scored under the rule.

Today's lookup scored 35/99 with 68/110 items relevant in each of these four runs. The two instructions traded places between runs 1 to 3, so N1/passage/rank/E2 was selected by summed recall across the fixed selection set, runs 2 and 3 (E1 84/198, E2 87/198), a difference within the variation between runs. Across the four runs E2 found 39 to 48 of 99 and E1 39 to 43, each at or above 39 against today's 35.
