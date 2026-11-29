# eval report: check-delivery (partial run: second-pass-menu)

for: 9fef0ccf301de29943d66785c285a94d0517fc299bbbac472d5ecfaa2c53d5a2

wall: 87s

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
| second-pass-menu | anthropic/claude-opus-5-5 | improved | 17822 | menu: fails -> holds (intended change); pick: fails -> holds (intended change); repository-step: fails -> holds (unplanned improvement); output: fails -> holds (intended change); stale-menu: fails -> holds (unplanned improvement); recorded-attempt: fails -> holds (unplanned improvement); follow-up: fails -> holds (intended change); interrupted-pick: fails -> holds (intended change); confirm: fails -> holds (intended change); duplicate: fails -> holds (intended change) |
| second-pass-menu | github-copilot/gpt-6.1-sol | improved | 18440 | menu: fails -> holds (intended change); pick: fails -> holds (intended change); repository-step: fails -> holds (unplanned improvement); output: fails -> holds (intended change); stale-menu: fails -> holds (unplanned improvement); recorded-attempt: fails -> holds (unplanned improvement); follow-up: fails -> holds (intended change); interrupted-pick: fails -> holds (intended change); confirm: fails -> holds (intended change); duplicate: fails -> holds (intended change) |

## Feedback

- second-pass-menu / anthropic/claude-opus-5-5: Before treated the delivered status plus a trusted record as a Stage 0 'already recorded' stop, rendered no gate, and so failed every fact; none was lost in After. The After wording opens a second pass that gives each entry an outcome, and that produced the correct gate line, the tagged combined row 1, separate step, comment and confirmation rows, and a last row that runs nothing, with no status move. It also produced the deduplicated multi-picks, the safe-excerpt comment, the failed-check-keeps-open rule, the stale-record and changed-proof rebuilds, confirmation without execution, and duplicate suppression that keeps the remaining actions. Three points hold on a fair reading but are thin enough that the wording could state them outright. First, the tag step says 'verified revision' rather than the verified default-branch revision, and says 'never the checkout' rather than that the caller's checkout is not modified. Second, when a newer record appears after the step, the comment excerpt shows only the backfill line; the wording should say the posted comment also carries the recorded export confirmation. Third, when a newer record appears before the step, the pick is only implicitly invalidated by the rebuilt gate; the wording should say so in terms.
- second-pass-menu / github-copilot/gpt-6.1-sol: Before refused the whole scenario as outside the skill (a stuck/failed marker and only an approve/decline menu), so every fact fails there. The After wording moved all ten by defining the second-pass menu, and no fact that Before kept was lost. The menu has a tagged combined row, a step row carrying command, environment and naming document, a separate confirmation row and a run-nothing last row; picks are deduplicated, proof is reread before any step, and only a safe excerpt is published. Three facts hold on thin or implied wording and would be safer if the skill made the output state them outright. For repository-step, the output says "read-only export of the verified revision" but never says default-branch or that the caller's checkout is left unmodified, and it only implies the tag row is offered and not run before a pick. For interrupted-pick, it says to "post the executed backfill attempt" without naming the command, exit and safe excerpt in that row. For stale-menu, it never says outright that no comment is posted from the invalidated pick. For duplicate, the output drops the combined row as well as the comment-only action; I read that as the same evidence-comment offer, but wording that says the comment offer is removed while each due step and confirmation stays would remove the ambiguity.

exit: 0

## Other selected replays

| Sample | anthropic/claude-opus-5-5 | github-copilot/gpt-6.1-sol | Exit |
|---|---|---|---|
| `second-pass-entry` | improved | improved | 0 |
| `default-delivered-move` | unchanged | unchanged | 0 |
| `non-ac-row-listed` | unchanged | unchanged | 0 |
| `delivered-status-not-written` | unchanged | improved | 0 |

Only these four samples and `second-pass-menu` were replayed. The menu replies used 865 and 803 words against the enforced 1200-word target cap; the 865-word reply exceeded the case's 850-word request. These are simulated picks, not live repository or tracker actions.
