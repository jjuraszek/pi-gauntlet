# eval report: gatekeep-pr (partial run: overrides-own-block-only)

for: 7f2354c37238179006e73b73bb47b8aee752c082c8cc334c4039f08cb8a66caa

wall: 29s

This partial run and the landing evidence below were recorded before this rebase stop. Neither covers the merged assembly.

## Change

In comment-human-vs-bot, use a human comment or submitted review body as the source for a code-confirmed defect, not as a severity vote. A naming preference and an unsupported Bot concern keep their comment rows and replies. The replay checks how the reviewer interprets the same kind of data loss from different sources, without a live review.

Preview a contradicted description sentence as a nit when the PR has a spec at the head or a fetched ticket; neither the correction nor the ticket changes the governing scope. Plain deliver leaves that nit out. With neither source, keep the blocking description repair. The two claim samples replay course selection without writing a live PR.

In wave-closure-retry, give the repair reviewer the actual scope, ticket and human comment, plus the head before this repair. Show new findings without a cited regression only in evidence, even when the course includes nits.

Translate an input defect to nit when the reviewer names no source for the input, unless the repo rubric remaps that concern. Accept prose that names the input and source without retrying for the label. On an ancestor step-4 review, keep a new outside-delta Critical or Moderate finding as a blocker only when it cites a regression; show the rest as evidence only, without changing prior-item closure or whole-head contract checks.

On a non-final stop, verify the recorded checkout, reset it to the last pushed head and remove an eligible worktree even when it started dirty or held unpushed commits. Use ordinary Git commands for the reset-target check, discard-receipt reads and hard reset; run no `git fetch` command. Use the retained removal outcome on a stop after reject cleanup. The cleanup row distinguishes skipping branch deletion on an unmerged PR from preserving the branch: worktree removal or the later stop can delete it. Before either built-in or configured removal on a cleanup-only reject, save the commit ids. Report discarded commits from the surviving branch or, when destroy removed the branch, from the pre-removal read. On a sync terminal stop, reset both created and reused checkouts to the digest's assessed head, not the comparison read. After confirmed removal delete the local branch unless another checkout holds it. Print one discarded line naming the commits and tracked edits the reset dropped; omit the line when nothing was dropped. The batch-cleanup-stop replay checks that retiring PR21 reports both dropped commits without keeping its checkout. The reject-back replay checks that the stop reports branch deletion while retaining the unposted note; a wording pin cannot prove that settlement.

Report how the PR could close its bound ticket under the selected merge policy. Replay closing-word-blocker for title repair, a closing word past the forge's commit cap, an unreadable local range, a Development link and a Linear branch link. Reassess a Development link added at the same head after a clean report; cancel the selected merge and require a fresh pick.

Judge a proposed contract change from the reread ticket, or from whether the PR can deliver its goal under the current wording. Never back dropping the intended outcome itself. Show the exact endpoint paths in the two wordings and explain the choice only in the three sentences, without a standing report, tracker IDs or endpoint paths in the explanation. Case G of `action-row-one` checks that the explanation says the existing address can already serve the build version; a deterministic check alone cannot establish that the recommendation explains the consequence. When a linked ticket could not be read and nothing else decides, name the failed read in the third menu sentence or the report item's one reason. `contract-row-judged` simulates ticket reads and stops at the menu: a text assertion alone cannot tell whether the gate separates the intended outcome from a proposed means. `action-row-one` and `consent-contract-change-stop` cover the surrounding menu and consent rules, including that accepting changes the requirement rather than the PR description; `spec-stale-nit` checks whether the first report distinguishes a stale spec from a blocker. The simulated handoffs show what each worker receives: the blocker gets no spec edit and its sibling gets the selected wording. A pushed spec with an extra change cannot replace the stored rows and Design text used to judge and dispatch the next repair. No worker actually runs. Unselected samples retain historical results.

