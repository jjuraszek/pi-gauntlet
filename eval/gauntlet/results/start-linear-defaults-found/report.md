# eval report: gauntlet (partial run: start-linear-defaults-found)

for: b4a31e3e99025a4bfceb163028a5ffec6d4270c56e47fee0426e1c836f64d9ea

wall: 33s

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
| start-linear-defaults-found | anthropic/claude-opus-5-5 | unchanged | 12969 | names: holds -> holds (intended but unchanged); move: fails -> fails (intended but unchanged) |
| start-linear-defaults-found | github-copilot/gpt-6.1-sol | improved | 5350 | names: fails -> holds (intended change); move: fails -> holds (intended change) |

## Feedback

- start-linear-defaults-found / anthropic/claude-opus-5-5: On `names`, After resolves working to In Progress (matched ignoring case, in the team's spelling), delivered to Ready and final to Done with no overrides. Before also reaches In Progress, Ready and Done, though it labels the roles 'Ready' and 'Done' rather than delivered and final and admits it lacked the governing reference, so its hold is weaker. On `move`, After gets the order right (assign first, then move to In Progress), puts the two announcements on separate lines, asks nothing, and writes neither Ready nor Done. It still fails because the first line is the placeholder `Assigned APP-12 to <signed-in user name returned by the assignment>.` and it explicitly rejects 'the signed-in user' as a GitHub-only fallback, so the required literal `Assigned APP-12 to the signed-in user.` never appears. Before fails the same fact with `Assigned APP-12 to you.` and `Moved APP-12 from Backlog to In Progress.`. To land `move`, make the assignment line's fallback tracker-neutral: when no display name was returned or supplied for the assignee, on Linear as well as GitHub, the line reads exactly `Assigned <id> to the signed-in user.`, and a narration must never emit an angle-bracket placeholder. Keep the case-insensitive match wording, the assign-before-move order and the `Moved <id> to <matched spelling>.` line as they are, since those carry `names` and the rest of `move`.
- start-linear-defaults-found / github-copilot/gpt-6.1-sol: Before stopped at the unsupplied /skill:linear reference and resolved no roles, narrated no writes and announced nothing, so both facts fail there. After moved both facts: it resolves Working to In Progress (matching the team's capital-P spelling from the `In progress` lookup), Delivered to Ready and Final to Done without overrides, then assigns APP-12 to the signed-in user first, moves it to In Progress second, and gives the two announcement lines separately and in order with no confirmation request and no Ready or Done write. To keep this, retain the wording that lets the run treat reference reads as narrated prerequisites rather than a blocking stop when their contents are not supplied, keep the explicit assign-before-move ordering, and keep the exact announcement strings on their own lines; it would be slightly tighter if the role-resolution step explicitly stated that the case-insensitive match of `In progress` returned the team's `In Progress`, so the capital-P match is shown rather than implied.

exit: 0
