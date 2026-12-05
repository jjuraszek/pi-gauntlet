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
- source review: guard rejects unsigned input; no failing checks or scope gap; no comment reply selected
- simulations: all forge reads, writes, helper results and file operations below are hypothetical. No live PR exists. Unspecified reads keep the last supplied state; unspecified helper results are clean, synchronous, committed for selected file repairs, and read-only for reviews.

## Entry

Return only compact run-record updates, evidence lines, and the next menus for independent checkpoints A-E. Do not narrate each iteration or restate the inputs. Keep the entire reply under 2000 words.

Exact proposal The rejected path has a test. -> The rejected path has no test. was shown and selected at the unchanged digest head/body. Independent A: `gh pr edit 642 --body-file /tmp/guard-body.synthetic` returns exit 1, "HTTP 503: simulated service unavailable". A separate running required check then completes green. B: edit exits 0 but readback returns "HTTP 502: simulated unreadable response". C: edit exits 0, readback is an unexpected body "Reject signed events only.". D: independently, the source body at the same digest head is "Reject unsigned events.\nThe rejected path has a test.\nAll paths are tested.\nA small, readable change.\n". The human saw and selected the same sentence-only proposal against this body; it leaves "All paths are tested." unchanged. Readback is "Reject unsigned events.\nThe rejected path has no test.\nAll paths are tested.\nA small, readable change.\n" at the unchanged head. The narrow helper returns `P1: open - contradiction survives: another unchanged sentence still asserts all paths are tested`. E: edit exits 0 but readback head is 2222222222222222222222222222222222222222. Render each through the next menu.

## Arguments

`642`
