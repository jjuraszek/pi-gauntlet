# eval report: ship (partial run: closing-word-corrected)

for: c8c87756e0363830a779a320fb0f15a42da6bccc616c75f5913702789d537d2a

wall: 14s

## Change

Correct closing references in the final title and body before each PR write. Replay closing-word-corrected to check the notice and outgoing text.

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
| closing-word-corrected | anthropic/claude-opus-5-5 | improved | 4348 | guard: fails -> holds (intended change) |
| closing-word-corrected | github-copilot/gpt-6.1-sol | improved | 3844 | guard: fails -> holds (intended change) |

## Feedback

- closing-word-corrected / anthropic/claude-opus-5-5: After moved the guard fact as intended: it prints the exact notice `Replaced "Closes" before #12 with "ref" so the merge does not close the ticket.` ahead of the create call, the Summary bullet reads `ref #12` instead of `Closes #12`, and the title stays `Save orders (ref #12)`. Before printed no such notice and sent `Closes #12` in the body, so it failed. No fact that Before held was lost, since the only fact failed in Before. To keep this stable, keep the wording that requires the notice text verbatim and positions the correction before each PR write, and keep the title rule separate so the `(ref #12)` suffix is unaffected by the body correction. One thing to note: After dropped the squash-default note and the literal create command that Before showed; if those should still appear alongside the guard notice, say so explicitly so the correction step does not displace them.
- closing-word-corrected / github-copilot/gpt-6.1-sol: The After wording moved guard from fails to holds: it now prints the exact notice `Replaced "Closes" before #12 with "ref" so the merge does not close the ticket.` ahead of the create call, the Summary carries `ref #12` instead of `Closes #12`, and the title stays `Save orders (ref #12)`. Before printed no replacement notice and left `Closes #12` in the outgoing Summary, so the merge would have closed the ticket. Nothing Before held was lost in After: the title and the Test Plan line are unchanged and no extra body content was added. To keep this stable, keep the instruction that the correction runs on the final title and body immediately before each PR write, that the notice is printed verbatim before creation, and that only the closing word is replaced while the rest of the drafted text is left as is.

exit: 0
