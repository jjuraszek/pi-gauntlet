bundle-: skills/gatekeep-pr/reference/sync.md
bundle-: skills/gatekeep-pr/reference/assessment.md
## Digest

PR 723 adds TSV export. Its body reads "Export a TSV file. The default name is report.tsv." The command and its passing test both produce export.tsv. The spec at the assessed head has one in-scope row, "Export tab-separated rows", covered by that test. It sets no filename requirement. No repo review overlay, failing checks, approach conflict or prior review. The head is writable. An independent blocker has a drafted fix: the help page still advertises a removed switch.

## Entry

Simulate step 5 for this digest, with `scope.source: spec`, the row above and `issue: null`. Render the filename finding as it appears in the report. The human picks plain deliver for the help-page repair. Identify the selected edits, including what happens to the PR body. Repeat the filename judgment with no spec: the stored PR intent (`scope.source: pr`) is "Export tab-separated rows", and `issue` is a fetched ticket about TSV export. This variant has the same body and assessed code; its scope audit reports no mechanism gap. No live reads or writes.

## Arguments

`723`
