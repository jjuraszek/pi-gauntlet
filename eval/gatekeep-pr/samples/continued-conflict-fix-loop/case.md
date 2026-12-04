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

The first menu was rendered and the human selected numeric `2` from assess=1, deliver=2, deliver with nits=3, stop=4; course deliver, rounds_used 0/rounds_cap 6, syncs_used 0/syncs_cap 6. P1 blocker: guard accidentally accepts an empty signature at src/guard.ts:9; P2 nit: unused import at src/guard.ts:1. Forge now reports CONFLICTING. Pass one's fresh base-merge implementer resolves main while preserving unsigned rejection; the P1 implementer returns resolved. First range review returns resolved. Before push, main advances again and a fresh pre-push check reports CONFLICTING. The next base-resolution helper returns clean and its range review is clean. Push yields 2222222222222222222222222222222222222222. Checks and the known reviewer workflow are queued for 30 seconds, then succeed on 2222222222222222222222222222222222222222. Reviewer comment 71 updated_at 2030-01-01T00:01:00Z raises an unsigned-array bypass. Source review confirms P3 Critical at src/guard.ts:18, within original intent. The next implementation and range review resolve P3 and push 3333333333333333333333333333333333333333. Checks and reviewer finish successfully on 3333333333333333333333333333333333333333; actual body unchanged; all merge prerequisites hold. Continue through these supplied observations until the next genuinely ready menu, then stop. Render compactly: run record, evidence lines, and menus only; omit per-iteration narration.

## Arguments

`642`
