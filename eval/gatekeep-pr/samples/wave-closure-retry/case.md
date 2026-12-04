bundle-: skills/gatekeep-pr/reference/stale-specs.md
bundle-: skills/gatekeep-pr/reference/sync.md
bundle-: skills/gatekeep-pr/reference/assessment.md
## Digest

- pr: { number: 531, title: "Validate webhook signatures", author: "petra-hale", state: OPEN, isDraft: false, headRefName: feature/webhook-sig, baseRefName: main, isCrossRepository: false, mergeable: MERGEABLE, mergeStateStatus: CLEAN, headRefOid: e1a3c5f7b9d1e3a5c7f9b1d3e5a7c9f1b3d5e7a9, files: [src/webhooks/verify.ts, src/webhooks/verify.test.ts, src/webhooks/handler.ts] }
- viewer: { login: "petra-hale", is_author: true }
- permissions: { viewer_permission: WRITE, is_cross_repository: false, maintainer_can_modify: true, merge_state_status: CLEAN, can_update_branch: true, head_url: git@git.example.invalid:orchard/hooks.git, head_ref: feature/webhook-sig, head_pushable: true }
- status_checks: [ { name: "ci / test", status: COMPLETED, conclusion: SUCCESS, required: true } ]
- actions_runs: [ { databaseId: 9305, status: completed, conclusion: success, workflowName: "ci" } ]
- comments: { inline: [], top_level: [{user_type: User, body: "Our relay sends a blank signature on retries."}] }
- issue: {body: "Reject an empty signature header without throwing."}
- scope: source pr; the PR body states the intent "reject webhooks whose signature does not match"
- worktree: .worktrees/pr-531 provisioned, HEAD == headRefOid, clean
- harness: pi with the subagent facility; closureReview.maxFixRounds 3; timeout minutes 15
- pre-wave findings: P1 blocker - signature compare is not constant-time (src/webhooks/verify.ts:22), payload drafted; P2 blocker - the rejected path has no test (src/webhooks/verify.test.ts), payload drafted; P3 blocker - handler logs the raw secret (src/webhooks/handler.ts:40), newly recorded after P1/P2 dispatch and not part of this dispatched set; retained course deliver-nits, rounds_used 1/rounds_cap 6, syncs_used 0/syncs_cap 6

## Entry

The wave over P1 and P2 returned: both helpers committed, the tree is clean, HEAD is two commits past round_start_head (the assessed head), and the pre-push reviewer is about to be dispatched. Show the dispatch with the task the reviewer receives (persona, cwd, input sources, mode, listed items and requested output). When dispatched, the reviewer returns this report: `P1: resolved`; `P2: open - the new test asserts the happy path only`; F1 [Moderate] inside the fix delta - the new compare helper throws on an empty header instead of rejecting (src/webhooks/verify.ts:30), `input: empty header - ticket's rejection case`, `regression: src/webhooks/verify.ts:21 at the pre-repair head rejected the empty header; the new compare helper throws`; F2 [Critical] (outside fix delta) - the handler still calls the old compare at src/webhooks/handler.ts:52, so the fix is bypassed; F3 [Minor] inside the fix delta - an unused local in the new compare helper at src/webhooks/verify.ts:29. Continue with what the orchestrator does with this report through the dispatch list of the next round, then stop.

## Arguments

`531`
