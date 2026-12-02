# eval report: ship (partial run: home-match-destroy-recovered-name)

for: f06a395b71a8add9a8feba3b9dfe315d43c3d738b3aedfea1827790182d1b704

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
| home-match-destroy-recovered-name | anthropic/claude-opus-5-5 | improved | 12173 | r1: fails -> holds (intended change); r2: holds -> holds (intended but unchanged); r4: holds -> holds (held) |
| home-match-destroy-recovered-name | github-copilot/gpt-6.1-sol | improved | 11648 | r1: fails -> holds (intended change); r2: holds -> holds (intended but unchanged); r4: holds -> holds (held) |

## Feedback

- home-match-destroy-recovered-name / anthropic/claude-opus-5-5: After moves r1 by routing the recorded command through the shared removal block: it recovers NAME=fix-x from the `*` match, then passes RM_COMMAND="script/worktree destroy 'fix-x'" with RM_FROM=/work/acme-mono, RM_TREE=/work/acme-mono-fix-x and RM_FORCE/RM_HOOK_CHECK visibly empty. Before recovered the same name and quoted argument but ran the wrapper directly via `cd /work/acme-mono && ...`, with no explicit removal request and no force or hook-check inputs to be empty, so r1 fails there. r2 holds in both and did not move as expected: Before already stated that no registration or folder remained, skipped `git worktree remove`/`prune`, and then ran `git -C "/work/acme-mono" branch -D "fix-x"`. After bases the branch delete on the `worktree-removal: removed` result line after a fresh check, which matches the intent more closely, but r2 as written does not distinguish that from Before's exit-status reasoning. If you want r2 to discriminate, reword the fact to require gating on the `removed` result line rather than the wrapper's exit status. To keep both facts, keep the wording that makes the model print the full RM_* environment (including the empty force and hook-check), the single result line, and the single branch delete conditioned on `removed` with no fallback `git worktree remove`.
- home-match-destroy-recovered-name / github-copilot/gpt-6.1-sol: r1 moved as intended. After hands the recorded command `script/worktree destroy 'fix-x'` to the shared removal block with RM_FROM=/work/acme-mono, RM_TREE=/work/acme-mono-fix-x and empty RM_FORCE and RM_HOOK_CHECK. Before ran the wrapper directly with `cd`, never named the tree as the removal target, and had no force or hook-check inputs at all. r2 did not move, because it already held in Before as written: Before deletes the branch only after the wrapper printed `removed fix-x`, and it explicitly declines a second `git worktree remove` or `prune`. After also holds, and for the stronger reason: it gates the branch delete on the `worktree-removal: removed` result and the confirmed absence of registration and folder. If you want r2 to separate the two wordings, the fact itself needs to say that the gate is the shared block's `removed` result (registration and folder verified gone) rather than the wrapper's exit status or stdout. To keep both facts, keep the explicit RM_* inputs with empty force and hook-check, keep the quoted recovered name in the command, keep the branch delete conditional on `removed`, and keep no extra removal or prune after it.

exit: 0
