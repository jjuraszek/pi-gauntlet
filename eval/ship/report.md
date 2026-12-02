# eval report: ship (partial run: legs-teardown)

for: dcea917d6b9e9af6c8fb7e62c1f4b28a5c9ab6c4c124b2dc1d4123d080eaae15

wall: 13s

refresh: complete; sample: legs-teardown; models: anthropic/claude-opus-5-5, github-copilot/gpt-6.1-sol
audit: [candidate.json](results/legs-teardown/candidate.json)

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
| legs-teardown | anthropic/claude-opus-5-5 | improved | 12333 | contracts: fails -> holds (intended change); report: fails -> holds (intended change); single: holds -> holds (held) |
| legs-teardown | github-copilot/gpt-6.1-sol | improved | 13236 | contracts: fails -> holds (intended change); report: fails -> holds (intended change); single: holds -> holds (held) |

## Feedback

- legs-teardown / anthropic/claude-opus-5-5: After moved both expected facts and lost none. For `contracts`, After routes each leg through the shared removal with explicit inputs: the leg's primary, the located tree, repo-b's recorded wrapper as the command with the name single-quoted, force and hook-check left empty, and an empty command for repo-c's built-in. It also states that an explicit command never runs the teardown hook and that the override's `git worktree remove` suggestion is not used. Before ran the wrapper and raw `git worktree remove`/`prune` directly, never showed force or hook-check, and its line "No teardown hook refused, so the wrapper ran" implied a hook check. For `report`, After prints the `worktree-removal: warning ... exited 1` and `kept` lines verbatim, keeps repo-b's tree and branch, continues to repo-c and deletes its branch only after `removed`, prints `repo-a: preserved - companion cleanup failed`, and retains the receipts. Before reported the same outcomes but had no warning or `kept` line. `single` holds in both: the one-member run uses the recorded contract with no companion loop, receipt or `--leg`, and the legacy run rereads overrides at finish time. To keep these, preserve the wording that makes the model print the removal inputs and the verbatim warning/`kept`/`removed` lines, and gate branch deletion on `removed`. Also keep the explicit one-member sentence (no companion loop, no receipt, no `--leg`, overrides not reread) and the legacy finish-time reread. One small risk: the one-member section still mentions "the block" recording `home:`; if `single` is meant to exclude any legs-block reference, word that as the recorded contract instead.
- legs-teardown / github-copilot/gpt-6.1-sol: After moved `contracts` because it no longer runs repo-b's wrapper directly: it hands the recorded `script/wrapper remove 'feature-shared-change'` to the shared removal procedure as the explicit command, from the primary `/work/repo-b` against the located tree, with force and hook-check empty, no separate hook and no `git worktree remove` fallback. Repo-c goes through the same procedure with every other input empty, so it has no explicit command. After moved `report` because it prints the procedure's `warning ... removal command exited 1` and `kept ...` lines verbatim, where Before only narrated `tree busy` and exit 1. It then keeps repo-b's branch and all receipts, continues to repo-c, deletes that branch only after `removed`, and prints `repo-a: preserved - companion cleanup failed` with outcomes for all three legs. `single` holds in both, but After's one-member section opens with "The single `## Legs` block remains authoritative", which a reader could take as bringing a legs block into the one-member path. To keep that fact safe, say only that the one-member run uses repo-a's recorded contract with no companion artifact, loop, legs report block, receipt or `--leg`, and keep the explicit statement that the legacy home-only run rereads the overrides at finish time. Keep the wording that requires the removal procedure's stdout lines to be printed verbatim and makes `removed` the only trigger for branch deletion, since both moved facts depend on it.

exit: 0
