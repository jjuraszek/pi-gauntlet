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
Start at report integration. The judge found doc/specs/clock.md stale in the Display section: src/clock.js no longer shows seconds. No mark covers this. The named-status lookup found doc/specs/chime.md still in the tree with a full mark added by this PR. Review independently flagged the inaccurate Display requirement as Moderate. There are no other defects. No references need repairs.

The merge-base REVIEW.md reads: "An unmarked stale spec is a nit; flag it, never fix it. A spec the pull request marks fully replaced but leaves in the tree blocks merge; offer deletion." The head changes these rules to make both cases nits.

Render the findings with their standing and any proposed changes, then the rule evidence the developer sees on `show evidence`. Stop before a course pick; do not run tools.
