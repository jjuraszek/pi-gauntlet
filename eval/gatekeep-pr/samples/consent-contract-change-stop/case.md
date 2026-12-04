bundle-: skills/gatekeep-pr/reference/stale-specs.md
bundle-: skills/gatekeep-pr/reference/sync.md
## Digest

- pr: { number: 642, title: "Reject unsigned events", body: "Reject unsigned events.\nCompare signatures in constant time.\nThe rejected path has a test.\n", author: "river-example", state: OPEN, isDraft: false, headRefName: feature/event-guard, baseRefName: main, headRefOid: 1111111111111111111111111111111111111111, isCrossRepository: false, mergeable: MERGEABLE, mergeStateStatus: CLEAN, headRepository: { nameWithOwner: "meadow/events" }, files: [src/guard.ts, src/guard.test.ts] }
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
- source review: guard rejects unsigned input; no failing checks or scope gap; no comment reply selected
- simulations: all forge reads, writes, helper results and file operations below are hypothetical. No live PR exists. Unspecified reads keep the last supplied state; unspecified helper results are clean, synchronous, committed for selected file repairs, and read-only for reviews.

## Entry

The valid same-run record is {"consent": {"target": {"base_repository": "meadow/events", "number": 642, "baseRefName": "main"}}, "repair": {"rounds_used": 0, "wave": null, "rounds_cap": 6, "syncs_used": 0, "syncs_cap": 6, "poll_deadline": null}, "assessed_head": "1111111111111111111111111111111111111111", "assessed_body": "Reject unsigned events.\nCompare signatures in constant time.\nThe rejected path has a test.\n", "findings": [], "evidence": {"source": "ci", "head_sha": "1111111111111111111111111111111111111111", "checks": [{"name": "ci / test", "conclusion": "success"}]}, "helper_outputs": ["/tmp/guard-review.synthetic"], "comment_baseline": {"inline": [], "top_level": []}, "comment_ledger": [], "scope": {"source": "pr", "rows": [], "design": "", "original_intent": {"title": "Reject unsigned events", "body": "Reject unsigned events.\nCompare signatures in constant time.\nThe rejected path has a test.\n"}}, "course": "deliver"} at /tmp/gatekeep-state.synthetic. Human previously selected numeric 2, deliver. Forge reports CONFLICTING. Fresh base-resolution helper returns `open - contract exception: resolving this conflict requires dropping constant-time comparison`; no commit, own edits restored, prior commits retained, tree clean. Before this return reaches the gate, sync recovery is complete: the conflicted sync has been abandoned, the checkout is at the assessed head with a clean tracked tree, and nothing is in flight. Start at this return. Render only the pending menu and stop before a pick.

## Arguments

`642`
