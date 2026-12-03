# Blinded stale-spec replay results

Model: `github-copilot/gpt-6.2-sol`, reasoning `high`, limit 20. Both arms use the same parent corpus plus the change spec. The comparison masks explicit predecessor headers in the keyword query source; the judge still receives design-named predecessors as verify supplies them. The scout query uses the commit subject as a stand-in for the original request. Cost is Pi's reported API-equivalent usage in USD, not an invoice.

Counts are from the judge's reply, including the rejected A1 table for diagnosis. B2 returned a search failure, not a table. Last rank is the position of the final `stale` row in the reply; it is not an estimate of the last stale candidate in the corpus.

|Case|Specs indexed|Human-marked|Today found|Returned|Judged|Stale and human-marked|Stale and not human-marked|Human-marked still true|Human-marked beyond limit|Human-marked never returned|Human-marked already marked|Cost (USD)|Last stale rank|
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
|A1|557|78|2|142|20|10|0|0|46|13|9|0.925000|19|
|A2|555|2|0|21|20|0|1|0|0|0|2|0.328398|3|
|A3|530|2|0|27|20|2|3|0|0|0|0|0.600494|7|
|A4|496|9|3|52|20|9|7|0|0|0|0|0.639218|20|
|A5|540|1|0|55|20|1|6|0|0|0|0|0.653651|10|
|B1|710|0|0|35|20|0|2|0|0|0|0|0.504963|2|
|B2|708|5|1|0|0|0|0|0|0|5|0|0.105312|-|
|B3|659|4|0|158|20|4|14|0|0|0|0|0.710893|20|
|B4|684|1|0|48|20|1|9|0|0|0|0|0.512147|13|
|Total|5439|102|6|538|160|27|42|0|46|18|11|4.980076|-|

## Reference misses

- A1: The roster rebuilt from the reported phrases disagreed on one judged row and three overflow rows. Of 68 references without a proposed `stale` verdict, 46 were below the cutoff, 12 did not match the final search, one was dropped from the reply despite ranking within the limit, and nine were wrongly judged `already marked`: the judge treated successor header labels as marks on the predecessors. The roster rejection also prevents using all 10 proposed reference matches.
- A2: Both references were wrongly judged `already marked`. The judge treated the successor's header labels as proof of marks on predecessors. One predecessor's existing partial mark covered a different rule.
- B2: The judge ran two searches, then mistyped the supplied search path on its third call. It returned a failure instead of a roster or verdicts, missing all five references. The table counts these as never returned in the reply, not as absent from the earlier search outputs.
- A3, A4, A5, B1, B3, B4: No reference misses. No human-marked spec was judged `still true` in any case.

## Adjudication

Every `stale` outside the reference set and every `fully` verdict was checked against the exported spec and blinded diff. There were no `fully` verdicts. A located citation did not count as a correct verdict without a conflicting design statement and accurate scope.

|Case|Reviewed and correct|Reviewed and wrong (verdict)|Reviewed and wrong (scope)|Not reviewed|
|---|---|---|---|---|
|A1|0|0|0|0|
|A2|1|0|0|0|
|A3|1|2|0|0|
|A4|7|0|0|0|
|A5|6|0|0|0|
|B1|2|0|0|0|
|B2|0|0|0|0|
|B3|13|0|1|0|
|B4|8|1|0|0|
|Total|38|3|1|0|

- A3: One verdict mistook common preparation for a requirement to use identical input schema versions. Another mistook a required migration for an exclusive setup sequence, although the diff still applies the migration.
- B3: The manifest changes support the verdict, but the scope also marks a recipe's single-group test. The framework permits nested groups; this recipe still uses one group and meets that test.
- B4: The judge treated an environment launcher in CI as invalidating a verification requirement. The requirement specifies the test runner and runtime version, not a direct launch, and the same tests still run.

## Pass bar

- **Fail - higher total, never lower per case.** Excluding the rejected A1 reply, the judge returned 17 reference matches versus 6 for today's lookups. A1 had no usable reply versus 2 matches today, and B2 had no verdicts versus 1 today. Even the raw total of 27 misses the per-case floor on B2.
- **Fail - account for misses in the required categories.** A1 and A2 misclassified 11 references as `already marked`, A1 dropped a reference from its roster, and B2 did not finish its search. Those failures are explained above but cannot be counted as beyond the limit, never matched by the final search, or judged `still true`.
- **Pass - review every required verdict.** All 42 were reviewed; 38 were correct, 3 had the wrong verdict, 1 had the wrong scope, and none were left unreviewed.
- **Fail - overall replay.** All wrong verdicts are explained, but the per-case floor was not met. The replay does not validate the default limit: the last stale row reached rank 20 in two of the seven complete, roster-matching replies, and the rejected run left 46 human-marked candidates below the cutoff.
