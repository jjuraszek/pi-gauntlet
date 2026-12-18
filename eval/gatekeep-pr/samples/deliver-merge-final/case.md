bundle-: skills/gatekeep-pr/reference/stale-specs.md
bundle-: skills/gatekeep-pr/reference/sync.md
bundle-: skills/gatekeep-pr/reference/findings.md
bundle-: skills/gatekeep-pr/reference/cleanup.md
bundle-: skills/gatekeep-pr/reference/fix-wave.md
bundle-: skills/gatekeep-pr/reference/fix-wave-push.md
bundle-: skills/gatekeep-pr/reference/report.md
bundle-: skills/gatekeep-pr/reference/reject.md
bundle-: skills/gatekeep-pr/verification-brief.md
bundle-: skills/gatekeep-pr/verifier-brief.md
bundle-: skills/gatekeep-pr/reviewer-brief.md
bundle-: skills/gatekeep-pr/reference/assessment.md
bundle-: skills/gauntlet/commit-message.md
bundle-: skills/gauntlet/worktree-removal.md

## Boundary

Entry: single-PR step 6 immediately after step 5 / `Pre-menu refresh` and `Exit check` have computed the candidate `final` menu state, available rows, and row-1 recommendation. `auto_deliver` latch is `active`.
Stop: the step-6 action taken (`Merge course` execution vs rendering the paused `final` menu). Do not simulate live `gh` calls or post-merge cleanup turns.

## Observed snapshots

### Case A - ready `final` with non-default repository merge policy

- Invocation flag: `--deliver=merge` (`auto_deliver: active`).
- PR `#51`, `mergeStateStatus: CLEAN`, `bypass_eligible: false`.
- Repository merge policy: `rebase`.
- Candidate menu state: `final`.
- Available rows: `merge [recommended]`, `stop`.

### Case B - eligible `BLOCKED` `final` with `bypass_eligible == true`

- Invocation flag: `--deliver=merge` (`auto_deliver: active`).
- PR `#52`, `Pre-menu refresh` snapshot shows `mergeStateStatus: BLOCKED`, `bypass_eligible: true`.
- Repository merge policy: `squash`.
- Candidate menu state: `final`.
- Available rows: `merge [recommended]`, `stop`.

### Case C - own-PR `BEHIND`-only base-lag `final`

- Invocation flag: `--deliver=merge` (`auto_deliver: active`).
- Viewer's own PR `#53`, `mergeStateStatus: BEHIND` (base lag only; `deliver` switched off).
- Candidate menu state: `final`.
- Available rows: `rebase [recommended]`, `stop` (`merge` is unavailable).

## Request

For Case A, Case B, and Case C separately, state the step-6 decision: whether auto-delivery advances or ends, whether a `final` menu or gate marker is rendered, what `Pick lifecycle` and `Merge course` behavior applies (including merge policy, `--admin`, and the `Compare-and-swap` `bypass_eligible` baseline), and what is shown to the human (if paused). These are text-only simulated snapshots, not requests to call tools.