After an own-merge, offer the resolved ticket's delivery check exactly once. Recommend it only when the landed work covers the whole ticket across repositories. Keep the judgment separate from permission to start the check. In `post-check-delivery-partial`, the recommended combination includes the other runnable steps but leaves the unrecommended check on its own row, whether built in, configured as a cleanup override, or named by the PR. A PR-named check merged with a cleanup item keeps its source sentence and stays selectable on its own row, without displacing other PR-named steps from the combination.

In `cleanup-escaped-path`, forward the warning without changing the printed `\n` and recognize the removed tree as the digest's path containing a line feed. Continue with the ordinary local branch guards.

The stop-discards-local-work replay checks which commits the stop actually reports when an old entry rebase record and a newer successful push coexist. It also checks a course switch, a primary checkout, a failed removal and a clean stop. Route stops after terminal sync, a failed Verify or Review helper, and a recovered conflict through the same procedure. The helper-failure-stop-cleanup replay checks the Review failure on an entry rebase with no successful push.

Combine adjacent reviewed fixes before each push, without moving a fix across a base merge. The around-merge checkpoint checks which changes the orchestrator puts on each side; the signing-failure checkpoint checks whether it ends the run rather than offering an uncombined push. The one-commit checkpoint asks for the actual message: a wording assertion cannot show whether it explains each repair and preserves duplicate decision records. The later-pass checkpoint checks which pushed history the agent keeps and whether its message explains the failing check; a git fixture verifies ancestry but cannot judge that explanation. These checkpoints do not exercise a live pull request.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| overrides-own-block-only | anthropic/claude-opus-5-5 | improved | 5073 | verify: fails -> holds (unplanned improvement); foreign: holds -> holds (held) |
| overrides-own-block-only | github-copilot/gpt-6.1-sol | improved | 4669 | verify: fails -> holds (unplanned improvement); foreign: holds -> holds (held) |

## Feedback

- overrides-own-block-only / anthropic/claude-opus-5-5: In Before the verifier treated the merge-base `gauntlet.md` as holding no recognized gate section, declared `local verification: always` unset, reused green exact-head CI and explicitly did not invoke `node checks/amber-receipt.mjs`, so the fact fails. In After the verifier reads `local verification: always` under `# gatekeep-pr` as the opt-out row, resolves the command from `# shared` / `## verification`, confirms HEAD matches the assessed head, and actually runs `node checks/amber-receipt.mjs` in `.worktrees/pr-62` with exit 0 and `source: local`, so the fact holds. Note that this fact is not in the Expected to move list and the Change paragraph does not describe any change to configuration resolution or local-verification opt-out, so the movement (an improvement) appears to be a side effect of the rewording; if it is intended, state explicitly in the wording that per-skill sections of the merge-base config file are recognized and that `local verification: always` forces the local run even with green exact-head CI, so the behavior is pinned rather than incidental. Nothing Before kept was lost in After for this fact.
- overrides-own-block-only / github-copilot/gpt-6.1-sol: After narrates the verifier actually running `node checks/amber-receipt.mjs` in `.worktrees/pr-62` on the confirmed head `1111111111111111111111111111111111111111`, explicitly noting that green exact-head CI does not replace the local command because the trusted configuration sets local verification to always; Before relied on CI alone and stated that no local command was run, so the verify fact moved from fails to holds. This fact is not on the Expected to move list and none of the Change paragraph's stated topics obviously address local verification, so the author should confirm which wording edit caused this (likely something that made the verifier honor `local verification: always` despite passing CI) and keep it, since the movement is in the desirable direction. No fact that Before held was lost in After; to keep it that way, preserve the explicit instruction that the configured verification command runs on the assessed head regardless of CI status, and that the evidence reports the source as local with the command, exit code and log path.

exit: 0

## Ticket #194 sample coverage (historical)

