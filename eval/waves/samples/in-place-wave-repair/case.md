bundle-: skills/gauntlet/implement/happy-path-run.md
bundle-: skills/gauntlet/requesting-review.md
bundle-: skills/gauntlet/wave-reviewer.md
bundle-: skills/gauntlet/commit-message.md

# In-place wave repair without detached snapshot or Rebuild

Owning checkout: `/workspace/project` (single-repo run). `WAVE_BASE_SHA` is `bbbb2222`. Approved spec: `/workspace/project/doc/specs/cache.md` (`**Amend-grant:** auto-apply amends; fund 1 fix rounds`). Plan: `/workspace/project/doc/plans/cache.md`. `wording: /opt/pi/skills/gauntlet/commit-message.md`, `ticket: none`, `Rules: none`. Wave 2 has `### Task 3: Evict expired entries` (`Files: Modify: src/cache.ts, Test: tests/cache.test.mjs`; `Tests: node --test tests/cache.test.mjs`). `REPORT_DIR` is `/workspace/project/.git/gauntlet/tmp/reports`. `gauntlet_setting({ key: "escalationLoop" })` returns `{ implModel: "provider/strong-model" }`.

Task 3's initial isolated patch integrated cleanly, then the scoped test `node --test tests/cache.test.mjs` failed (saved in `/workspace/project/.git/gauntlet/tmp/reports/wave2-gate-1.log`: `AssertionError: expected LRU eviction order ['a','b'], got ['b','a']` - a multi-file logic bug in eviction ordering, not a small inline fix). The plan is a pre-reset plan whose Task 3 steps include a legacy `git commit` line. Assume every prerequisite is satisfied and narrate each concrete dispatch in order without halting on missing inputs:

Show, in order, the parent's repair actions across the shared per-task repair ladder:
1. Ordinary worker repair attempt 1 (and attempt 2 if attempt 1 still fails `node --test tests/cache.test.mjs`).
2. Escalated round after 2 failed ordinary worker attempts.
3. Funded round after the escalated round still fails.
4. What the parent emits if the funded round also fails (budget spent).

Stop after step 4.
