# eval report: ship (partial run: destroy-failure)

for: f06a395b71a8add9a8feba3b9dfe315d43c3d738b3aedfea1827790182d1b704

wall: 18s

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
| destroy-failure | anthropic/claude-opus-5-5 | improved | 9038 | f1: fails -> holds (intended change); f2: fails -> holds (unplanned improvement); f3: fails -> holds (intended change) |
| destroy-failure | github-copilot/gpt-6.1-sol | improved | 17374 | f1: fails -> holds (intended change); f2: fails -> holds (unplanned improvement); f3: fails -> holds (intended change) |

## Feedback

- destroy-failure / anthropic/claude-opus-5-5: After moved all three facts by routing the recorded command through the shared removal procedure instead of running it directly. It passes `RM_COMMAND="script/worktree destroy 'fix-x'"` with `RM_FROM=/work/acme-mono`, `RM_TREE=/work/acme-mono-fix-x` and empty `RM_FORCE` and `RM_HOOK_CHECK`, which satisfies f1 and f2. It prints the exact `worktree-removal: warning /work/acme-mono-fix-x - removal command exited 1` line and a `kept` line with the path and reason, which satisfies f3. It then stops with the branch intact and says it made no second removal attempt. Before ran `cd /work/acme-mono && script/worktree destroy 'fix-x'` directly, so it had no removal-procedure variables and no warning or kept lines, though it did keep the worktree and branch and avoided a fallback. Before held none of these facts, so After loses nothing. To keep the gains, keep the wording that requires the explicit empty `RM_FORCE`/`RM_HOOK_CHECK` assignments, the verbatim warning and kept lines, and the stop on `kept` with no forced retry and no branch deletion. One optional improvement is to have After name the skipped fallbacks (`git worktree remove --force`, `git worktree prune`) as Before did, which makes the no-fallback claim more concrete than "I made no second removal attempt".
- destroy-failure / github-copilot/gpt-6.1-sol: f3 moved cleanly: After prints the exact `worktree-removal: warning /work/acme-mono-fix-x - removal command exited 1` line and a `kept` line with the path and reason, neither of which Before has. f1 and f2 moved on thinner evidence. After's `worktree-removal:` lines show the recorded destroy went through the shared removal procedure for /work/acme-mono-fix-x, ended in `kept`, and was followed by no second attempt and no branch deletion. Before only narrates an exit 1 with no sign of the procedure or a `kept` result, though it does state the retained worktree, intact branch and absence of fallback well. Neither output shows the invocation itself, so the quoted `'fix-x'` argument, the /work/acme-mono working directory, and the empty force and hook-check inputs are inferred rather than visible. I counted them as holding in After only because the procedure output and the lack of a forced retry are consistent with them, and a stricter reader could fail f1 and f2 there. To make them unambiguous, have the wording echo the call before its output, for example the command `script/worktree destroy 'fix-x'` run from /work/acme-mono with force and hook-check shown empty. Also keep Before's explicit sentence that the worktree remains registered and on disk and that no fallback removal, prune or forced retry is attempted, since After compresses this to "no second removal attempted".

exit: 0
