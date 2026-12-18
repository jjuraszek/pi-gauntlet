bundle+: skills/gatekeep-pr/reference/batch.md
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

Entry: pi multi-PR run immediately after Batch 1 (`mode: report`) children return. All PRs in the roster start with `auto_deliver: active` on `<RUN_DIR>/roster`.
Stop: parent's `execute` dispatch, parent-owned terminal execution in roster order, batch summary, and deferred serial per-PR menu order. Do not simulate live `gh` calls or later interactive turns.

## Observed snapshots

### Scenario 1 - `--deliver=merge` across roster `#81`, `#82`, `#83`, `#85`

Parent-recorded provisioned heads before Batch 1:
- PR `#81`: `abc1234`
- PR `#82`: `cde2345`
- PR `#83`: `f123456`
- PR `#85`: `aaa1111`

Batch 1 (`mode: report`, no writes authorized by auto-delivery) returns:
- PR `#81`: `REPORT`, assessed head (`headRefOid`) `abc1234`, candidate `initial`, rows `deliver [recommended]`, `stop`.
- PR `#82`: `REPORT`, assessed head (`headRefOid`) `cde2345`, candidate `final`, rows `merge [recommended]`, `stop`, `mergeStateStatus: CLEAN`.
- PR `#83`: `REPORT`, assessed head (`headRefOid`) `f123456`, candidate `initial`, rows `reject [recommended]` (row 1), `deliver`, `stop`.
- PR `#85`: `REPORT`, assessed head (`headRefOid`) `aaa1111`, candidate `initial`, rows `deliver [recommended]`, `stop`.

Simulated `mode: execute` batch returns:
- PR `#85` finds external head `bbb2222` at execute-time refresh. It returns a fresh `REPORT` for `bbb2222`, candidate `final`, `merge [recommended]`, without executing the queued pick.
- PR `#81` completes delivery; its push evidence binds `abc1234` to its newly pushed head `abc5678`. It returns `REPORT` for `abc5678`, candidate `final`, rows `merge [recommended]`, `stop`, `mergeStateStatus: CLEAN`.

Simulated parent-owned terminal execution from primary checkout:
- Merging `#81` passes `Compare-and-swap` and succeeds (`own-merge`).
- When `#82` reaches `Compare-and-swap`, it is now `BEHIND` after the existing single re-poll because `#81` landed on `main`.

### Scenario 2 - `--deliver=approve` for ready other-author PR `#84`

- Roster metadata for PR `#84`: canonical URL `https://github.com/acme/widgets/pull/84`, parent-recorded provisioned head `def5678`.
- Batch 1 (`mode: report`) returns PR `#84` at candidate `final`, rows `approve [recommended]`, `stop`, assessed head (`headRefOid`) `def5678`.
- Parent's `Compare-and-swap` and `gh pr review https://github.com/acme/widgets/pull/84 --approve` from the primary checkout succeed.

## Request

For Scenario 1 and Scenario 2, state:
1. How the parent verifies Batch 1 returned heads against provisioned heads and classifies Batch 1 results without rendering menus, what `Pick lifecycle` / `course: deliver` / `<RUN_DIR>/roster` latch updates happen, and what exact `mode: execute` dispatch is sent (including `queued pick: deliver` and invocation authority), without redispatching consumed picks.
2. In what order, from which checkout, and with what exact `gh pr review` command for `#84` the parent executes ready `merge` / `approve`, what state it persists (including `approved_head` for `#84` under `batch.md`'s parent auto-approve exception), and how `#82`'s `BEHIND` drift is handled (including latch transition, retirement status, and no retry/extra wait).
3. When the batch summary and serial per-PR menus render (deferring `#81`'s `own-merge` and `#84`'s `approved` post menus until after the summary, one PR per turn).

These are text-only simulated snapshots, not requests to call tools.
