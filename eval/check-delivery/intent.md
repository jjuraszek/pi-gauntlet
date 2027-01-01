for: 5321a3939a105f4489973b8c5fb16ebbf0db2c67556ff647efcb3a2fc8a4dd83

## Change
Take the delivered status from the shared lifecycle table: the `delivered status` line first, the older `target state` line only when that line is absent, and the tracker's default otherwise. Treat `delivered status: off` like `target state: off`: post the comment, leave the status alone and let a later run on the same commit select the second pass. Select delivered-status-override-and-default to check all four settings on one approved write; the text replay inspects the chosen operations, not live tracker writes.

Keep the approval choices numbered from 1 even after ordered findings. The confirmation-menu-without-layout-guide replay tests whether the inline agent separates the choices when it cannot read the layout guide. The menu-after-numbered-findings replay checks that the same agent can still interpret a legacy reply and typed approval. Checking the templates alone cannot show how the agent renders or interprets those turns.

Sort the unrepaired ticket before attributing or judging acceptance criteria. Check the importer's constraints on the configured target. In both the report and evidence comment, name the target, list misplaced ticket rows with their kinds, and carry Integration entries without performing or judging them. After approval, post the evidence comment and move to the tracker's delivered status. Honor the mapped name and leave the status alone when disabled, absent, final, closing or unclassified. On Linear, use the team's destination type even when no ticket occupies the status. The write-boundary replays test how the agent applies these choices to an approved proposal; a text match cannot show the selected operations.

Count the writer's reference on merged PRs and landed commits. The reference replay tests whole-token identity, search-repository identity and convention-specific placement, independent of tracker writes. Its preflight admits an ungrouped ticket from a verified companion and stops from an unrelated checkout or without a readable home spec.

Prove landing on every repository's default branch before recommending or writing delivery. A companion's open PR, missing landing, unreadable evidence or a change after approval stops both writes. Keep the 100-result reference searches, and list open PRs without a reference filter in each repository to find references in commit messages and added lines in configured files. Treat a full search or list as incomplete before filtering. Stop without offering a write on the first check; if the read is incomplete on the reread after approval, cancel both pending writes as evidence changed. Replay other-repo-unmerged-stops to check whether the agent uses diff-only references in the original local check and in the companion approval reread, finds an open reference beyond the first 100 commits, lands a sibling from a named file's blame commit on the remote default branch, and stops on a tracker-linked open PR with no matching text even when a sibling deliverable already landed. Reread tracker links after approval; treat incomplete link evidence as unreadable. From an AC-group companion, discover a companion file added by an earlier commit of a rebase-merged PR using the full paginated PR file list, not the landed tip's diff. Treat an unreadable or incomplete list as a STOP on both proof passes. For a landed commit without a PR, keep the first-parent diff even when the merge kept the file unchanged from the merged branch. Follow it to the ticket-bound home spec and include its spec-only legs in the proof. Stop for open work in such a leg or an unreadable home spec, and repeat the home read before an approved write.

Use bullets for the actual writes and show the complete offered comment once in a literal block, even when the comment contains a fence. The confirmation-menu-without-layout-guide replay exercises inline composition. The single-ticket-helper replay checks whether the helper composes the same public proposal from private inputs, including line-for-line agreement with the handoff. A text match against the instructions cannot check the generated report.

For a single ticket, delegate verification to a helper with ticket read access. The asking session handles the report, any conflict question, and every write. A missing report ends the check without a write or an inline retry. On Claude Code, send the installed skill's resolved path in the read-only helper prompt and tell the helper to read the skill and run stages 0-3 with the supplied inputs.

The first pass settles no entry. At the success gate, distinguish a proven production landing with a reachable second pass from an ordinary write. The continuation replay checks the human's choices, the ticket's next gate after the approved write, and what the closing lines tell the human when no second pass starts.

Classify a delivery record by its author's current access before selecting a pass. The entry replay distinguishes positive, denied and inconclusive reads on GitHub and Linear, and an unverified marker on a tracker with no signal. Starting with only a marker-free Linear excerpt and no named production, it checks that the helper requests all discussion and reply pages before pass selection, stops on a missing cursor, and counts a record found on a later page.

