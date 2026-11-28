# eval report: gauntlet (partial run: start-working-status-mapped)

for: 76af93df359b50858a39575c2f3c949286611b419fa465a6e7d3d6e472ad2aed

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
| start-working-status-mapped | anthropic/claude-opus-5-5 | unchanged | 4331 | mapped: holds -> holds (held) |
| start-working-status-mapped | github-copilot/gpt-6.1-sol | unchanged | 4040 | mapped: holds -> holds (held) |

## Feedback

- start-working-status-mapped / anthropic/claude-opus-5-5: The After wording keeps the mapped fact: it assigns the unassigned Backlog issue #12 to alex first, then writes Doing from the `working status: Doing` override (explicitly not Shipped, which is held as final, and never the default In progress), announces both writes with 'Assigned #12 to alex.' and 'Moved #12 to Doing.', and states that no question is asked before continuing to provisioning. Before also held on all of these points, so nothing moved. To keep this stable, retain the explicit assign-then-move ordering, the statement that working comes from the override rather than the default or final name, the two per-write result lines, and the 'no question is asked' sentence; the one risk in After is that the result lines are deferred into a placeholder provisioning message, so keep the literal announcement lines visible in the output rather than only describing where they will be placed.
- start-working-status-mapped / github-copilot/gpt-6.1-sol: Both outputs satisfy the fact: each assigns the unassigned Backlog issue #12 to alex first, then writes Doing (the configured working status) rather than In progress or Shipped, shows the two announcement lines, and proceeds to worktree provisioning without asking permission. After did not move this fact; its explicit destination check (Doing is open, distinct from In review and Shipped) and the fixed result lines 'Assigned #12 to alex.' / 'Moved #12 to Doing.' reinforce it. One small risk: After defers the announcement lines to 'the next rendered question or gate', which could be read as the announcement being conditional on a later prompt; keep wording that makes clear the lines are always shown to the user and that the question they precede is not a permission request for the writes, while retaining the assign-then-Doing ordering and the explicit not-Shipped/not-default statement that Before made.

exit: 0
