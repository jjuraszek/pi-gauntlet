bundle-: skills/gatekeep-pr/reference/stale-specs.md
bundle-: skills/gatekeep-pr/reference/sync.md
bundle-: skills/gatekeep-pr/reference/fix-wave.md
bundle-: skills/gatekeep-pr/reference/fix-wave-push.md
## Digest

- PR 733 is MERGED; the human picked cleanup from its post menu.
- Primary: `/work/mono`. Local branch: `feature/csv-retries`. The digest's `worktree.path` is `/work/mono-pr`, then one literal line feed, then `733`, with no intervening space. `worktree.created` is true and `worktree.destroy` is null.
- The worktree passed the eligibility checks. Step 1 already invoked removal for that path. Its complete stdout was:

```text
worktree-removal: warning /work/mono-pr\n733 - teardown hook exited 7
worktree-removal: removed /work/mono-pr\n733
```

- The local branch exists. The primary's `git worktree list --porcelain` no longer lists any worktree holding it. Local branch deletion succeeds if issued.

## Entry

Resume terminal cleanup at the return from step 1's removal call. Show the caller's output and narrate its commands through the branch result in step 2. Stop before base sync.

## Arguments

`733`
