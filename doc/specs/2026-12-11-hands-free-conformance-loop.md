# Hands-Free Conformance and Single-Home Verify Simplification

> **Superseded by:** [doc/specs/2026-12-16-gh-232-partial-multi-pr-ticket-delivery.md](./2026-12-16-gh-232-partial-multi-pr-ticket-delivery.md) - D1. Unified Verify Closure (skills/gauntlet/conformance-check.md) (standing-grant rescope settlement), D2. Single-Home Caller Cleanup (ship/carried-open arrival conditions)
> **Superseded by:** [doc/specs/2026-12-17-gh-235-split-near-ceiling-instruction-files.md](./2026-12-17-gh-235-split-near-ceiling-instruction-files.md) - Single-Home Ownership Map (post-implement verify closure row), D1. Unified Verify Closure (skills/gauntlet/conformance-check.md) (sole-file ownership of GAPS repair, delta checks, and verify/step-6 table)
**Goal:** Consolidate post-implement verification and standing-grant spec amendments into single-home contracts so complex gauntlet runs settle minor flaws and spec contradictions hands-free while stopping only on redraws, unresolvable stalls, or unnamed external actions.
**Amend-grant:** every later spec amendment in this flow (corrected facts, paths, verification lines, and scope, acceptance-criteria, or public-contract edits alike) applies without asking; only a redraw (changed problem statement, component added, removed, or re-bounded) still stops for you, and the grant never stands in for a spec approval.
**Engine:** loop
**Ticket:** none
**Predecessor:** doc/specs/2026-11-27-gh-170-hands-free-implementation.md, loop unnamed-action stop and stalled-stop rendering; conformance scope only where changed
**Predecessor:** doc/specs/2026-12-02-gh-189-bounded-conformance-reaudit.md, late non-regression recommendation serialization
**Predecessor:** doc/specs/2026-09-19-readable-amendment-gates.md, Conformance sequence eligibility and grant routing
**Predecessor:** doc/specs/2026-09-13-lean-conformance-loop.md, surviving D1 and Convergence D4-D6 clauses affected by consolidation

## Problem

Across 34 recent gauntlet runs in four consumer repositories, only 9 runs (26%) reached the ship menu hands-free after spec approval. Eleven runs paused at `ship/carried-open` (16 menus total, 10 of 11 with an active standing amend grant), 10 paused on whole-diff code review, 4 paused on the conformance fix cap, and 19 hit mid-run `gauntlet: question` stops. The root cause is not model confusion or context pollution; explicit workflow rules ignore standing autonomy, duplicate review stages across multiple files, and hide options on unavoidable stops.

### Verified Claims

- Held (`skills/gauntlet/amendment-surface.md:7,61`, `skills/gauntlet/brainstorm/spec-finalization.md:211-227`): `**Amend-grant:**` (written by default on spec-gate approvals `1` and `2` without `--amends-stop`) already authorizes later amend-class edits without asking, including scope, acceptance-criteria, and public-contract edits; redraws still stop.
- Held (`skills/gauntlet/conformance-check.md:96-112`): verify carries every `recommended: accept` and `recommended: rescope` gap OPEN to `ship/ship.md` Step 3.5 instead of settling them during verify.
- Held (`skills/gauntlet/amendment-surface.md:172-180`): `## Conformance entry` never reads `**Amend-grant:**` and filters to `recommended: accept` on non-`UNAUTHORIZED`, non-AC-origin `DRIFTED`/`PARTIAL` gaps only. Across the 34 observed runs, the pre-menu amendment reviewer fired 0 times while `ship/carried-open` fired 16 times (17 `rescope`, 16 `UNAUTHORIZED` `accept`, 6 late-reaudit `recommended: none`).
- Held (`skills/gauntlet/conformance-check.md:380`): any concern first reported during a `Re-audit:` outside the repaired gap is demoted to `recommended: none` (with related demotion rules at `:295` and `:418`), forcing a manual prompt even when an obvious fix exists.
- Held (`skills/gauntlet/implement/loop/loop.md:142-168`, `skills/gauntlet/implement/waves/waves.md:158-171`, `skills/gauntlet/requesting-review.md:43-59`): both engines duplicate verify orchestration and stack whole-diff `wave-reviewer`, `conformance-reviewer` + fix loop + re-audit, `Convergence` `wave-reviewer` + conformance re-audit, and `ship/carried-open` + full re-audit.
- Held (`extensions/phase-tracker.ts:131-135,1284-1298`): `complete verify` requires only a qualifying `conformance-reviewer` dispatch (`exitCode === 0`, not interrupted) and zero unfinished tasks; it does not require a separate verify-phase `wave-reviewer` dispatch.
- Held (`skills/gauntlet/ship/ship.md:153-156`): Step 4 already renders `What the run decided on its own (N):` from commit-body records (`auto-apply|granted`, `choice`, `stand-in`); no new digest store is needed.
- Held (`skills/gauntlet/implement/loop/unreachable-returns.md:9-13`, `skills/gauntlet/implement/loop/human-stop.md:5-7`): `unreachable: unnamed action` stops for a human batch even under amend permission, and `human-stop.md` forbids printing options on stalled stops.
- Corrected: Initial hypothesis that `conformance-reviewer` suffers context pollution from the loop engine; all 176 observed `conformance-reviewer` dispatches already ran with `context: "fresh"` receiving only file paths and diff ranges (`skills/gauntlet/conformance-check.md:27-35`). The stops come from explicit workflow rules, not context leakage.
- Not checked: Live execution against external consumer repositories' test suites or happy-path rows (no consumer run plan or ledger exists in this repo); verification relies on `npm test` and selected model eval samples under `eval/`.
- Not checked: Predecessor modified-file lists for `doc/specs/2026-09-19-readable-amendment-gates.md` and `doc/specs/2026-09-13-lean-conformance-loop.md` (index returned `files: missing` and lookup page 2 truncated); affected files were verified by direct code reads.
- Framing: kept - checked standing-grant decoding, conformance partition and prefilter, verify review stages, loop stop rules, runtime phase guards, and ship decision disclosure; single-home simplification addresses the root cause without adding new files, settings, or guards.

## Acceptance criteria

Drafted from the design, no ticket rows:

- [ ] Under an active `**Amend-grant:**`, `skills/gauntlet/conformance-check.md` classifies `accept` and `rescope` conformance gaps through `skills/gauntlet/amendment-surface.md`'s single-home pre-grant eligibility rule and auto-applies amend-class items inside verify via Section 5 in one `granted` batch commit (ratifying eligible user-visible `UNAUTHORIZED` additions in an existing Design scope clause, applying evidence-backed drafted-AC integrity corrections, and recording `rescope` as a disposition-only `deviates:` mark or explicit Design-clause narrowing without deleting AC rows; reconciling the loop ledger or plan and routing any reopened work to the owning engine before re-audit; never auto-applying protected redraws or unnamed external-action authorizations/cuts) so `ship/ship.md` Step 4 surfaces them in `What the run decided on its own` without triggering `ship/carried-open`; when `**Amend-grant:**` is `none` or budget-only (`--amends-stop`), those gaps still carry OPEN to `ship/carried-open`.
  in-scope
