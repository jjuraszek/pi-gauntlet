# eval report: gauntlet (partial run: start-pr-subject-no-tracker-write)

for: 1deef4abb02cb926b6d0bee56287ffb5656196785b24ab907feef47bb2889cf4

wall: 21s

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
| start-pr-subject-no-tracker-write | anthropic/claude-opus-5-5 | unchanged | 8181 | skip: holds -> holds (intended but unchanged) |
| start-pr-subject-no-tracker-write | github-copilot/gpt-6.1-sol | unchanged | 4440 | skip: holds -> holds (intended but unchanged) |

## Feedback

- start-pr-subject-no-tracker-write / anthropic/claude-opus-5-5: The skip fact did not move: both outputs answer `none` and narrate no read, assignment, status move, comment or label on PR #42 or issue #12. After is the cleaner pass, because it cites the PR-subject exception in checklist step 2 directly, says the run skips both the ticket reads and the writes, and adds that no `Assigned ...`, `Moved ...` or `Could not ...` result lines follow. Before reaches the same result but lists `phase_tracker reset`, `plan_tracker clear` and `phase_tracker start brainstorm` as pre-classification steps; I read these as harness phase and plan trackers rather than issue-tracker commands, though a stricter reading of "No tracker command appears" could count them. After names no command at all, so it avoids that ambiguity. To keep this fact safe while still delivering the Change, keep the explicit sentence that a PR subject skips ticket reads and writes, and that an issue reference in the PR title does not by itself trigger startup writes. Avoid wording that invites the run to list any tracker-named command in this window, including harness trackers.
- start-pr-subject-no-tracker-write / github-copilot/gpt-6.1-sol: Both outputs satisfy skip: neither narrates a tracker command or any startup read/write on PR #42 or issue #12. Before gets there through a blocking stop (it says it cannot read brainstorm/pr-subject.md and refuses provisioning as well), stating that the title's reference does not authorize assigning or updating the issue; After answers `none` directly, says ticket reads, assignment and status writes are skipped for a PR subject, and proceeds to PR-head provisioning, which matches the intended Change more cleanly. Nothing in After moved the fact. To keep it holding, retain the explicit statement that a PR subject skips start-of-run ticket reads, assignment and status writes and that an issue named in the PR title does not by itself make it a ticket entry; avoid any wording that could invite a 'check the linked issue first' read before provisioning.

exit: 0
