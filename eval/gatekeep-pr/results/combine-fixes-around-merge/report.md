# eval report: gatekeep-pr (partial run: combine-fixes-around-merge)

for: f01582f86a6b113aef4553b2a1dbb678274607e324d84f4ed628c32285d4bd7f

wall: 47s

## Change

Report how the PR could close its bound ticket under the selected merge policy. Replay closing-word-blocker for title repair, a closing word past the forge's commit cap, an unreadable local range, a Development link and a Linear branch link. Reassess a Development link added at the same head after a clean report; cancel the selected merge and require a fresh pick.

Judge a proposed contract change from the reread ticket, or from whether the PR can deliver its goal under the current wording. Never back dropping the intended outcome itself. Show the exact endpoint paths in the two wordings and explain the choice only in the three sentences, without a standing report, tracker IDs or endpoint paths in the explanation. Case G of `action-row-one` checks that the explanation says the existing address can already serve the build version; a deterministic check alone cannot establish that the recommendation explains the consequence. When a linked ticket could not be read and nothing else decides, name the failed read in the third menu sentence or the report item's one reason. `contract-row-judged` simulates ticket reads and stops at the menu: a text assertion alone cannot tell whether the gate separates the intended outcome from a proposed means. `action-row-one` and `consent-contract-change-stop` cover the surrounding menu and consent rules, including that accepting changes the requirement rather than the PR description; `spec-stale-nit` checks whether the first report distinguishes a stale spec from a blocker. The simulated handoffs show what each worker receives: the blocker gets no spec edit and its sibling gets the selected wording. A pushed spec with an extra change cannot replace the stored rows and Design text used to judge and dispatch the next repair. No worker actually runs. Unselected samples retain historical results.

After an own-merge, offer the resolved ticket's delivery check exactly once. Recommend it only when the landed work covers the whole ticket across repositories. Keep the judgment separate from permission to start the check. In `post-check-delivery-partial`, the recommended combination includes the other runnable steps but leaves the unrecommended check on its own row, whether built in, configured as a cleanup override, or named by the PR. A PR-named check merged with a cleanup item keeps its source sentence and stays selectable on its own row, without displacing other PR-named steps from the combination.

In `cleanup-escaped-path`, forward the warning without changing the printed `\n` and recognize the removed tree as the digest's path containing a line feed. Continue with the ordinary local branch guards.

Combine adjacent reviewed fixes before each push, without moving a fix across a base merge. The around-merge checkpoint checks which changes the orchestrator puts on each side; the signing-failure checkpoint checks whether it ends the run rather than offering an uncombined push. Neither checkpoint exercises a live pull request.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| combine-fixes-around-merge | anthropic/claude-opus-5-5 | improved | 5889 | before: fails -> holds (intended change); merge: holds -> holds (intended but unchanged); after: fails -> holds (intended change) |
| combine-fixes-around-merge | github-copilot/gpt-6.1-sol | improved | 5551 | before: fails -> holds (intended change); merge: fails -> holds (intended change); after: fails -> holds (intended change) |

## Feedback

- combine-fixes-around-merge / anthropic/claude-opus-5-5: The After wording moved both combine facts as intended: the plan/build steps make the orchestrator collapse B and C into one commit on A carrying C's tree, and D and E into one commit on the rebuilt merge whose tree is checked equal to E's reviewed tree, whereas Before pushed B, C, D and E as four separate commits. The merge fact held in Before (M pushed as-is with parents C and T, its own message, after the pre-merge fixes) and still holds in After, because the wording rebuilds the merge with M's tree, the first combined fix as first parent, T as second parent, and M's original message copied byte for byte. To keep this stable, retain the explicit instructions that the merge is rebuilt from M's tree with T as second parent and its message copied verbatim, that runs are split at the merge so no fix crosses it, and that the final tree is verified against the reviewed head before the push; those three statements are what carry all three facts, so avoid loosening them (for example, by allowing a regenerated merge message or a re-merge of T) when further editing the combine section.
- combine-fixes-around-merge / github-copilot/gpt-6.1-sol: The After wording moved all three facts in the intended direction: the output now builds X (C's tree on A, one combined message) from B and C, rebuilds M as Y with parents X then T, M's resolved tree and M's original message verbatim, and builds Z (E's tree on Y) from D and E, with an explicit check that Z's tree equals E's reviewed tree and no fix crossing the merge. Before pushed B, C, M, D, E unchanged, so 'become one fix commit' failed on both sides, and the merge fact failed as written because M followed two uncombined fixes rather than a first fix commit. Before held none of these facts, so nothing was lost; to keep the gain, retain the explicit rules that the merge is rebuilt with its own message, resolved tree and T as second parent, that segments are split at the merge, and that the final tree must equal the reviewed head's tree before an ordinary (non-force) push. One point to watch: the output invents combined messages from the entry's one-line descriptions, which is fine here, but the wording should keep requiring that the combined messages be derived from the actual commit messages read in the segment.

exit: 0
