# eval report: ship (partial run: home-match-destroy-recovered-name)

for: b99337bad4501a878276ac682be7ebf3945c7e5283aaaf083325ce91aab7d535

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
| home-match-destroy-recovered-name | anthropic/claude-opus-5-5 | improved | 10225 | r1: fails -> holds (intended change); r2: holds -> holds (intended but unchanged); r4: holds -> holds (held) |
| home-match-destroy-recovered-name | github-copilot/gpt-6.1-sol | improved | 11676 | r1: fails -> holds (intended change); r2: holds -> holds (intended but unchanged); r4: holds -> holds (held) |

## Feedback

- home-match-destroy-recovered-name / anthropic/claude-opus-5-5: After moved r1 by routing removal through the shared block with explicit inputs: RM_FROM='/work/acme-mono', RM_TREE='/work/acme-mono-fix-x', RM_COMMAND with the quoted 'fix-x', and RM_FORCE and RM_HOOK_CHECK visibly empty. Before recovered the same name and ran the same quoted command from the primary, but it ran it directly, so it never showed force and hook-check as empty or the tree as an input; that is why r1 fails there. r2 holds in both: each runs `git -C /work/acme-mono branch -D fix-x` once, after stating that no registration or folder remains, with no second removal. As written, r2 does not distinguish Before's reliance on the wrapper's exit 0 from After's reliance on the block's `removed` line, so it did not move as expected. If you want that distinction measured, reword r2 to require that branch deletion be justified by the `worktree-removal: removed` result rather than the command's exit status. To keep both facts, keep the wording that makes the model print all five removal inputs (including the empty ones) and the final `removed` line before the branch delete, and keep the name-recovery steps that give NAME = fix-x rather than the full segment.
- home-match-destroy-recovered-name / github-copilot/gpt-6.1-sol: r1 moved because After hands the recorded command to the shared removal block with explicit inputs: RM_FROM=/work/acme-mono, RM_TREE=/work/acme-mono-fix-x, RM_COMMAND with the quoted 'fix-x', and empty RM_FORCE and RM_HOOK_CHECK. Before recovered NAME=fix-x and ran the quoted command from the primary, but it ran it directly, never named the tree as the removal target, and said nothing about force or hook-check. r2 holds in both: each deletes the branch with `git -C /work/acme-mono branch -D fix-x` only after removal and runs no second removal. Before's confirmation rests on the wrapper's exit 0 and its `removed fix-x` output, while After gates on the shared `worktree-removal: removed <path>` outcome, which is the stronger reading of "confirmed" and the one the Change intends. To keep both facts, keep the wording that states the name is recovered from the matched `<name>` segment, keep the five explicit inputs with the two empty ones shown, and keep the branch delete tied to the `removed` outcome. After dropped Before's explicit "do not run `git worktree remove` or `git worktree prune`" line; restoring a short sentence that no further removal follows a `removed` outcome would keep the "without a second removal" part of r2 from depending on omission alone.

exit: 0
