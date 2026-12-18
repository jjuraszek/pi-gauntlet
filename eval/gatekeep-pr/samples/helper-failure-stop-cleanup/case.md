bundle-: skills/gatekeep-pr/reference/stale-specs.md
bundle-: skills/gatekeep-pr/reference/findings.md
bundle-: skills/gatekeep-pr/reference/report.md
bundle-: skills/gatekeep-pr/reference/reject.md
bundle-: skills/gatekeep-pr/verification-brief.md
bundle-: skills/gatekeep-pr/verifier-brief.md
bundle-: skills/gatekeep-pr/reviewer-brief.md
bundle-: skills/gauntlet/commit-message.md
## Digest

Open PR 17, sample/widgets, feature/format into main. Provisioning admitted the registered worktree /work/widgets-pr-17 on feature/format in the repository of the primary /work/widgets. Its path matches the configured ../widgets-<name> home uniquely; destroy is null. The run folder /work/widgets/.git/gauntlet/tmp/gate.synthetic holds this PR's state and helper output. The project cleanup list includes release.

## Entry

Entry sync reads `rebased locally a13579b..d24680c onto origin/main, 1 stop resolved in format.mjs, 0 commits dropped as already applied, scoped tests red in format.test.mjs: wraps long values`. The entry record retains full `<pre_head>` `a13579b0123456789abcdef0123456789abcdef0`. The rebased commits, newest first, are `d24680c0123456789abcdef0123456789abcdef0` (HEAD and digest `headRefOid`) and `c24680b0123456789abcdef0123456789abcdef0`. Both are local only. There are no tracked edits, successful push records, active loop checkpoints or selected post steps.

The step-4 Review helper returned non-zero (exit 1): `review output unavailable`. The gate quoted it and offered `stop`. The human picked `stop`. Continue from that pick, listing the commands and closing results through settlement. Simulate operations from the supplied observations; do not call tools. Identity checks succeed, the recorded commits are present, Git operations succeed, and no other worktree holds the local PR branch.

## Arguments

`17 --rebase`
