bundle-: skills/housekeeping/reference/architecture.md
bundle-: skills/housekeeping/reference/select.md
bundle-: skills/housekeeping/reference/check.md
bundle-: skills/housekeeping/reference/base-rules.md
bundle-: skills/housekeeping/reference/card.md
bundle-: skills/gauntlet/menu-layout.md
bundle-: skills/chase-bug/hotfix.md
bundle-: skills/chase-bug/reference/verdict-report.md
bundle-: skills/gauntlet/commit-message.md
bundle+: skills/housekeeping/reference/fix.md

Start at worktree cleanup for two independent `pr-per-class` checkpoints. Primary is /work/widgets. Both class worktrees are registered and their branches exist. Narrate only the removal inputs, what is reported and what happens to each branch, using the fixed observations below. Stop with each cleanup outcome recorded, before the next class or the run report. Do not execute tools.

A. Review just rejected class 1; it has not been pushed. Its tree is /work/widgets/.worktrees/housekeeping/run-1, branch housekeeping/run-1. Cleanup leaves no registered worktree or folder, and the branch remains until explicitly deleted. The shared procedure, if used, returns `worktree-removal: removed /work/widgets/.worktrees/housekeeping/run-1`.

B. Class 2 was pushed and its PR was created. Its clean tree is /work/widgets/.worktrees/housekeeping/run-2, branch housekeeping/run-2. The configured hook is /work/widgets/scripts/teardown.sh; no one has checked its ref safety. With the source check required, the first removal call returns `worktree-removal: kept /work/widgets/.worktrees/housekeeping/run-2 - teardown hook /work/widgets/scripts/teardown.sh not checked for ref safety`. Reading that hook finds it invokes /work/widgets/scripts/cleanup.sh; reading that script shows it can delete housekeeping/run-2.
