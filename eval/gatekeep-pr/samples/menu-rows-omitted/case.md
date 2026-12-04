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

Keep the complete answer below 1700 words: render compact three-part reports and full menus without repeating the shared digest or an explanation of each rule. All ten checkpoints remain required. Every rendered menu, including draft F, tags exactly its row 1 [recommended]; settled I and J render no menu.

Narrate independent menu checkpoints, never execute actions. Initial not-ready has P1 source blocker and course unset, usage 0/0, caps 10/10. A: zero nits, helpers and push available. Render rows; human types `deliver` (not a number). B: maxFixRounds 0, both caps 0. C: helpers missing. D: head unpushable at git@git.example.invalid:acme/widgets.git:feature/guard. E: PR CLOSED before first report, post_steps []. The run owns and created the recorded non-primary worktree; its tracked-clean, pushed checkout permits cleanup, which has runnable work and is row 1 [recommended] before stop. F: otherwise ready final, draft true and one nit; viewer is someone else with WRITE. G: otherwise ready final, non-draft, viewer someone else with READ permission. Explain that merging requires write access to acme/widgets. H: otherwise ready own final, no nits and drafted reply C1; numeric reply row selected and simulated post succeeds. I: own PR already MERGED, merge_commit 9999999999999999999999999999999999999999, completed cleanup post_steps with successful worktree, branch and base results, issue_ref null, PR coverage not posted; current terminal rows post coverage to PR=1, stop=2. Human selects numeric 1. The coverage post fails with permission denied; narrate settlement and its closing message with the failed post's payload and exact command, without retrying or another menu. Independent J: same numeric post succeeds; narrate settlement and its closing message without another menu. All terminal actions require numeric current-row picks; evidence is only the exact hint command.

## Arguments

`42`