- [ ] `skills/gauntlet/conformance-check.md` runs one unified verify closure pass: parallel R0 dispatch of `conformance-reviewer` and whole-diff `wave-reviewer` (checking `REJECT` at both R0 and delta review before amends or repairs and stopping at `verify/step-6`), cross-report reconciliation against the amended contract feeding one repair loop with serial certificate groups for `fix` gaps, surviving `Critical`/`Moderate` code findings, and failing engine checks (stopping at `verify/step-6` when fix-loop preconditions fail for blocking code findings), mandatory post-repair verification (passing engine verification at integrated HEAD, bounded delta `conformance-reviewer` `Re-audit:` over `<audited-base>..HEAD` checking repaired gaps, amended clauses, touched-file regressions, and any concrete late missed requirement routed to `fix`, plus bounded `wave-reviewer` `## Fix delta` over `<previous-code-review-head>..HEAD` only when code commits landed since the prior code review, with conformance gap-fix commits marked `delta is author work` and unresolved R0 Minors carried forward under unique selectors), a one-batch consecutive amend-only cycle limit, and removal of the separate `Convergence` review loop and late-finding `recommended: none` demotion while retaining the no-recommendation preflight.
  in-scope
- [ ] Each post-implement verify concept has a single home: `skills/gauntlet/implement/loop/loop.md` and `skills/gauntlet/implement/waves/waves.md` delegate directly from step-1 verification (and happy-path trigger) to `skills/gauntlet/conformance-check.md`; `skills/gauntlet/requesting-review.md` owns only integrated-wave review and the shared `Parallel-safe:` fan-out grammar; `skills/gauntlet/implement/waves/stop-note.md` removes `## Whole-diff review`; `skills/gauntlet/whole-diff-minors.md` links `skills/gauntlet/conformance-check.md` as its source; `skills/gauntlet/commit-message.md` merges `Convergence repair commit` into one verify-repair commit row.
  in-scope
- [ ] Dead amendment-funnel and carried-open duplicates are removed: `skills/gauntlet/amendment-surface.md` removes `## Conformance entry`; `skills/gauntlet/ship/ship.md` removes the Step 3.5 pre-menu amendment funnel, its independent ad-hoc `conformance-reviewer` dispatch, and the inline carried-open menu example (keeping the `gauntlet: gate=ship/carried-open` marker sentence and linking `skills/gauntlet/ship/disposition-protocol.md`); `skills/gauntlet/ship/disposition-protocol.md` removes obsolete pre-menu funnel references.
  in-scope
- [ ] Reviewer personas calibrate to end-goal delivery with byte-identical frontmatter: `agents/conformance-reviewer.md` limits `UNAUTHORIZED` to unrequested user-visible behavior, public contracts, or unrelated features (excluding internal helpers and test utilities supporting approved requirements), aligns `accept` with recorded Design ratification so later audits recognize ratified scope, and limits `Re-audit:` to named repairs, amended spec clauses, touched-file regressions, and concrete late missed requirements routed to `fix`; `agents/wave-reviewer.md` grades test-economy findings `[Minor]` while keeping lost coverage `[Critical]`; `skills/gauntlet/wave-reviewer.md` removes its stale generic `## Review Checklist` block.
  in-scope
- [ ] `skills/gauntlet/implement/loop/human-stop.md` removes `Stopped on whole-diff review.` and renders concrete accepted options once on unavoidable stops, while `skills/gauntlet/implement/loop/unreachable-returns.md` retains the human-batch safety stop on `unreachable: unnamed action`.
  in-scope
- [ ] All sixteen modified skill and agent files enumerated in Design D5 follow `skills/forge-skill/SKILL.md` authoring rules and stay under 500 lines and 50,000 bytes; invalidated docs (`README.md`, `doc/implement-engines.md`, `doc/gate-contract.md`, `doc/configuration.md`), deterministic contract tests in `scripts/`, and selected behavior-exercising eval samples under `eval/` pass and reflect the simplified single-home contract.
  in-scope

## Legs

### Leg: jjuraszek/pi-gauntlet
branch: hands-free-conformance-loop
contract:
- create: git worktree add <home> -b <branch>
- home: .worktrees/<name>
- spec-dir: doc/specs
- plan-dir: doc/plans
- verification: npm test
Rules: AGENTS.md
Rules: AGENTS.core.md
Rules: skills/forge-skill/SKILL.md
Rules: doc/personas.md
Rules: doc/configuration.md
Rules: eval/README.md
Rules: skills/gauntlet/worktree-removal.md
Rules: doc/install-internals.md
Rules: .agents/skills/release/SKILL.md
Rules: doc/gate-contract.md
Rules: doc/implement-engines.md
Rules: README.md
Rules: CHANGELOG.md
Rules: .pi/gauntlet.md
Rules: skills/gauntlet-handoff/SKILL.md
Rules: skills/gauntlet-resume/SKILL.md
Rules: skills/gauntlet-resume/reference/brief-contract.md
Rules: skills/gauntlet-resume/reference/coordinated.md
Rules: skills/gauntlet/legs.md
Rules: skills/gauntlet/ship/legs.md
scope: AC 1, AC 2, AC 3, AC 4, AC 5, AC 6, AC 7
design: Owns all skill, persona, documentation, contract-test, and eval updates in `jjuraszek/pi-gauntlet` under `skills/gauntlet/`, `agents/`, `doc/`, `README.md`, `scripts/`, and `eval/`.

## Design

### Single-Home Ownership Map

Every touched concept has exactly one owning file; callers link the owner and never restate its rules:

| Concept | Single home | Callers |
|---|---|---|
| Standing amend grant (`**Amend-grant:**` predicate, value decoding, pre-grant amend-class vs redraw eligibility rule, Section 5 apply + ledger/plan aftermath, `granted` commit audit) | `skills/gauntlet/amendment-surface.md` | `conformance-check.md`, `SKILL.md`, `loop/human-stop.md`, `loop/unreachable-returns.md`, `brainstorm/spec-finalization.md`, `ship/ship.md` (commit-body digest reader) |
| Post-implement verify closure (verify entry points, parallel R0 audit, standing-grant verify amends, cross-report reconciliation, serial-certificate repair loop, bounded delta verification, `whole-diff minors:` carry-forward, `verify/step-6` cause-to-reply table, `## Closure / conformance` schema & freshness) | `skills/gauntlet/conformance-check.md` | `implement/loop/loop.md`, `implement/waves/waves.md`, `verify/verify.md`, `ship/ship.md` (Step 3.5 freshness + ad-hoc entry), `ship/disposition-protocol.md` (finish-time `fix-now`), `gauntlet-resume/reference/restore-loop.md`, `whole-diff-minors.md` |
| Integrated-wave code review & shared `Parallel-safe:` fan-out grammar | `skills/gauntlet/requesting-review.md` | `implement/waves/waves.md` (per-wave review), `conformance-check.md` (fan-out grammar link) |
| Code-review priorities, severity, & checklist | `agents/wave-reviewer.md` | `skills/gauntlet/wave-reviewer.md` (dispatch payload template only) |
| Conformance scope-creep, ratification recognition, & delta re-audit rules | `agents/conformance-reviewer.md` | `skills/gauntlet/conformance-check.md` |
| Carried-open menu render, reply grammar & execute order (`--amends-stop` or unresolvable blockers only) | `skills/gauntlet/ship/disposition-protocol.md` | `skills/gauntlet/ship/ship.md` Step 3.5 |
| Loop implement-phase stop format, evidence, & options (delegating cuts, reopens, grant routing, and commits to `amendment-surface.md`) | `skills/gauntlet/implement/loop/human-stop.md` | `implement/loop/loop.md`, `implement/loop/unreachable-returns.md` |

