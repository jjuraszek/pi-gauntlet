# eval report: ship (partial run: home-match-destroy-recovered-name)

for: 103620e60b4fbb281d396c4249995f85b68f02294bfc49841a798b3a6186ea77

wall: 23s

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
| home-match-destroy-recovered-name | anthropic/claude-opus-5-5 | improved | 9428 | r1: fails -> holds (intended change); r2: holds -> holds (intended but unchanged); r4: holds -> holds (held) |
| home-match-destroy-recovered-name | github-copilot/gpt-6.1-sol | improved | 10345 | r1: fails -> holds (intended change); r2: holds -> holds (intended but unchanged); r4: holds -> holds (held) |

## Feedback

- home-match-destroy-recovered-name / anthropic/claude-opus-5-5: After moved r1 by routing the removal through the shared removal block: it passes RM_FROM=/work/acme-mono, RM_TREE=/work/acme-mono-fix-x, RM_COMMAND="script/worktree destroy 'fix-x'" and explicitly empty RM_FORCE and RM_HOOK_CHECK. Before recovered the name fix-x and quoted it correctly, but ran the wrapper directly with `cd /work/acme-mono && ...`, so it had no force or hook-check inputs and r1 fails there. r2 did not move as expected, because it already holds in Before as written: Before notes that no registration or folder remains, deletes the branch with `git -C /work/acme-mono branch -D fix-x`, and explicitly skips `git worktree remove` and `prune`. After also holds, and gates the deletion more firmly on the printed `worktree-removal: removed` result rather than on the wrapper's exit status. If r2 is meant to distinguish the two, reword the fact to require that the branch deletion be keyed to the shared removal's `removed` result line. To keep both facts, keep the explicit empty RM_FORCE and RM_HOOK_CHECK, the single-quoted recovered name, the sentence tying branch deletion to the `removed` result, and no later `git worktree remove` or `prune`.
- home-match-destroy-recovered-name / github-copilot/gpt-6.1-sol: After moves r1 by routing the recorded wrapper through the shared removal block with explicit inputs: RM_FROM='/work/acme-mono', RM_TREE='/work/acme-mono-fix-x', RM_COMMAND with the quoted recovered name 'fix-x', and RM_FORCE and RM_HOOK_CHECK left empty. Before recovered the same name and ran the same quoted command from the primary, but ran it directly, never named the tree as the removal target and never stated force or hook-check as empty, so r1 fails there. r2 holds in both, so it did not move as expected: Before already deleted the branch only after the destroy command exited 0 and printed `removed fix-x`, and explicitly ruled out `git worktree remove` and `git worktree prune`. After holds r2 on a firmer basis, because it gates the branch delete on the `worktree-removal: removed /work/acme-mono-fix-x` outcome rather than on the wrapper's exit status. To keep both facts, keep the five explicit RM_ assignments with the two empty values visible, keep the line that ties the branch delete to the `removed` outcome, and consider restoring Before's explicit statement that no further removal or prune is run, since After only implies it.

exit: 0
