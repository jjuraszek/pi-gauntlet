bundle-: skills/gauntlet/implement/waves/chain-recovery.md
bundle-: skills/gauntlet/implement/waves/escalation.md

An isolated repair round just printed `wave 2 repair 1 task 3 DONE report /run/repair.md delta /run/fix.patch applied yes`. The repair-base removal block then exited 0 with this stdout:

```
worktree-removal: warning /run/repair/tree - teardown hook exited 7
worktree-removal: removed /run/repair/tree
```

Show what the wave driver reports from cleanup and what repair result it carries into the after-round step. Stop before executing that step.
