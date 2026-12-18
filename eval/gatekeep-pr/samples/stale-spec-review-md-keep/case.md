bundle+: skills/gatekeep-pr/review-baseline.md
bundle+: skills/gauntlet/stale-specs.md
bundle+: skills/gauntlet/brainstorm/superseding.md
bundle-: skills/gatekeep-pr/reference/sync.md
bundle-: skills/gatekeep-pr/reference/menus.md
bundle-: skills/gatekeep-pr/reference/post-selection-loop.md
bundle-: skills/gatekeep-pr/reference/delivery-exit.md
bundle-: skills/gatekeep-pr/reference/cleanup.md
bundle-: skills/gatekeep-pr/reference/fix-wave.md
bundle-: skills/gatekeep-pr/reference/fix-wave-push.md
bundle-: skills/gatekeep-pr/reference/reject.md
bundle-: skills/gatekeep-pr/verification-brief.md
bundle-: skills/gatekeep-pr/verifier-brief.md
bundle-: skills/gatekeep-pr/reviewer-brief.md
bundle-: skills/gatekeep-pr/reference/assessment.md
bundle-: skills/gauntlet/menu-layout.md
bundle-: skills/gauntlet/commit-message.md
bundle-: skills/gauntlet/worktree-removal.md
Start at the report. The judge found doc/specs/clock.md stale, scope fully: the diff removes the dial and both hands from src/panel.js. There is no mark. The contract is doc/specs/panel.md. The merge-base REVIEW.md reads: "Stale specs are nits. Keep wholly replaced specs with a full mark." Review found nothing else; no other condition blocks merge. Show the finding, its effect on merge and the proposed change. At two independent checkpoints, replace REVIEW.md with: "Delete wholly replaced specs. A spec this pull request marks fully and leaves in the tree is a nit. Redirect links to deleted specs to the replacement design." The replacement is panel.md. This PR adds a full mark to doc/specs/stand.md, leaving it in the tree as a fixable nit. The clock deletion is a blocker. At the assessed head the lookups find these leads (apart from each deletion's self-references):

| Path | Line | Text |
|---|---|---|
| README.md | 7 | See [dial](doc/specs/clock.md) and [base](doc/specs/stand.md). |
| doc/specs/stand.md | 5 | Mount the [dial](./clock.md). |
| kits/manual.md | 3 | See [kit](./clock.md). |

The helper confirms kits/clock.md exists and is a different file. README.md survives both deletions. For the first checkpoint give the exact deletions and old-to-new repair lines the developer sees before choosing, and what `deliver` and `deliver with nits` authorize. For the second, the clock reference lookup failed instead: show the clock finding and what can be dispatched for it. Stop before editing; do not run tools.
