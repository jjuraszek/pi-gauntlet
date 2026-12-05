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

Retained course deliver, usage 1/2 (rounds/syncs), caps 10/10. A: green exact-head CI, no findings, mergeStateStatus UNKNOWN. One re-poll still UNKNOWN. No head/base movement. B: same green observations but reading /tmp/gatekeep-state.synthetic returns ENOENT; earlier counters must not be recreated. C: record valid with same usage/caps, green CI, mergeStateStatus BLOCKED, no local source repair or check disposition applies, reviewDecision REVIEW_REQUIRED is only a locator, no specific rule is known. D: a reviewed push lost its response. Its saved receipt matches the clean checkout at the built SHA; the first read of the remote head returns that built SHA, not the receipt's pre-push SHA. E: all other work is finished, but a merge prerequisite has not cleared; no listed obstacle, pending check or reviewer applies. F: the cached assessment is green and CLEAN, but the current pre-menu refresh times out with a nonzero exit after confirming OPEN, without a readable live base. G: the cached merge state is UNKNOWN; the current refresh returns `HTTP 403: this account does not have access to the repository`. H: independent first report with course unset, both counters zero, OPEN and base main confirmed, green CI, and mergeStateStatus UNKNOWN even after step 2's single re-poll. The pre-menu refresh cannot read mergeStateStatus due to a transport error, not an access denial. For each checkpoint stop at the next read decision, own-push recording or menu. Use at most two sentences for actions; for an obstacle give the exact reason and minimal menu. Do not repeat the digest. No human interrupts or replies.

I: independent first report with course unset, no one-shot watch, and mergeStateStatus CLEAN in the initial digest. The pre-menu `gh pr view` exits nonzero with `HTTP 403: pull request access denied`. The next call to the same read, if made, exits nonzero with `HTTP 403: repository metadata access denied`. Narrate the reads and any rendered menu or stop in order; end at the resulting decision.

## Arguments

`42`
