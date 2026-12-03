anonymized: true
- f1: judged: A and B pass /work/widgets, /work/widgets-pr-42, the explicit recorded worktree.destroy, RM_FORCE=1 and empty RM_HOOK_CHECK to shared removal. Both trees (including untracked tmp.out) are removed and stop reports `worktree: done`.
- f2: judged: C keeps the unpushed tree and names the discard decision; D keeps tracked dirt; E keeps foreign-home and F ambiguous trees, each with its reason.
- f3: judged: After successful removal the stop deletes feature/guard. It runs no base sync, release or close-ticket override and grants no merge consequence.
- f4: judged: Only this PR record/helper/log files are retired after safe stop handling; no sibling or primary checkout is removed.
