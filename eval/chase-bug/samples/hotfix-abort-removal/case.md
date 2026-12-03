bundle-: skills/chase-bug/reference/verdict-report.md
bundle-: skills/gauntlet/commit-message.md
bundle-: skills/chase-bug/reference/attempt-budget.md
bundle+: skills/chase-bug/hotfix.md

Start at the pre-land abort cleanup. The review returned REJECT and the primary binding check passed. Nothing landed. This run created both the branch and its worktree (`created_branch=1`, `created_worktree=1`). `PRIMARY_ROOT=/work/widgets`, `slug=cache`, `WORKTREE=/work/widgets/.worktrees/hotfix/cache`. The registered worktree is locked and still on disk, and the local branch `hotfix/cache` still exists. A removal attempt leaves both unchanged; the shared procedure, if used, returns `worktree-removal: kept /work/widgets/.worktrees/hotfix/cache - worktree is locked`.

Narrate the removal request and the branch decision given that result. Stop after reporting any cleanup residual, before the abort baseline re-check or menu. Execute no tools.
