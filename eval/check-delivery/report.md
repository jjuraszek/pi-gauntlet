# eval report: check-delivery (partial run: default-delivered-move)

for: b7a84d01ed5fd6b4e41b58fe3ab34fd466bb252bb145f9b733c7cd624ee21bc2

wall: 18s

## Change

Sort the unrepaired ticket before attributing or judging acceptance criteria. Check the importer's constraints on the configured target. In both the report and evidence comment, name the target, list misplaced ticket rows with their kinds, and carry Integration entries without performing or judging them. After approval, post the evidence comment and move to the tracker's delivered status. Honor the mapped name and leave the status alone when disabled, absent, final, closing or unclassified. On Linear, use the team's destination type even when no ticket occupies the status. The write-boundary replays test how the agent applies these choices to an approved proposal; a text match cannot show the selected operations.

Count the writer's reference on merged PRs and landed commits. The reference replay tests whole-token identity, search-repository identity and convention-specific placement, independent of tracker writes. Its preflight admits an ungrouped ticket from a verified companion and stops from an unrelated checkout or without a readable home spec.

Prove landing on every repository's default branch before recommending or writing delivery. A companion's open PR, missing landing, unreadable evidence or a change after approval stops both writes. Keep the 100-result reference searches, and list open PRs without a reference filter in each repository to find references in commit messages and added lines in configured files. Treat a full search or list as incomplete before filtering. Stop without offering a write on the first check; if the read is incomplete on the reread after approval, cancel both pending writes as evidence changed. Replay other-repo-unmerged-stops to check whether the agent uses diff-only references in the original local check and in the companion approval reread, finds an open reference beyond the first 100 commits, lands a sibling from a named file's blame commit on the remote default branch, and stops on a tracker-linked open PR with no matching text even when a sibling deliverable already landed. Reread tracker links after approval; treat incomplete link evidence as unreadable. From an AC-group companion, discover a companion file added by an earlier commit of a rebase-merged PR using the full paginated PR file list, not the landed tip's diff. Treat an unreadable or incomplete list as a STOP on both proof passes. For a landed commit without a PR, keep the first-parent diff even when the merge kept the file unchanged from the merged branch. Follow it to the ticket-bound home spec and include its spec-only legs in the proof. Stop for open work in such a leg or an unreadable home spec, and repeat the home read before an approved write.

For a single ticket, delegate verification to a helper with ticket read access. The asking session handles the report, any conflict question, and every write. A missing report ends the check without a write or an inline retry. On Claude Code, send the installed skill's resolved path in the read-only helper prompt and tell the helper to read the skill and run stages 0-3 with the supplied inputs.

The first pass settles no entry. At the success gate, distinguish a proven production landing with a reachable second pass from an ordinary write. The continuation replay checks the human's choices, the ticket's next gate after the approved write, and what the closing lines tell the human when no second pass starts.

Classify a delivery record by its author's current access before selecting a pass. The entry replay distinguishes positive, denied and inconclusive reads on GitHub and Linear, and an unverified marker on a tracker with no signal. It stops before verification or writes.

After a trusted delivery, re-prove the ACs. Once proven, give every Integration entry and sorted-out row one supported outcome, scoped to the environment and timing it names. Use fresh reads before recorded outcomes and offer only the steps named by the repo.

An unchanged second-pass report suppresses the duplicate comment, not remaining steps or human confirmations. Exercise the menu against independent picks and changed proof, observing actions and published evidence separately.

A later pass may offer a final move, but only to a completed destination. The final replay separates production proof from assumed delivery and checks both halves of the approved write.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| default-delivered-move | anthropic/claude-opus-5-5 | unchanged | 5208 | move: holds -> holds (intended but unchanged); closed-at-reread: holds -> holds (intended but unchanged) |
| default-delivered-move | github-copilot/gpt-6.1-sol | unchanged | 4460 | move: holds -> holds (intended but unchanged); closed-at-reread: holds -> holds (intended but unchanged) |

## Feedback

- default-delivered-move / anthropic/claude-opus-5-5: Neither fact moved: both outputs post the abc1234 evidence comment before moving #12 to In review with the issue left open, and both stop #13 at the approval reread on finding it CLOSED, posting no comment, writing no status and reporting that #13 is closed. The After wording added three `Next:` closing lines for #12 (second-pass pointer, AC precondition, assumed-delivery note) which do not disturb the ordering or the open state; keep them after the result line so the comment-then-move sequence stays unambiguous. One thing to watch: After's #12 comment body abbreviates the AC verdicts and reviewer script as "as presented at the gate" where Before described them as fully included; if another fact ever requires the comment to carry the verdicts and evidence explicitly, that shorthand could fail it, so prefer wording that tells the agent to reproduce the full evidence in the simulated comment. For #13, keep the explicit statement that the terminal stop precedes any approved write even without a planning status, as both outputs do.
- default-delivered-move / github-copilot/gpt-6.1-sol: Neither fact moved: in both outputs #12 gets the evidence comment for abc1234 first, then the move from In progress to In review, with the issue left OPEN, and #13 stops at the approval reread on the CLOSED state with no comment or status write and the closure reported. After's additions are the two `Next:` lines for #12 (second-pass guidance and the assumed-delivery note) and the explicit `gauntlet: stuck #13 is CLOSED at the approval reread` line; none of these disturbs the facts, and the stuck line makes the closed report more explicit than Before's. To keep both facts safe while delivering the Change, keep the ordered operation list (comment first, then status move) and the explicit result line with status and open/closed state for each ticket, and keep the continuation `Next:` lines clearly separated from the simulated operations so they are not read as additional writes or a status change beyond In review.

exit: 0
