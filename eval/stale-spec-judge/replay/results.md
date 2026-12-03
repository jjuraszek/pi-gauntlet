# Blinded stale-spec replay results

Model: `github-copilot/gpt-6.2-sol`, reasoning `high`, limit 20. Both arms use the same parent corpus plus the change spec. The comparison masks explicit predecessor headers in the keyword query source; the judge still receives design-named predecessors as verify supplies them. The scout query uses the commit subject as a stand-in for the original request. Cost is Pi's reported API-equivalent usage in USD, not an invoice.

The final nine-case run accepted all replies. Returned counts and last stale ranks come from the rebuilt rosters; the latter are one-based positions of the last `stale` verdict, not estimates of where stale candidates end in the corpus.

|Case|Specs indexed|Human-marked|Today found|Returned|Judged|Stale and human-marked|Stale and not human-marked|Human-marked still true|Human-marked beyond limit|Human-marked never returned|Human-marked already marked|Cost (USD)|Last stale rank|
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
|A1|557|78|2|135|20|19|0|1|48|10|0|0.846740|20|
|A2|555|2|0|17|17|2|1|0|0|0|0|0.316838|3|
|A3|530|2|0|44|20|2|1|0|0|0|0|0.490466|4|
|A4|496|9|3|89|20|9|7|0|0|0|0|0.699542|20|
|A5|540|1|0|31|20|1|5|0|0|0|0|0.574666|11|
|B1|710|0|0|28|20|0|2|0|0|0|0|0.426554|2|
|B2|708|5|1|36|20|5|2|0|0|0|0|0.511285|8|
|B3|659|4|0|211|20|4|14|0|0|0|0|0.907539|20|
|B4|684|1|0|61|20|1|8|0|0|0|0|0.528628|19|
|Total|5439|102|6|652|177|43|40|1|48|10|0|5.302258|-|

## Reference misses and rejected replies

- A1: Of the 59 reference misses, 48 fall beyond the limit and 10 never enter the roster. The judge called one `still true` because it read the earlier document as a historical snapshot, not an operative requirement.
- A2-A5 and B1-B4: No reference misses. No reply was rejected in the final run.

## Adjudication

Every `stale` outside the reference set (40) and every `fully` verdict (six, all on reference matches) was checked against the exported spec line and blinded diff. Recurring verdicts on the same spec and section reuse the previous review notes. A located citation alone does not count as a correct verdict.

|Case|Reviewed and correct|Wrong verdict|Wrong scope|Not reviewed|
|---|---|---|---|---|
|A1|6|0|0|0|
|A2|1|0|0|0|
|A3|1|0|0|0|
|A4|7|0|0|0|
|A5|4|1|0|0|
|B1|2|0|0|0|
|B2|2|0|0|0|
|B3|14|0|0|0|
|B4|7|1|0|0|
|Total|44|2|0|0|

- A5: The cited diff adds a second read path but leaves the earlier requirement for a model fallback intact.
- B4: An environment launcher now starts the same test runner with the same test set; the required runner remains in use.

## Pass bar

- **Pass - higher total, never lower per case.** The judge found 43 human-marked references versus six from today's lookup and did not lose ground in any case.
- **Pass - account for misses in the required categories.** All 59 misses are accounted for: 48 beyond the limit, 10 never returned, and one `still true` with its cause above.
- **Pass - review every required verdict.** All 46 were reviewed: 44 correct, two wrong verdicts, no wrong scopes, none unreviewed.
- **Pass - overall replay.** The per-case floor holds and both wrong verdicts are explained above. This does not validate the default of 20: three cases still yield a stale verdict at rank 20, and 48 human-marked paths lie below that cutoff in A1.
