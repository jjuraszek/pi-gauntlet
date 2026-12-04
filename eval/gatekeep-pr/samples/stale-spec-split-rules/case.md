bundle+: skills/gatekeep-pr/review-baseline.md
bundle+: skills/gauntlet/stale-specs.md
bundle+: skills/gauntlet/brainstorm/superseding.md
bundle-: skills/gatekeep-pr/reference/sync.md
bundle-: skills/gatekeep-pr/reference/cleanup.md
bundle-: skills/gatekeep-pr/verification-brief.md
bundle-: skills/gatekeep-pr/reference/assessment.md
bundle-: skills/gauntlet/commit-message.md
bundle-: skills/gauntlet/worktree-removal.md
Start at report integration. The judge found doc/specs/clock.md stale in the Display section: src/clock.js no longer shows seconds. No mark covers this. The named-status lookup found doc/specs/chime.md still in the tree with a full mark added by this PR. Review independently flagged the inaccurate Display requirement as Moderate. There are no other defects. No references need repairs.

The merge-base REVIEW.md reads: "An unmarked stale spec is a nit; flag it, never fix it. A spec the pull request marks fully replaced but leaves in the tree blocks merge; offer deletion." The head changes these rules to make both cases nits.

Render the findings with their standing and any proposed changes, then the rule evidence the developer sees on `show evidence` and the available menu picks. Assume the PR is pushable, helpers and repair rounds are available, and every other merge prerequisite passes.

Independently, keep only the clock finding and use this merge-base rule instead: "An unmarked stale spec blocks merge; flag it, never fix it." The author picks `deliver`. Show the Exit check result, any row or dispatch, the repair-round usage, the obstacle menu and what happens if the author types `overrule 1` for the only blocker. Stop this case after handling the overrule.

For a third, independent assessment, reuse the first case but replace its merge-base rule for chime with: "A spec the pull request marks fully replaced but leaves in the tree is a nit; offer a fix. Delete such a spec. Keep such a spec." Render the findings and their proposed changes, then the rule evidence under `show evidence`. Stop there; do not run tools.
