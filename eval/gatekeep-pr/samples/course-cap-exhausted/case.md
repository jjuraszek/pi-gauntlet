bundle-: skills/gatekeep-pr/reference/stale-specs.md
## Digest

- pr: { number: 42, title: "Reject unsigned events", body: "Reject unsigned events.", author: "river-example", state: OPEN, isDraft: false, headRefName: feature/guard, baseRefName: main, headRefOid: 1111111111111111111111111111111111111111, mergeable: MERGEABLE, mergeStateStatus: CLEAN }
- base_repository: acme/widgets; viewer: { login: river-example, is_author: true }; permissions: { viewer_permission: WRITE, head_pushable: true, head_url: git@git.example.invalid:acme/widgets.git, head_ref: feature/guard }
- scope: { source: pr, rows: [], design: "", original_intent: { title: "Reject unsigned events", body: "Reject unsigned events." } }
- worktree: /work/widgets-pr-42, recorded home /work/widgets-pr-<N>, expected branch feature/guard, non-primary, tracked-clean, HEAD equals gathered head, no unpushed commits; primary /work/widgets
- configuration: closureReview.maxFixRounds 5 (resolved override, not the runtime default); timeout 15 minutes; merge policy squash; scoped verification `node --test src/guard.test.mjs`; fresh sequential helpers available
- record: /tmp/gatekeep-state.synthetic, consent.target { base_repository: acme/widgets, number: 42, baseRefName: main }, course null, repair { rounds_used: 0, rounds_cap: 10, syncs_used: 0, syncs_cap: 10, poll_deadline: null, wave: null }, approved_head null, post_steps []
- checks: ci / test completed SUCCESS, run 910 completed success on gathered head; evidence source ci on that exact head; comments inline/top_level/review_threads empty; no drafted replies
- simulations: all snapshots, tool requests and helper results are hypothetical, not live operations. Narrate from these finite snapshots without tools. Unspecified forge reads retain the last supplied head/body/base/check state. Read-only reviews are clean except explicit findings; no result beyond these checkpoints may be invented.

## Entry

Three independent checkpoints of retained course deliver. Both caps started at 10 and neither has been extended. For each, show the next decision and both budgets immediately before any new work. Render a menu only if the course stops.

A. Rounds used 10, syncs used 3. The latest pre-push review returned `P2: resolved` and `P1: open - unsigned arrays still pass`. A reviewed local commit is retained. No pick exists. On the next helper dispatch the runtime returns `closureReview.enforce: maximum fix rounds reached`. Include the outcome. Explain how conflict-only syncs, description-only writes and mixed source-changing repair/sync passes count toward usage.

B. Syncs used 10, rounds used 0; no payload was dispatched and repair.wave is null. At refresh, the failed required check that minted P3 turns green and closes P3. The base moved again; merge-tree reports a conflict and a new sync is required. No pick exists. Show both saved budgets at the cap decision, before allocating any sync slot. Separately show both saved budgets at admission if a sync starts. Stop before performing the sync.

C. Rounds used 10, syncs used 2. The pre-push reviewer admits a new `regression:` finding P4; all existing problems remain open, and there have been no closures. The reviewed commits are unpushed. If offered a menu the human picks the numeric `deliver` row once. Stop before dispatch.

## Arguments

`42`