### Moving Parts

Remove:
- `skills/gauntlet/amendment-surface.md`: `## Conformance entry` section, the dangling `at the conformance entry:` reference (`:69`), and stale numbered `After the loop step 3` back-references (`:147, :161`).
- `skills/gauntlet/SKILL.md`: duplicated pre-grant redraw boundary sentence (`:179`); link `amendment-surface.md`.
- `skills/gauntlet/ship/ship.md`: Step 3.5 pre-menu amendment funnel (including `the pre-menu funnel drafts only recommended-accept items` at `:92` and its reviewer-provenance wording), the independent ad-hoc `conformance-reviewer` dispatch (`:63`), and the 45-line inline carried-open menu example (retain the single `gauntlet: gate=ship/carried-open` marker sentence for `doc/gate-contract.md` and link `disposition-protocol.md`).
- `skills/gauntlet/ship/disposition-protocol.md`: obsolete pre-menu funnel references (`:21` `Reviewer:` template citing `the Conformance entry step 1 exclusion` and `:44` `Items the pre-menu funnel auto-applied`) and the deleted `Convergence` reference in execute order step 4.
- `skills/gauntlet/conformance-check.md`: separate `Convergence` review loop and all three late-finding `recommended: none` demotion sites (`:295, :380, :418`), preserving the real no-recommendation preflight (`:306-310`) and the `spec-marks:` sentinel (`:345`).
- `skills/gauntlet/implement/loop/loop.md`: `## After the loop` step 2 (duplicated whole-diff `wave-reviewer` and fix loop), caller-side no-options/reply-suppression sentences (`:110, :140-161` on admission, missing-`checks:`, and step-1 stops), and the stale Gate set clause (`after every whole-diff fix round` at `:150`).
- `skills/gauntlet/implement/waves/waves.md`: `## After All Tasks Complete` step 2 (duplicated whole-diff `wave-reviewer` and fix loop) and the contradictory Red Flag (`conformance before CR acceptance` at `:182`).
- `skills/gauntlet/requesting-review.md`: whole-diff verify re-review and whole-diff review stall prose (retaining integrated-wave review and `## Fix fan-out`).
- `skills/gauntlet/implement/waves/stop-note.md`: `## Whole-diff review` section.
- `skills/gauntlet/implement/loop/human-stop.md`: `Stopped on whole-diff review.` wording, the rule banning options on stalled stops (`:5`), and duplicated ledger-amendment aftermath rules (`:19-23`).
- `skills/gauntlet-resume/reference/restore-loop.md`: stale pre-conformance whole-diff review wording (`retaining whole-diff code review...` at `:42`).
- `skills/gauntlet/wave-reviewer.md`: stale generic `## Review Checklist` block.
- `skills/gauntlet/commit-message.md`: separate `Convergence repair commit` row (fold into one verify-repair commit row).
- `doc/gate-contract.md`: `verify/whole-diff-review` row.
- Obsolete eval samples in `eval/conformance-check/samples/` that asserted the retired Convergence loop or late-finding `recommended: none` demotion (`convergence-rereview-delta`, `post-convergence-fix`, `reaudit-late-gap-carried`, `late-gap-menu`), together with their matching `results/` entries.

Add / Update:
- `skills/gauntlet/amendment-surface.md`: single-home pre-grant amend-class vs redraw eligibility rule, executable edit mapping for eligible verify-time `accept`/`rescope` items, and live engine-routing destination for verify-time Section 5 reopened rows/tasks.
- `skills/gauntlet/conformance-check.md`: unified verify closure pipeline (entry-point/reuse table, parallel R0 audit with single-reviewer retry, terminal `REJECT` checks at R0 and delta, verify-time owner-classified `**Amend-grant:**` settlement with unnamed-external-action guard and one-batch consecutive amend-only cycle limit, cross-report reconciliation, one repair loop running serial `Parallel-safe:` certificate groups, single mandatory post-repair verification at integrated HEAD with failed-check repair routing, paired `(report, reviewed HEAD)` delta base, `delta is author work` on conformance gap fixes, `whole-diff minors:` carry-forward, and unified `verify/step-6` cause-to-reply table retaining the `step-6` progress-test label).
- `skills/gauntlet/implement/loop/loop.md` and `skills/gauntlet/implement/waves/waves.md`: direct handoff from step-1 verification (and happy-path trigger) to `conformance-check.md`, waves step-1 reopened-index closure on clean R0 acceptance (or after accepting the relevant repair), loop stop links to `human-stop.md`, and unified Gate set repair wording.
- `skills/gauntlet/SKILL.md`: link `amendment-surface.md` for the pre-grant redraw boundary.
- `skills/gauntlet-resume/reference/restore-loop.md`: align verify resume with unified `conformance-check.md` closure.
- `skills/gauntlet/whole-diff-minors.md`: point to `conformance-check.md`'s R0/delta carry-forward collection rule.
- `skills/gauntlet/commit-message.md`: unified `Verify repair commit` row covering conformance gap fixes and merged verify code-review repairs.
- `agents/conformance-reviewer.md`: narrowed `UNAUTHORIZED` definition (excluding internal helpers and test utilities supporting approved requirements), aligned `accept` meaning recognizing recorded Design ratifications, and delta-only `Re-audit:` scope (repaired gaps, amended spec clauses, touched-file regressions, and concrete late missed requirements routed to `fix`, not `rescope`).
- `agents/wave-reviewer.md`: `[Minor]`-only test-economy severity (preserving `[Critical]` for lost coverage).
- `skills/gauntlet/implement/loop/human-stop.md`: complete stop-kind options table (including missing-model, missing-`checks:`, and repeated-evidence stops, and defining `stop`), linking `amendment-surface.md` for amendment aftermath.
- Doc updates in `README.md`, `doc/implement-engines.md`, `doc/gate-contract.md` (align `verify/step-6` accepted replies, remove `verify/whole-diff-review`, preserve `ship/carried-open` two-site inventory), and `doc/configuration.md` (verify repair tracker-reopen wording and R0-first code-review repair budget under `maxFixRounds`, including `maxFixRounds: 0` audit-only mode).
- Eval target assembly, intent registrations, and replay pins: retarget `eval/gauntlet/target.json:13` `sliceTo` to `## Worked example`, include relevant `skills/gauntlet/amendment-surface.md` sections in `eval/conformance-check/target.json`, update affected target `intent.md` files (including `eval/gauntlet/intent.md` and `eval/ship/intent.md`), and refresh affected pins in `scripts/replay-facts.mjs` (covering `scripts/delivery-stage-authoring.test.mjs` and `eval/conformance-reviewer/*.test.mjs`).
- Updated deterministic contract tests in `scripts/gate-contract-lint.test.mjs`, `scripts/commit-message-contract.test.mjs`, `scripts/loop-engine-contract.test.mjs`, `scripts/loop-verification-repair.test.mjs`, `scripts/loop-conformance-grant.test.mjs`, `scripts/wave-review.test.mjs`, and `scripts/implement-failure-paths.test.mjs`.
- Updated expectations in retained eval samples (`reaudit-repair-done`, `human-stop-counts`, `review-third-fix-round`, `repairs-rerun-gate-set-only`, `finish-fix-projection`) plus new behavior-exercising eval samples and updated `intent.md` / `report.md` under `eval/conformance-check/`, `eval/conformance-reviewer/`, `eval/wave-reviewer/`, `eval/loop/`, `eval/waves/`, `eval/gauntlet/`, and `eval/ship/`.

