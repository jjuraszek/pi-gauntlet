# Blinded stale-spec replay results

Model: `github-copilot/gpt-6.2-sol`, reasoning `high`, limit 20. Both arms use the same parent corpus plus the change spec. The comparison masks explicit predecessor headers in the keyword query source; the judge still receives design-named predecessors as verify supplies them. The scout query uses the commit subject as a stand-in for the original request. Cost is Pi's reported API-equivalent usage in USD, not an invoice.

The nine-case replay with the shipped persona and index accepted all replies. Returned counts and last stale ranks come from the rebuilt rosters; the latter are one-based positions of the last `stale` verdict, not estimates of where stale candidates end in the corpus.

|Case|Specs indexed|Human-marked|Today found|Returned|Judged|Stale and human-marked|Stale and not human-marked|Human-marked still true|Human-marked beyond limit|Human-marked never returned|Human-marked already marked|Cost (USD)|Last stale rank|
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
|A1|557|78|2|133|20|20|0|0|48|10|0|0.773402|20|
|A2|555|2|0|29|20|2|1|0|0|0|0|0.300739|13|
|A3|530|2|0|23|20|2|0|0|0|0|0|0.632655|2|
|A4|496|9|3|54|20|9|7|0|0|0|0|0.730762|18|
|A5|540|1|0|39|20|1|4|0|0|0|0|0.659767|14|
|B1|710|0|0|47|20|0|3|0|0|0|0|0.333423|5|
|B2|708|5|1|34|20|4|2|0|1|0|0|0.444248|6|
|B3|659|4|0|191|20|4|15|0|0|0|0|2.061293|20|
|B4|684|1|0|59|20|1|9|0|0|0|0|0.418409|15|
|Total|5439|102|6|609|180|43|41|0|49|10|0|6.354697|-|

## Reference misses and rejected replies

- A1: Of the 58 reference misses, 48 fall beyond the limit and 10 never enter the roster.
- B2: One reference miss falls beyond the limit.
- A2-A5, B1 and B3-B4: No reference misses. No reply was rejected.

## Adjudication

Every `stale` outside the reference set (41) and every `fully` verdict (seven, all on reference matches) was checked against the exported spec line and blinded diff. A located citation alone does not count as a correct verdict. The numbered groups below are in each case's review order, not candidate rank.

|Case|Reviewed and correct|Wrong verdict|Wrong scope|Not reviewed|
|---|---|---|---|---|
|A1|7|0|0|0|
|A2|1|0|0|0|
|A3|0|0|0|0|
|A4|7|0|0|0|
|A5|4|0|0|0|
|B1|3|0|0|0|
|B2|2|0|0|0|
|B3|13|1|1|0|
|B4|8|1|0|0|
|Total|45|2|1|0|

- A1, rows 1-7 (`fully`): The diff removes the status presentation, review workspace, provenance query, export surface, reconciliation job, version display and alternate review mounts, respectively. All seven designs depend on the removed surfaces; surviving record storage does not preserve those designs.
- A2, row 1: The ownership claim relies on a status lifecycle that the model changes remove.
- A4, rows 1-7: The patch removes a shared enqueue guard, a family override, an assessor type, a singleton selector and its consumers, profile reruns, copied result fields and a profile evaluation path, respectively. The verdicts leave the remaining workflow paths standing.
- A5, rows 1-4: The diff bypasses the existing short-text cache, changes retirement addressing and failure propagation, removes the stipulated collision error, and changes the destination rule for repeat retirement, respectively.
- B1, rows 1-3: The new update no longer mirrors the importer summary, omits project labels and can span multiple thread replies, respectively.
- B2, rows 1-2: Both rules require a routing miss to halt; the new route posts a notice and continues.
- B3, rows 1-4, 6-11 and 13-15: The cited rules bind shared flags, group wrappers, executable entry points, manifest declarations, fixed folders or living command references. The patch changes those rules or removes the entries they require.
- B3, row 5 (wrong scope): Standing publication and rendering commands moved, but the one-time cutover and its recorded pre-merge comparison are history, not part of the stale scope.
- B3, row 12 (wrong verdict): The cited invocation was authorized for one publication of the earlier change, not prescribed as a standing command.
- B4, rows 1-2 and 4-9: The diff changes an image base, a hook's syntax floor, linter and runtime version rules, and the versions named in setup guidance. Those clauses no longer hold.
- B4, row 3 (wrong verdict): An environment launcher now starts the same test runner with the same test set; the required runner remains in use.

## Pass bar

- **Pass - higher total, never lower per case.** The judge found 43 human-marked references versus six from today's lookup and did not lose ground in any case.
- **Pass - account for misses in the required categories.** All 59 misses are accounted for: 49 beyond the limit and 10 never returned.
- **Pass - review every required verdict.** All 48 were reviewed: 45 correct, two wrong verdicts, one wrong scope, none unreviewed.
- **Pass - overall replay.** The per-case floor holds and the wrong verdicts and scope are explained above. This does not validate the default of 20: two cases still yield a stale verdict at rank 20, and 48 human-marked paths lie below that cutoff in A1.
