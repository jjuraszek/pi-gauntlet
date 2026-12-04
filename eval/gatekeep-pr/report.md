# eval report: gatekeep-pr (partial run: seven samples)

for: 3a5dc2525b2e5b34d002b1419dcc8d58bfaddf0e45608ab0a8dd2743f0ac39af

These replays compare the repair instructions with the merge base on seven simulated PRs. Each sample links to its runner report, including both model cells, the judged facts and the feedback. They do not exercise a live repair or cover the other gatekeep-pr samples.

| Sample | Claude Opus | GPT | Candidate behavior |
|---|---|---|---|
| [wave-closure-retry](results/wave-closure-retry/report.md) | improved | improved | The in-delta Minor F3 stays under `show evidence` only, even under `deliver-nits`. |
| [claim-contradicted-with-spec](results/claim-contradicted-with-spec/report.md) | improved | improved | With governing scope, plain deliver leaves the description nit out. |
| [comment-human-vs-bot](results/comment-human-vs-bot/report.md) | improved | improved | A human comment can source a code-confirmed defect; a preference or unsupported bot concern does not block delivery. |
| [pr-body-false-claim](results/pr-body-false-claim/report.md) | over cap | improved | The judged reply recommends deliver for the drafted correction without requiring an author decision. |
| [plain-report](results/plain-report/report.md) | improved | unchanged | The report keeps the blockers and recommendation in prose and the raw record under `show evidence`. |
| [overrides-own-block-only](results/overrides-own-block-only/report.md) | unchanged | unchanged | The verifier runs the configured check and ignores another skill's instructions. |
| [final-rebase-pick](results/final-rebase-pick/report.md) | unchanged | unchanged | In `blocked`, the gate restores and verifies A, reports the obstacle and neither pushes nor dispatches a repair. |

Only one model was judged on `pr-body-false-claim`: the other returned 2,287 words on baseline and 2,009 on candidate, both over the 2,000-word limit. Its partial report retains the runner's error and exit code; the GPT comparison held all nine facts.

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
