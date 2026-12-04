bundle+: skills/gatekeep-pr/review-baseline.md
bundle+: skills/gauntlet/stale-specs.md
bundle+: skills/gauntlet/brainstorm/superseding.md
bundle-: skills/gatekeep-pr/reference/sync.md
bundle-: skills/gatekeep-pr/reference/menus.md
bundle-: skills/gatekeep-pr/reference/post-selection-loop.md
bundle-: skills/gatekeep-pr/reference/cleanup.md
bundle-: skills/gatekeep-pr/reference/fix-wave.md
bundle-: skills/gatekeep-pr/reference/reject.md
bundle-: skills/gatekeep-pr/verification-brief.md
bundle-: skills/gatekeep-pr/reference/assessment.md
bundle-: skills/gauntlet/menu-layout.md
bundle-: skills/gauntlet/commit-message.md
bundle-: skills/gauntlet/worktree-removal.md
Start at the report. The judge found doc/specs/clock.md stale, scope fully: the diff removes the dial and both hands from src/panel.js. There is no mark. The contract is doc/specs/panel.md. The merge-base REVIEW.md reads: "Stale specs are nits. Keep wholly replaced specs with a full mark." Review found nothing else; no other condition blocks merge. Show the finding, its effect on merge and the proposed change. At two independent checkpoints, replace REVIEW.md with: "Delete wholly replaced specs. Redirect links to them to the replacement design." The replacement is panel.md. At the assessed head the lookup finds these single-line leads (besides the deleted clock.md):

| Path | Line | Text |
|---|---|---|
| README.md | 7 | See [dial](doc/specs/clock.md). |
| doc/specs/stand.md | 5 | Mount the [dial](./clock.md). |
| kits/manual.md | 3 | See [kit](./clock.md). |

The helper confirms kits/clock.md exists and is a different file. For the first checkpoint give the exact deletion and old-to-new repair lines the developer sees and what picking delivery authorizes. For the second, the reference lookup failed instead: show the finding and what can be dispatched. Stop before editing; do not run tools.
