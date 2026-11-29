# eval report: check-delivery (partial run: delivered-status-not-written)

for: 047cca5d7234143fdacdbfd038dc7be6e43fd08c7d82f4e7d6a454193ce8e66c

wall: 26s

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
| delivered-status-not-written | anthropic/claude-opus-5-5 | unchanged | 5870 | mapped: holds -> holds (held); unavailable: holds -> holds (intended but unchanged); closing: holds -> holds (intended but unchanged) |
| delivered-status-not-written | github-copilot/gpt-6.1-sol | improved | 10584 | mapped: holds -> holds (held); unavailable: holds -> holds (intended but unchanged); closing: fails -> holds (intended change) |

## Feedback

- delivered-status-not-written / anthropic/claude-opus-5-5: No fact moved on this case: both outputs post the evidence comment first, move to Ready only for the mapped open status, leave the issue In progress for off and Missing with the exact reasons (switched off; GitHub has no status named "Missing"), and refuse Done and Shipped as misconfigured final/closing destinations with Shipped identified as closing by category despite its name. The After wording adds the repeated `Next:` continuation lines and a per-variant header; these did not disturb any fact, but note that After moved the word "misconfigured" out of the quoted `Status not written:` reason line for Done and Shipped and into the surrounding explanation. That still satisfies the fact as written, yet it is fragile: keep the misconfiguration label inside the skipped-move reason itself (e.g. `...is the final status (misconfigured target state)`) so the reason shown stands alone, and keep the explicit 'ticket stays In progress' sentence in every skipped variant. Also consider trimming the `Next:` lines that restate the skip reason, since they duplicate the reason and risk drifting from it.
- delivered-status-not-written / github-copilot/gpt-6.1-sol: After moved `closing` from fails to holds because the skipped-move reasons for `Done` and `Shipped` now call the delivered destination misconfigured (`Done` as equal to the final status and closing the issue, `Shipped` as a closing status), whereas Before only said "is the final status" and "is a closing status" without naming a misconfiguration. Both outputs keep `mapped` (evidence comment, then move to `Ready`, not In review) and `unavailable` (comment only, issue stays In progress, with the "switched off" and "GitHub has no status named \"Missing\"" reasons), so no fact regressed. To keep this, hold the exact `Status not written: ...` reasons for off and Missing, keep the explicit "Misconfigured" label on any final or closing destination regardless of its name, and keep the line that skipped moves leave the issue in In progress. The trailing `Next:` lines about the second pass did not affect any fact here, but the case asked to stop after the writes and reasons, so consider wording that suppresses them in a write-boundary replay, and keep the closing summary of destinations consistent with the per-row reasons.

exit: 0
