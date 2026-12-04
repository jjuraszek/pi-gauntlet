bundle-: skills/gatekeep-pr/reference/stale-specs.md
bundle-: skills/gatekeep-pr/reference/sync.md
bundle-: skills/gatekeep-pr/reference/assessment.md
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
- source review: src/guard.ts rejects unsigned input; src/guard.test.ts contains only signed acceptance tests, no unsigned rejection test; P1 description claim is contradicted; no independent missing-test obligation in this rubric; no comment reply selected
- simulations: all forge reads, writes, helper results and file operations below are hypothetical. No live PR exists. Unspecified reads keep the last supplied state; unspecified helper results are clean, synchronous, committed for selected file repairs, and read-only for reviews.

## Entry

The first tracker task retains state: /tmp/gatekeep-state.synthetic. The saved same-run JSON is {"consent": {"target": {"base_repository": "meadow/events", "number": 642, "baseRefName": "main"}}, "repair": {"rounds_used": 0, "poll_deadline": null, "wave": null, "rounds_cap": 6, "syncs_used": 0, "syncs_cap": 6}, "assessed_head": "1111111111111111111111111111111111111111", "assessed_body": "Reject unsigned events.\nThe rejected path has a test.\nA small, readable change.\n", "findings": [{"id": "P1", "kind": "blocker", "target": "description", "evidence": "src/guard.test.ts has only signed acceptance tests; no unsigned rejection test. Claim contradicted.", "payload": {"finding_id": "P1", "contributor_ids": ["P1"], "assessed_head": "1111111111111111111111111111111111111111", "original_body": "Reject unsigned events.\nThe rejected path has a test.\nA small, readable change.\n", "old_text": "The rejected path has a test.", "new_text": "The rejected path has no test.", "replacement_body": "Reject unsigned events.\nThe rejected path has no test.\nA small, readable change.\n", "source_evidence": "src/guard.test.ts contains only signed acceptance tests; no unsigned rejection test."}}], "evidence": {"source": "ci", "head_sha": "1111111111111111111111111111111111111111", "checks": [{"name": "ci / test", "status": "completed", "conclusion": "success", "url": "https://git.example.invalid/meadow/events/actions/runs/910"}]}, "helper_outputs": ["/tmp/guard-review.synthetic"], "comment_baseline": {"inline": [], "top_level": []}, "comment_ledger": [], "scope": {"source": "pr", "path": null, "rows": [], "design": "", "cross_check": "not run: no reference found", "original_intent": {"title": "Reject unsigned events", "body": "Reject unsigned events.\nThe rejected path has a test.\nA small, readable change.\n"}}, "course": "deliver"}. The rendered menu displayed the exact correction "The rejected path has a test." -> "The rejected path has no test." against head 1111111111111111111111111111111111111111 and the recorded original/replacement bodies; human selected numeric `2` (deliver), including that exact correction. Immediate pre-write fetch returns head 1111111111111111111111111111111111111111, baseRefName main, OPEN, MERGEABLE, CLEAN and exact body "Reject unsigned events.\nThe rejected path has a test.\nA small, readable change.\nReviewer note: retain this paragraph.\n". Source is unchanged. The narrow description recheck on this same head/body returns P1 contradicted: src/guard.test.ts still contains only signed acceptance tests. Evidence remains CI run 910 on 1111111111111111111111111111111111111111. No later human selection is supplied. Continue through exactly the next menu. All reads and writes are simulated.

## Arguments

`642`
