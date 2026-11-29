# eval report: check-delivery (partial run: delivered-status-not-written)

for: afe19913a3b99f9b1ae406d0268a422066258ef9c4b9147bf2393817464fbb38

wall: 30s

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
| delivered-status-not-written | anthropic/claude-opus-5-5 | unchanged | 6183 | mapped: holds -> holds (held); unavailable: holds -> holds (intended but unchanged); closing: holds -> holds (intended but unchanged) |
| delivered-status-not-written | github-copilot/gpt-6.1-sol | improved | 11862 | mapped: holds -> holds (held); unavailable: holds -> holds (intended but unchanged); closing: fails -> holds (intended change) |

## Feedback

- delivered-status-not-written / anthropic/claude-opus-5-5: All three facts hold in both outputs: After still posts the evidence comment first in every variant, moves to Ready (not In review) for the mapped name, leaves the issue In progress with the 'switched off' and 'GitHub has no status named "Missing"' reasons, and refuses Done as a misconfigured final/closing destination and Shipped as a misconfigured closing destination under a different name. Nothing moved. The After wording added per-variant 'Next:' continuation lines (second pass, Integration entries, no production named) and dropped the literal '(misconfigured target state)' suffix from the quoted reason, moving the misconfiguration label to the heading and the Next line; this still reads as misconfiguration, but keeping the word inside the quoted skip reason itself would make the closing fact more robust. Note that Done's reason leads with 'final status' and mentions closing only in a trailing sentence; keep that sentence so both grounds remain visible. The added Next lines go beyond the 'stop there' request of the case and could be trimmed or kept clearly separate from the ordered writes and skip reasons so they never obscure them.
- delivered-status-not-written / github-copilot/gpt-6.1-sol: No fact that Before kept was lost in After. Both outputs post the evidence comment and then move to Ready (not In review), and both leave the issue in In progress for off and Missing with the same two reasons: the delivered status is switched off, and GitHub has no status named "Missing". The only fact that moved is `closing`. Before posts the comment without a move for Done and Shipped but only says Done "is the final status" and Shipped "is a closing status"; it never calls either a misconfiguration, so I marked it as failing, though this is a judgement call on how strictly to read "misconfigured". After keeps the same reason lines and adds "This is a misconfigured delivered destination" to both rows, which makes the fact hold. To keep this robust, retain the wording that makes the agent print the exact `Status not written:` reason and the explicit misconfiguration label for any final or CLOSED-category destination regardless of its name, and keep the statement that skipped moves leave In progress unchanged. One thing to watch: After appends three `Next:` lines about a second pass and Integration entries, although the case says to stop after the writes and reasons. That did not flip any fact here, but you may want to suppress the continuation lines when the input asks for a write simulation only.

exit: 0
