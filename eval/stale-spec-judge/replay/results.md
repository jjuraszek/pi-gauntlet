# Blinded stale-spec replay results

Model: `github-copilot/gpt-6.2-sol`, reasoning `high`, limit 20. Both arms use the same parent corpus plus the change spec. The comparison masks explicit predecessor headers in the keyword query source; the judge still receives design-named predecessors as verify supplies them. The scout query uses the commit subject as a stand-in for the original request. Cost is Pi's reported API-equivalent usage in USD, not an invoice.

The nine-case rerun with the shipped persona and index accepted all replies. Returned counts and last stale ranks come from the rebuilt rosters; the latter are one-based positions of the last `stale` verdict, not estimates of where stale candidates end in the corpus.

|Case|Specs indexed|Human-marked|Today found|Returned|Judged|Stale and human-marked|Stale and not human-marked|Human-marked still true|Human-marked beyond limit|Human-marked never returned|Human-marked already marked|Cost (USD)|Last stale rank|
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
|A1|557|78|2|108|20|20|0|0|40|18|0|0.759532|20|
|A2|555|2|0|19|19|2|1|0|0|0|0|0.334101|3|
|A3|530|2|0|37|20|2|1|0|0|0|0|0.594883|6|
|A4|496|9|3|67|20|9|5|0|0|0|0|0.573159|19|
|A5|540|1|0|47|20|1|4|0|0|0|0|0.669372|16|
|B1|710|0|0|39|20|0|2|0|0|0|0|0.336064|2|
|B2|708|5|1|46|20|5|3|0|0|0|0|0.512389|9|
|B3|659|4|0|179|20|4|15|0|0|0|0|0.649277|20|
|B4|684|1|0|52|20|1|10|0|0|0|0|0.485565|16|
|Total|5439|102|6|594|179|44|41|0|40|18|0|4.914343|-|

## Reference misses and rejected replies

- A1: Of the 58 reference misses, 40 fall beyond the limit and 18 never enter the roster.
- A2-A5 and B1-B4: No reference misses. No reply was rejected in the rerun.

## Adjudication

Every `stale` outside the reference set (41) and every `fully` verdict (six, all on reference matches) was checked against the exported spec line and blinded diff. All 47 reviews were fresh; none reused prior notes. A located citation alone does not count as a correct verdict.

|Case|Reviewed and correct|Wrong verdict|Wrong scope|Not reviewed|
|---|---|---|---|---|
|A1|6|0|0|0|
|A2|1|0|0|0|
|A3|1|0|0|0|
|A4|5|0|0|0|
|A5|4|0|0|0|
|B1|2|0|0|0|
|B2|3|0|0|0|
|B3|14|1|0|0|
|B4|9|1|0|0|
|Total|45|2|0|0|

- B3: The judge treated a one-time publication command for the earlier change as a standing requirement.
- B4: An environment launcher now starts the same test runner with the same test set; the required runner remains in use.

## Pass bar

- **Pass - higher total, never lower per case.** The judge found 44 human-marked references versus six from today's lookup and did not lose ground in any case.
- **Pass - account for misses in the required categories.** All 58 misses are accounted for: 40 beyond the limit and 18 never returned.
- **Pass - review every required verdict.** All 47 were reviewed: 45 correct, two wrong verdicts, no wrong scopes, none unreviewed.
- **Pass - overall replay.** The per-case floor holds and both wrong verdicts are explained above. This does not validate the default of 20: two cases still yield a stale verdict at rank 20, and 40 human-marked paths lie below that cutoff in A1.
