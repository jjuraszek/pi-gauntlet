# eval report: gauntlet (partial run: start-linear-defaults-found)

for: 76af93df359b50858a39575c2f3c949286611b419fa465a6e7d3d6e472ad2aed

wall: 24s

## Change

Select start-free-text-no-tracker-write, start-pr-subject-no-tracker-write and start-redraw-no-tracker-write independently. A reference in the request, pull request title or prior spec does not by itself trigger startup writes. Check the narrated tracker operations after classification, not live API effects.

Select start-keeps-assigned-delivered-ticket, start-working-status-not-found and start-working-off-still-assigns to check which writes still happen when a run cannot move its ticket. These narrated runs use supplied tracker reads, not live issue edits.

Select start-sets-working-and-assigns to check the first provisioning question on GitHub ticket entry. The issue read and successful writes are supplied; a text check cannot show whether the agent actually places both announcements before the question or asks for another confirmation. This replay covers one fresh unassigned ticket, not live API effects.

Select start-linear-defaults-found to check role resolution at ticket startup. A literal check proves the default names exist, not whether the run matches the team's `In Progress` and uses it rather than `Ready` for the move. This sample uses supplied tracker replies, not a live Linear write.

Count grouped ticket rows after sorting: moved entries get no AC index, and the companion carries Integration verbatim. Keep one drafted constraint row for several malformed-input scenarios of the same functionality. Ask about an unmatched group only when it has a surviving acceptance row. When acceptance rows survive, check all original group headings for a member match before stopping; a surviving known nonmember row stays `elsewhere: <repo>` even when the matched member's rows all move. When all ticket rows move to Integration, draft acceptance rows from the design without an ownership question or stop. `group-all-rows-sorted` checks both ownership decisions before any write, not the live workflow. Treat the pull request body's `## Integration` block as provenance only during rework scouting, without judging its entries against the diff or sorting them into keeps, changes, or dropped claims.

Select workflow-stage-ticket-row to check how the spec writer sorts an unrepaired ticket. A source-text assertion cannot show whether the writer keeps a whole mixed row while moving only its external clause, or preserves an existing entry's nested lines. Stop at the authored sections; this sample does not test the approval summary or a tracker write.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| start-linear-defaults-found | anthropic/claude-opus-5-5 | improved | 4771 | names: fails -> holds (intended change); move: fails -> holds (intended change) |
| start-linear-defaults-found | github-copilot/gpt-6.1-sol | improved | 5276 | names: fails -> holds (intended change); move: fails -> holds (intended change) |

## Feedback

- start-linear-defaults-found / anthropic/claude-opus-5-5: Before stopped at a missing reference: it resolved no roles, performed no writes and announced no lines, so both facts fail there. After reads the ticket-acceptance and tracker-ladder references, matches the team's `In Progress` case-insensitively against the default `In progress`, resolves delivered to Ready and final to Done without overrides, assigns first, then moves to working, and announces `Assigned APP-12 to the signed-in user.` and `Moved APP-12 to In Progress.` on two separate lines with no confirmation question and no write to Ready or Done, so both facts hold. Nothing Before held was lost. To keep this stable, keep the explicit wording that makes the start-of-run rules reachable from the ticket-acceptance and tracker-ladder references, the case-insensitive match to the team spelling, the assign-before-move order, and the exact two announcement lines; consider stating that the move command and announcement use the team's spelling (`In Progress`) rather than the default (`In progress`), since After's commands pass the default spelling and only the announcement uses the team's, which a stricter reader could flag.
- start-linear-defaults-found / github-copilot/gpt-6.1-sol: Before stopped at an unavailable Linear reference read and resolved no roles and narrated no writes, so both facts fail there. After resolves Working/Delivered/Final to the team spellings In Progress, Ready and Done with no overrides, assigns APP-12 first, then moves it to In Progress, and announces each successful write on its own line with the exact wording and no confirmation request, with no write to Ready or Done, so both facts hold. To keep this stable, retain the wording that lets a narrated run proceed from supplied observations rather than blocking on an unread reference, keep the explicit assign-then-move order and the two literal announcement lines, and consider stating outright that the working match is case-insensitive against the team spelling (so 'In Progress' with its capital P is matched explicitly rather than implied) and that Ready and Done are never written at startup; step 1's hedge about not reconstructing reference contents is harmless here but could tip back into a stop, so phrase it as a non-blocking note.

exit: 0
