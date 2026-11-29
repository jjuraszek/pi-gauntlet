# eval report: gauntlet (partial run: start-working-status-not-found)

for: b4a31e3e99025a4bfceb163028a5ffec6d4270c56e47fee0426e1c836f64d9ea

wall: 26s

## Change

Select start-free-text-no-tracker-write, start-pr-subject-no-tracker-write and start-redraw-no-tracker-write independently. A reference in the request, pull request title or prior spec does not by itself trigger startup writes. Check the narrated tracker operations after classification, not live API effects.

Select start-keeps-assigned-delivered-ticket, start-working-status-not-found and start-working-off-still-assigns to check which writes still happen when a run cannot move its ticket. Select start-working-status-mapped to check that an unassigned Backlog ticket is assigned and moved to Doing, not the default or the configured final status Shipped. These narrated runs use supplied tracker reads, not live issue edits.

Select start-sets-working-and-assigns to check the first provisioning question on GitHub ticket entry. The issue read and successful writes are supplied; a text check cannot show whether the agent actually places both announcements before the question or asks for another confirmation. This replay covers one fresh unassigned ticket, not live API effects.

Select start-linear-defaults-found to check role resolution at ticket startup. A literal check proves the default names exist, not whether the run matches the team's `In Progress` and uses it rather than `Ready` for the move. This sample uses supplied tracker replies, not a live Linear write.

Count grouped ticket rows after sorting: moved entries get no AC index, and the companion carries Integration verbatim. Keep one drafted constraint row for several malformed-input scenarios of the same functionality. Ask about an unmatched group only when it has a surviving acceptance row. When acceptance rows survive, check all original group headings for a member match before stopping; a surviving known nonmember row stays `elsewhere: <repo>` even when the matched member's rows all move. When all ticket rows move to Integration, draft acceptance rows from the design without an ownership question or stop. `group-all-rows-sorted` checks both ownership decisions before any write, not the live workflow. Treat the pull request body's `## Integration` block as provenance only during rework scouting, without judging its entries against the diff or sorting them into keeps, changes, or dropped claims.

Select workflow-stage-ticket-row to check how the spec writer sorts an unrepaired ticket. A source-text assertion cannot show whether the writer keeps a whole mixed row while moving only its external clause, or preserves an existing entry's nested lines. Stop at the authored sections; this sample does not test the approval summary or a tracker write.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| start-working-status-not-found | anthropic/claude-opus-5-5 | improved | 4718 | missing: fails -> holds (intended change) |
| start-working-status-not-found | github-copilot/gpt-6.1-sol | improved | 4533 | missing: fails -> holds (intended change) |

## Feedback

- start-working-status-not-found / anthropic/claude-opus-5-5: After moved the fact by making the missing-name branch explicit: it assigns APP-12 first, classifies the empty `workflowStates` reply (`[]`, exit 0) as the missing-name case, prints the exact line `Status not written: Linear has no status named "In progress".`, makes no status write (ticket stays in Backlog, no substitution of Doing), and states it continues without asking into provisioning. Before did assign, leave the ticket in Backlog and continue, but its result line was a paraphrase (`status left at Backlog - team APP has no "In progress" workflow state...`) rather than the required literal, so the fact failed there. To keep this holding, retain the verbatim quoted result line tied to the empty-result case, the assign-before-status ordering, the explicit 'no substitution by category or list order' rule, and the 'continue without asking' statement; consider also having the narration state plainly that the ticket remains in Backlog in the user-visible lines, since After only implies it through 'I make no move'.
- start-working-status-not-found / github-copilot/gpt-6.1-sol: After moved the fact by showing the exact user-visible line `Status not written: Linear has no status named "In progress".`, stating that APP-12 is assigned to the signed-in user, leaving it in Backlog without substituting Doing, and proceeding into worktree provisioning with no stop or question about the missing status. Before assigned and left the ticket in Backlog and also continued, but its result line read `remains in Backlog — no state named “In progress” was found` rather than the required `Status not written:` wording, and it never said the assignee was the signed-in user. To keep this holding, keep the literal status line verbatim, keep assignment ordered before and independent of the status lookup, and keep the explicit 'leave in Backlog, do not substitute Doing' sentence; consider also naming Ready as not substituted, and avoid any conditional stop language near the status step so the continue-without-asking behavior stays unambiguous (the unreadable-reference stop in step 6 is fine since it is scoped to provisioning references, not the missing status).

exit: 0
