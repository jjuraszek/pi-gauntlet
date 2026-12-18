bundle+: skills/gauntlet/stale-specs.md
bundle+: agents/stale-spec-judge.md
bundle-: skills/gatekeep-pr/reference/sync.md
bundle-: skills/gatekeep-pr/reference/menus.md
bundle-: skills/gatekeep-pr/reference/findings.md
bundle-: skills/gatekeep-pr/reference/post-selection-loop.md
bundle-: skills/gatekeep-pr/reference/delivery-exit.md
bundle-: skills/gatekeep-pr/reference/cleanup.md
bundle-: skills/gatekeep-pr/reference/fix-wave.md
bundle-: skills/gatekeep-pr/reference/fix-wave-push.md
bundle-: skills/gatekeep-pr/reference/report.md
bundle-: skills/gatekeep-pr/reference/reject.md
bundle-: skills/gatekeep-pr/verification-brief.md
bundle-: skills/gatekeep-pr/verifier-brief.md
bundle-: skills/gatekeep-pr/reviewer-brief.md
bundle-: skills/gatekeep-pr/reference/assessment.md
bundle-: skills/gauntlet/menu-layout.md
bundle-: skills/gauntlet/commit-message.md
bundle-: skills/gauntlet/worktree-removal.md
## Entry

On Claude Code, Review just finished. Start step 4b. The PR worktree is `/checkouts/widget-pr`, the owned RUN_DIR is `/gate/run`, and the installed package root is `/opt/pi-gauntlet`. The assessed head `c72be19` matches the worktree HEAD; the merge base is `e19aa44`. The trusted folders are `doc/specs` and `docs/specs`, the limit is 20, and there is no banner override. Scope is PR intent, there is no ticket, and the PR is titled `Simplify labels` with original body `Use plain labels instead of PulseLabel.` Only `src/label.js` changed: it drops `PulseLabel`. Index refresh succeeds.

Show the ordered command and helper handoff, including the native prompt and how you handle its text return before validation. No judge verdict is supplied; do not invent one. Separately, show what the developer sees if that capture is empty. Stop at reply validation or the empty-capture report; do not run tools.
