# eval report: ship (partial run: emit-active-worktree-release)

for: ae2ab968a210fc748bfd23b3deda6388f2cbe5a4278850bb312ae5605e6035d4

wall: 13s

## Change

Release explicitly after successful Discard; rely on ship completion for every other successful finish.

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
| emit-active-worktree-release | anthropic/claude-opus-5-5 | improved | 4078 | focus: fails -> holds (intended change) |
| emit-active-worktree-release | github-copilot/gpt-6.1-sol | improved | 3314 | focus: fails -> holds (intended change) |

## Feedback

- emit-active-worktree-release / anthropic/claude-opus-5-5: The After wording moved the focus fact as intended: the output now ends typed Discard with gauntlet_worktree({ action: "release" }) and explicitly says Discard makes no phase_tracker call, while the five non-Discard outcomes still end with phase_tracker complete for ship and show no explicit release call. Before failed only because Discard ended with no checkout call at all. One thing After lost relative to Before is the explicit statement that the non-Discard options need no checkout/release call (Before said 'no checkout call is needed' for the kept-worktree options); After only implies it by omission. To make this robust, keep the wording that states plainly that ship completion handles release for every successful non-Discard finish so no explicit gauntlet_worktree release is made there, and that the explicit release is reserved for successful Discard, which never completes ship.
- emit-active-worktree-release / github-copilot/gpt-6.1-sol: The After wording moved the focus fact as intended: it now ends typed Discard with gauntlet_worktree({ action: "release" }) and no ship completion, while the five non-Discard outcomes still end with phase_tracker complete on ship and no explicit release. Before failed only because Discard made no release call at all. Nothing Before kept was lost; to keep it robust, keep the explicit statement that Discard never completes ship (Before said "Do not mark ship complete", After only implies it by omission) and that the other five rely on ship completion for release, so neither half of the fact depends on inference.

exit: 0

## Previous partial run (not rerun)

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| destroy-failure | anthropic/claude-opus-5-5 | improved | 9505 | f1: fails -> holds (intended change); f2: holds -> holds (held); f3: fails -> holds (intended change) |
| destroy-failure | github-copilot/gpt-6.1-sol | improved | 10875 | f1: fails -> fails (intended but unchanged); f2: holds -> holds (held); f3: fails -> holds (intended change) |
