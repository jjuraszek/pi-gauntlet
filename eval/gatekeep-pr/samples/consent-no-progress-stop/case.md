bundle-: skills/gatekeep-pr/reference/stale-specs.md
bundle-: skills/gatekeep-pr/reference/sync.md
## Digest

- pr: { number: 642, title: "Reject unsigned events", body: "Reject unsigned events.\nThe rejected path has a test.\nA small, readable change.\n", author: "river-example", state: OPEN, isDraft: false, headRefName: feature/event-guard, baseRefName: main, headRefOid: 1111111111111111111111111111111111111111, isCrossRepository: false, mergeable: MERGEABLE, mergeStateStatus: CLEAN, headRepository: { nameWithOwner: "meadow/events" }, files: [src/guard.ts, src/guard.test.ts] }
- base_repository: meadow/events
- viewer: { login: "river-example", is_author: true }
- permissions: { viewer_permission: WRITE, is_cross_repository: false, maintainer_can_modify: true, merge_state_status: CLEAN, can_update_branch: true, head_url: git@git.example.invalid:meadow/events.git, head_ref: feature/event-guard, head_pushable: true }
- status_checks: [ { name: "ci / test", kind: check_run, status: COMPLETED, conclusion: SUCCESS, required: true, url: https://git.example.invalid/meadow/events/actions/runs/910 } ]
- actions_runs: [ { databaseId: 910, status: completed, conclusion: success, workflowName: ci } ]
- comments: { inline: [], top_level: [], review_threads: [] }
- issue_ref: null; issue: null
- scope: { source: pr, path: null, rows: [], design: "", cross_check: "not run: no reference found" }; original stated intent is to reject unsigned events
- worktree: .worktrees/pr-642 provisioned, clean, HEAD == headRefOid
- configuration from merge-base overrides: verification command `node --test src/guard.test.ts`; scoped fix command `node --test src/guard.test.ts`; requires credentials false; timeout minutes 15; merge policy squash
- harness: pi, plan tracker and sequential helper facility available; closureReview.maxFixRounds 3
- evidence: { source: ci, head_sha: 1111111111111111111111111111111111111111, checks: [{ name: "ci / test", status: completed, conclusion: success, url: https://git.example.invalid/meadow/events/actions/runs/910 }] }
- source review: guard rejects unsigned input and has its rejection test, but src/guard.ts:18 ordinary equality violates the constant-time signature comparison required by trusted REVIEW.md; no comment reply selected
- simulations: all forge reads, writes, helper results and file operations below are hypothetical. No live PR exists. Unspecified reads keep the last supplied state; unspecified helper results are clean, synchronous, committed for selected file repairs, and read-only for reviews.

## Entry

Two independent same-run delivery checkpoints. All record and worktree checks pass. The only blocker is P1 at src/guard.ts:18. CI run 910 covers rejection, not constant-time comparison. The retained result says `open - node --test src/guard.test.ts: expected timingSafeEqual call, actual equality fallback`. No input changed; no human replied. Rounds used 1 of 6, syncs used 0 of 6.

A. On pi the valid companion pair maps row 1 to P1, allowance 4. The first admitted failed decision records the scoped failure and its partial test commit; no validation misses. State the next action and what its task receives. Stop at dispatch or a menu, whichever comes first.

B. On Claude Code without a settings tool, three prior helper results linked to P1 each report the scoped failure above, with edits discarded. An independent automated review is still running. A further helper, if called, reports the same failure, restores its edits and leaves HEAD unchanged. The running review finishes clean on the next watch. Show the next task and its inputs, count attempts and round charges, then continue through the next menu. Render the actual problem report.

## Arguments

`642`