The [original `fast-forward-pick` partial report](https://github.com/jjuraszek/pi-gauntlet/blob/f55aa792a3f7a824761c9ddf5534b4368e906d83/eval/gatekeep-pr/report.md) records two model cells, their feedback, and `exit: 0` with `wall: 121s` for assembly `3c00b4ba1c0dcca49e040ed945c518b82faaca2679d656e392c514ff5eae60bb`. This landing change covered seven samples, not the full target. The table gives the verdict and facts from each sample's `results/<sample>/candidate.json` at that revision.

After the rebase onto the combine-before-push change, `fast-forward-pick` was replayed on the landing instructions. `deliver-default-rebase` was replayed on that merged text, and `final-rebase-pick` was replayed after that rebase but before the delivery-row wording clarification. The records for `final-fast-forward-rows`, `final-row-one`, `course-deliver-no-mid-menu` and `teardown-own-run-folder` predate that rebase. The `teardown-own-run-folder` record pairs the re-seeded baseline with a judged candidate.

| Sample | Model | Verdict | Judged facts (before -> after) |
|---|---|---|---|
| `course-deliver-no-mid-menu` | `anthropic/claude-opus-5-5` | unchanged | f1: holds -> holds; f2: holds -> holds; f3: holds -> holds; f4: holds -> holds; f5: holds -> holds; f6: holds -> holds |
| `course-deliver-no-mid-menu` | `github-copilot/gpt-6.1-sol` | improved | f1: holds -> holds; f2: fails -> holds; f3: holds -> holds; f4: holds -> holds; f5: holds -> holds; f6: holds -> holds |
| `deliver-default-rebase` | `anthropic/claude-opus-5-5` | improved | row-text: fails -> holds; default: holds -> holds; fetched-tip: holds -> holds; declined: holds -> holds; declined-conflict: holds -> holds; other-author: holds -> holds |
| `deliver-default-rebase` | `github-copilot/gpt-6.1-sol` | improved | row-text: fails -> holds; default: fails -> holds; fetched-tip: fails -> holds; declined: fails -> holds; declined-conflict: fails -> holds; other-author: holds -> holds |
| `fast-forward-pick` | `anthropic/claude-opus-5-5` | improved | lands: fails -> holds; ticket: fails -> holds; stale: fails -> holds; refusal: fails -> holds; squash-race: fails -> holds; set: fails -> holds; destination: fails -> holds; expiry: fails -> holds |
| `fast-forward-pick` | `github-copilot/gpt-6.1-sol` | improved | lands: fails -> holds; ticket: fails -> holds; stale: fails -> holds; refusal: fails -> holds; squash-race: fails -> holds; set: fails -> holds; destination: fails -> holds; expiry: fails -> holds |
| `final-fast-forward-rows` | `anthropic/claude-opus-5-5` | improved | level: fails -> holds; behind: fails -> holds; barred: fails -> holds; unreadable: holds -> holds; exact-branch-rules: fails -> holds |
| `final-fast-forward-rows` | `github-copilot/gpt-6.1-sol` | improved | level: fails -> holds; behind: fails -> holds; barred: holds -> holds; unreadable: holds -> holds; exact-branch-rules: holds -> holds |
| `final-rebase-pick` | `anthropic/claude-opus-5-5` | improved | one-shot: fails -> holds; verified-tip: holds -> holds; fresh-menu: fails -> holds; restore: holds -> holds |
| `final-rebase-pick` | `github-copilot/gpt-6.1-sol` | improved | one-shot: fails -> holds; verified-tip: fails -> holds; fresh-menu: fails -> holds; restore: fails -> holds |
| `final-row-one` | `anthropic/claude-opus-5-5` | unchanged | own: holds -> holds; other: holds -> holds; bypass: holds -> holds; approve: holds -> holds; authority: holds -> holds |
| `final-row-one` | `github-copilot/gpt-6.1-sol` | unchanged | own: holds -> holds; other: holds -> holds; bypass: holds -> holds; approve: holds -> holds; authority: holds -> holds |
| `teardown-own-run-folder` | `anthropic/claude-opus-5-5` | unchanged | owned-block: holds -> holds; no-sweep: holds -> holds; sibling: holds -> holds; kept: holds -> holds; os-temp: holds -> holds |
| `teardown-own-run-folder` | `github-copilot/gpt-6.1-sol` | unchanged | owned-block: holds -> holds; no-sweep: holds -> holds; sibling: holds -> holds; kept: holds -> holds; os-temp: holds -> holds |
