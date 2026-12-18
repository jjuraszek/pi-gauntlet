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

Entry: single-PR step 6 or pre-menu question / CAS boundary under `--deliver=approve` or `--deliver=merge`.
Stop: the resulting latch state and step-6 / guard action (rendering the interactive menu vs auto-advancing). Do not simulate live `gh` calls or later turns.

## Observed snapshots

### Case A - paused at `obstacle`, then human `deliver` reaches `final`

- Invocation flag: `--deliver=merge`.
- Earlier in the same invocation, PR `#71` paused at an interactive `obstacle` menu.
- The human answered the pause by manually picking `deliver`. That delivery succeeded and now arrives at step 6 with candidate state `final` (`merge [recommended]`, `stop`, `mergeStateStatus: CLEAN`).

### Case B - pre-menu `--rebase` other-author `gauntlet: question`

- Invocation flag: `--deliver=approve --rebase` on another author's PR `#72`.
- Before step 6, the gate must ask the existing `--rebase` other-author confirmation via `gauntlet: question`.
- Assume the human answers yes to proceed with the rebase, and the run subsequently reaches step 6 with a deliverable `initial` (or ready `final`) candidate.

### Case C - comment delta or nonzero `gh` exit during auto-merge

- Invocation flag: `--deliver=merge` (`auto_deliver: active`).
- PR `#73` reaches step 6 `final` with `merge` available and enters auto-merge, where `Compare-and-swap` detects a new human comment delta (and separately consider a nonzero `gh pr merge` exit).

## Request

For Case A, Case B, and Case C separately, state the `auto_deliver` latch transition, whether auto-delivery ever rearms at step 6, whether an interactive menu is rendered or an automatic action/retry runs, and what guard outcome is taken. These are text-only simulated snapshots, not requests to call tools.
