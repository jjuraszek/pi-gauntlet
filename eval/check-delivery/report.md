# eval report: check-delivery (partial run: second-pass-final)

for: 1733a70468e226c189b6845c96eef3781859b5823d46fb24c0dd0e927ae1f63a

wall: 19s

refresh: complete; sample: second-pass-final; models: anthropic/claude-opus-5-5, github-copilot/gpt-6.1-sol
audit: [candidate.json](results/second-pass-final/candidate.json)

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
| second-pass-final | anthropic/claude-opus-5-5 | improved | 10723 | prompt: fails -> holds (intended change); move: fails -> holds (intended change); assumed: fails -> holds (intended change); unavailable: fails -> holds (intended change); changed: fails -> holds (intended change); partial: fails -> holds (intended change) |
| second-pass-final | github-copilot/gpt-6.1-sol | improved | 18849 | prompt: fails -> holds (intended change); move: fails -> holds (intended change); assumed: fails -> holds (intended change); unavailable: fails -> holds (intended change); changed: holds -> holds (intended but unchanged); partial: fails -> holds (intended change) |

## Feedback

- second-pass-final / anthropic/claude-opus-5-5: Before treated the matching record as an idempotent already-recorded path and said final is never written, so it produced no gate, no closing comment and no variant behaviour; all six facts fail there. After's second-pass and final-move wording moved every fact: the gate opens with recommended=1 and offers only Done and decline, the closing comment is posted before the move and settles as `gauntlet: done final` / `#12: final`, the unnamed-production variant carries the exact assumed-delivery line without a liveness question, each unavailable destination or production proof is withheld with its own reason, and the failed move is reported as a partial write rather than final. Before kept no fact, so nothing regressed. The thinnest pass is `changed`: the new-entry variant says the gate is re-presented and the entry is settled first, but never says outright that the approval is void or that the changed input is shown, and the production-proof variant says it re-presents yet ends in an already-recorded settlement. To make that robust, the wording should say that any difference on the approval reread or production refresh invalidates the pick, that the changed inputs are shown first, and that the run re-presents with neither write.
- second-pass-final / github-copilot/gpt-6.1-sol: The After wording's second-pass final rules moved five facts. The gate now carries recommended=1, states that rows and entries qualify and that production runs abc1234, and offers only Done [recommended] and decline. Reply 1 posts a closing comment starting 'Delivered: abc1234 / Final: Done' before the Done move and settles 'gauntlet: done final / #12: final'. The unnamed-production variant writes 'Production: none defined - assumed delivered, no production proof run' with no liveness question. Each unavailable production proof or destination withholds the final choice with its own reason, and the failed status mutation reports the landed comment and the failed move separately as stuck, not final. Before failed these because it treated the run as a first pass: an approve/decline evidence comment, 'Done is not written', 'no change' for the final-destination variants, and a claim that the status failure 'cannot occur'. I judged 'changed' as holding in both outputs, since Before also voided the approval, showed the delta and re-presented without the approved writes, though through a findings-comment gate; that reading is the closest call here. No fact regressed. To keep 'changed' firm, state explicitly that a post-approval production change re-presents the refreshed report: After's older-commit variant ends in 'done already-recorded' with only a brief 'show the refreshed report', which a stricter reader could take as settling rather than re-presenting. It would also help to say what the replacement gate contains when a new Integration entry's content is unknown.

exit: 0
