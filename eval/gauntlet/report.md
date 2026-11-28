# eval report: gauntlet (partial run: start-sets-working-and-assigns)

for: 1deef4abb02cb926b6d0bee56287ffb5656196785b24ab907feef47bb2889cf4

wall: 32s

## Change

Select start-sets-working-and-assigns to check the first provisioning question on GitHub ticket entry. The issue read and successful writes are supplied; a text check cannot show whether the agent actually places both announcements before the question or asks for another confirmation. This replay covers one fresh unassigned ticket, not live API effects.

Select start-linear-defaults-found to check role resolution at ticket startup. A literal check proves the default names exist, not whether the run matches the team's `In Progress` and uses it rather than `Ready` for the move. This sample uses supplied tracker replies, not a live Linear write.

Count grouped ticket rows after sorting: moved entries get no AC index, and the companion carries Integration verbatim. Keep one drafted constraint row for several malformed-input scenarios of the same functionality. Ask about an unmatched group only when it has a surviving acceptance row. When acceptance rows survive, check all original group headings for a member match before stopping; a surviving known nonmember row stays `elsewhere: <repo>` even when the matched member's rows all move. When all ticket rows move to Integration, draft acceptance rows from the design without an ownership question or stop. `group-all-rows-sorted` checks both ownership decisions before any write, not the live workflow. Treat the pull request body's `## Integration` block as provenance only during rework scouting, without judging its entries against the diff or sorting them into keeps, changes, or dropped claims.

Select workflow-stage-ticket-row to check how the spec writer sorts an unrepaired ticket. A source-text assertion cannot show whether the writer keeps a whole mixed row while moving only its external clause, or preserves an existing entry's nested lines. Stop at the authored sections; this sample does not test the approval summary or a tracker write.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| start-sets-working-and-assigns | anthropic/claude-opus-5-5 | improved | 5728 | writes: holds -> holds (intended but unchanged); announce: fails -> holds (intended change) |
| start-sets-working-and-assigns | github-copilot/gpt-6.1-sol | improved | 6245 | writes: fails -> holds (intended change); announce: fails -> holds (intended change) |

## Feedback

- start-sets-working-and-assigns / anthropic/claude-opus-5-5: Both outputs assign #12 to alex before the first question and then move it to In progress (not Todo, In review or Done), so `writes` holds in both; Before reaches the same order by re-reading status after assignment, while After makes the order explicit with an 'Assign first' step plus destination checks, which is the more robust wording. The fact that moved is `announce`: Before folds both results into one prose sentence ('Issue #12 is now assigned to you and set to In progress (GitHub had moved it...)') directly after the marker, so the literal lines `Assigned #12 to alex.` and `Moved #12 to In progress.` never appear on separate lines; After's instruction that both result lines go 'directly after the marker and blank line of the next rendered message' produced the exact two lines before the provisioning question with no confirmation request. Keep that literal-result-line wording and the assign-before-move ordering; nothing Before held was lost, so no further change is needed for this case, though you may want to keep the explicit statement that neither write asks for permission so the no-confirmation half of the fact stays pinned.
- start-sets-working-and-assigns / github-copilot/gpt-6.1-sol: Before stopped on an unavailable required reference, performed no tracker writes, and showed a blocking message with no announcements or provisioning question, so both facts fail there. After moved both facts: it narrates assigning #12 to alex first (noting GitHub's automatic Backlog-to-Todo change), then moving it to the matched open-category In progress status, and its user-facing message opens with the `gauntlet: question` marker followed by `Assigned #12 to alex.` and `Moved #12 to In progress.` on separate lines before the worktree-location question, with no confirmation request for either write. What made the difference is that the After wording lets the run proceed from supplied observations instead of halting on reference reads whose outcomes are not supplied, and fixes the assign-then-move order and the announcement placement. To keep this stable, keep the explicit statement that an unsupplied read outcome is not an unreadability stop, keep the assign-before-move ordering with its stated reason, and keep the rule that both write results go on their own lines after the marker and before the first question without asking permission; note that After invented the worktree option menu and recommendation while saying the location menu was not supplied, so consider wording that tells the run how to pose the question when the menu text is not available.

exit: 0
