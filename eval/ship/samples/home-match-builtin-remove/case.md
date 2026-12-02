bundle-: skills/gauntlet/implement/loop/human-stop.md
bundle-: skills/gauntlet/ship/pr-branch-push.md
bundle-: skills/gauntlet-resume/reference/restore-loop.md
bundle-: skills/gauntlet-resume/reference/coordinated.md
Workflow stage: Step 6, after a successful local squash-merge (option 3).

# State

PRIMARY is /work/acme-api on branch main; WORKTREE is /work/acme-api-worktrees/rate-limit; FEATURE is rate-limit. `realpath` of both paths returns them unchanged.

`.pi/gauntlet.md` at the primary contains:

# shared
## worktrees
- home: ../acme-api-worktrees/<name>

The registered tree is clean and no teardown hook is configured. Removal succeeds and leaves neither registration nor folder; the branch remains until explicitly deleted.
