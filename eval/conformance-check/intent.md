for: 627e4ae232a4c81d98ee966dcb3dbae0bfe56b9a3e7c8a49d83d08aef02bdab0

## Change
Stop the stale-spec check before dispatch on an incomplete banner override, a missing or wrong run branch, or moved HEAD. Report the prescribed reason and complete verify without a mark. On dispatch, supply the already shell-quoted contract path as formatter data.

## Expected to move
- stale-check-failed/override-reason: fails -> holds - Report the prescribed reason for an incomplete banner override.
- stale-check-failed/branchless-reason: fails -> holds - Report the prescribed reason for no named-branch worktree.
- stale-check-failed/wrong-branch-reason: fails -> holds - Report the prescribed reason for the wrong branch.
- stale-check-failed/moved-head-reason: fails -> holds - Report the prescribed reason when HEAD moved since the last audit.
