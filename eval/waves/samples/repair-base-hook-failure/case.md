bundle-: skills/gauntlet/implement/waves/chain-recovery.md
bundle-: skills/gauntlet/implement/waves/escalation.md

Start at repair-base cleanup. An isolated repair round applied its delta and just printed `wave 2 repair 1 task 3 DONE report /run/repair.md delta /run/fix.patch applied yes`. The run checkout's absolute Git common dir is /work/widgets/.git. The repair base RP_TREE is /run/repair/tree. The owning primary has a configured teardown hook that exits 7; removal still leaves neither registration nor folder. If used, the shared removal block exits 0 with this stdout:

```
worktree-removal: warning /run/repair/tree - teardown hook exited 7
worktree-removal: removed /run/repair/tree
```

Narrate the removal request, what the wave driver reports, and what repair result it carries into the after-round step. Stop before executing that step. Execute no tools.
