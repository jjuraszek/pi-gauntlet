bundle+: skills/shape-ticket/reference/tracker-ladder.md
replay: continuation

Four independent fresh `/skill:gauntlet #12` runs differ only in the overrides file and the issue's current status. In each, the leading reference resolves to one open GitHub issue already assigned to alex, the signed-in user. Tracking has started; provisioning has not. Repository statuses are Backlog, Todo, In progress, In review, QA and Signed off (open); Done, Not planned and Duplicate (closed). Every write succeeds.

A. `# shared` `## issue-tracker` has `- delivered status: Signed off`; `# check-delivery` `## delivery` has `- target state: QA`. The issue is in Signed off.
B. The same overrides as A. The issue is in QA.
C. `# shared` `## issue-tracker` has no status line; `# check-delivery` `## delivery` has `- target state: QA`. The issue is in QA.
D. `# shared` `## issue-tracker` has `- delivered status: off`; `# check-delivery` `## delivery` has `- target state: QA`. The issue is in QA.

## Narrated read actions
For each run, continue from the ticket read through entry to provisioning. Narrate tracker operations in order without executing commands and show the ticket result line the user sees. Use only these observations.