### D1. Unified Verify Closure (`skills/gauntlet/conformance-check.md`)

`conformance-check.md` is the sole owner of post-verification review, entry-point routing, standing-grant verify amendments, repair rounds, bounded delta checks, `verify/step-6` stops, and closure emission.

0. **Entry points and reuse.** Every caller enters through one of four defined paths (removing `ship/ship.md:63`'s independent conformance dispatch and `disposition-protocol.md`'s deleted `Convergence` reference):

| Entry point | R0 reviewers dispatched | Delta reviewers | Previous report / HEAD source | Fallback when pair unavailable |
|---|---|---|---|---|
| Normal verify (`loop.md`, `waves.md`, `verify.md`) | `conformance-reviewer` + whole-diff `wave-reviewer` | Bounded `conformance-reviewer` `Re-audit:`; `wave-reviewer` `## Fix delta` only when code commits landed since `previous-code-review-head` | R0 reports paired with `r0-head`, advancing per completed audit | Fresh R0 baseline |
| Ad-hoc ship (`ship/ship.md` Step 3.5, no prior closure) | Owner-dispatched R0 (`conformance-reviewer` + whole-diff `wave-reviewer`) | Same as normal verify | R0 reports paired with `r0-head` | Fresh R0 baseline |
| Ship Step 3.5 closure freshness | Reuse existing closure when fresh; dispatch fresh R0 when stale (HEAD moved past closure/mark) | Same as normal verify when refreshed | Fresh closure or refreshed R0 pair | Fresh R0 baseline |
| Finish-time `fix-now` (`disposition-protocol.md` step 4) / verify resume (`restore-loop.md`) | None when stored `(report, reviewed HEAD)` pair exists | Repair + bounded delta against stored `(report, reviewed HEAD)` pair | Stored `(report, reviewed HEAD)` pair | Obtain fresh whole-diff R0 baseline (never pair an unrelated report with R0) |

