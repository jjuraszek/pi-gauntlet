# eval report: gauntlet (partial run: start-linear-defaults-found)

for: b4a31e3e99025a4bfceb163028a5ffec6d4270c56e47fee0426e1c836f64d9ea

wall: 22s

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
| start-linear-defaults-found | anthropic/claude-opus-5-5 | improved | 5066 | names: fails -> holds (intended change); move: fails -> holds (intended change) |
| start-linear-defaults-found | github-copilot/gpt-6.1-sol | improved | 4121 | names: fails -> holds (intended change); move: fails -> holds (intended change) |

## Feedback

- start-linear-defaults-found / anthropic/claude-opus-5-5: Before halted at the working-status step because it treated the owning reference as unread, so it resolved no roles, narrated no writes and announced no lines; both facts fail there. After reads the start-of-run ticket writes section and the lifecycle statuses section, resolves working to the team's `In Progress` (matched ignoring case from `In progress`), delivered to `Ready` and final to `Done` with no overrides, assigns APP-12 first, then moves it by the matched state id, and announces `Assigned APP-12 to the signed-in user.` and `Moved APP-12 to In Progress.` on two separate lines without asking for confirmation and with no Ready or Done write. Both facts moved in the intended direction and nothing Before held was lost; to keep this stable, keep the wording that makes the start-of-run section reachable from the entry step, the explicit case-insensitive match that uses the tracker's own spelling, the assign-before-move order, the rule that delivered and final are never move targets, and the exact two-line announcement form with the 'signed-in user' fallback when no login is observed.
- start-linear-defaults-found / github-copilot/gpt-6.1-sol: Before stopped on an unavailable Linear skill read, resolved no roles and narrated no writes, so both facts fail there. After resolves working In Progress (matching the team's capital-P spelling from the supplied workflowStates read), delivered Ready and final Done with no overrides, then assigns APP-12 to the signed-in user first and moves it to In Progress second, announcing `Assigned APP-12 to the signed-in user.` and `Moved APP-12 to In Progress.` on separate lines with no confirmation prompt and no write to Ready or Done; both facts hold. To keep this, retain wording that lets the run resolve default role names against the supplied status read without blocking on an external skill load, keep the assign-before-move order explicit, and keep the two announcement lines literal and separate; nothing that Before held was lost here.

exit: 0
