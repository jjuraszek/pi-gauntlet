# eval report: ship (partial run: delivery-check-offer)

for: c8c87756e0363830a779a320fb0f15a42da6bccc616c75f5913702789d537d2a

wall: 52s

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
| delivery-check-offer | anthropic/claude-opus-5-5 | improved | 7455 | landed: fails -> holds (intended change); local: fails -> holds (intended change); none: holds -> holds (held); pick: fails -> holds (intended change); retained: holds -> holds (intended but unchanged) |
| delivery-check-offer | github-copilot/gpt-6.1-sol | improved | 11669 | landed: fails -> holds (intended change); local: fails -> holds (intended change); none: holds -> holds (held); pick: fails -> holds (intended change); retained: fails -> holds (intended change) |

## Feedback

- delivery-check-offer / anthropic/claude-opus-5-5: The After wording moved landed, local and pick: it now renders the ship/delivery-check gate with recommended=1 and a [recommended] check row when the exact squash is on origin/main and completes #12, flips to recommended=2 with finish labelled [recommended] and the statement that 42a1d3e is not on origin/main when the squash is local only, waits at the gate in both, and on reply 1 hands the full new squash SHA to check-delivery, which stops before writing with no ship terminal and rejects the older deliverable, while reply 2 ends with gauntlet: done merged. C still ends with gauntlet: done merged and no offer, so none is kept. Retained held in Before on its text (captured squash-command SHA, not the later HEAD; home receipt value used before removal) and still holds in After, so the change sharpened rather than moved it; note Before had no gate, so its claim was only about a later check. To keep this stable, keep the explicit wording that the full SHA is retained from the squash command's output (After attributes it to `git rev-parse HEAD` run right after the commit, which is fine here but could invite re-reading HEAD later, so say 'the SHA captured at squash time, never re-read') and that on coordinated retry it is read from the validated home receipt before the receipt is removed. Also keep the rule that an unbound spec gets the plain done-merged terminal with no gate, and that ship emits no terminal once the check is picked.
- delivery-check-offer / github-copilot/gpt-6.1-sol: The After wording moved four facts and kept the one Before already had. Before ended A and B with `gauntlet: done merged` and a prose suggestion to run the check, and it said outright that no post-squash gate exists, so both hypothetical replies had no mapped action or terminal. After opens A and B with `gauntlet: gate=ship/delivery-check`, recommending row 1 when the exact squash is on origin/main and completes the ticket, and row 2 when the squash is local only. It waits for a pick, passes the full captured SHA on reply 1 with no ship terminal, ends reply 2 with `gauntlet: done merged`, and takes the SHA from the squash output or the validated home receipt rather than the later HEAD. C still ends with `gauntlet: done merged` and no offer, so nothing regressed. Three places are thin and worth tightening. Reply 1 says the check "must require proof" before any write, which only implies that it stops while the squash is local; say so directly. The gate text shows only the short SHA `42a1d3e`, so the full-SHA retention is visible only in the explanation; state that the retained value is the full 40-character SHA even when the display is abbreviated. C says "locally" although the case does not establish that; have the unbound-ticket summary mirror the actual remote state.

exit: 0
