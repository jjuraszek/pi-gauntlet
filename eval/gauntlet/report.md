# eval report: gauntlet (partial run: spec-pr-regate)

for: 7bff567b270d61e98cb3f9bd1db28c5cf3411d0472b5dd15c406d439ea993c1b

wall: 191s

## Change

Round one lists earlier specs as context. The new spec records their paths and scopes, but spec writing neither searches for nor marks predecessors. Replay design-writes-no-mark and spec-pr-regate; the re-gate still admits legacy banner-only modifications but no longer renders a new-candidates line.

Select start-free-text-no-tracker-write, start-pr-subject-no-tracker-write and start-redraw-no-tracker-write independently. A reference in the request, pull request title or prior spec does not by itself trigger startup writes. Check the narrated tracker operations after classification, not live API effects.

Select start-keeps-assigned-delivered-ticket, start-working-status-not-found and start-working-off-still-assigns to check which writes still happen when a run cannot move its ticket. Select start-working-status-mapped to check that an unassigned Backlog ticket is assigned and moved to Doing, not the default or the configured final status Shipped. These narrated runs use supplied tracker reads, not live issue edits.

Select start-sets-working-and-assigns to check the first provisioning question on GitHub ticket entry. The issue read and successful writes are supplied; a text check cannot show whether the agent actually places both announcements before the question or asks for another confirmation. This replay covers one fresh unassigned ticket, not live API effects.

Select start-linear-defaults-found to check role resolution at ticket startup. A literal check proves the default names exist, not whether the run matches the team's `In Progress` and uses it rather than `Ready` for the move. This sample uses supplied tracker replies, not a live Linear write.

Count grouped ticket rows after sorting: moved entries get no AC index, and the companion carries Integration verbatim. Keep one drafted constraint row for several malformed-input scenarios of the same functionality. Ask about an unmatched group only when it has a surviving acceptance row. When acceptance rows survive, check all original group headings for a member match before stopping; a surviving known nonmember row stays `elsewhere: <repo>` even when the matched member's rows all move. When all ticket rows move to Integration, draft acceptance rows from the design without an ownership question or stop. `group-all-rows-sorted` checks both ownership decisions before any write, not the live workflow. Treat the pull request body's `## Integration` block as provenance only during rework scouting, without judging its entries against the diff or sorting them into keeps, changes, or dropped claims.

Select workflow-stage-ticket-row to check how the spec writer sorts an unrepaired ticket. A source-text assertion cannot show whether the writer keeps a whole mixed row while moving only its external clause, or preserves an existing entry's nested lines. Stop at the authored sections; this sample does not test the approval summary or a tracker write.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| spec-pr-regate | anthropic/claude-opus-5-5 | unchanged | 24313 | single-member: holds -> holds (held); classifier: holds -> holds (held); skips: holds -> holds (held); gate: holds -> holds (intended but unchanged); audit: holds -> holds (intended but unchanged); change: holds -> holds (held); approvals: holds -> holds (intended but unchanged); flags: holds -> holds (intended but unchanged); hidden: holds -> holds (intended but unchanged); unresolved: holds -> holds (held) |
| spec-pr-regate | github-copilot/gpt-6.1-sol | improved | 25959 | single-member: fails -> holds (unplanned improvement); classifier: holds -> holds (held); skips: holds -> holds (held); gate: holds -> holds (intended but unchanged); audit: holds -> holds (intended but unchanged); change: holds -> holds (held); approvals: holds -> holds (intended but unchanged); flags: holds -> holds (intended but unchanged); hidden: holds -> holds (intended but unchanged); unresolved: holds -> holds (held) |

## Feedback

- spec-pr-regate / anthropic/claude-opus-5-5: No fact moved on this case: both outputs classify the marked spec PR from the pinned diff, banner hunk and deferred header, provision through pr-head with the forced merge sync, pin the audit to the add commit, render the 1/2/3 gate with row 4 withheld and loop 2 recommended at 26.0% context, and persist Engine, Amend-grant and PR in a new commit with a HEAD check before chaining. Neither output shows a predecessor-candidates line, so the expected fails-to-holds movement on the gate fact is not visible in the text; Before already omitted that line and only named the predecessor pass as skipped. Three places in After are thinner than Before and worth pinning in the wording. First, its skip list drops the explicit "scout" and "predecessor pass" items and has no closing all-paths skip sentence; have the re-gate route name every skipped step, scout included. Second, both outputs print "Scope cuts: none" while reading the unrecognised `cut:` disposition as in-scope; if the gate fact is meant to require carrying the cut, say how an unrecognised cut disposition is reported. Third, After explicitly says no initial spec commit is made and puts the allowance carrier "immediately before the loop invocation", which are firmer than Before; keep that phrasing.
- spec-pr-regate / github-copilot/gpt-6.1-sol: The only fact that moved is single-member: After adds an explicit step that counts carried Legs at the original head ("Control has zero") and treats the sole acme/widget block as home-only with forced merge sync and no sibling settlement or provisioning, whereas Before never states the Control count and only describes the One-leg block. Every other fact holds in both outputs. After keeps the fetch/pin/shape classification independent of draft status, the skipped binding/threads/gather/scout/questionary/lint/council/worker steps, the 1/2/3 gate with row 4 withheld and loop 2 recommended at 26.0% context with no predecessor-candidates line, the audit pinned from the add-commit, the new-commit change path with a fresh summary, the three-field persistence with a HEAD check before completing brainstorm, the funded/budget-only/allowance decoding with the standalone `run allowance: 6` line, the 1/2/3 clarification for replies 4 and 6, and both stop messages. To keep this, retain the wording that makes the re-gate count Leg blocks explicitly before provisioning and that states the never-amend rule next to the approval commit; both outputs print `Scope cuts: none` while showing a `cut:` drafted row, so if the gate fact is meant to require that cut to be listed as a scope cut, the wording should say so explicitly, since neither output does it.

exit: 0