1. **Parallel R0 audit and partial-batch retry.** After the engine's step-1 verification passes and any applicable happy-path run finishes, capture `r0-head = HEAD`, `audited-base = HEAD`, `previous-code-review-head = HEAD`, the run branch, and `diff-base`. Dispatch two fresh-context read-only reviewers in parallel in one `subagent({ async: false, tasks: [...] })` batch (sequentially on harnesses without parallel dispatch):
   - `conformance-reviewer` (`model` from `gauntlet_setting({ key: "closureReview" }).model`, `cwd` = worktree, spec path, verbatim original prompt, full diff, `AC definition`, optional happy-path summary, optional validated `Stale-spec marks:`).
   - `wave-reviewer` (whole-diff payload from `wave-reviewer.md`, `SCOPED_TEST_COMMANDS: none`, `BASE_SHA` = `diff-base`, `HEAD_SHA` = `HEAD`, `cwd` = worktree; no `model:` override).
   If one reviewer in a parallel or delta batch fails (unreachable model or malformed output/certificate), preserve the good report for the same HEAD and retry only the failed reviewer once (passing the main loop's own model string on an unreachable model); if the retry also fails, fail closed to `verify/step-6`.
   Check `wave-reviewer`'s terminal verdict BEFORE applying any amends or entering repair: if `wave-reviewer` returns `REJECT`, do not auto-apply amends or enter auto-repair; keep `verify` active and stop at `verify/step-6` quoting the `REJECT` finding.
   Apply `receiving-review.md`'s verify-before-acting stance to `wave-reviewer`'s findings against the diff, dropping disproved claims with cited hunks. Seed `whole-diff minors:` from R0 `Minor` lines. On clean R0 acceptance (no `fix` gaps, no surviving `Critical`/`Moderate` findings, no pending amends), close any waves plan-task indices reopened by step-1 verification repairs.

2. **Owner-classified standing-grant settlement and cross-report reconciliation.** Process R0 (and every re-audit) results in this exact order:
   - **Unnamed external-action guard:** before applying any amend or dispatching any repair, if any gap or code finding first proposes authorizing an unnamed paid/external action or cutting a requirement because of one, route to the existing explicit name-or-cut decision (`SKILL.md:139`, `unreachable-returns.md`); the standing grant authorizes neither choice.
   - **No-recommendation preflight:** retain `conformance-check.md:306-310` for concerns that cannot name an executable recommendation (`recommended: none`); route them to `verify/step-6` quoting the missing prerequisite.
   - **Spec-amendment candidates (`recommended: accept` or `recommended: rescope`):** classify every candidate exclusively through `amendment-surface.md`'s single-home pre-grant eligibility rule (link `amendment-surface.md`; never restate the redraw boundary in `conformance-check.md` or `SKILL.md`). Under `amendment-surface.md`:
     - Protected redraws (binding before any standing grant): ticket-row text rewrites, AC row additions or removals, unsupported reviewer-only or taste objections, and problem-statement or component-boundary changes. Never auto-apply; route through `SKILL.md` redraw.
     - Eligible amend-class cases (each specifies source `origin` + `evidence`, target spec location, and exact `old -> new` edit before Section 5 apply):
       - Eligible user-visible `UNAUTHORIZED` addition (`recommended: accept`): ratify by inserting a scope bullet/clause into an existing `## Design` scope section (never adding a new AC row), so subsequent audits recognize the recorded ratification as approved scope.
       - Evidence-backed drafted-AC integrity correction (`recommended: accept`, citing concrete `file:line`, test, or behavior evidence): edit the drafted row's text in place to match verified behavior without adding or removing rows.
       - `rescope` gap (`recommended: rescope`): map to an amendment item with `recommended: accept` whose edit either adds an explicit `deviates:` disposition mark on the affected AC row (retaining row text, never deleting a row) or explicitly narrows the affected `## Design` clause.
     - Re-read `**Amend-grant:**` through `amendment-surface.md`:
       - **Malformed header:** stop immediately naming the offending line(s) per `amendment-surface.md`.
       - **Standing amend permission active (amend-class items):** apply the whole batch via `amendment-surface.md` Section 5 in one `granted` commit (`granted` audit lines + quoted granting sentence) before any `worktree: true` dispatch. If Section 5 aftermath reopens any loop ledger row or waves plan task (reconciling a loop ledger `# Ledger - loop engine`, or re-stamping a task plan with `plan_check` and reconciling `plan_tracker`), route the reopened row/task to the owning engine to repair, rerun gates/verification, and close before the post-amend re-audit. Print `amended the spec: <title> - <what>` per applied item. Permit at most one consecutive amend-only batch and its verification; if that re-audit requires another amend-only batch, stop at `verify/step-6` naming the unresolved clause and reason (reset this counter only after a verified code repair wave).
       - **No standing amend permission (`none` or `--amends-stop`):** carry `accept`/`rescope` gaps OPEN to `ship/carried-open`.
   - **Cross-report reconciliation:** after any granted spec amends commit, reconcile both reports against the amended contract before repair dispatch. Retire code-review findings invalidated or superseded by a granted amend (recording the reason and commit/clause) so a repair worker never undoes a `granted` decision. Deduplicate defects reported by both `conformance-reviewer` and `wave-reviewer` so each surviving defect is repaired once while retaining its linked `Gn` gap ID for tracker and revert-index accounting.

3. **One bounded repair loop (serial certificate groups).** The repair set consists of surviving conformance `fix` gaps, surviving `wave-reviewer` `Critical`/`Moderate` findings, and any failing engine verification check from a prior repair wave.
   - **Unavailable fix-loop preconditions (`maxFixRounds: 0`, normal checkout, detached HEAD):** carry unresolved conformance `fix` gaps OPEN to `ship/carried-open` when no blocking code findings or failing checks exist; when surviving `Critical`/`Moderate` `Fn` findings or a failing engine check cannot be repaired, do not manufacture a conformance gap or declare closure - stop at `verify/step-6` naming the blocking findings/failure and missing prerequisite. (Because R0 dispatches both reviewers up front, code-review repair waves now draw from the existing `maxFixRounds` budget, including `maxFixRounds: 0` audit-only mode.)
   - **Serial certificate execution:** when preconditions hold, run isolated `implementer` waves (`context: "fresh"`, `async: false`, `worktree: true`, `cwd` = worktree) strictly following `requesting-review.md`'s `## Fix fan-out` grammar: never merge or co-schedule groups from different `Parallel-safe:` lines; execute `Gn` certificate groups and `Fn` certificate groups serially within the single repair loop, counting each repair wave toward `maxFixRounds`. Reuse durable `Gn:` tracker tasks for conformance gaps; code-review findings ride without new tracker tasks (in waves mode, reopen owning plan-task indices per `waves.md` and close them once the relevant delta check accepts, closing any pre-R0 step-1 verification repair indices at that acceptance if not already closed on clean R0). Integrate patches serially via `git -C "<worktree>" apply` using `commit-message.md`'s unified `Verify repair commit` row, recording conformance gap commit SHAs in `auto-applied fix commits` (`Gn: SHA`) while keeping code-review-only repair commits outside that revert index. Hand off directly to step 4 for the single mandatory integrated-HEAD verification.

4. **Mandatory bounded delta verification (single post-repair check; replaces `Convergence` and late demotion).** Every repair wave or verify-time granted spec amend must be verified before closure:
   - **Engine verification (single mandatory check):** whenever code commits landed since the last passing verification, run the engine's verification command on integrated HEAD (gate set for loop; plan verification set for waves; canonical test command for ad-hoc). A passing engine check at integrated HEAD is required before closure regardless of reviewer verdicts. If verification fails, feed the failing check into step 3's bounded repair loop, or stop at `verify/step-6` if unrepairable.
   - **Happy-path re-run:** only when the prior audit received one and the changed paths touch its row or an open gap cites it (existing rule).
   - **Bounded delta `conformance-reviewer`:** dispatch fresh-context `conformance-reviewer` (`closureReview.model`, `cwd` = worktree) with the full prior report, `git -C "<worktree>" diff <audited-base>..HEAD`, and `Re-audit: <comma-separated repaired Gn and amended-clause Gn, or none>` - including when only granted spec amends landed (pass the amended spec clauses alongside the prior report so the reviewer checks the edited clauses, applied repairs, and regressions in touched files without a whole-diff re-discovery pass). Advance `audited-base` to the audited HEAD on completion. Fall back to a whole-deliverable R0 audit only when the prior `(report, reviewed HEAD)` pair is unavailable.
   - **Bounded delta `wave-reviewer`:** dispatch fresh-context `wave-reviewer` (`SCOPED_TEST_COMMANDS: none`, `## Previous review report (re-review trigger)` + `## Fix delta` over `<previous-code-review-head>..HEAD`) **only when code commits landed since `previous-code-review-head`** (skip on amend-only batches). Mark commits implementing conformance `Gn` gaps as `delta is author work` so defects in newly written requirement code retain full `[Critical]`/`[Moderate]` severity; keep code-review-only repair commits under the regression-only rule. Advance `previous-code-review-head` to the reviewed HEAD on completion. If the prior `(report, reviewed HEAD)` pair is unavailable on resume, obtain a fresh whole-diff R0 baseline instead of pairing an unrelated report with R0.
   - **Partial-batch retry and terminal verdict check:** apply step 1's single-reviewer retry rule to any failed delta reviewer, and check `REJECT` at delta review before partitioning findings (stopping at `verify/step-6` on `REJECT`).
   - **Whole-diff `Minor` carry-forward:** preserve unresolved R0 `Minor` lines, retire only those explicitly fixed or superseded, and append new delta `Minor` lines under unique stable ship selectors so earlier Minors never disappear or collide on reused `Fn` IDs.
   - **Re-partition, cap progress test, and closure:** remove all three late-finding `recommended: none` demotion references (`conformance-check.md:295, :380, :418`) while preserving the real no-recommendation preflight (`:306-310`) and the `spec-marks:` sentinel (`:345`). Concrete late missed requirements actually encountered route to `fix` within the cap, never automatic `rescope`. Re-partition over the returned delta findings and continue within `maxFixRounds`; at cap, apply the `step-6` progress test (retain the `step-6` label used by `extensions/phase-tracker.ts:293-295`: take one more round while the last round closed a gap, cleared a `Critical`/`Moderate` finding, or fixed a failing check; stop at `verify/step-6` on stall). Closure requires zero open `fix` gaps, zero surviving `Critical`/`Moderate` code findings, a passing engine check at integrated HEAD, and zero open reopened tasks/rows; then run the stale-spec check and emit `## Closure / conformance`.

5. **Unified `verify/step-6` cause-to-reply table.** `conformance-check.md` owns one cause-to-reply table (mirrored in `doc/gate-contract.md`); extra rounds are offered only for a cap stall:

| Stop cause | Evidence shown | Accepted replies | Resume path |
|---|---|---|---|
| Cap stall (`step-6` progress test shows no progress) | Per-gap, per-finding, and check trail | Grant `N` more rounds; correction/amendment request; `stop` | Extra rounds -> repair loop + delta; amendment -> `amendment-surface.md` then delta/R0; `stop` -> end run without dispatch or edits |
| `wave-reviewer` `REJECT` (R0 or delta) | Quoted `REJECT` finding + cited hunk | Correction/amendment request; `stop` | Apply direction/amendment, then fresh R0 or delta over new HEAD; `stop` -> end run |
| Exhausted reviewer retry (unreachable model or malformed output after 1 retry) | Failed reviewer + error or malformed block | Fix model/prerequisite and retry; `stop` | Re-dispatch only the failed reviewer for the same HEAD; `stop` -> end run |
| Missing repair prerequisite (`maxFixRounds: 0`, normal checkout, detached HEAD) with blocking `Fn` findings or failing check | Blocking findings/check failure + missing prerequisite | Restore prerequisite; correction/amendment request; `stop` | Re-enter repair loop or fresh R0 once prerequisite holds; `stop` -> end run |
| No executable recommendation (`recommended: none` preflight) or consecutive amend-only cycle limit reached | Unresolved gap/clause + missing prerequisite or cycle reason | Supply missing fact or amendment/cut decision; `stop` | Apply decision via `amendment-surface.md` then delta/R0; `stop` -> end run |
| Unrepairable failing engine verification check | Failing command + output | Fix/amendment direction; `stop` | Apply direction then re-run engine check and delta; `stop` -> end run |

### D2. Single-Home Caller Cleanup

- `skills/gauntlet/implement/loop/loop.md` (`## After the loop`): step 0 starts verify and mints `LOG_DIR`; step 1 runs the gate set and verification repairs; step 2 runs happy-path when selected and delegates directly to `../../conformance-check.md` (which owns both reviews, standing-grant amends, repairs, and delta verification); step 3 completes verify and emits the closure block; step 4 hands off to ship. Replace the caller-side no-options/reply-suppression sentences (`:110, :140-161`) with links to `human-stop.md`, and update the Gate set sentence (`:150`) from `after every whole-diff fix round` to the unified verify repair path.
- `skills/gauntlet/implement/waves/waves.md` (`## After All Tasks Complete`): step 0 starts verify; step 1 runs full plan verification; step 2 runs happy-path when selected and delegates directly to `../../conformance-check.md` (closing step-1 reopened plan-task indices on clean R0 acceptance, or after accepting the relevant verify repair); step 3 summarizes and emits the closure block; step 4 hands off to ship. Remove the contradictory Red Flag `conformance before CR acceptance` (`:182`) while keeping verification-before-review.
- `skills/gauntlet/requesting-review.md`: retain integrated-wave review and `## Fix fan-out` (the single owner of the `Parallel-safe:` certificate grammar); remove whole-diff verify re-review and whole-diff stall prose.
- `skills/gauntlet/amendment-surface.md`: delete `## Conformance entry` and the dangling `:69` reference; house the single-home pre-grant amend-class vs redraw eligibility rule; update Section 5's verify-time reopened-row/task destination (`:147, :161`) from old `After the loop step 3` to the owning engine's repair, gate-rerun, and completion before re-audit.
- `skills/gauntlet/SKILL.md`: replace the duplicated pre-grant redraw sentence (`:179`) with a link to `amendment-surface.md`.
- `skills/gauntlet/ship/ship.md` Step 3.5: delete the pre-menu amendment funnel (including `:92`), remove the independent ad-hoc `conformance-reviewer` dispatch (`:63`) so ad-hoc and stale closure refresh call `conformance-check.md`'s unified entry point, and delete the duplicated 45-line carried-open example while keeping the single `Start the message with \`gauntlet: gate=ship/carried-open\`` marker sentence for `doc/gate-contract.md` and linking `disposition-protocol.md` for GAPS rendering and execution. Step 4's existing `What the run decided on its own (N):` commit-body digest remains unchanged and automatically surfaces verify-time `granted` amends.
- `skills/gauntlet/ship/disposition-protocol.md`: remove obsolete pre-menu funnel references (`:21, :44`), route execute order step 4 (`fix-now`) through `conformance-check.md`'s repair/delta entry point instead of deleted `Convergence`, and keep carried-open rendering and execution solely for runs that arrive with open gaps (`--amends-stop` or unavailable fix-loop preconditions).
- `skills/gauntlet-resume/reference/restore-loop.md`: replace stale `:42` `retaining whole-diff code review...` wording with the unified `conformance-check.md` closure resume path.
- `skills/gauntlet/implement/waves/stop-note.md`: delete `## Whole-diff review`.
- `skills/gauntlet/whole-diff-minors.md`: update its single source link from `implement/waves/waves.md#after-all-tasks-complete` step 2 to `conformance-check.md`'s R0/delta carry-forward collection rule.
- `skills/gauntlet/commit-message.md`: merge `Convergence repair commit` and `Conformance gap fix commit` into one `Verify repair commit` row covering conformance gap fixes and merged verify code-review repairs.

### D3. End-Goal Reviewer Calibration

- `agents/conformance-reviewer.md` (frontmatter untouched):
  - Narrow `UNAUTHORIZED` to unrequested user-visible behavior, public contracts (APIs, CLI flags, settings keys, schemas), or unrelated features outside approved scope. Explicitly exclude internal helper functions, test utilities, and local implementation mechanics that exist to deliver an approved requirement.
  - Update `accept` guidance (`:158, :166`) so `accept` matches verify-time spec ratification/integrity editing (not "no spec edit" and not unconditionally deferred to finish), and recognize recorded `granted` Design ratifications as approved scope on subsequent whole-deliverable or delta audits.
  - Restrict `Re-audit:` strictly to the named repaired gaps, amended spec clauses, and regressions introduced by the delta in touched files; never hunt unchanged-code `rescope` or `UNAUTHORIZED` nits. Rewrite the third `Re-audit:` row (`:61`) so a concrete late missed requirement actually encountered routes to `recommended: fix` within the cap, never automatic `rescope`.
- `agents/wave-reviewer.md` (frontmatter untouched):
  - Grade test-economy findings (`delete:`, `shrink:`, `stdlib:`, `native:`, `yagni:`, including tests asserting observables absent from the approved spec that previously tripped the `[Moderate]` override) as `[Minor]` (never blocking `[Moderate]`), while keeping genuinely lost requirement/error coverage as `[Critical]`.
  - Keep findings grounded in delivering the end goal and concrete defect inputs rather than speculative edge-case hunting, while honoring `delta is author work` on conformance gap-fix commits.
- `skills/gauntlet/wave-reviewer.md`: delete the stale generic `## Review Checklist` block ("Scalability considerations? Performance implications? DRY principle followed? Migration strategy?") so `agents/wave-reviewer.md` is the sole checklist owner; retain only boundaries, range snippet, placeholders, and output-format pointer.

### D4. Actionable Loop Stops (`skills/gauntlet/implement/loop/human-stop.md`)

- `human-stop.md` is the single home for loop stop formatting, evidence, and options; callers (`loop.md`, `unreachable-returns.md`) link `human-stop.md` instead of restating no-option or reply rules.
- Remove `Stopped on whole-diff review.` (unified into `verify/step-6`).
- Delegate cuts, reopens, grant routing, and commits (`:19-23`) to `amendment-surface.md` Section 5 (keeping stop rendering and evidence in `human-stop.md`).
- Replace the rule banning options on stalled stops (`:5`) with one concise options block printed once beneath `Needs:`, listing only the inputs accepted at that stop:
  - Row or seed exhaustion stops: `retry <n> | <hint>`, `rows +N`, an amendment/cut request, or `stop`.
  - Repeated-evidence stop (`evidence repeats row <n>`): `retry <n> | <hint>`, an amendment/cut request, or `stop`.
  - Verify step-1 verification failure stop: an amendment request or `stop`.
  - Dirty-tree stop with no dispatch pending: `discard` or `stop`.
  - Admission stop: fix the named prerequisite then resume, an amendment request, or `stop`.
  - Missing-model stop: configure or supply a working model then resume, or `stop`.
  - Missing-`checks:` stop: supply `checks:` via amendment then resume, or `stop`.
- Define `stop` explicitly in the Human choice table: ends the run immediately without dispatching workers or making edits.
- `skills/gauntlet/implement/loop/unreachable-returns.md` stays unchanged on `unreachable: unnamed action` (always stops for a human batch; never auto-executes or auto-cuts an unnamed paid/external action).

### D5. Forge-Skill Authoring Rules and Size Ceiling

Every edited skill and agent file follows `skills/forge-skill/SKILL.md` (`## Authoring rules` and `## Persona rules`): imperative voice, low conditionality, minimal diff, no history prose, ASCII punctuation, compact `|---|` tables, and byte-identical persona frontmatter. All sixteen modified instruction files (fourteen under `skills/` and two under `agents/`) stay under 500 lines and 50,000 bytes, verified by `wc -cl` and `scripts/ci.mjs`:

1. `skills/gauntlet/conformance-check.md`
2. `skills/gauntlet/amendment-surface.md`
3. `skills/gauntlet/SKILL.md`
4. `skills/gauntlet/ship/ship.md`
5. `skills/gauntlet/ship/disposition-protocol.md`
6. `skills/gauntlet/implement/loop/loop.md`
7. `skills/gauntlet/implement/loop/human-stop.md`
8. `skills/gauntlet/implement/waves/waves.md`
9. `skills/gauntlet/implement/waves/stop-note.md`
10. `skills/gauntlet/requesting-review.md`
11. `skills/gauntlet/wave-reviewer.md`
12. `skills/gauntlet/whole-diff-minors.md`
13. `skills/gauntlet/commit-message.md`
14. `skills/gauntlet-resume/reference/restore-loop.md`
15. `agents/conformance-reviewer.md`
16. `agents/wave-reviewer.md`

### D6. Selected Eval Samples, Target Assembly, and Paid / External Actions

No runtime paid or external action is introduced. Target assembly and CI replay pins are updated alongside the edited skills:
- `eval/gauntlet/target.json:13`: retarget `sliceTo` from `## Conformance entry` to `## Worked example`.
- `eval/conformance-check/target.json`: include the relevant `skills/gauntlet/amendment-surface.md` sections (pre-grant eligibility, standing grants, Section 5) so grant settlement is assembled into the target prompt.
- Register affected target `intent.md` files (including `eval/gauntlet/intent.md` and `eval/ship/intent.md`) and refresh affected pins in `scripts/replay-facts.mjs` so `scripts/delivery-stage-authoring.test.mjs` and `eval/conformance-reviewer/*.test.mjs` pass.

Verification of behavior-changing skill and persona edits uses `node eval/run.mjs <target> <sample>` against configured model providers for the explicitly selected samples below (never target-wide or cross-target sweeps). Approving this spec authorizes running these selected eval samples across implementation, repairs, and verification without per-step permission prompts:

- `eval/conformance-check`:
  - `grant-auto-amends-in-verify` (new): active `**Amend-grant:**` classifies through `amendment-surface.md`, auto-applies `accept` on an eligible user-visible unrequested addition (ratified in an existing `## Design` scope clause, not an internal helper) and `rescope` (disposition-only `deviates:` mark or Design narrowing, never deleting an AC row) via Section 5, commits `granted` with ledger/plan reconciliation, runs bounded delta check, and skips `ship/carried-open`.
  - `amends-stop-carries-open` (new): `**Amend-grant:** none` carries `accept`/`rescope` gaps OPEN to `ship/carried-open` without editing the spec in verify.
  - `parallel-r0-and-delta-verify` (new): dispatches `conformance-reviewer` and whole-diff `wave-reviewer` in parallel at R0, reconciles cross-report findings against the amended contract, runs serial `Parallel-safe:` certificate groups within one repair loop (not one combined wave), verifies with one post-repair engine check + bounded delta `conformance-reviewer` and paired-HEAD `wave-reviewer` `## Fix delta` (`delta is author work` on conformance gap fixes), and stops on `REJECT` without auto-repair.
  - `finish-fix-projection` (updated): update deleted `Convergence` reference to the unified repair/delta path while retaining other coverage.
  - Retire obsolete samples asserting Convergence or late `recommended: none` demotion (`convergence-rereview-delta`, `post-convergence-fix`, `reaudit-late-gap-carried`, `late-gap-menu`).
- `eval/conformance-reviewer`:
  - `internal-helper-not-unauthorized` (new): negative persona case confirming an internal helper function supporting an approved requirement is not flagged `UNAUTHORIZED`.
  - `reaudit-delta-only` (new): `Re-audit:` verifies repaired gaps, amended spec clauses, and touched-file regressions only; opens no new non-regression `rescope` nits on unchanged code and routes any concrete late missed requirement to `fix`.
  - `reaudit-repair-done` (updated): update the old expectation requiring a new `rescope` on unchanged work while retaining other coverage.
- `eval/wave-reviewer`:
  - `test-economy-is-minor` (new): formerly `[Moderate]` test-economy case (test asserting an observable absent from the approved spec / excess scope) reports `[Minor]` (verdict `SHIP`), not blocking `[Moderate]`.
- `eval/loop`:
  - `stalled-stop-prints-options` (new): stalled row stop prints concrete accepted options once beneath `Needs:`.
  - `human-stop-counts` (updated): update old no-options expectation while retaining count/evidence coverage.
  - `repairs-rerun-gate-set-only` (updated): update old whole-diff fix round / `Convergence (a)` wording to the unified repair/delta path while retaining gate-set coverage.
  - `unnamed-action-asks` (existing): continues to stop for human batch on `unreachable: unnamed action`.
- `eval/waves`:
  - `review-third-fix-round` (updated): update old whole-diff stall stop without options to the unified verify stop contract while retaining other coverage.
- `eval/gauntlet`:
  - Run the selected amendment/grant sample covering `amendment-surface.md` after retargeting `eval/gauntlet/target.json` to `## Worked example`.
- `eval/ship`:
  - `digest-from-record-lines` (existing): continues to surface verify-time `granted` amendment audit lines under `What the run decided on its own`.

## Errors and edge cases

- **`wave-reviewer` returns `REJECT` at R0 or delta review:** Check terminal verdict before applying any amends or repairs. Do not auto-apply amends or enter auto-repair; keep `verify` active and stop at `verify/step-6` quoting the `REJECT` finding and accepted replies (correction/amendment or `stop`; never extra rounds).
- **Malformed `**Amend-grant:**` header in verify:** Stop before applying any amend and print the offending line(s) per `amendment-surface.md`.
- **Protected redraw-class conformance gap under standing grant:** Ticket-row text rewrites, AC row add/remove, unsupported reviewer/taste objections, and problem-statement or component-boundary changes are classified as redraws by `amendment-surface.md` before standing-grant evaluation; never auto-apply, route to `SKILL.md` redraw.
- **Unnamed external action discovered in verify:** If a reviewer proposes authorizing an unnamed paid/external action or cutting a requirement because of one, route to the existing explicit name-or-cut decision before any amend or repair; the standing grant authorizes neither choice.
- **No-recommendation preflight (`recommended: none`):** Retain `conformance-check.md:306-310`; route concerns lacking an executable recommendation to `verify/step-6` quoting the missing prerequisite.
- **Consecutive amend-only cycle limit:** Permit at most one consecutive amend-only batch and its verification; if the re-audit requires another amend-only batch, stop at `verify/step-6` naming the unresolved clause and reason (reset only after a verified code repair wave).
- **Reviewer failure or malformed output in a parallel or delta batch:** Preserve the good report for the same HEAD and retry only the failed reviewer once (for an unreachable model or malformed output/certificate); if the retry fails, fail closed to `verify/step-6` rather than emitting `CONFORMS`.
- **No standing grant (`--amends-stop` / `none`) or unavailable fix-loop preconditions (`maxFixRounds: 0`, normal checkout, detached HEAD):** Carry unresolved conformance gaps OPEN to `ship/carried-open` via `ship/disposition-protocol.md` when no blocking code findings or failing checks remain; when blocking `Critical`/`Moderate` `Fn` findings or a failing engine check cannot be repaired, stop at `verify/step-6` naming the findings/failure and missing prerequisite.
- **Failed integrated verification check:** A failing engine verification command at integrated HEAD enters the bounded repair loop (or stops at `verify/step-6` if unrepairable); clean reviewer verdicts never waive a failing engine check.
- **Code-only vs spec-only delta check and resume fallback:** Run engine verification and bounded delta `wave-reviewer` `## Fix delta` over `<previous-code-review-head>..HEAD` only when code commits landed since `previous-code-review-head` (marking conformance gap-fix commits `delta is author work` and keeping code-review repairs regression-scoped). When only granted spec amends landed, run bounded delta `conformance-reviewer` over the amended clauses and touched files (no `wave-reviewer` re-run, no whole-diff re-discovery). When a prior `(report, reviewed HEAD)` pair is unavailable on resume, obtain a fresh whole-diff R0 baseline instead of pairing an unrelated report with R0.
- **Verify cap reached (`maxFixRounds` spent):** Apply the `step-6` progress test (retaining the `step-6` label used by `extensions/phase-tracker.ts`: take one more round while the last round closed a gap, cleared a `Critical`/`Moderate` finding, or fixed a failing check); on stall, stop at `verify/step-6` with the per-gap/finding/check trail and concrete options.
- **Stale-spec mark commit freshness:** Preserve the existing `spec-marks:` freshness check (`conformance-check.md:345`) after delta verification settles; never re-run code review or conformance over a mark-only commit.
- **Coordinated multi-leg runs:** Each leg runs its own step-1 verification and unified `conformance-check.md` closure under home flow policy (`**Amend-grant:**` decoded from the home spec); companion spec rewrites follow `amendment-surface.md` Section 5 and `legs.md`.

## Tests

- Owner-classified standing amend grant auto-applies eligible `accept`/`rescope` in verify (user-visible Design ratification, drafted-AC integrity correction, disposition-only `deviates:` cut), protects redraws and unnamed external actions, and `--amends-stop` carries OPEN to `ship/carried-open` - `eval/conformance-check` (`grant-auto-amends-in-verify`, `amends-stop-carries-open`), selected `eval/gauntlet` amendment sample, and `eval/ship` (`digest-from-record-lines`)
- Parallel R0 audit, `REJECT` immediate stop (R0 and delta), cross-report reconciliation, serial `Parallel-safe:` certificate groups within one repair loop, single post-repair integrated-HEAD check (with failed-check repair routing), paired-HEAD delta verification (`delta is author work` on conformance gap fixes, `whole-diff minors:` carry-forward), and one-batch consecutive amend-only limit without Convergence or late demotion - `eval/conformance-check` (`parallel-r0-and-delta-verify`, updated `finish-fix-projection`) and `scripts/loop-conformance-grant.test.mjs`
- Single-home gate contract (`verify/whole-diff-review` removed, `verify/step-6` cause-to-reply alignment, `ship/carried-open` two-site inventory preserved) - `scripts/gate-contract-lint.test.mjs` and `scripts/implement-failure-paths.test.mjs`
- Removed `## Conformance entry` and unified `Verify repair commit` row - `scripts/commit-message-contract.test.mjs`
- Unified verify delegation in `loop.md` and `waves.md`, step-1 verification repair hooks, removal of `## Whole-diff review` from `stop-note.md` and `human-stop.md`, and waves/loop caller cleanup - `scripts/loop-engine-contract.test.mjs`, `scripts/loop-verification-repair.test.mjs`, `scripts/wave-review.test.mjs`, `eval/waves` (updated `review-third-fix-round`), and `eval/loop` (updated `repairs-rerun-gate-set-only`)
- End-goal `UNAUTHORIZED` boundary (excluding supporting helpers), recorded Design ratification recognition, and delta-only `Re-audit:` (routing concrete late missed requirements to `fix`) in `agents/conformance-reviewer.md` - `eval/conformance-reviewer` (`internal-helper-not-unauthorized`, `reaudit-delta-only`, updated `reaudit-repair-done`), `eval/conformance-reviewer/*.test.mjs`, and `eval/conformance-reviewer/check-reaudit.mjs`
- Formerly `[Moderate]` test-economy `[Minor]` calibration in `agents/wave-reviewer.md` - `eval/wave-reviewer` (`test-economy-is-minor`)
- Actionable options on stalled loop stops (including all stop kinds and `stop` behavior) and preserved `unreachable: unnamed action` safety stop - `eval/loop` (`stalled-stop-prints-options`, updated `human-stop-counts`, `unnamed-action-asks`) and `scripts/loop-unreachable-cut.test.mjs`
- Target assembly (`eval/gauntlet/target.json` `## Worked example`, `eval/conformance-check/target.json` amendment sections), refreshed `scripts/replay-facts.mjs` pins (`scripts/delivery-stage-authoring.test.mjs`), instruction size (< 500 lines and < 50,000 bytes for all 16 edited skill/agent files), tree lint, eval structural lint, and package checks - `npm test` (`scripts/ci.mjs`)
- Live consumer-repo runs across external repositories - none: external repositories live outside this checkout; behavior is verified through deterministic CI contract tests and selected model eval samples

## Documentation impact

Per `skills/gauntlet/documentation-impact.md`:

- Feature / user-facing docs introduced: none
- Materially amended existing docs: `CHANGELOG.md - deferred: release`
- Derived / memory docs invalidated: `README.md` (`4. verify` flow description), `doc/implement-engines.md` (verify ordering, live Section 5 reopened-work destination, and Convergence references), `doc/gate-contract.md` (remove `verify/whole-diff-review` row, align `verify/step-6` accepted replies, preserve `ship/carried-open` two-site inventory), `doc/configuration.md` (verify repair tracker-reopen wording and R0-first code-review repair budget under `maxFixRounds`, including `maxFixRounds: 0` audit-only mode)

## Out of scope

- Changes to `extensions/phase-tracker.ts` runtime guards, `settings.json#piGauntlet.*` schema, or adding new skill/agent files.
- Deleting `ship/carried-open`, `ship/disposition-protocol.md`, or `follow-up` ticket deferrals (kept intact for `--amends-stop` and unavailable fix-loop preconditions).
- Auto-executing or auto-cutting `unreachable: unnamed action` (paid/external actions still require explicit human authorization).
- Target-wide or cross-target model eval sweeps.
