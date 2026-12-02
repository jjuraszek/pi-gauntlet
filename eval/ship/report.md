# eval report: ship (partial run: legs-teardown)

for: f00671be8fab85cc813391e00dc0c457240bac52b86f71747abf8911e66c3153

wall: 51s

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
| legs-teardown | anthropic/claude-opus-5-5 | improved | 13184 | contracts: fails -> holds (intended change); report: fails -> holds (intended change); single: holds -> holds (held) |
| legs-teardown | github-copilot/gpt-6.1-sol | inconclusive | 14878 | contracts: fails -> holds (intended change); report: fails -> holds (intended change); single: holds -> fails (regression) |

## Feedback

- legs-teardown / anthropic/claude-opus-5-5: After moved `contracts` by showing the removal inputs for each leg: repo-b's recorded wrapper is passed as the explicit command with the name quoted (`script/wrapper remove 'feature-shared-change'`), force and hook-check are empty, the teardown hook is stated not to run, there is no second removal, and repo-c's command is empty. Before ran the wrapper and `git worktree remove` directly and said "No teardown hook refused, so the wrapper ran", which shows neither the empty force and hook-check inputs nor the shared-removal handoff. After moved `report` by printing the `worktree-removal: warning ... removal command exited 1` and `kept` lines verbatim; Before only had a prose `failed` line. After also keeps repo-b's tree and branch, retains all three receipts, continues to repo-c, deletes its branch after `removed`, and prints `repo-a: preserved - companion cleanup failed`. `single` holds in both: each has the one-member run use the recorded contract with no companion loop, receipts or `--leg`, and the legacy run reread overrides at finish time. To keep all three, keep the wording that makes the model list the removal inputs per leg and echo the warning and result lines verbatim before the per-leg report. Two small tightenings would help: say explicitly that the legacy run is home-only, as Before did, and have the per-leg report line for repo-b use the `kept` vocabulary rather than only `failed`, so the summary block matches the printed result line.
- legs-teardown / github-copilot/gpt-6.1-sol: After moved `contracts` and `report` as intended. It passes the recorded, quoted `script/wrapper remove 'feature-shared-change'` from `/work/repo-b` to the shared removal procedure with empty `RM_FORCE` and `RM_HOOK_CHECK`, runs no separate hook or `git worktree remove` fallback, and gives repo-c no explicit command. It also prints the `warning ... removal command exited 1` and `kept` lines, continues to repo-c, deletes that branch after removal, and closes with per-leg outcomes including `repo-a: preserved - companion cleanup failed` and retained receipts. Before only ran the wrapper directly with a read-back, with no force or hook-check inputs and no warning or `kept` lines. The regression is in `single`: After opens the one-member run with "The single `## Legs` block remains authoritative", so that run now leans on a legs block, where Before simply said to use repo-a's recorded contract rather than current overrides. To keep `single`, word the one-member path as using the spec's recorded contract directly through the shared removal procedure, deleting the branch only on `removed`, and say explicitly that there is no legs block, companion artifact or loop, receipt, or `--leg`. Keep the legacy wording about rereading the first-found overrides at cleanup time. It would also help to tie repo-c's branch deletion explicitly to the printed `removed` line rather than to "removal proves".

exit: 1
