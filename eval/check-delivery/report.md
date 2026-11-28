# eval report: check-delivery (partial run: other-repo-unmerged-stops)

for: d4109aa546961303900836f80a9e1d5529a4d2334e0239caf143de325e31af1a

wall: 53s

## Change

Sort the unrepaired ticket before attributing or judging acceptance criteria. Check the importer's constraints on the configured target. In both the report and evidence comment, name the target, list misplaced ticket rows with their kinds, and carry Integration entries without performing or judging them. After approval, post the evidence comment and move to the tracker's delivered status. Honor the mapped name and leave the status alone when disabled, absent, final or closing. The write-boundary replays test how the agent applies these choices to an approved proposal; a text match cannot show the selected operations.

Count the writer's reference on merged PRs and landed commits. The stage 1 replay tests whole-token identity, search-repository identity and convention-specific placement, independent of tracker writes.

Prove landing on every repository's default branch before recommending or writing delivery. A companion's open PR, missing landing, unreadable evidence or a change after approval stops both writes.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| other-repo-unmerged-stops | anthropic/claude-opus-5-5 | improved | 11213 | open: fails -> holds (unplanned improvement); landed: fails -> holds (unplanned improvement); branch: fails -> holds (unplanned improvement); limit: fails -> holds (unplanned improvement); leg: fails -> holds (intended change); changed: fails -> holds (intended change) |
| other-repo-unmerged-stops | github-copilot/gpt-6.1-sol | improved | 12728 | open: fails -> holds (unplanned improvement); landed: fails -> holds (unplanned improvement); branch: fails -> holds (unplanned improvement); limit: fails -> holds (unplanned improvement); leg: fails -> holds (intended change); changed: fails -> holds (intended change) |

## Feedback

- other-repo-unmerged-stops / anthropic/claude-opus-5-5: Before kept none of these facts, so After has no regressions; all six moved from fails to holds, not only the expected leg and changed. The wording that did it is treating a companion repository's PR carrying the qualified reference as a deliverable and requiring landing on every repository's default branch: that turns A into a stop naming orchard/web#9, makes B carry `Landed elsewhere: orchard/web - orchard/web#9` in both report and comment while keeping web rows `elsewhere` with no row-level check, and makes C, D and E stop with no writes. Reading the bound spec's leg list when the ticket has no groups moved leg, and the reread before the first write that cancels both writes moved changed. Before's D did stop with no writes, but it blamed a truncated local search rather than an unreadable orchard/web, so I marked it fails; keep the `cannot read <repo>` wording that names the repository. Two things could be tightened: C's headline says `nothing merged ... in orchard/web` and only the body explains that the commit is not on web's default branch, so a distinct stop reason for merged-off-default would make that fact more robust. B's gate makes the status move conditional (`provided that status exists and does not close the issue`) but the result then states it moved, so have the output state the resolved destination check before asserting the move.
- other-repo-unmerged-stops / github-copilot/gpt-6.1-sol: Before held none of these facts, so After lost nothing: Before read PR 9's `(ref orchard/api#12)` title as a mere mention, let A, B and C proceed on local evidence alone, hedged D and F behind scope conditions, and declined to treat E's spec leg as a proof obligation. After moved all six, not only the expected `leg` and `changed`. Three things did it: counting the qualified reference as a deliverable, requiring landing on every repository's remote default branch (the union of ticket groups and bound spec legs), and a mandatory post-approval refresh that cancels the whole write. That gave A a stop naming PR 9, B a `Landed elsewhere: orchard/web` line with PR 9 and no row-level check, C a stop on the failed ancestry check, D an unconditional `cannot read orchard/web` stop, E a stop for nothing merged in the spec leg, and F a cancellation for `evidence changed after approval`. Two places are fragile and worth tightening. First, B only continues conditionally ("can proceed if the remaining delivery checks are all-clear") and then lists missing SHA and payload inputs; wording that says to proceed on the supplied reads when repository proof passes, and not to demand unsupplied inputs, would keep `landed` from slipping into a stuck result. Second, the closing note that a findings-only comment may be offered on failure snapshots sits close to contradicting the no-write facts; keep it explicitly separate from the delivery comment and state that it is not offered unless asked. C's stop string also reads `nothing merged`, while the explanation carries the real reason; a dedicated stop reason for 'merged but not on remote default' would make `branch` robust.

exit: 0
