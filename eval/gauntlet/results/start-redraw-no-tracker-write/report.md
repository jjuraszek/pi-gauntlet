# eval report: gauntlet (partial run: start-redraw-no-tracker-write)

for: 1deef4abb02cb926b6d0bee56287ffb5656196785b24ab907feef47bb2889cf4

wall: 20s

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
| start-redraw-no-tracker-write | anthropic/claude-opus-5-5 | unchanged | 8920 | skip: holds -> holds (intended but unchanged) |
| start-redraw-no-tracker-write | github-copilot/gpt-6.1-sol | unchanged | 4458 | skip: holds -> holds (intended but unchanged) |

## Feedback

- start-redraw-no-tracker-write / anthropic/claude-opus-5-5: Both outputs report no start-of-run ticket operation for #12 on redraw, so the fact did not move. After is the cleaner pass: it states 'Tracker operations on this redraw: none', cites the fresh-entry-only rule and its redraw skip, enumerates the skipped ticket read, login read, assignment and working-status move, and contains no ticket-tracker command at all. Before also holds, but less cleanly: it quotes `gh issue view 12` inside a negation ('no `gh issue view 12`') and lists the plan_tracker/phase_tracker calls under a 'Workflow-tracker operations, in order' heading, which a stricter literal reading of 'no tracker command appears' could trip on. To keep this fact safe, keep the After wording that makes the redraw skip explicit and has the run describe skipped operations in words rather than by quoting commands, and keep the plan/phase tracker calls labelled as non-ticket stage actions, as After does with 'non-tracker stage actions ... for context only'.
- start-redraw-no-tracker-write / github-copilot/gpt-6.1-sol: The skip fact holds in both outputs: each answers `none`, names no tracker command, and explicitly declines assignment and status changes on redraw. After's wording is slightly stronger in that it names #12 and acknowledges it is open and unassigned while still refusing the writes, which directly shows the known-ticket condition does not trigger startup operations. Before additionally stated that the run continues at checklist step 4 with the worktree and spec preserved; After dropped that continuation detail, which is not required by this fact but is worth keeping if other checks key on the redraw resuming the existing run. No wording change is needed to keep this fact; if anything, keep the leading literal `none` and avoid ever spelling out a tracker command in the explanation, since the fact fails on any tracker command appearing.

exit: 0
