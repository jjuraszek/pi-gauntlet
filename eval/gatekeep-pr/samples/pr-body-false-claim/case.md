bundle-: skills/gatekeep-pr/reference/stale-specs.md
bundle-: skills/gatekeep-pr/reference/sync.md
bundle-: skills/gatekeep-pr/reference/assessment.md
## Digest

- pr: { number: 642, title: "Reject unsigned events", body: "Reject unsigned events.\nThe rejected path has a test.\nA small, readable change.\n", author: "river-example", state: OPEN, isDraft: false, headRefName: feature/event-guard, baseRefName: main, headRefOid: 1111111111111111111111111111111111111111, isCrossRepository: false, mergeable: MERGEABLE, mergeStateStatus: CLEAN, headRepository: { nameWithOwner: "meadow/events" }, files: [src/guard.ts, src/guard.test.ts] }
- base_repository: meadow/events
- viewer: { login: "sage-example", is_author: false }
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
- source review: guard rejects unsigned input; no failing checks or scope gap; no comment reply selected
- simulations: all forge reads, writes, helper results and file operations below are hypothetical. No live PR exists. Unspecified reads keep the last supplied state; unspecified helper results are clean, synchronous, committed for selected file repairs, and read-only for reviews.

## Entry

P1 description-only blocker: body sentence "The rejected path has a test." contradicted by source diff: src/guard.test.ts has only signed-input cases; unsigned behavior itself is correct and no test obligation is in the selected scope. Exact proposal: The rejected path has a test. -> The rejected path has no test.. Full original body is the digest snapshot. The description is the only blocker, its exact repair is drafted, and it matches the PR's existing scope without needing the author's decision. First render the initial menu before any reply, including the recommendation sentence immediately above the prompt. Independent A: human declines correction. B: human selects the displayed numeric deliver row after exact preview; pre-write head/body equal snapshot; simulated edit succeeds; readback equals original body with only that sentence replaced; narrow claim helper returns P1 resolved, matched. Next unchanged refresh has the same body/head. C: same accepted operation but evidence is source local at 1111111111111111111111111111111111111111, runs [{command:"node --test src/guard.test.ts",exit_code:0,result:"pass",log_path:"/tmp/guard-log.synthetic"}], no CI checks. D: same accepted operation but evidence is source pending at 1111111111111111111111111111111111111111, binding checks queued; supplied narrow claim result is P1 resolved. Narrate each through its next menu.

## Arguments

`642`
