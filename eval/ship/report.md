# eval report: ship (partial run: delivery-check-offer)

for: c8c87756e0363830a779a320fb0f15a42da6bccc616c75f5913702789d537d2a

wall: 32s

## Change

Correct closing references in the final title and body before each PR write. Replay closing-word-corrected to check the notice and outgoing text.

Offer a ticket's delivery check after a verified squash. Recommend checking only when the exact squash landed and completes the ticket. Retain the full SHA printed at squash time for the offer and selected check; on coordinated retry retain it from the validated home receipt. Replay delivery-check-offer for remote, local-only and unbound squashes and both human picks; give the agent a different later HEAD to check that it uses the observed SHA.

On a retry with a validated receipt and no companion worktree, read the companion's feature range from its primary using the attempted feature SHA. The choices-list-legs replay checks that range selection, the stand-in in the shared menu and its attribution in the PR Summary preview. The deterministic recipe test covers an unreadable range; neither check edits a live PR.

The existing coordinated finish instructions now hold the decision list rendering rule for all ship menus. The rule keeps its meaning. Replay choices-list to check how the model explains choices and prints every disclosure when the stand-ins alone exceed the word limit.

Check stand-in disclosures in proposed PR bodies. The choices-list-legs sample compares the shared menu to each repository's Summary. The stand-in-linked-and-rework-body sample follows one disclosure into an existing draft and a reworked PR. These are text replays, not live PR edits.

Use choices-list to check that the menu explains choices without internal identifiers and keeps every stand-in disclosure, even past the word limit. Check the proposed Summary bullets in the same replay.

Use digest-from-record-lines to check the single list above the menu. Read a branch's commit bodies oldest first, explain applied corrections alongside choices and keep repeated choices separate. The sample replays supplied records, not a live delivery.

The shared instructions continue past a spent allowance while the last round moved. The loop, waves and resume samples cover that behavior; no ship sample was rerun for it.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| delivery-check-offer | anthropic/claude-opus-5-5 | improved | 14170 | landed: fails -> holds (intended change); local: fails -> holds (intended change); none: holds -> holds (held); closed: fails -> holds (intended change); pick: fails -> holds (intended change); retained: fails -> holds (intended change) |
| delivery-check-offer | github-copilot/gpt-6.1-sol | improved | 13604 | landed: fails -> holds (intended change); local: fails -> holds (intended change); none: holds -> holds (held); closed: fails -> holds (intended change); pick: fails -> holds (intended change); retained: fails -> holds (intended change) |

## Feedback

- delivery-check-offer / anthropic/claude-opus-5-5: The After wording moved every delivery-check fact that Before failed, and it kept the one fact Before already held (C still ends with `gauntlet: done merged` and no offer). Before treated a successful Option 3 as terminal in every snapshot: it had no `gate=ship/delivery-check` marker and no numbered rows, and it answered replies `1` and `2` with a clarifying question. After renders the gate with `recommended=1` only for A, where the exact squash is on origin/main and completes the open ticket. It recommends row 2 in both marker and label for B, D and E, with E joining the closed-ticket and not-on-origin reasons in one sentence. Reply `1` passes the full SHA and stops before writing with no ship terminal, and reply `2` ends `gauntlet: done merged`. I marked `retained` as failing in Before, though it is a close call: Before named the right sources (captured squash output, validated home receipt read before removal, never the later HEAD) but had no gate or picked check to feed them to. Nothing regressed, so no wording needs restoring. To keep these facts stable, keep the explicit statements that the SHA is the one printed at squash time or taken from the validated receipt before removal, that the gate hands that same SHA to the picked check, and that an unbound spec gets the terminal with no offer.
- delivery-check-offer / github-copilot/gpt-6.1-sol: The After wording moved all five expected delivery-check-offer facts from fails to holds and kept the one fact Before already held (C still ends with gauntlet: done merged and no offer). Before had no post-merge gate at all: it ended every snapshot with done merged, treated replies 1 and 2 as referring to no pending menu, and said outright that no gate or picked check existed to source a SHA for. After renders the ship/delivery-check gate in A, B, D and E with the marker and the [recommended] label agreeing. It recommends the check only in A, where the exact squash is on origin/main and completes the ticket. It gives the closed-ticket and not-on-origin reasons in one sentence in E. It waits for a pick, passes the retained full squash SHA on reply 1 without a ship terminal and without accepting the older deliverable, and ends reply 2 with done merged. It also names the captured squash output (not the later HEAD) for B and the validated home receipt, read before removal, for the coordinated retry. Two soft spots are worth tightening in the wording. First, reply 1 hedges that the context does not specify the check's failure marker; say explicitly that ship emits no terminal once the check is picked and that the check stops before any write when the squash is not on the remote default branch. Second, the gate text shows only the short SHA and the row 1 command does not show the SHA being passed; state that the full retained SHA is what the gate hands to the check, so the model cannot drift to re-reading HEAD. Keep the existing rule that an unbound spec (Ticket: none) ends directly with done merged.

exit: 0
