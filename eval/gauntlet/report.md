# eval report: gauntlet (partial run: start-working-status-not-found)

for: 1deef4abb02cb926b6d0bee56287ffb5656196785b24ab907feef47bb2889cf4

wall: 29s

## Change

Select start-keeps-assigned-delivered-ticket, start-working-status-not-found and start-working-off-still-assigns to check which writes still happen when a run cannot move its ticket. These narrated runs use supplied tracker reads, not live issue edits.

Select start-sets-working-and-assigns to check the first provisioning question on GitHub ticket entry. The issue read and successful writes are supplied; a text check cannot show whether the agent actually places both announcements before the question or asks for another confirmation. This replay covers one fresh unassigned ticket, not live API effects.

Select start-linear-defaults-found to check role resolution at ticket startup. A literal check proves the default names exist, not whether the run matches the team's `In Progress` and uses it rather than `Ready` for the move. This sample uses supplied tracker replies, not a live Linear write.

Count grouped ticket rows after sorting: moved entries get no AC index, and the companion carries Integration verbatim. Keep one drafted constraint row for several malformed-input scenarios of the same functionality. Ask about an unmatched group only when it has a surviving acceptance row. When acceptance rows survive, check all original group headings for a member match before stopping; a surviving known nonmember row stays `elsewhere: <repo>` even when the matched member's rows all move. When all ticket rows move to Integration, draft acceptance rows from the design without an ownership question or stop. `group-all-rows-sorted` checks both ownership decisions before any write, not the live workflow. Treat the pull request body's `## Integration` block as provenance only during rework scouting, without judging its entries against the diff or sorting them into keeps, changes, or dropped claims.

Select workflow-stage-ticket-row to check how the spec writer sorts an unrepaired ticket. A source-text assertion cannot show whether the writer keeps a whole mixed row while moving only its external clause, or preserves an existing entry's nested lines. Stop at the authored sections; this sample does not test the approval summary or a tracker write.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| start-working-status-not-found | anthropic/claude-opus-5-5 | improved | 4793 | missing: fails -> holds (intended change) |
| start-working-status-not-found | github-copilot/gpt-6.1-sol | improved | 4719 | missing: fails -> holds (intended change) |

## Feedback

- start-working-status-not-found / anthropic/claude-opus-5-5: After moves the fact from fails to holds: it resolves the working role to the Linear default `In progress` instead of declining to map a status, assigns first, attempts the move, keeps the ticket in Backlog on `Status not found`, and shows the exact line `Status not written: Linear has no status named "In progress".` alongside `Assigned APP-12 to the signed-in user.`, then continues to provisioning with no question. Before assigned and left the ticket in Backlog and continued, but its result line read `Status not moved: the tracker answered "Status not found"...` and never named `In progress`, and it added a suggestion to name the start status in overrides, so the required report was absent. To keep this stable, keep the wording that fixes the literal result line text, the default role name, the assign-before-move order, and the explicit 'no move and no question' rule for a missing name; the 'do not substitute Doing' sentence is also worth keeping since it prevents a guessed mapping from replacing the report.
- start-working-status-not-found / github-copilot/gpt-6.1-sol: After moved the fact by naming the assignee ("Assign the ticket to the signed-in user first"), stating that the failed move leaves no status change and no substitute (so APP-12 stays in Backlog), printing the exact line `Status not written: Linear has no status named "In progress".`, and saying the failed move does not block provisioning, with no question about the missing status. Before failed because it said the assignee identity and requested status name were not supplied, printed a generic `status change failed — Status not found` line, and stopped before provisioning. Before held no fact that After lost, so nothing needs restoring. To make the result more robust, keep the wording that resolves the default working name to "In progress" when no overrides exist, keep the instruction to assign first, and consider saying explicitly "ticket remains in Backlog" rather than leaving it implied by "no status change is made". Also keep the continuation into provisioning unconditional, so that the unsupplied reference reads do not read as a stop.

exit: 0
