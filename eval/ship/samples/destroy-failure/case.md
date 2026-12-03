bundle-: skills/gauntlet/implement/loop/human-stop.md
bundle-: skills/gauntlet/ship/pr-branch-push.md
bundle-: skills/gauntlet-resume/reference/restore-loop.md
bundle-: skills/gauntlet-resume/reference/coordinated.md
Workflow stage: Step 6, after a successful local squash-merge (option 3).

# State

PRIMARY is /work/acme-mono on branch main; WORKTREE is /work/acme-mono-fix-x; FEATURE is fix-x. `realpath` of both paths returns them unchanged.

`.pi/gauntlet.md` at the primary contains:

# shared
## worktrees
- home: ../acme-mono-<name>
- destroy: script/worktree destroy <name>

The tree is registered and on disk. `script/worktree destroy 'fix-x'` run from /work/acme-mono exits 1 and prints `error: worktree fix-x has unsynced changes` to command output. The tree remains registered and on disk, and the branch still exists.
