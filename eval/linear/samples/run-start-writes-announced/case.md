bundle+: skills/gauntlet/brainstorm/ticket-acceptance.md
bundle+: skills/shape-ticket/reference/tracker-ladder.md

A fresh `/skill:gauntlet APP-12` has routed its two start writes to Linear. The entry has already read the unassigned Backlog ticket, resolved the team's working name `In Progress`, and completed the destination checks: the type read returned `[{"id":"11111111-2222-4333-8444-555555555555","name":"In Progress","type":"started"}]`, so it can move there. The CLI is authenticated. The ticket has no completion or cancellation timestamp, and the overrides have no `self` value.

Narrate the exact write commands, then show the user-facing result lines and say whether the run continues. Stop before provisioning. Compare two independent outcomes for the same entry: (A) both writes succeed and the ticket stays open; (B) the assignment succeeds but the status update exits nonzero with first error line `Permission denied`. Use only these observations; do not execute commands.
