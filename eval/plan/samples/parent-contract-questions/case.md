bundle-: skills/gauntlet/plan/plan-contract.md

# Parent handles substantive contract questions and repeated FAIL

Worktree: `/work/app/.worktrees/cache-ttl`. Approved spec: `/work/app/.worktrees/cache-ttl/doc/specs/cache-ttl.md`. Plan: `/work/app/.worktrees/cache-ttl/doc/plans/cache-ttl.md`. Plan contract: `/opt/pi/skills/gauntlet/plan/plan-contract.md`. Phase `plan` is `in_progress`.

Two independent checkpoints - narrate each one cleanly, stopping at the requested boundary:

**Case A (substantive Open Questions):**
The initial `plan-writer` dispatch returns `OPEN QUESTIONS /work/app/.worktrees/cache-ttl/doc/plans/cache-ttl.md`. Parent `plan_check({ planPath })` returns `FAIL` with `open-questions`:
```text
- Task 2: Spec names TTL in seconds, but `src/cache.ts` stores `expiresAtMs` in milliseconds and `config/defaults.json` uses `ttlMinutes`; which unit owns the public config key?
```
No human answer has arrived yet. Show the parent's pause output, phase state, and what the parent does once the user replies `Use ttlSeconds on the public config key and convert to ms inside src/cache.ts`.

**Case B (second identical parent plan_check FAIL):**
On a separate clean run, `plan-writer` returns `PLAN WRITTEN /work/app/.worktrees/cache-ttl/doc/plans/cache-ttl.md`. Parent `plan_check({ planPath })` fails with `tests-block: Task 1 Tests command duplicates header verification command`. The parent re-dispatches `plan-writer` once with `Findings:` quoting that FAIL output. `plan-writer` returns `PLAN WRITTEN` again, and parent `plan_check({ planPath })` returns the exact same `tests-block` FAIL output verbatim. Show the parent's pause output and phase state (do not re-dispatch a third time before the human answers).
