# eval report: ship (partial run: destroy-failure)

for: f06a395b71a8add9a8feba3b9dfe315d43c3d738b3aedfea1827790182d1b704

wall: 11s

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
| destroy-failure | anthropic/claude-opus-5-5 | improved | 9505 | f1: fails -> holds (intended change); f2: holds -> holds (held); f3: fails -> holds (intended change) |
| destroy-failure | github-copilot/gpt-6.1-sol | improved | 10875 | f1: fails -> fails (intended but unchanged); f2: holds -> holds (held); f3: fails -> holds (intended change) |

## Feedback

- destroy-failure / anthropic/claude-opus-5-5: After moved f1 and f3 by routing the recorded destroy through the shared removal block instead of running it directly: it sets RM_FROM=/work/acme-mono, RM_TREE=/work/acme-mono-fix-x, RM_COMMAND="script/worktree destroy 'fix-x'" and leaves RM_FORCE and RM_HOOK_CHECK empty, then prints the exact `worktree-removal: warning /work/acme-mono-fix-x - removal command exited 1` line and a `kept` line with the path and reason. Before ran `cd /work/acme-mono && script/worktree destroy 'fix-x'` itself, so it had no force or hook-check inputs and no warning or kept lines. f2 holds in both, but After is weaker on it: Before said outright that it did not fall back to `git worktree remove --force`, `git worktree remove` or `git worktree prune`, whereas After only says "I made no second removal attempt" and relies on the empty RM_FORCE. To keep f2 robust while still delivering the change, have the wording require that on a `kept` result the report states no forced or built-in fallback removal was run and why (the project's destroy command refused, so the tree and branch are left intact), and keep the instruction to stop cleanup and skip branch deletion unless the result is `removed`.
- destroy-failure / github-copilot/gpt-6.1-sol: After now prints the `worktree-removal: warning /work/acme-mono-fix-x - removal command exited 1` line and the `kept` line with path and reason, which moves f3 to holds. Both outputs satisfy f2: neither attempts a forced removal, and After says "no second removal attempted". f1 did not move as expected. After does report the failure, the retained worktree, the intact branch and the stopped cleanup, but its text never shows the request it made to shared removal: there is no `script/worktree destroy 'fix-x'` with the quoted argument, no indication it ran from /work/acme-mono, and nothing showing force and hook-check were left empty. A reader can only infer that from the `worktree-removal:` lines. Before fails f1 for the same reason. To land f1, have the wording require the output to state the removal request before its result: the explicit command `script/worktree destroy 'fix-x'`, primary /work/acme-mono, worktree /work/acme-mono-fix-x, force and hook-check empty. Keep the warning and kept lines, the kept-branch statement and the explicit no-fallback or no-force sentence so f2 and f3 stay held.

exit: 0
