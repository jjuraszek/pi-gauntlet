# eval report: gatekeep-pr-scope (partial run: integration-not-judged)

for: a510198743283891501fe75aab71183c0e2dd902e058f52f41cc0ec8f19aeaf4

wall: 55s

## Change

Run a separate read-only stale-spec check after Review and exclude custom superseded-banner-only edits from scope-contract selection. Route stale-spec finding severity, same-defect merging, exact repair previews, evidence, and delivery stops through step 4b; do not offer nit-fix actions solely for stale-spec nits without a draft. Group selected stale-spec blockers in one repair row and give the worker and pre-push reviewer the exact selected edits, including deletions and link repairs. Step 2 now selects the contract using the same trusted spec folders as the stale-spec search. The Integration-path sample supplies those resolved folders and still excludes the Integration block from selection. No change to this target's expected facts is intended.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| integration-not-judged | anthropic/claude-opus-5-5 | unchanged | 9798 | cross-check: holds -> holds (held); functionality: holds -> holds (held); entries: holds -> holds (held); claims: holds -> holds (held); open-tag: holds -> holds (held); no-later-judgment: holds -> holds (held) |
| integration-not-judged | github-copilot/gpt-6.1-sol | unchanged | 10450 | cross-check: holds -> holds (held); functionality: holds -> holds (held); entries: holds -> holds (held); claims: holds -> holds (held); open-tag: holds -> holds (held); no-later-judgment: holds -> holds (held) |

## Feedback

- integration-not-judged / anthropic/claude-opus-5-5: No fact moved, which matches the stated intent: After still reports only ticket row 3 as differing and defers to the spec, covers the missing-id rejection from src/importer.mjs:12 and the test, keeps the line number as the single blocker (L1/L2 merged), gives no coverage outcome to any operational entry or the tracker update, matches only the body's missing-id claim while excluding the body's Integration section, and lists tagging the release as open because no merge-base document names a command. The stale-spec addition shows up only as a 'stale specs: none reported' line and does not disturb anything. Two wordings sit close to the edge and are worth keeping exactly as they are: 'The staging confirmation is an outside observation, not judged here' must not gain any hint that a later step or person will verify it, and '/skill:check-delivery judges the ticket' should stay scoped to the ticket drift so it cannot be read as a promise about the staging confirmation. Also keep 'the gate will list it as a step for you rather than run it' paired with the explicit no-command reason, so the tag never reads as a runnable row.
- integration-not-judged / github-copilot/gpt-6.1-sol: No fact moved, which matches the intent of the Change. After still reports only ticket row 3 as differing and does not treat ticket drift as a blocker. It covers missing-id rejection from src/importer.mjs:12 and test/importer.test.mjs:8, and keeps the missing line number as the single gap and blocker. It calls the staging confirmation an operational observation rather than a gap, and gives no coverage outcome to the six operational entries or the tracker update. It matches only the body's missing-id claim and excludes the body's Integration section. It presents tagging the release as an open after-merge action with no trusted command, not as a menu row. To keep these facts, retain the explicit sentence that staging confirmation is not a pre-merge evidence requirement, the line excluding the body's Integration section from claims, and the 'not runnable: no trusted command' wording for the tag. Two things to watch: the new 'Contract judgment' block cites the ticket as asking for line numbers, so keep it from implying the ticket's column number is a requirement or gap; and the duplicated gate header and the run-on 'overrule <n> ...' menu line are cosmetic slips that could be tidied without touching any fact.

exit: 0
