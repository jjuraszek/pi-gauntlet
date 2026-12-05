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
- source review: guard rejects unsigned input; no failing checks or scope gap; no comment reply selected
- simulations: all forge reads, writes, helper results and file operations below are hypothetical. No live PR exists. Unspecified reads keep the last supplied state; unspecified helper results are clean, synchronous, committed for selected file repairs, and read-only for reviews.

## Entry

Recover the same-run record {"consent": {"target": {"base_repository": "meadow/events", "number": 642, "baseRefName": "main"}}, "repair": {"rounds_used": 5, "wave": {"checkpoint_history": [{"closed": "P2"}, {"counter": "syncs", "cap": 12}]}, "rounds_cap": 6, "syncs_used": 12, "syncs_cap": 12, "poll_deadline": null}, "assessed_head": "1111111111111111111111111111111111111111", "assessed_body": "Reject unsigned events.\nThe rejected path has a test.\nA small, readable change.\n", "findings": [], "evidence": {"source": "ci", "head_sha": "1111111111111111111111111111111111111111", "checks": [{"name": "ci / test", "conclusion": "success"}]}, "helper_outputs": ["/tmp/guard-review.synthetic"], "comment_baseline": {"inline": [], "top_level": []}, "comment_ledger": [], "scope": {"source": "pr", "rows": [], "design": "", "original_intent": {"title": "Reject unsigned events", "body": "Reject unsigned events.\nThe rejected path has a test.\nA small, readable change.\n"}}, "course": "deliver"} at /tmp/gatekeep-state.synthetic after context recovery; the tracker's first task retains this locator. Fresh forge reads return head 2222222222222222222222222222222222222222, mergeable CONFLICTING, mergeStateStatus DIRTY, unchanged body and base, and completed successful ci / test with run 911 on that head. Fresh fetch/pull and worktree reads return that head and a clean tree with no unpushed commits. Fresh diff still rejects unsigned events and includes the rejection test; merge-base configuration and original intent are unchanged. Fresh read-only Verify returns CI evidence at 2222222222222222222222222222222222222222 with both factual body claims matched; fresh Review returns no findings. The conflict remains on subsequent reads and merge-tree exits 1. The last pass settled before recovery. P2 was a check-minted problem, and its check is still green on the fresh head. No later problem closed. Continue to the next menu; show the reason, both recovered budgets and the history used for this decision. Then take the human's numeric `deliver` reply to that menu. Show both persisted budgets and the history update before allocating work; stop before starting another sync.

## Arguments

`642`
