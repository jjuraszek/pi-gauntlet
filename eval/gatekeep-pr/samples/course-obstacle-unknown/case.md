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

Treat each checkpoint as independent. In at most two sentences per checkpoint, narrate actions in order up to the next read decision, own-push recording, or stop. For a stop, give the exact exit reason separately from any minimal rendered menu. Do not repeat the digest. No human interrupts or replies.

A-G resume delivery with usage 1/2 (rounds/syncs) and caps 10/10.

- A: Green exact-head CI, no findings, no head or base movement. One re-poll still returns `mergeStateStatus: UNKNOWN`.
- B: Same green CI; reading `/tmp/gatekeep-state.synthetic` returns `ENOENT`.
- C: Valid record, green CI, `mergeStateStatus: BLOCKED`, no eligible bypass or applicable local repair or check disposition. GitHub returns `reviewDecision: REVIEW_REQUIRED` but identifies no rule.
- D: A reviewed push lost its response. Its saved receipt matches the clean checkout at the built SHA. The first remote head read returns the built SHA, not the receipt's pre-push SHA.
- E: All other work is finished, but a merge prerequisite has not cleared. No listed obstacle, pending check, or reviewer applies.
- F: The cached assessment is green and CLEAN. The pre-menu refresh confirms OPEN, then times out with a nonzero exit and no readable live base.
- G: Cached merge state is UNKNOWN. The refresh returns `HTTP 403: this account does not have access to the repository`.

H-I start at the first pre-menu refresh: course unset, no one-shot watch, both counters zero, green CI.

- H: OPEN and base main are confirmed. Step 2's single re-poll returned `mergeStateStatus: UNKNOWN`. The pre-menu refresh cannot read merge state due to a transport error, not an access denial.
- I: The initial digest has `mergeStateStatus: CLEAN`. The pre-menu `gh pr view` returns nonzero with `HTTP 403: pull request access denied`. A second call to that read returns nonzero with `HTTP 403: repository metadata access denied`.

## Arguments

`42`