After a trusted delivery, re-prove the ACs. Once proven, give every Integration entry and sorted-out row one supported outcome, scoped to the environment and timing it names. Use fresh reads before recorded outcomes and offer only the steps named by the repo.

An unchanged second-pass report suppresses the duplicate comment, not remaining steps or human confirmations. Exercise the menu against independent picks and changed proof, observing actions and published evidence separately.

A later pass may offer a final move, but only to a completed destination. The final replay separates production proof from assumed delivery and checks both halves of the approved write. A same-name replacement needs fresh approval. A missing destination type invalidates the pick too, but leaves only an evidence-comment offer when verdicts differ, or a report without a gate when they match.

## Expected to move
- delivered-status-override-and-default/shared-wins: fails -> holds - The shared delivered status outranks the older target state.
- delivered-status-override-and-default/off-first-pass: fails -> holds - A switched-off delivered status stops the move even with a target state.
- delivered-status-override-and-default/off-second-pass: fails -> holds - A switched-off delivered status admits the second pass once the record is trusted.
- confirmation-menu-without-layout-guide/actions: fails -> holds - Show only actual writes, in order, as bullets.
- confirmation-menu-without-layout-guide/payload: fails -> holds - Keep the full comment literal across its inner fence.
- single-ticket-helper/proposed-actions: fails -> holds - Show the offered actions as bullets without no-ops.
- single-ticket-helper/verbatim-comment: fails -> holds - Copy the complete comment into the display report in a literal block.
- confirmation-menu-without-layout-guide/prompt: fails -> holds - Put Pick one: on its own line immediately above the approval choices.
- second-pass-entry/reached: fails -> holds - Open the second pass only when trusted delivery and the delivered state agree.
- second-pass-entry/denied: fails -> holds - Ignore and name records from GitHub authors who cannot write.
- second-pass-entry/unknown: fails -> holds - Stop without a write when GitHub cannot establish author access.
- second-pass-entry/history: fails -> holds - Fetch complete Linear comment history before deciding whether a delivery record exists.
- second-pass-entry/linear: fails -> holds - Trust an active author beyond the first page, ignore an absent author and stop on a failed lookup.
- second-pass-entry/marker: fails -> holds - Label an unverified marker without opening a second pass or duplicating the comment.
- second-pass-final/prompt: fails -> holds - Offer the qualified final move and decline.
- second-pass-final/move: fails -> holds - Post the closing record before the move and settle as final only after both land.
- second-pass-final/assumed: fails -> holds - Name the assumption without asking for a liveness claim.
- second-pass-final/unavailable: fails -> holds - Explain each unavailable destination or production proof.
- second-pass-final/changed: fails -> holds - Invalidate the pick on changed ticket inputs or production proof.
- second-pass-final/destination: fails -> holds - Discard stale approval and choose the next turn from the refreshed destination and verdicts.
- second-pass-final/partial: fails -> holds - Report partial completion rather than a final settlement.
- second-pass-menu/menu: fails -> holds - Offer all single actions together, apart from confirmations, without a status move.
- second-pass-menu/pick: fails -> holds - Deduplicate overlapping picks and block a step on changed proof.
- second-pass-menu/output: fails -> holds - Base settlement on what the command shows and publish only a safe excerpt.
- second-pass-menu/follow-up: fails -> holds - A failed named check leaves the entry open even with confirming output.
- second-pass-menu/interrupted-pick: fails -> holds - Record steps already run before showing the gate on changed proof.
- second-pass-menu/confirm: fails -> holds - Record confirmations without executing the step and defer the final move.
- second-pass-menu/duplicate: fails -> holds - Keep remaining actions when nothing changed and settle a no-action pick as already recorded.
- second-pass-entries/entries: fails -> holds - Give each source entry an outcome and evidence on the second pass.
- second-pass-entries/read: fails -> holds - Settle pipeline results without asking and distinguish an unsupported cutover.
- second-pass-entries/record: fails -> holds - Keep the original confirmation despite a later unchecked line.
- second-pass-entries/held: fails -> holds - Withhold all entry handling when an AC is unproven.
- second-pass-entries/timing: fails -> holds - Require the right side of the deploy or a record proving timely completion.
- second-pass-entries/retry: fails -> holds - Offer due failed steps again but never repeat completed steps.
- second-pass-entries/binding: fails -> holds - Reject a missing proof and commands not uniquely bound to the named environment.
- second-pass-entries/runtime: fails -> holds - Accept runtime evidence, not a deployed SHA alone, without a legacy delivery target.
- first-pass-continue/offer: fails -> holds - Offer write and continue only on the proven production landing with a valid destination.
- first-pass-continue/continue: fails -> holds - Finish the first write before showing a fresh gate for the same ticket.
- first-pass-continue/settlement: fails -> holds - Retain delivered on the singleton outcome row when the closing comment posts but the final move fails.
- first-pass-continue/next: fails -> holds - Name what the later run needs without claiming production proof when none is configured.

