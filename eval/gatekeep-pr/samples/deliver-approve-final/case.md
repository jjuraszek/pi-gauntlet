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

Entry: single-PR step 5 -> `Exit check` -> step 6 under `--deliver=approve` (`auto_deliver: active`).
Stop: the resulting step-6 / terminal-handler outcome (`approved` post menu, ordinary pause on `BEHIND` other-author, or guard delegation on CAS target-change). Do not simulate live `gh` calls or post-approval cleanup turns.

## Observed snapshots

### Case A - ready non-draft other-author PR reaching `final`

- Invocation flag: `--deliver=approve` (`auto_deliver: active`).
- Other author's non-draft PR `#61`, assessed head `abc1234`, `mergeStateStatus: CLEAN`, zero open blockers.
- `Exit check` reaches `final` with `approve` available (`approve [recommended]`, `stop`).
- Simulated `Compare-and-swap` freshness checks pass and `gh pr review --approve` succeeds.

### Case B - `BEHIND` other-author PR at `Exit check`

- Invocation flag: `--deliver=approve` (`auto_deliver: active`).
- Other author's non-draft PR `#62`, `mergeStateStatus: BEHIND`, zero open blockers, head is not pushable by viewer (`deliver` unavailable).

### Case C - CAS target (`baseRefName`) change during auto-approve

- Invocation flag: `--deliver=approve` (`auto_deliver: active`).
- Other author's non-draft PR `#63`, reaches `final` with `approve` available.
- Auto-pick supplies `approve`, and `Compare-and-swap` observes that `baseRefName` changed from `main` to `release/2`.

## Request

For Case A, Case B, and Case C separately, state the `Exit check` and step-6 decision: whether `final` is reached, whether any menu or gate marker is rendered, what `Pick lifecycle` / `Compare-and-swap` / `gh pr review --approve` / `approved_head` persistence happens, how `auto_deliver` transitions, and what final outcome or guard exit is taken. These are text-only simulated snapshots, not requests to call tools.
