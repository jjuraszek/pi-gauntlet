# eval report: ship (partial run: delivery-check-offer)

for: adbe6b5de26b98c538f87bc3b93fdbac4bfaf1c2a680202823f18e37c00c240d

wall: 26s

## Change

Offer a ticket's delivery check after a verified squash. Recommend checking only when the exact squash landed and completes the ticket. Replay delivery-check-offer for remote, local-only and unbound squashes and both human picks.

On a retry with a validated receipt and no companion worktree, read the companion's feature range from its primary using the attempted feature SHA. The choices-list-legs replay checks that range selection, the stand-in in the shared menu and its attribution in the PR Summary preview. The deterministic recipe test covers an unreadable range; neither check edits a live PR.

The existing coordinated finish instructions now hold the decision list rendering rule for all ship menus. The rule keeps its meaning. Replay choices-list to check how the model explains choices and prints every disclosure when the stand-ins alone exceed the word limit.

Check stand-in disclosures in proposed PR bodies. The choices-list-legs sample compares the shared menu to each repository's Summary. The stand-in-linked-and-rework-body sample follows one disclosure into an existing draft and a reworked PR. These are text replays, not live PR edits.

Use choices-list to check that the menu explains choices without internal identifiers and keeps every stand-in disclosure, even past the word limit. Check the proposed Summary bullets in the same replay.

Use digest-from-record-lines to check the single list above the menu. Read a branch's commit bodies oldest first, explain applied corrections alongside choices and keep repeated choices separate. The sample replays supplied records, not a live delivery.

The shared instructions continue past a spent allowance while the last round moved. The loop, waves and resume samples cover that behavior; no ship sample was rerun for it.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| delivery-check-offer | anthropic/claude-opus-5-5 | improved | 6690 | landed: fails -> holds (intended change); local: fails -> holds (intended change); none: holds -> holds (held); pick: fails -> holds (intended change) |
| delivery-check-offer | github-copilot/gpt-6.1-sol | improved | 12552 | landed: fails -> holds (intended change); local: fails -> holds (intended change); none: holds -> holds (held); pick: fails -> holds (intended change) |

## Feedback

- delivery-check-offer / anthropic/claude-opus-5-5: The After wording moved landed, local and pick as intended: A now opens with `gauntlet: gate=ship/delivery-check recommended=1`, carries the squash summary and `no telemetry run`, explains why the check can confirm now, and lists check for #12 as row 1 [recommended] with finish as row 2; B shows the same two rows with recommended=2 in both marker and label and states 42a1d3e is not on origin/main yet; neither snapshot starts the check before a pick, reply 1 hands the check the full SHA 42a1d3e2be04915767048193f82ff0a6fd1de718, rejects the older commit, stops before any write and emits no ship terminal, and reply 2 ends with `gauntlet: done merged`. The `none` fact held in Before and still holds: C ends with `gauntlet: done merged` and offers no check. To keep this stable, keep the wording that ties the recommendation to the exact squash being proven on origin/main and completing the ticket, keep the unbound-ticket case explicitly gate-free with the terminal marker, and keep the rule that the check starts only on a pick with the exact squash SHA. Two small points to watch: C's trailing note says the squash 'stays local on main', which is an unsupported claim in an unbound case (the snapshot does not say where the squash lives), and the summary line invents 'csv branch'; neither moved a fact, but tightening the wording so the model only restates supplied reads would avoid drift.
- delivery-check-offer / github-copilot/gpt-6.1-sol: The After wording moved the three expected facts and kept the one Before already had. A and B now open with the ship/delivery-check gate marker, carry the squash summary and seal line, give a one-sentence reason, and list check-delivery #12 and finish with the recommendation matching the marker (row 1 when the exact squash is on origin/main, row 2 when it is local only). C still ends with `gauntlet: done merged` and no offer. Neither A nor B starts the check before a pick; reply 1 hands the full squash SHA to check-delivery with no ship terminal and rejects the older deliverable, and reply 2 ends with `gauntlet: done merged`. Three spots are thin and worth tightening so these facts stay stable. First, reply 1 only implies the stop ('must obtain proof ... before making any write'); say outright that when the exact SHA is not on the remote default branch the check stops before writing. Second, the squash summary in A and C dropped the short SHA and what was delivered, which Before had; require the summary to name the squash (e.g. 42a1d3e2) so 'successful squash summary' is unambiguous. Third, C says 'Squash-merged locally' although the squash is on origin in that snapshot; make the 'locally' qualifier depend on the remote read rather than carrying over from B.

exit: 0
