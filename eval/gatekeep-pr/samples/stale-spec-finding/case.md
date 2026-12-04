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
Start at report integration. Review found nothing. Apply the shipped rules. The pull request carries no spec and changes only src/exports.js. Its URL is https://github.com/sample/widget/pull/61. The separate stale-spec check completed; its validated row and evidence follow.

| path | verdict | scope | reason |
|---|---|---|---|
| doc/specs/export-jobs.md | stale | Queueing exports | CSV requests now use the job runner rather than the mail queue. |

Evidence:
- doc/specs/export-jobs.md: line 4; src/exports.js

Render just the resulting report item as the developer sees it. If there is no item, say so. Stop before the menu; do not run tools.
