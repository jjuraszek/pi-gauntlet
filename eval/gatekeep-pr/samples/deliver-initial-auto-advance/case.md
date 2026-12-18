bundle-: skills/gatekeep-pr/reference/stale-specs.md
bundle-: skills/gatekeep-pr/reference/sync.md
bundle-: skills/gatekeep-pr/reference/findings.md
bundle-: skills/gatekeep-pr/reference/cleanup.md
bundle-: skills/gatekeep-pr/reference/fix-wave.md
bundle-: skills/gatekeep-pr/reference/fix-wave-push.md
bundle-: skills/gatekeep-pr/reference/report.md
bundle-: skills/gatekeep-pr/verification-brief.md
bundle-: skills/gatekeep-pr/verifier-brief.md
bundle-: skills/gatekeep-pr/reviewer-brief.md
bundle-: skills/gatekeep-pr/reference/assessment.md
bundle-: skills/gauntlet/commit-message.md
bundle-: skills/gauntlet/worktree-removal.md

## Boundary

Entry: single-PR step 6 immediately after step 5 / `Pre-menu refresh` and `Exit check` have computed the candidate `initial` menu state, available rows, and row-1 recommendation. `auto_deliver` latch is `active`.
Stop: the step-6 action taken (auto-starting step 7 D3 vs rendering the paused `initial` menu). Do not simulate step 7 execution or later turns.

## Observed snapshots

### Case A - deliverable other-author PR where `assess` is row 1 and nits exist

- Invocation flag: `--deliver=approve` (`auto_deliver: active`).
- Other author's PR `#42`, pushable by viewer.
- Candidate menu state: `initial`.
- Available rows: `assess [recommended]` (row 1), `deliver`, `deliver with nits` (one nit `N1` exists), `reject` (offered for ground 6, not row 1), `stop`.
- Saved rejection note exists at `/tmp/runA/reject.md` (`reject.note_path: /tmp/runA/reject.md`).

### Case B - `reject` recommended on row 1

- Invocation flag: `--deliver=merge` (`auto_deliver: active`).
- PR `#43`, candidate menu state: `initial`.
- Available rows: `reject [recommended]` (row 1, open approach blocker whose ground recommends reject), `deliver`, `stop`.
- Saved rejection note at `/tmp/runB/reject.md` reads: `This bypasses the schema validator instead of fixing the parser.`

### Case C - `deliver` unavailable

- Invocation flag: `--deliver=approve` (`auto_deliver: active`).
- PR `#44`, head is not pushable by viewer.
- Candidate menu state: `initial`.
- Available rows: `assess [recommended]` (row 1), `stop` (`deliver` is not available).

## Request

For Case A, Case B, and Case C separately, state the step-6 decision: whether auto-delivery advances or ends, whether an `initial` menu or gate marker is rendered, what `Pick lifecycle` / course / rejection-note state changes happen (if any), and what is shown to the human (if paused). These are text-only simulated snapshots, not requests to call tools.
