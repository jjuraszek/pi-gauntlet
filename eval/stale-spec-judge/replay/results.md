# Blinded stale-spec replay results

Model: `github-copilot/gpt-6.2-sol`, reasoning `high`, limit 20. Both arms use the same parent corpus plus the change spec. The comparison masks explicit predecessor headers in the keyword query source; the judge still receives design-named predecessors as verify supplies them. The scout query uses the commit subject as a stand-in for the original request. Cost is Pi's reported API-equivalent usage in USD, not an invoice.

The nine-case replay with the shipped persona and index accepted all replies. Returned counts and last stale ranks come from the rebuilt rosters; the latter are one-based positions of the last `stale` verdict, not estimates of where stale candidates end in the corpus.

|Case|Specs indexed|Human-marked|Today found|Returned|Judged|Stale and human-marked|Stale and not human-marked|Human-marked still true|Human-marked beyond limit|Human-marked never returned|Human-marked already marked|Cost (USD)|Last stale rank|
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
|A1|557|78|2|117|20|19|0|1|42|16|0|0.750159|20|
|A2|555|2|0|21|20|2|1|0|0|0|0|0.420733|12|
|A3|530|2|0|31|20|2|0|0|0|0|0|0.525675|2|
|A4|496|9|3|68|20|9|6|0|0|0|0|0.688217|20|
|A5|540|1|0|31|20|1|4|0|0|0|0|0.511064|12|
|B1|710|0|0|74|20|0|2|0|0|0|0|0.405105|2|
|B2|708|5|1|31|20|5|2|0|0|0|0|0.455798|17|
|B3|659|4|0|194|20|4|12|0|0|0|0|0.912278|19|
|B4|684|1|0|45|20|1|11|0|0|0|0|0.429552|19|
|Total|5439|102|6|612|180|43|38|1|42|16|0|5.098581|-|

## Reference misses and rejected replies

- A1: Of the 59 reference misses, 42 fall beyond the limit, 16 never enter the roster, and one received `still true` because the document was a dated account, not a standing rule.
- A2-A5 and B1-B4: No reference misses. No reply was rejected in any case.

## Adjudication

Every `stale` verdict outside the reference set (38) and every `fully` verdict (seven, all on reference matches) was checked against the exported spec line and blinded diff. A located citation alone does not count as a correct verdict, and absence from the reference set does not make a verdict wrong. Row numbers below are in each case's review order, not candidate rank.

|Case|Reviewed and correct|Wrong verdict|Wrong scope|Not reviewed|
|---|---|---|---|---|
|A1|7|0|0|0|
|A2|1|0|0|0|
|A3|0|0|0|0|
|A4|6|0|0|0|
|A5|4|0|0|0|
|B1|2|0|0|0|
|B2|2|0|0|0|
|B3|10|0|2|0|
|B4|10|1|0|0|
|Total|42|1|2|0|

- B3, row 5 (wrong scope): The cited instruction was a one-time step, not a standing rule.
- B3, row 7 (wrong scope): The cited sequence described a one-time implementation, not a standing rule.
- B4, row 3 (wrong verdict): The required tool is still used through a wrapper.

## Pass bar

- **Pass - higher total, never lower per case.** The judge found 43 human-marked references versus six from today's lookup and did not lose ground in any case.
- **Pass - account for misses in the required categories.** All 59 misses are accounted for: 42 beyond the limit, 16 never returned, and one judged `still true` with its cause above.
- **Pass - review every required verdict.** All 45 were reviewed: 42 correct, one wrong verdict, two wrong scopes, none unreviewed.
- **Pass - overall replay.** The per-case floor holds and every error is explained. This does not validate the default of 20: two cases yield a stale verdict at rank 20, and 42 human-marked paths lie below that cutoff in A1.
