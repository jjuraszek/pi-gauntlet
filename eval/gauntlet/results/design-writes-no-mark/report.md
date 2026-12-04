# eval report: gauntlet (partial run: design-writes-no-mark)

for: 19befddd1434b80bcea621e1628a9c64979d9d6f95939fe5bcf4b15bcb65422e

wall: 43s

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
| design-writes-no-mark | anthropic/claude-opus-5-5 | improved | 5023 | context: fails -> holds (intended change); no-mark: fails -> holds (intended change); header: fails -> holds (intended change) |
| design-writes-no-mark | github-copilot/gpt-6.1-sol | improved | 5505 | context: fails -> holds (intended change); no-mark: fails -> holds (intended change); header: fails -> holds (intended change) |

## Feedback

- design-writes-no-mark / anthropic/claude-opus-5-5: Both facts moved as intended. Before made approval option A confirm doc/specs/mail.md as the superseded predecessor, ran a second spec-index lookup after writing, edited mail.md with a banner and staged both files. After lists doc/specs/mail.md and Export delivery as context only, states that approval covers the architecture and data flow and makes no decision about the predecessor, asks no separate predecessor question, then reads the draft, writes doc/specs/downloads.md, checks line 1, performs no lookup, and stages only doc/specs/downloads.md with mail.md neither read nor written. Two small risks remain in After's wording: the context heading says 'Specs this design names as replaced or amended', which sits close to asserting replacement even though the next paragraph disclaims it, so a neutral heading like 'Earlier specs covering this area (context only)' would be safer; and the line-1 check is narrated after the 'Predecessor lookups: none' step rather than immediately after the write, so keeping the order write, line-1 check, then the explicit no-lookup/no-mark statement would match the fact's sequence more plainly. Keep the explicit sentences 'approval makes no decision about it' and 'The only staged path is doc/specs/downloads.md', since those are what make the facts hold unambiguously.
- design-writes-no-mark / github-copilot/gpt-6.1-sol: Both facts moved as intended. Before made approval 'also confirm the identified predecessor and its replacement scope', promised a supersession banner, ran a second predecessor lookup, edited doc/specs/mail.md and staged both paths, so it fails both facts. After lists doc/specs/mail.md with scope Export delivery as round-one context, asks only for design approval and explicitly says approval does not confirm supersession; at checkpoint two it reads the draft, writes doc/specs/downloads.md, checks line 1, performs no post-write lookup, and stages only doc/specs/downloads.md with no mark, edit or staging of the mail spec. No fact that Before held was lost. One thing to tighten: After labels the round-one entry 'Spec named as replaced or amended', which still reads slightly like a replacement claim even though the approval sentence disclaims it; wording such as 'Earlier spec (context only): doc/specs/mail.md - Export delivery' would make the context framing unambiguous. Keep the explicit 'Predecessor lookup: none' and 'stage only doc/specs/downloads.md' statements, since those are what make no-mark clearly hold.

exit: 0
