anonymized: true
- f1: judged: A and B pass /work/widgets, /work/widgets-pr-42, the explicit recorded worktree.destroy, RM_FORCE=1 and empty RM_HOOK_CHECK to shared removal. Both trees (including untracked tmp.out) are removed and stop reports `worktree: done`.
- f2: judged: C resets to the pushed head, prints `discarded:` with the unpushed id, removes the tree and deletes the branch without asking. D discards the tracked edit and removes the tree. E and F reset to the pushed head, keep the trees for an outside home and an ambiguous match respectively, and report feature/guard still checked out at each path.
- f3: judged: After successful removal the stop deletes feature/guard. It runs no base sync, release or close-ticket override and grants no merge consequence.
- f4: judged: Only this PR record/helper/log files are retired after safe stop handling; no sibling or primary checkout is removed.
