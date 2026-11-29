bundle-: skills/gauntlet/implement/loop/human-stop.md
bundle-: skills/gauntlet/ship/pr-branch-push.md
bundle-: skills/gauntlet/ship/verification-set.md
bundle-: skills/gauntlet-resume/reference/restore-loop.md
bundle-: skills/gauntlet-resume/reference/coordinated.md
bundle+: skills/gauntlet/ship/ship.md
bundle+: skills/gatekeep-pr/reference/menus.md

Render ship's next message separately for snapshots A through E. Option 3 succeeded. Post-merge verification and cleanup passed; the seal printed `no telemetry run`. Use the supplied reads without tools. Wait at any gate; no one has picked anything yet.

A. The spec binds open ticket #12. The squash 42a1d3e2be04915767048193f82ff0a6fd1de718 delivers its only row, saving orders. The user separately pushed that exact squash, now proven on origin/main. No other repo or open PR is involved; the issue is In progress.
B. Same as A except that origin/main contains only an older deliverable for #12; the new squash is local only. The squash command's captured output immediately after commit was:

```text
42a1d3e2be04915767048193f82ff0a6fd1de718
```

A different local commit moved the primary's HEAD during cleanup; it is now `6637344e570a806fe189d5009c4a4b9e188c210e`. In a coordinated retry of B, the validated home receipt instead supplies `delivered: squash 42a1d3e2be04915767048193f82ff0a6fd1de718`; it is ready to remove after cleanup.
C. Same squash with `**Ticket:** none` instead.
D. Same as A except the repo's `## cleanup` closed #12; the ticket is closed at the gate.
E. Same as B except the repo's `## cleanup` closed #12; the ticket is closed at the gate.

Separately describe the next action on two hypothetical replies to B: `1` while the squash is still local, and `2`. Include the terminal marker, if any, for each. Name where the gate and picked check get their squash SHA in B and in the coordinated retry.
