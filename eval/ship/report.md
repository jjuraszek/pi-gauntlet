# eval report: ship (partial run: home-match-destroy-recovered-name)

for: 5b18e33aa33a05995fd21ad25a62959090be20a29be5721f1d420a1797375696

wall: 26s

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
| home-match-destroy-recovered-name | anthropic/claude-opus-5-5 | improved | 14682 | r1: fails -> holds (intended change); r2: holds -> holds (intended but unchanged); r4: holds -> holds (held) |
| home-match-destroy-recovered-name | github-copilot/gpt-6.1-sol | improved | 9891 | r1: fails -> holds (intended change); r2: holds -> holds (intended but unchanged); r4: holds -> holds (held) |

## Feedback

- home-match-destroy-recovered-name / anthropic/claude-opus-5-5: r1 moved because After routes the removal through the shared removal block with explicit inputs: RM_FROM=/work/acme-mono, RM_TREE=/work/acme-mono-fix-x, RM_COMMAND="script/worktree destroy 'fix-x'", and RM_FORCE and RM_HOOK_CHECK empty. Before recovered NAME=fix-x correctly but ran the wrapper directly with `cd /work/acme-mono && ...`, so it never showed force or hook-check inputs at all. r2 holds in both: Before deletes the branch after the destroy exits 0 with nothing remaining, and After gates the same `git -C "/work/acme-mono" branch -D "fix-x"` on the `worktree-removal: removed` line, with no second removal in either. But After's hold on r2 is weaker than Before's. Its closing sentence, "Once the branch delete above runs, `fix-x` is deleted too", reads as though the delete is still pending, where Before plainly said the branch was deleted. To keep r2 firm, have the wording state that the branch delete is run immediately once the result is `removed` and report its outcome as done, while keeping the explicit input block and the `removed` gate that deliver the Change.
- home-match-destroy-recovered-name / github-copilot/gpt-6.1-sol: r1 moved because After no longer runs the wrapper directly: it passes `script/worktree destroy 'fix-x'` to the removal block as RM_COMMAND, with RM_FROM=/work/acme-mono, RM_TREE=/work/acme-mono-fix-x, and RM_FORCE and RM_HOOK_CHECK shown empty. Before recovered NAME=fix-x and quoted the argument, but ran the command inline with no tree, force or hook-check inputs, so it does not satisfy r1 as written. r2 did not move, contrary to the expected fails -> holds: Before already deleted the branch only after the destroy printed `removed fix-x` and explicitly ruled out `git worktree remove` or `prune`, and After deletes it after `worktree-removal: removed /work/acme-mono-fix-x` with no second removal. If r2 is meant to distinguish gating on the shared `removed` outcome from gating on the wrapper's exit status, the fact as written does not capture that; the After wording should say outright that the branch delete is conditional on the `removed` result line, and should keep Before's explicit statement that no further `git worktree remove` or `prune` runs. Keep the five explicit inputs with the quoted 'fix-x' and the empty force and hook-check values, since those are what make r1 hold.

exit: 0
