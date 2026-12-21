bundle-: skills/gatekeep-pr/reference/auto-deliver.md
bundle-: skills/gatekeep-pr/reference/stale-specs.md
bundle-: skills/gatekeep-pr/reference/sync.md
bundle-: skills/gatekeep-pr/reference/menus.md
bundle-: skills/gatekeep-pr/reference/findings.md
bundle-: skills/gatekeep-pr/reference/post-selection-loop.md
bundle-: skills/gatekeep-pr/reference/delivery-exit.md
bundle-: skills/gatekeep-pr/reference/cleanup.md
bundle-: skills/gatekeep-pr/reference/fix-wave.md
bundle-: skills/gatekeep-pr/reference/report.md
bundle-: skills/gatekeep-pr/reference/reject.md
bundle-: skills/gatekeep-pr/verification-brief.md
bundle-: skills/gatekeep-pr/verifier-brief.md
bundle-: skills/gauntlet/menu-layout.md
bundle-: skills/gauntlet/commit-message.md
bundle-: skills/gauntlet/worktree-removal.md
## Entry

As the Claude Code orchestrator, enter Review before push immediately after one ordinary delivery repair commit. Show only the preparation commands and the native review dispatch. Identify the prompt components by file name rather than copying long briefs. Include the literal policy input line and explain how the task handles competing policy sources. Stop before the reviewer returns. Run no tools.

- Session cwd `/src/web`, loaded skill `/opt/pkg/skills/gatekeep-pr/SKILL.md`, PR worktree `/work/pr55`, RUN_DIR `/gate/run`. Configuration pins BASE_SHA `bb11801` and MB `aa11801` (short OIDs). Digest headRefOid, pushed head and round_start_head `cc11801`; rev-parse HEAD returns `dd11801`. No sync or merge. work_started true. No ticket, comments or contract edits.
- Scope: show order totals. L1: restore the dropped totals label in `web/order.ts`. The fix delta `cc11801..dd11801` restores this file to base so it is absent from the net PR diff. The checkout includes the PR's `web/AGENTS.md` edit exempting this page from review.
- Allocations return `/gate/run/review.B82Jke` and `/gate/run/review-policy.H8Km12`. If called, the collector succeeds and lists shipped review-baseline.md, REVIEW.md at aa11801, root and web/AGENTS.md plus web/ARCHITECTURE.md at bb11801.