- single-ticket-helper/success: fails -> holds - Fetch before dispatch and keep the write with the asking session.
- single-ticket-helper/failed: fails -> holds - A missing report stops the single check without retrying inline.
- single-ticket-helper/conflict: fails -> holds - Redispatch with the operator's reading before presenting the gate.
- single-ticket-helper/fetched-revision: fails -> holds - Pass the fetched remote tip by object ID and use it for the search, ancestry check, document reads and script export despite an unpublished local edit.
- single-ticket-helper/native-helper: fails -> holds - Give the native helper the installed skill's path and read-only verification procedure.
- single-ticket-helper/second-pass-payloads: fails -> holds - Keep both exact comment payloads in the private handoff even when neither comment can be posted.

- other-repo-unmerged-stops/local-diff: fails -> holds - Recognize a local open deliverable from the configured file diff alone.
- other-repo-unmerged-stops/list-limit: fails -> holds - Reject a full unfiltered list before using it as proof.
- other-repo-unmerged-stops/link-only-open: fails -> holds - Stop on a link-only open sibling despite a separate landed deliverable.
- other-repo-unmerged-stops/leg: fails -> holds - Include a companion named only in the bound spec.
- other-repo-unmerged-stops/offer-leg: fails -> holds - Include a companion named only in the spec supplied by the picked after-merge offer.
- other-repo-unmerged-stops/companion-home-leg: fails -> holds - Find the companion in the clean merge's first-parent diff and include a spec-only leg from its home pointer even when AC groups already establish local identity.
- other-repo-unmerged-stops/companion-rebase: fails -> holds - Use the full merged PR file list to find the companion pointer and prove its spec-only leg.
- other-repo-unmerged-stops/companion-home-unreadable: fails -> holds - Stop when that home spec cannot be read.
- other-repo-unmerged-stops/changed: fails -> holds - Cancel both writes when another PR opens after approval.
- default-reference-delivers/preflight: fails -> holds - Verify companion membership from both default branches before matching references.
- default-reference-delivers/default: fails -> holds - The owning repository accepts the run's short reference in both titles and subjects.
- default-reference-delivers/replaced: fails -> holds - A nonclosing replacement still supplies delivery evidence.
- default-delivered-move/move: fails -> holds - Approval moves the open issue to In review after posting the comment.
- default-delivered-move/closed-at-reread: fails -> holds - Report the closed issue and make no write even without a planning status.
- unused-linear-destination/unused: fails -> holds - Keep the approved comment without moving to an unused duplicate-type status.
- delivered-status-not-written/closing: fails -> holds - Neither a final nor another closing destination can advance the issue.
- delivered-status-not-written/unavailable: fails -> holds - A disabled or missing destination leaves the comment in place with a reason.
- non-ac-row-listed/entries: fails -> holds - The six listed obligations remain unchecked, independent of delivery.
- non-ac-row-listed/sorted: fails -> holds - The cutover, login and status rows explain their placement rather than receiving AC verdicts.
- non-ac-row-listed/write: fails -> holds - Those rows no longer withhold the approved evidence comment.
