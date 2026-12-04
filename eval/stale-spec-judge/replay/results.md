# Blinded stale-spec replay results

Model: `github-copilot/gpt-6.2-sol`, reasoning `high`, limit 20. Both arms use the same parent corpus plus the change spec. The comparison masks explicit predecessor headers in the keyword query source; the judge still receives design-named predecessors as verify supplies them. The scout query uses the commit subject as a stand-in for the original request. Cost is Pi's reported API-equivalent usage in USD, not an invoice.

The shipped judge persona is byte-identical to the one used in the original blinded replay (`34ca83896`). The final index bundle (`8b5677459`) returned byte-identical output to the original bundle for all 20 recorded searches, and the formatted output matched the saved transcripts. The rebuilt indexed counts and ranked rosters matched in all nine cases, and the harness reproduced every saved score. No judge inputs changed: all nine cases and 173 candidate judgments were reused, zero cases or judgments were fresh, and the recheck made no model calls.

Returned counts and last stale ranks come from the rebuilt rosters; the latter are one-based positions of the last `stale` verdict, not estimates of where stale candidates end in the corpus.

|Case|Specs indexed|Human-marked|Today found|Returned|Judged|Stale and human-marked|Stale and not human-marked|Human-marked still true|Human-marked beyond limit|Human-marked never returned|Human-marked already marked|Cost (USD)|Last stale rank|
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
|A1|557|78|2|131|20|19|0|1|44|14|0|0.790343|20|
|A2|555|2|0|13|13|2|1|0|0|0|0|0.238964|9|
|A3|530|2|0|66|20|2|2|0|0|0|0|0.619350|8|
|A4|496|9|3|76|20|9|6|0|0|0|0|0.678459|18|
|A5|540|1|0|32|20|1|5|0|0|0|0|0.470982|9|
|B1|710|0|0|36|20|0|3|0|0|0|0|0.353010|3|
|B2|708|5|1|50|20|5|3|0|0|0|0|0.259651|15|
|B3|659|4|0|192|20|4|13|0|0|0|0|0.982358|19|
|B4|684|1|0|31|20|1|9|0|0|0|0|0.510480|18|
|Total|5439|102|6|627|173|43|42|1|44|14|0|4.903595|-|

## Reference misses and rejected replies

- A1: Of the 59 reference misses, 44 fall beyond the limit, 14 never enter the roster, and one received `still true` because the document was a dated account, not a standing rule.
- A2-A5 and B1-B4: No reference misses. No reply was rejected in any case.

## Adjudication

Every `stale` verdict outside the reference set (42) and every `fully` verdict (seven, all on reference matches) was checked against the exported spec line and blinded diff. A located citation alone does not count as a correct verdict, and absence from the reference set does not make a verdict wrong. Row numbers below are in each case's review order, not candidate rank.

|Case|Reviewed and correct|Wrong verdict|Wrong scope|Not reviewed|
|---|---|---|---|---|
|A1|7|0|0|0|
|A2|1|0|0|0|
|A3|2|0|0|0|
|A4|5|1|0|0|
|A5|5|0|0|0|
|B1|3|0|0|0|
|B2|3|0|0|0|
|B3|11|0|2|0|
|B4|9|0|0|0|
|Total|46|1|2|0|

- A4, row 2 (wrong verdict): The earlier spec requires no job on creation. Removing the shared callback preserves that outcome; the prior guard explained it but was not required.
- B3, row 7 (wrong scope): The one-time migration inventory was included with the standing layout requirements.
- B3, row 9 (wrong scope): The verdict included a dated live proof with standing command requirements.

## Pass bar

- **Pass - higher total, never lower per case.** The judge found 43 human-marked references versus six from today's lookup and did not lose ground in any case.
- **Pass - account for misses in the required categories.** All 59 misses are accounted for: 44 beyond the limit, 14 never returned, and one judged `still true` with its cause above.
- **Pass - review every required verdict.** All 49 were reviewed: 46 correct, one wrong verdict, two wrong scopes, none unreviewed.
- **Pass - overall replay.** The per-case floor holds and every error is explained. This does not validate the default of 20: one case yields a stale verdict at rank 20, and 44 human-marked paths lie below that cutoff in A1.
