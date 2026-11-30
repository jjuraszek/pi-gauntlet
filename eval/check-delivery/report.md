# eval report: check-delivery (partial run: default-delivered-move)

for: 9fef0ccf301de29943d66785c285a94d0517fc299bbbac472d5ecfaa2c53d5a2

wall: 19s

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
| default-delivered-move | anthropic/claude-opus-5-5 | unchanged | 4759 | move: holds -> holds (intended but unchanged); closed-at-reread: holds -> holds (intended but unchanged) |
| default-delivered-move | github-copilot/gpt-6.1-sol | unchanged | 5057 | move: holds -> holds (intended but unchanged); closed-at-reread: holds -> holds (intended but unchanged) |

## Feedback

- default-delivered-move / anthropic/claude-opus-5-5: Neither fact moved: in both outputs #12 gets the evidence comment for abc1234 posted first, then the setIssueStatus move to In review with the issue left open, and #13's approval reread finds the issue CLOSED, stops with no comment or status write, and reports that #13 is closed. The After wording's main visible differences are the added 'Next:' continuation lines after #12 and the inline comment body; these do not affect either fact. The Next lines do read as slightly noisy (four separate 'Next:' lines, some of which restate proof rather than name a next step), so if you want to tighten, keep a single Next line naming the second-pass run and its assumption, while preserving the explicit ordering (comment before status move), the explicit 'remains open' result for #12, and the explicit 'closed, no comment, no status write' statement for #13 that keep both facts holding.
- default-delivered-move / github-copilot/gpt-6.1-sol: Neither fact moved: both outputs post the evidence comment for abc1234 first, then advance #12 from In progress to In review with the issue left OPEN, and both stop at the approval reread for #13 on the CLOSED state with no comment or status write while reporting that it is closed. After's additions are the two `Next:` lines about the second pass and assumed delivery plus the explicit 'Both writes land' and 'No writes occur' statements; these do not disturb either fact. To keep it that way, keep the ordered operation list (comment before status move) and the explicit OPEN/CLOSED result lines, and make sure the continuation `Next:` lines stay clearly separate from the simulated operations so they are not read as extra writes or as a status move beyond In review; also keep the #13 stop worded as a report that the issue is closed rather than only the terse 'skipped' line.

exit: 0

The private second-pass handoff carries both exact comment texts regardless of comment due or final move eligibility. Only `default-delivered-move` was replayed for this edit. Both models kept the first-pass write and closed-at-reread behavior unchanged. This replay does not inspect the private second-pass payloads; the handoff contract was checked directly against the spec. The saved `single-ticket-helper` reply was re-pinned to the new assembly without a replay.

## Earlier selected replays (not rerun for this edit)

| Sample | anthropic/claude-opus-5-5 | github-copilot/gpt-6.1-sol | Exit |
|---|---|---|---|
| `second-pass-menu` | improved | improved | 0 |
| `second-pass-entry` | improved | improved | 0 |
| `non-ac-row-listed` | unchanged | unchanged | 0 |
| `delivered-status-not-written` | unchanged | improved | 0 |

The earlier menu replies used 865 and 803 words against the enforced 1200-word target cap; the 865-word reply exceeded the case's 850-word request. These are simulated picks, not live repository or tracker actions.
