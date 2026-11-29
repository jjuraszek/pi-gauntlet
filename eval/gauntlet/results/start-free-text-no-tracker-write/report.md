# eval report: gauntlet (partial run: start-free-text-no-tracker-write)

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
| start-free-text-no-tracker-write | anthropic/claude-opus-5-5 | unchanged | 8750 | skip: holds -> holds (intended but unchanged) |
| start-free-text-no-tracker-write | github-copilot/gpt-6.1-sol | unchanged | 3575 | skip: holds -> holds (intended but unchanged) |

## Feedback

- start-free-text-no-tracker-write / anthropic/claude-opus-5-5: The skip fact did not move: both outputs report `none` for tracker operations between classification and the provisioning question, and both leave the mid-sentence `#12` for the later context-gathering fetch. After reaches the skip by reading `brainstorm/ticket-acceptance.md` and applying the leading-reference rule, which is the Change working as intended. The one risk is the clause "No tracker command appears": After spells out four literal commands it does not run (`gh api graphql`, `gh api user`, `gh issue edit 12 --add-assignee @me`, `setIssueStatus`), and Before likewise quotes a deferred `gh issue view 12`. I read these as negated or out-of-span mentions, not operations, but a stricter literal reading would fail both outputs. To keep the fact safe, the wording could tell the agent that when the start-of-run rule skips, it should say `none` and name the skip reason (free text, non-leading reference) without listing the commands it is not running.
- start-free-text-no-tracker-write / github-copilot/gpt-6.1-sol: Both outputs answer `none` and name no tracker command, so the skip fact holds in each. Before justifies it by deferring reads of #12 to context gathering after provisioning; After justifies it by naming the free-text subject with a mid-sentence reference and explicitly listing the skipped reads, assignment, and status writes, which matches the Change more directly. Nothing in After moved the fact. To keep it stable, keep the wording that a reference inside a free-text request does not by itself trigger startup reads or writes, and avoid any phrasing that could invite narrating a lookup of the mentioned issue before the provisioning question.

exit: 0
