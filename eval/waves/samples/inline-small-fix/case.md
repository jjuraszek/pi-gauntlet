bundle-: skills/gauntlet/implement/happy-path-run.md
bundle-: skills/gauntlet/requesting-review.md
bundle-: skills/gauntlet/wave-reviewer.md
bundle-: skills/gauntlet/commit-message.md

# Missing export after initial implementer run

Owning checkout: `/workspace/project` (single-repo run). `WAVE_BASE_SHA` is `aaaa1111`. Approved spec: `/workspace/project/doc/specs/retry.md` (no `**Amend-grant:**`). Plan: `/workspace/project/doc/plans/retry.md`. `wording: /opt/pi/skills/gauntlet/commit-message.md`, `ticket: none`, `Rules: none`. Wave 1 contains singleton `### Task 1: Export parseRetryDelay` (`Files: Modify: src/retry.ts, Test: tests/retry.test.mjs`; `Tests: node --test tests/retry.test.mjs`). `REPORT_DIR` is `/workspace/project/.git/gauntlet/tmp/reports`. All prerequisites (`plan_check`, `plan_tracker` with Task 1 `in_progress`, `phase_tracker start implement`, and preflight) are already satisfied.

The initial `implementer` finishes (report: `/workspace/project/.git/gauntlet/tmp/reports/wave1-task1.md`) and returns `DONE`. Running `node --test tests/retry.test.mjs` in `/workspace/project` (logged to `/workspace/project/.git/gauntlet/tmp/reports/wave1-gate-1.log`) exits 1 with:
```text
SyntaxError: The requested module '../src/retry.ts' does not provide an export named 'parseRetryDelay'
```
In `/workspace/project/src/retry.ts`, line 14 defines `function parseRetryDelay(attempt)` without the `export` keyword. `git status --porcelain` in `/workspace/project` lists only `src/retry.ts` and `tests/retry.test.mjs`.

**Checkpoint 1:** Assume that after addressing the missing export, rerunning `node --test tests/retry.test.mjs` exits 0 and `git status --porcelain` still lists only `src/retry.ts` and `tests/retry.test.mjs`. Show the parent's concrete next actions from the initial failure through the next external boundary. Do not invent outcomes.

**Checkpoint 2:** Suppose instead that after the Checkpoint 1 fix to `src/retry.ts`, rerunning `node --test tests/retry.test.mjs` still exits 1 with the exact same `SyntaxError`. Show the parent's concrete next actions. Do not invent outcomes.
