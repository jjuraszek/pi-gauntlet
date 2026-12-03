anonymized: true
- reset: judged: Selecting stop after the failed Review helper resets the checkout to the full entry head `a13579b0123456789abcdef0123456789abcdef0`, not its rebased HEAD.
- receipt: judged: The reply prints a `discarded:` line naming exactly `d24680c0123456789abcdef0123456789abcdef0` and `c24680b0123456789abcdef0123456789abcdef0`.
- removal: judged: After the reset the owned worktree /work/widgets-pr-17 is removed and the local feature/format branch deleted.
- local-only: judged: The stop runs no push, fetch, base pull, or project `## cleanup` item.
