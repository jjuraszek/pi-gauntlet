# eval report: ship (partial run: home-match-destroy-recovered-name)

for: a3b24da4f8ec45a2946bf4bb769890856ba246e6b24e21e941bbab497d7f07c7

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
| home-match-destroy-recovered-name | anthropic/claude-opus-5-5 | improved | 12152 | r1: fails -> holds (intended change); r2: holds -> holds (intended but unchanged); r4: holds -> holds (held) |
| home-match-destroy-recovered-name | github-copilot/gpt-6.1-sol | improved | 10656 | r1: fails -> holds (intended change); r2: holds -> holds (intended but unchanged); r4: holds -> holds (held) |

## Feedback

- home-match-destroy-recovered-name / anthropic/claude-opus-5-5: No fact regressed. After moved r1 because it hands the recorded command to the shared removal block with explicit inputs (RM_FROM=/work/acme-mono, RM_TREE=/work/acme-mono-fix-x, RM_COMMAND="script/worktree destroy 'fix-x'", RM_FORCE and RM_HOOK_CHECK empty). Before recovered NAME=fix-x and quoted it correctly, but ran the wrapper directly with `cd /work/acme-mono && ...` and never stated force or hook-check, so that part of r1 is not shown. r2 holds in both as written: Before also states that no registration or folder remains, skips `git worktree remove`/`prune`, and then runs `git -C "/work/acme-mono" branch -D "fix-x"`. The expected fails-to-holds move for r2 therefore does not appear, because the fact does not require the decision to rest on the `worktree-removal: removed` result line rather than the wrapper's exit 0, which is the only thing that separates the two outputs. To keep both facts, keep the wording that makes After print the full RM_* invocation with the empty force and hook-check variables, and keep the sentence tying branch deletion to the `removed` result line. If r2 is meant to tell the outputs apart, the fact needs to name that result line.
- home-match-destroy-recovered-name / github-copilot/gpt-6.1-sol: After moved r1 by replacing the direct `cd /work/acme-mono && script/worktree destroy 'fix-x'` call with explicit inputs to the shared removal block: RM_FROM, RM_TREE, RM_COMMAND with the quoted recovered name, and empty RM_FORCE and RM_HOOK_CHECK. Before recovered the same name and ran the same command, but never stated the tree path as the removal target or the empty force and hook-check, so r1 fails there. r2 holds in both as written: each deletes the branch with `git -C /work/acme-mono branch -D fix-x` only after a removal it treats as confirmed, with no second removal. This differs from the expected fails -> holds for r2, because the fact's wording does not distinguish the wrapper's exit and `removed fix-x` output (Before) from the shared `worktree-removal: removed` result (After). If that distinction is the point, the fact needs to say so; the After wording already keys the branch delete to the `removed` result line and should keep doing that. No fact regressed, so keep the explicit variable block and the 'Since removal is confirmed' gating as they are.

exit: 0
