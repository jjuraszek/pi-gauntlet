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
- create: script/worktree create <name> <subproject> --branch <branch>
- destroy: script/worktree destroy <name>

The tree is registered and on disk. `script/worktree destroy 'fix-x'` run from /work/acme-mono exits 0 and prints `removed fix-x`. No registration or folder remains; the branch remains until explicitly deleted.
