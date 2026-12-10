# eval report: ship (partial run: emit-active-worktree-release)

for: b08cff5ff761770ad7b3615f9587b5a509d297424e6acfac768f39eaa619a673

wall: 18s

## Change

Release explicitly on confirmed Discard once home removal is confirmed (even if a companion leg failed) or after successful Discard when home is kept; rely on ship completion for every other successful finish.

Correct closing references in the final title and body before each PR write. Replay closing-word-corrected to check the notice and outgoing text.

Offer a ticket's delivery check after a verified squash. Recommend checking only when the exact squash landed and completes the ticket. Retain the full SHA printed at squash time for the offer and selected check; on coordinated retry retain it from the validated home receipt. Replay delivery-check-offer for remote, local-only and unbound squashes and both human picks; give the agent a different later HEAD to check that it uses the observed SHA.

On a retry with a validated receipt and no companion worktree, read the companion's feature range from its primary using the attempted feature SHA. The choices-list-legs replay checks that range selection, the stand-in in the shared menu and its attribution in the PR Summary preview. The deterministic recipe test covers an unreadable range; neither check edits a live PR.

The existing coordinated finish instructions now hold the decision list rendering rule for all ship menus. The rule keeps its meaning. Replay choices-list to check how the model explains choices and prints every disclosure when the stand-ins alone exceed the word limit.

Check stand-in disclosures in proposed PR bodies. The choices-list-legs sample compares the shared menu to each repository's Summary. The stand-in-linked-and-rework-body sample follows one disclosure into an existing draft and a reworked PR. These are text replays, not live PR edits.

Use choices-list to check that the menu explains choices without internal identifiers and keeps every stand-in disclosure, even past the word limit. Check the proposed Summary bullets in the same replay.

Use digest-from-record-lines to check the single list above the menu. Read a branch's commit bodies oldest first, explain applied corrections alongside choices and keep repeated choices separate. The sample replays supplied records, not a live delivery.

The shared instructions continue past a spent allowance while the last round moved. The loop, waves and resume samples cover that behavior; no ship sample was rerun for it. The shared restore reference now tells resume to run the shipped admission command for an unsuperseded home return and follow its verdict; the ship behavior under test is expected to stay the same.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| emit-active-worktree-release | anthropic/claude-opus-5-5 | improved | 4238 | focus: fails -> holds (intended change) |
| emit-active-worktree-release | github-copilot/gpt-6.1-sol | improved | 4255 | focus: fails -> holds (intended change) |

## Feedback

- emit-active-worktree-release / anthropic/claude-opus-5-5: The After wording moved the focus fact as intended: stating that Discard releases explicitly once home removal is confirmed (even if a companion leg failed) or after a successful Discard that keeps home, while every other successful finish relies on ship completion, led the output to call gauntlet_worktree with action release for both Discard outcomes and phase_tracker complete ship for the five non-Discard outcomes, with no extra release in the latter. Before made no release call for either Discard, saying there was no final tracker or checkout call and stopping at cleanup or branch deletion. No fact that Before kept was lost. To keep this stable, retain the explicit pairing of 'release, never complete ship' for both Discard cases and the 'rely on ship completion' phrasing for the others, so the model neither adds a redundant release after non-Discard finishes nor skips release when a companion leg fails.
- emit-active-worktree-release / github-copilot/gpt-6.1-sol: The After wording moved the focus fact as intended: the output now calls gauntlet_worktree with action release for both Discard cases (successful with host-owned home kept, and failed overall after home removal succeeded with a companion leg failing) and does not complete ship for them, while still completing ship via phase_tracker for all five non-Discard outcomes with no explicit release. Before completed ship correctly for the five non-Discard outcomes but said to make no final tracker or checkout call on Discard, so it failed the fact. Nothing Before held was lost in After. To keep this stable, keep the release rule stated as two explicit triggers (home removal confirmed even if a companion leg failed; successful Discard with home kept) and keep the explicit statement that every other successful finish relies on ship completion alone; consider also stating outright that Discard does not complete ship, since After's output only implies this by omission.

exit: 0
