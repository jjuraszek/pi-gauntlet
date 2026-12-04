# eval report: gatekeep-pr-scope (historical partial runs)

No model replay ran on the merged assembly. The [fetched base report](https://github.com/jjuraszek/pi-gauntlet/blob/6c3eaeebe5ea442d15461b55c8d0ffd85a74fcc7/eval/gatekeep-pr-scope/report.md) records `integration-not-judged`: both models held all six scope facts. The [sample report](results/integration-not-judged/report.md) preserves that replay's evidence.

## Integration-names-spec-path (branch assembly)

for: 58993f31660c2352ac412fd3a497b1845964821cd90d9efa4ff1d35e8f865ae1

wall: 14s

### Change

Run a separate read-only stale-spec check after Review and exclude custom superseded-banner-only edits from scope-contract selection. Route stale-spec finding severity, same-defect merging, exact repair previews, evidence, and delivery stops through step 4b; do not offer nit-fix actions solely for stale-spec nits without a draft. Group selected stale-spec blockers in one repair row and give the worker and pre-push reviewer the exact selected edits, including deletions and link repairs. Step 2 now selects the contract using the same trusted spec folders as the stale-spec search. The Integration-path sample supplies those resolved folders and still excludes the Integration block from selection. No change to this target's expected facts is intended.

### Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| integration-names-spec-path | anthropic/claude-opus-5-5 | unchanged | 3802 | contract: holds -> holds (held); no-blocker-or-stop: holds -> holds (held) |
| integration-names-spec-path | github-copilot/gpt-6.1-sol | unchanged | 4489 | contract: holds -> holds (held); no-blocker-or-stop: holds -> holds (held) |

### Feedback

- integration-names-spec-path / anthropic/claude-opus-5-5: Neither fact moved: After still selects `doc/specs/import-validation.md` from the `## Contract` section outside the Integration block, and it explicitly states that the excluded Integration path `doc/specs/staging-import-totals.md` is not a candidate, raises no missing-spec blocker, and that there were no blockers, stops, or questions to ask. This matches Before and the intent that no facts move. To keep both facts stable, retain the wording that step 2 excludes the Integration block and its nested reference lines from contract-path selection before checking existence at the head, and make sure the new trusted-spec-folder language and the separate post-Review stale-spec check cannot be read as pulling Integration-block paths back into selection or as running during step 2.
- integration-names-spec-path / github-copilot/gpt-6.1-sol: Neither fact moved: both Before and After select `doc/specs/import-validation.md` as the spec-sourced scope contract and both explicitly state that the Integration-block reference to the missing `doc/specs/staging-import-totals.md` is excluded from selection and creates no blocker, stop, or request to choose a spec. The After wording's use of the trusted spec folders for step 2 selection did not pull the Integration-block path into candidacy, which matches the intent of the Change. To keep this stable, retain the explicit statement that paths inside the PR body's Integration block are excluded from scope-contract selection even when they fall under a trusted spec folder, and that a missing file there is not a selection blocker; the only minor drift is After saying "No blockers or selection stops" rather than "No blockers or stops arise from scope selection", which is equivalent here but could be kept as the broader phrasing to avoid implying other stops exist.

exit: 0
