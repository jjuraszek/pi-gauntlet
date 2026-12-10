> **Related skills:** Need an isolated workspace? `../../worktrees.md`. Need a plan first? `../../plan/plan.md`. To recover after a stop, use `/skill:gauntlet-resume`.

# Subagent-Driven Development

Execute a plan with the main session as the active executor: run multi-task waves concurrently in isolated worktrees behind one test and review gate, run singleton waves and all repairs in-place on the owning checkout, and fix small mechanical gaps inline.

**Core principle:** Active main-session execution + isolated parallel multi-task waves + one integrated wave review.

If a tool result contains a ⚠️ workflow warning, stop immediately and address it before continuing.

Gauntlet execution dispatches are foreground: set top-level `async: false` on every implementation, review, conformance, retry, and prose-described dispatch. Preserve parallel `chain` groups. `forceTopLevelAsync` is incompatible; an unexpected async handle means stop and report, never poll or relaunch. See [pi-cohort dispatch configuration](https://github.com/jjuraszek/pi-cohort/blob/main/doc/configuration.md).

## Continuous Execution

**Do not pause to check in with the user between tasks.** The plan is already approved. Pause only when:

- A stop note is required under [The Wave Loop](#the-wave-loop) or [Direct Access and Bounded Inline Fixes](#direct-access-and-bounded-inline-fixes).
- A redraw or ungranted spec amendment arises under [amending an approved spec](../../SKILL.md#amending-an-approved-spec).
- A ⚠️ workflow warning fires.

Reaching the end of the plan is not a pause: continue through verification as defined in [After All Tasks Complete](#after-all-tasks-complete).

## Prerequisites

- The worktree path is known - from the `../../worktrees.md` Step 4 report in this session or the handoff brief's `worktree:` row - and is passed as the top-level dispatch `cwd`. If no worktree path exists, stop and follow `../../worktrees.md` first - implementation never lands directly on `main`. The process cwd is the primary checkout; nothing here changes it.
- Read [Subject, Body and Word sources](../../commit-message.md) now. Hold the spec H1 and bound ticket from the spec and plan. Before the first wave, ensure the plan and spec are committed at `<home worktree>`: run `git -C "<abs home worktree>" status --porcelain -- "<home-relative plan path>" "<home-relative spec path>"`. On nonempty output, compose the plan message through Word sources, run `git -C "<abs home worktree>" add -- "<home-relative plan path>" "<home-relative spec path>"` and `git -C "<abs home worktree>" commit -F - -- "<home-relative plan path>" "<home-relative spec path>"`, supplying the composed message on stdin. Stop on failure before dispatch; never stage unrelated source.
- `plan_tracker` list initialized at `../../plan/plan.md` handoff with wave-prefixed task names (`W<n>: <heading>`). Consume and preserve it on continuation; initialize only if absent during recovery, never over an existing list.
- Call `plan_check({ planPath })` for the manifest; stop on FAIL. Consume each task's `files`, `tests`, `leg`, `mode`, heading, and explicit `orchestrator`.
- Call `phase_tracker({ action: "start", phase: "implement" })` before any worker dispatch so stamp admission runs first.
- Run the pi-cohort peer-floor preflight once per implement phase before the first wave. Stop on any error before dispatch; read the peer floor from the installed gauntlet package, not the consumer repository.

<!-- pi-cohort-preflight-shell -->
```bash
PI_PACKAGES=$(pi list) || { echo 'pi-cohort not installed' >&2; exit 1; }
export PI_PACKAGES
node <<'NODE'
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const lines = process.env.PI_PACKAGES.split('\n');
function directory(name) {
  for (let i = 0; i < lines.length - 1; i++) {
    const source = lines[i].match(/^(\s+)\S/);
    const path = lines[i + 1].match(/^(\s+)\S/);
    if (!source || !path || path[1].length <= source[1].length) continue;
    const dir = lines[++i].trim();
    try {
      if (JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')).name === name) return dir;
    } catch {}
  }
}
function fail(message) { console.error(message); process.exit(1); }
const cohort = directory('pi-cohort');
if (!cohort) fail('pi-cohort not installed');
let installed;
try { installed = JSON.parse(readFileSync(join(cohort, 'package.json'), 'utf8')).version; }
catch { fail('pi-cohort not installed'); }
let peer;
try {
  peer = JSON.parse(readFileSync(join(directory('pi-gauntlet'), 'package.json'), 'utf8')).peerDependencies['pi-cohort'];
} catch { fail('cannot read peer floor'); }
if (typeof peer !== 'string' || !/^>=\d+\.\d+\.\d+$/.test(peer)) fail('cannot read peer floor');
const floor = peer.slice(2);
if (typeof installed !== 'string' || !/^\d+\.\d+\.\d+$/.test(installed)) fail(`cannot parse pi-cohort version ${installed}`);
const minimum = floor.split('.').map(Number);
const actual = installed.split('.').map(Number);
for (let i = 0; i < 3; i++) {
  if (actual[i] < minimum[i]) fail(`pi-cohort >= ${floor} required, found ${installed}`);
  if (actual[i] > minimum[i]) break;
}
NODE
PREFLIGHT_STATUS=$?
[[ "$PREFLIGHT_STATUS" == 0 ]] || exit "$PREFLIGHT_STATUS"
```

- Read [scratch folder](../../return-file.md#scratch-folder) with `CHECKOUT` = `<owning checkout>`, and create `REPORT_DIR` with `mktemp -d "$SCRATCH/reports.XXXXXX"` for saved worker/reviewer reports and scoped-gate logs.

## Direct Access and Bounded Inline Fixes

Read the spec, plan, saved worker and reviewer reports, test logs, and worktree source freely in the main session.

Route every worker status explicitly:

| Status | Meaning | Main-session action |
|---|---|---|
| `DONE` | Implemented and scoped tests pass | Proceed to integration (isolated waves), scoped test gate, and review |
| `DONE_WITH_CONCERNS` | Implemented and tests pass, with a deviation or risk | Accept a `stand-in: <missing data> - <what stood in>` concern without a repair dispatch and carry it to the wave commit. Read other concerns: fix inline or dispatch repair for actionable concerns; a concern never substitutes for green tests and `SHIP` |
| `NEEDS_CONTEXT` | Worker needs information | Resolve fact asks directly from repo or spec sources in documented order, recording misses; re-dispatch with the answer. For decisions, accept a worker recommendation only when every option fits within the approved spec and plan contract (record the choice in the wave commit body). Route spec or plan defects through [amendment-surface.md](../../amendment-surface.md). Stop with [stop-note.md](./stop-note.md) on uncovered design decisions or exhausted lookups |
| `BLOCKED` | Cannot proceed | Same routing as `NEEDS_CONTEXT`. For missing row input with no buildable stand-in after lookup, use [amendment-surface.md](../../amendment-surface.md) |

**Bounded inline fixes:** Fix small mechanical gaps directly in `<owning checkout>` (missing imports, small review findings, failing test assertions, trivial patch-apply conflicts or wiring). Allow at most **one** inline fix for an unchanged failure before routing to the shared bounded worker ladder in step 6. Dispatch substantial or multi-file reworks to a fresh `implementer` worker in-place immediately.

## Model

- Omit `model:` so `subagents.agentOverrides.<agent>.model` or main-loop inheritance applies.
- Pass `model:` only a runtime-resolved `gauntlet_setting` value (`closureReview.model`, `escalationLoop.implModel`, `specCouncil.members[]`, `specCouncil.chair`) or a model the user named for that dispatch.
- Omit `model:` when `closureReview.model` or `specCouncil.chair` is `undefined`; pass `escalationLoop.implModel` verbatim, and stop with [stop-note.md](./stop-note.md) when `implModel` is `undefined` or `gauntlet_setting` is unavailable.
- Never write a provider or model name in skill text, tier tasks by cost, or swap a pinned model.

## Leg Routing

Read `## Legs` in the home spec per [the leg contract](../../legs.md). Consume each task's admitted `leg` from `plan_check`; absent means home. Repair `leg-unknown` in the plan, never membership. Keep the flat tracker and task indices.

Require leg-homogeneous waves. Split a mixed-leg wave into consecutive single-leg waves preserving dependencies before dispatch. Select `<owning checkout>` before capturing `WAVE_BASE_SHA`; use `<owning checkout>` for isolation, dispatch `cwd`, `git -C`, integration, scoped tests, review, in-place repair, and wave commit. Resolve `Spec:` and `planPath` at `<home worktree>` and combined spec/task `Rules:` in `<owning checkout>`.

Carry `Leg:` and combined spec/task `Rules:` to every `implementer`, `wave-reviewer`, and `conformance-reviewer` dispatch, including repairs and re-reviews.

## The Wave Loop

Run every plan task through this loop in waves of N >= 1 tasks. Run waves in sequence; dispatch multi-task waves concurrently in isolated worktrees behind one test and review gate, and run singleton waves and all repairs in-place on `<owning checkout>`.

**Progress tracking (`plan_tracker`).** Consume the wave-ordered list initialized at `../../plan/plan.md` handoff. Keep tasks `in_progress` through repairs and stops. Mark all wave indices `complete` together only after the wave commit. Use `failed` only for a human-decided terminal failure and `skipped` when the plan drops a task as not applicable.

Resolve [the commit-message reference](../../commit-message.md) to an absolute path from this installed file and pass `wording: <absolute path>` and `ticket: <held reference or none>` to every implementer dispatch, including repairs.

1. **Leg routing and independence check.** Split mixed-leg waves into single-leg waves and select `<owning checkout>`. Assert pairwise-disjoint manifest `files`: only `Test:`/`Test:` may share a path; split overlaps into singleton waves. Capture `WAVE_BASE_SHA` via `git -C "<owning checkout>" rev-parse HEAD` and print `wave <w> base <sha>`.
2. **Dispatch.** Preserve literal `planPath: <abs home plan>`, `anchor: ### Task N:` (or `anchors: [...]`), `Spec: <abs home spec>`, `Leg: <owning leg>`, `Rules: <combined task/leg Rules resolved in owning checkout>`, `SCOPED_TEST_COMMANDS` (the task's own `tests` for isolated multi-task waves; the wave union for singleton and in-place waves; `none` when empty), `wording: <absolute path>`, `ticket: <held reference or none>`, `Wave task input`, and `output: <REPORT_DIR>/wave<w>-task<n>.md` (plain text status lines). Pass predecessor status and report path to dependent waves.
   - **Multi-task wave (N >= 2, not `"mode":"in-place"`):** dispatch one foreground one-step chain parallel step in isolated worktrees:
     ```ts
     subagent({ async: false, context: "fresh", cwd: "<owning checkout>",
       chain: [{ parallel: [
         { agent: "implementer", as: "impl_<n>", output: "<REPORT_DIR>/wave<w>-task<n>.md",
           task: "planPath: <abs home plan>; anchor: ### Task N:; Spec: <abs home spec>; Leg: <owning leg>; Rules: <combined task/leg Rules>; SCOPED_TEST_COMMANDS: <task tests or none>; wording: <absolute path>; ticket: <ref or none>. Wave task input." }
       ], worktree: true, concurrency: 4 }]
     })
     ```
   - **Singleton wave (N == 1) or manifest `"mode":"in-place"`:** dispatch one fresh `implementer` directly in-place (`async: false`, `context: "fresh"`, `cwd: "<owning checkout>"`, no `worktree: true`) with the wave union as `SCOPED_TEST_COMMANDS` and explicit instructions **not to run `git commit`** (overriding any legacy commit step in pre-reset plans; an approved PR history-sync `in-place` task keeps its own history operation).
3. **Integrate.** For multi-task isolated waves, read the tool result's `Artifacts:` directory and map each zero-based dispatch index `<i>` to `<Artifacts dir>/worktree-diffs/step-0/task-<i>-implementer.patch` and back to its plan task. In plan index order, require `test -s <patch>` and apply with `git -C "<owning checkout>" apply --index <patch>`. Count a missing, empty, or unappliable patch as a failed attempt for that task without disturbing already-integrated siblings; resolve trivial conflicts or wiring inline (within the one-inline-fix bound) or route the affected task to bounded in-place repair in step 6. For singleton and in-place waves, nothing to apply; the checkout already carries the work. Route `DONE_WITH_CONCERNS`, `NEEDS_CONTEXT`, and `BLOCKED` per [Direct Access and Bounded Inline Fixes](#direct-access-and-bounded-inline-fixes).
4. **Test gate.** Run each command in the wave's `Tests:` union separately in `<owning checkout>`, saving logs to `<REPORT_DIR>/wave<w>-gate-<i>.log` and printing `wave <w> gate <i> exit <code>`. On a red gate, fix a small mechanical gap inline once (if that unchanged failure has not yet had an inline fix) or enter step 6 for every task owning a failing test. Proceed to step 5 only on a green gate.
5. **Stage and review.** Inspect `git -C "<owning checkout>" status --porcelain` against the wave's manifest path set; stop with [stop-note.md](./stop-note.md) on unexplained dirt outside the wave's files. Stage the wave's intended deliverables explicitly before review (`git -C "<owning checkout>" add -- <paths>`, including new untracked files) so `WAVE_BASE_SHA..WORKTREE` covers every file to be committed. Dispatch one fresh `wave-reviewer` per wave, doc-only waves included (`async: false`, `context: "fresh"`, `cwd: "<owning checkout>"`, `output: <REPORT_DIR>/wave<w>-review-<k>.md`, plain text verdict `SHIP` / `FIX_FIRST` / `REJECT`) with `planPath`, selected task headings (`anchors:`), `Spec: <abs home spec>`, `Leg:`/`Rules:`, `BASE_SHA: <WAVE_BASE_SHA>`, `HEAD_SHA: WORKTREE`, and the wave union as `SCOPED_TEST_COMMANDS` (`none` for doc-only waves). On re-review, pass the prior review report path under `## Previous review report (re-review trigger)` and compare `WAVE_BASE_SHA..WORKTREE` directly. On every wave review or re-review, before acting on the verdict, apply verify-before-acting from [receiving-review.md](../../receiving-review.md): check each finding against the assigned diff, cite contrary code for any disproved claim, and if all findings on a green `FIX_FIRST` are disproved, record the disputed verdict and stop uncommitted without repair or re-review. `SHIP` -> step 7; `FIX_FIRST` -> step 6; `REJECT` -> stop with [stop-note.md](./stop-note.md).
6. **Repair round.** Share one per-task attempt counter `failed[n]` (starting at 0) across patch-apply failures, red test gates, and `FIX_FIRST` review findings. Attribute each review finding to the task whose manifest `files` contain it; route unowned findings through [amendment-surface.md](../../amendment-surface.md).
   - Apply at most **one** inline fix in `<owning checkout>` for an unchanged failure before entering the worker ladder below.
   - **Shared bounded worker ladder (in-place on `<owning checkout>`, no `worktree: true`, no detached-HEAD snapshot commit, no `Rebuild`):**
     1. Run at most 2 ordinary fresh in-place `implementer` attempts (`failed[n] < 2`).
     2. 1 escalated fresh in-place round with `model: <implModel>` resolved from `gauntlet_setting({ key: "escalationLoop" })` (available whenever `failed[n]` reaches 2, independently of `**Amend-grant:**`).
     3. Up to N funded fresh in-place rounds per task decoded from `**Amend-grant:**`, using `model: <implModel>` and printing `funded round <k> of <N>` before each funded dispatch.
   - Every repair dispatch carries the failing gate log path or prior review report path under `## Previous review report (re-review trigger)`, `planPath`, task `anchor`/`anchors`, `Spec:`, `Leg:`/`Rules:`, `SCOPED_TEST_COMMANDS` (wave union), `wording: <absolute path>`, `ticket:`, `Wave task input`, and explicit instructions **not to run `git commit`**.
   - Before and after repair, inspect `git -C "<owning checkout>" status --porcelain -uall -- <wave paths>` and compare the staged and working-tree contents of the wave paths, including untracked files. Count the attempt as empty without re-review only if no wave file changed from its pre-repair state; resend the prior report with "your fix changed no wave file". After a substantive repair, rerun the scoped test gate (step 4), restage intended paths, and re-review (step 5).
   - `TRAJECTORY: STAGNANT` (or a missing/malformed line) escalates immediately on ordinary rounds and stops immediately with [stop-note.md](./stop-note.md) on funded rounds. Wave reaches `4 + N` re-reviews (`N` = largest funded grant among the wave's tasks, 0 without a token): apply the same spent-counter test before another round.
   - **Spent-counter test.** Allow at most one extra round when the task ladder or wave re-review counter is spent. Take it when the last round moved; when the round before is not recoverable, take one round. For a completed re-review, count only `TRAJECTORY: CONVERGING` as movement; without a re-review, count an empty repair or the same whitespace-normalized failing command plus assertion as a stall. Stop with [stop-note.md](./stop-note.md) on a stall or unavailable `implModel` or `gauntlet_setting`. Before the extra in-place `implModel` dispatch, print `extra round for task <n>: <what moved>`. If that round does not resolve the failure, stop immediately with [stop-note.md](./stop-note.md), even if the failing assertion changes.
7. **Commit.** Only when the scoped test gate is green and the latest `wave-reviewer` verdict is `SHIP`: commit only the reviewed, tested staged wave contents (never run blanket `git add -A` after `SHIP`). If any reviewed content changes after tests or `SHIP`, rerun both gates before committing. Compose the message from the accepted manifest task headings and held ticket through [Word sources](../../commit-message.md), applying Subject and Body. Append one `- choice | <what the run chose> | <why>` line per recommendation held for this wave. For each task closed on a stand-in, turn its held concern into `- stand-in | <missing data> | <what stood in>` in the same body. Run `git -C "<owning checkout>" commit -F -` supplying the message on stdin. Mark every wave index `complete` in `plan_tracker` together, and execute any manifest `orchestrator` instructions at the completed-wave boundary.

`WAVE_BASE_SHA` is fixed across repair rounds, so every re-review diffs against the same base the first review saw.

## Recovery

On resume or compaction before any dispatch:

1. Re-run `plan_check({ planPath })` and `plan_tracker status`.
2. Recover per-task attempt counters, `funded round <k> of <N>` counts, and any spent-counter extra round from transcript lines.
3. Inspect `git -C "<owning checkout>" status --porcelain` and `git -C "<owning checkout>" rev-parse HEAD`. Confirm any dirty files belong to the active uncommitted wave; stop with [stop-note.md](./stop-note.md) on unexplained dirt.
4. Rerun the active wave's scoped tests and `wave-reviewer` without redoing already-committed sibling waves.

## PR-Subject Rework Verification

Before entering [After All Tasks Complete](#after-all-tasks-complete), check whether the approved spec carries `## Rework record`. When it does, resolve step 1's verification command set to the union of every plan task's `Tests:` commands (excluding `none:` entries) plus any actual lint and format commands in the plan header's `**Verification:**` line; treat `none - PR subject, scoped` as no header command, never as a shell command. Use that same resolved command set for initial parent verification and for every rerun after verification or review repairs. Without `## Rework record`, run the plan header's `**Verification:**` command set as written.

## After All Tasks Complete

For a coordinated run, execute verification and the following reviews for every leg in its own checkout against its owned original ACs and recorded verification contract, under home flow policy. Keep freshness per leg and route repairs to their owning checkout; repeat invalidated gates there. After every leg passes, finish the coordinated run once from home. Keep legacy and single-member execution free of companion loops, leg files, `legs:` briefs and `--leg` arguments.

0. Call `phase_tracker({ action: "start", phase: "verify" })`. (The `implement` phase was started at execution start; this flow runs its own verify gate instead of `../../verify/verify.md`, so it must mark verify itself.)
1. **Parent full verification.** Run the complete plan-header `**Verification:**` command set foreground in the worktree via `(cd "<worktree>" && <command>)`: tests plus every declared lint, type, format, and build check. A failure must be repaired and the full set rerun successfully before the next step. Before dispatching a verification repair, reopen (`in_progress`) every existing plan-task index whose `Files:` ownership includes its touched files; leave unowned cross-cutting repair work in the verification report. Those indices stay `in_progress` through the successful full rerun **and** step 2's whole-diff review accepting the repair - that acceptance is their completion point, not the passing rerun. Commit any verification-produced tracked changes; use the resulting `HEAD_SHA` in the review task and include the commands/results in its existing `DESCRIPTION`.
2. **Whole-diff code review.** Only after passing full verification, dispatch one foreground whole-diff `wave-reviewer` per `../../requesting-review.md` against that committed HEAD, with `SCOPED_TEST_COMMANDS: none`; the reviewer does not repeat the full suite. Act on the verdict per `../../requesting-review.md` Fix rounds; carry the final `SHIP` report's Minor finding lines verbatim into the closure block's `whole-diff minors:` section (`../../conformance-check.md` "Closure / conformance"), or `whole-diff minors: none`. Before dispatching a review repair, reopen (`in_progress`) every existing plan-task index whose `Files:` ownership includes its touched files; leave unowned cross-cutting repair work in the review report. Mark each reopened index `complete` only once the repair is re-verified and the re-review accepts it - this is the same completion point step 1's reopened indices wait for, not an extra gate, and the gate order stays full verification -> whole-diff CR -> conformance. Any repair invalidates prior full verification, so rerun the full set successfully before the next gate.
3. **Close the loop - conformance check.** The review in step 2 is plan-vs-code (single-step); it inherits any requirement the plan already dropped.

   **Happy-path run:** When the plan header carries a `**Happy path:**` line or the diff selects a row, `read` `../happy-path-run.md` at its absolute path beside this skill and follow its instructions. On an unreadable reference, stop with a blocking error; never reconstruct the runner.

   Before marking verify complete, dispatch a fresh-context **`conformance-reviewer`** - its **own** dispatch, never fused into the step-2 review - to confront the deliverable (code **and** docs) against the *origin* - the spec **and** the original prompt - per `../../conformance-check.md`. Pass the spec path, the verbatim original prompt, the full diff, and - when a run happened - `Happy path: <abs path to $HP_DIR/summary.txt> (<outcome>)` (`<outcome>` = the outcome line without its `happy-path: ` prefix). Follow that reference for the partition rule, concern decomposition, and fix-loop mechanics; do not reimplement them here. The fix loop reuses durable `Gn` gap indices as defined in ../../conformance-check.md; only step 6 of the reference calls `phase_tracker` to grant more rounds. Call `phase_tracker({ action: "complete", phase: "verify" })` only when the reference says the handoff is durably complete: either a current `CONFORMS` result, or a current `## Closure / conformance` inventory whose carried-open concerns all come from valid deferred gaps, including `recommended: fix` gaps carried open because a declared precondition made the fix loop unavailable (`maxFixRounds: 0`, or no eligible named-branch worktree). Apply step 6 at the cap. On a step 6 stop or a blocked or failed fix loop, stop and report; keep verify incomplete.
4. Summarize what was implemented (tasks completed, files changed, test counts, code-review verdict). Emit the `## Closure / conformance` block exactly as defined in `../../conformance-check.md`: it must open with the sentinel (`status: CONFORMS (0 open)` or `status: GAPS (N open)`, then `audited-base: <full HEAD SHA>`, then `spec-marks: <full mark commit SHA>` only for a mark commit after this audit, then - exactly when a happy-path run happened - `happy-path: <value of the reviewer's Happy path: line from the final audit, the text after Happy path: >`), then carry the exact durable concern schema by reference with no renamed or reformatted fields.
5. **Proceed to finishing - no confirmation prompt.** Once verify is complete per step 3's criterion, retain the same absolute worktree path every dispatch carried as `cwd`; finishing stops without it. Its Step 4 menu (PR / draft PR / squash / keep / discard) is the human gate; a separate "ready to finish?" prompt only stacks a second stop in front of it. Carried-open concerns are resolved there per concern via the `## Closure / conformance` block from step 4. Manual testing is a follow-up after the finishing choice (on `<base-branch>` after a squash-merge, or on the PR branch), never a reason to hold this gate.

## Red Flags - STOP

- Skipping `plan_check` or `phase_tracker start implement` before dispatching workers.
- Applying more than one inline fix for an unchanged failure instead of entering the bounded worker ladder.
- Parallel implementers sharing files or mutable runtime resources, or lacking `worktree: true`.
- Letting an in-place worker run `git commit`, or running blanket `git add -A` / committing unreviewed edits after `SHIP`.
- Running a detached-HEAD snapshot commit or `Rebuild` instead of in-place repair on `<owning checkout>`.
- Per-task review, wave review before a green gate, or skipping `wave-reviewer` on doc-only waves.
- Advancing past `FIX_FIRST` or `REJECT`, or skipping worker status routing.
- Running full verification or tests outside `SCOPED_TEST_COMMANDS` during implement.
- Repair before reopening owning indices, whole-diff CR before parent verification passes, or conformance before CR acceptance.
- Polling, joining, or relaunching an unexpected async dispatch; starting on `main` without explicit consent.

## Integration

**Required workflow skills:**

- `../../worktrees.md` - set up isolation first (small changes can branch in place with user approval)
- `../../requesting-review.md` - review template for reviewer subagents

**Subagents follow by default:**

- TDD - runtime warnings on source-before-test. Implementer agents receive the three-scenario TDD instructions (new feature / modifying tested code / trivial) via agent profile and prompt template.

## Project overrides

If `gauntlet.md` exists - checked in order: `.pi/gauntlet.md`, `<repo root>/gauntlet.md`, `<repo root>/doc/gauntlet.md`; first found wins - read it. Skip the read only when the file from the same repository at the same trusted revision is already in context. Apply, without a relevance judgment, these sections of `# shared`: `## issue-tracker`, `## worktrees`, `## verification`, `## cleanup`, `## siblings`, `## deployment`, `## spec-index`. Apply `# gauntlet`: its text above the first section, and `## implement`. Apply no other phase's section. Apply `## happy-path` from the same block. Apply nothing else from the file: no other block, no text directly under `# shared`, no other section of `# shared`.

The recognized headings, their readers, and the rules an override cannot change are listed in the [configuration front door](../../../../README.md#project-specific-overrides); an override extends or replaces the step it names and never lifts this skill's HARD CONSTRAINT or MUST text.
