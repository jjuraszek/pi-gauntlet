# Blinded stale-spec replay results

Model: `github-copilot/gpt-6.2-sol`, reasoning `high`, limit 20. Both arms use the same parent corpus plus the change spec. The comparison masks explicit predecessor headers in the keyword query source; the judge still receives design-named predecessors as verify supplies them. The scout query uses the commit subject as a stand-in for the original request. Cost is Pi's reported API-equivalent usage in USD, not an invoice.

Counts are from the replies, including the rejected A1, A4 and B1 tables for diagnosis. Last rank is the position of the final `stale` row in the reply, not an estimate of the last stale candidate in the corpus.

|Case|Specs indexed|Human-marked|Today found|Returned|Judged|Stale and human-marked|Stale and not human-marked|Human-marked still true|Human-marked beyond limit|Human-marked never returned|Human-marked already marked|Cost (USD)|Last stale rank|
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
|A1|557|78|2|123|20|20|0|0|45|13|0|0.830175|20|
|A2|555|2|0|19|19|2|1|0|0|0|0|0.347317|3|
|A3|530|2|0|26|20|2|2|0|0|0|0|0.600399|4|
|A4|496|9|3|80|20|9|6|0|0|0|0|0.634127|19|
|A5|540|1|0|29|20|1|5|0|0|0|0|0.551804|13|
|B1|710|0|0|34|20|0|2|0|0|0|0|0.371551|2|
|B2|708|5|1|27|20|4|3|0|0|1|0|0.427642|12|
|B3|659|4|0|211|20|4|13|0|0|0|0|0.865197|19|
|B4|684|1|0|46|20|1|10|0|0|0|0|0.437547|20|
|Total|5439|102|6|595|179|43|42|0|45|14|0|5.065757|-|

## Reference misses and rejected replies

- A1: The final search yielded 120 paths, of which 100 fell beyond the limit. The reply copied all 20 judged paths but listed 103 overflow paths: it omitted three final paths and added six. Of the 58 references not proposed as `stale`, the rebuilt roster puts 42 beyond the limit and 16 outside the search, not 45 and 13 as in the reply. The whole reply is rejected, including 20 proposed reference matches.
- A4: One overflow path was substituted despite correct counts. The whole reply is rejected, including nine proposed reference matches.
- B1: The reconstructed roster had 33 paths; the reply listed 34 and changed the order of the judged paths. There were no human-marked references.
- B2: One reference did not match the final search. All other references were judged `stale`.
- A2, A3, A5, B3, B4: No reference misses. No human-marked spec was judged `still true` or `already marked` in any case.

## Adjudication

Every `stale` outside the reference set (42) and every `fully` verdict (eight, all on reference matches) was checked against the exported spec line and blinded diff, including the rejected tables. A located citation did not count as a correct verdict without a conflicting design statement and accurate scope.

|Case|Reviewed and correct|Wrong verdict|Wrong scope|Not reviewed|
|---|---|---|---|---|
|A1|7|0|1|0|
|A2|1|0|0|0|
|A3|1|1|0|0|
|A4|6|0|0|0|
|A5|4|1|0|0|
|B1|2|0|0|0|
|B2|3|0|0|0|
|B3|13|0|0|0|
|B4|9|1|0|0|
|Total|46|3|1|0|

- A1: One `fully` verdict overreached. The patch removes a dedicated filter, but general deletion and filtering still keep those records out of the consumer view as required.
- A3: One verdict mistook common preparation for a requirement that every input use the same schema version. The shared preparation still runs.
- A5: One verdict treated a reread path as contradicting a fallback requirement. The cited patch does not change the fallback.
- B4: One verdict treated adding an environment launcher as replacing a required test runner. The same runner still executes the same tests.

## Pass bar

- **Fail - higher total, never lower per case.** The six roster-matching replies contain 14 reference matches versus six for today's lookups. A1 and A4 have no usable reply against today's two and three matches, respectively. B2 recovers to four against today's one.
- **Fail - account for misses in the required categories.** The rebuilt rosters place 42 references beyond the limit and 17 outside the search. Rejection makes another 29 proposed matches unusable; they do not belong to any of the three allowed miss categories.
- **Pass - review every required verdict.** All 50 were reviewed: 46 correct, three wrong verdicts, one wrong scope, none unreviewed.
- **Fail - overall replay.** All wrong verdicts are explained, but the per-case floor fails. The formatter can preserve 211 paths in B3, yet A1 fails at 120 and two smaller rosters also fail. The replay does not validate limit 20: the six roster-matching replies ended at stale ranks 3, 4, 12, 13, 19, and 20, and 42 reference candidates lay beyond the cutoff in a rejected reply.
