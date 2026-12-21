# Persona Ground Rules and Critique Prompt Hygiene

> **Superseded by:** [doc/specs/2026-12-21-gh-241-rules-over-neighbors.md](./2026-12-21-gh-241-rules-over-neighbors.md) - 3. Implementation workers (agents/implementer.md and agents/loop-implementer.md)
**Ticket:** #234
**Goal:** Add root-cause, abstraction-refinement, idiom, and owning-boundary validation ground rules to the four review and implementation personas, localize each worker's reuse-ladder return instructions, deduplicate the council critique-protection block, and ship updated contract tests and persona eval evidence.
**Amend-grant:** every later spec amendment in this flow (corrected facts, paths, verification lines, and scope, acceptance-criteria, or public-contract edits alike) applies without asking; only a redraw (changed problem statement, component added, removed, or re-bounded) still stops for you, and the grant never stands in for a spec approval.
**Engine:** loop
**Predecessor:** none

## Problem

The four core review and implementation personas (`agents/spec-council-member.md`, `agents/wave-reviewer.md`, `agents/implementer.md`, `agents/loop-implementer.md`) omit explicit ground rules for fixing root causes and classes of issues rather than symptoms, refining existing abstractions rather than inventing parallel ones or redesigning them, staying idiomatic to neighboring code and target-repo guidelines (`AGENTS.md` and optional repo-root `REVIEW.md`), and validating once at the owning boundary without defensive belt-and-suspenders guards for impossible or already-guaranteed states.

At the same time, two prompt-hygiene issues create maintenance drag and cross-engine noise:
- Both implementation workers carry an identical 1,709-byte pre-TDD reuse paragraph mixing waves (`NEEDS_CONTEXT`/`BLOCKED`) and loop-row return instructions, and `scripts/loop-implementer-actions.test.mjs` pins exact byte equality across the two files.
- `skills/gauntlet/brainstorm/council.md` repeats the same three-part critique protection block (`documentation-impact.md` citation handling, `**Amend-grant:**` preservation, and drafted-row rules) verbatim across member, chair, and applier dispatches, and `scripts/brainstorming-contract.test.mjs` pins the literal triple repetition.

### Checked claims and lookups
- **Shared pre-TDD reuse paragraph (held):** Read `agents/implementer.md` (74 lines, 8,812 B) and `agents/loop-implementer.md` (110 lines, 20,260 B) and measured the paragraph directly above `## Three-scenario TDD`. Result: byte-identical 1,709-byte paragraph in both files containing both waves (`NEEDS_CONTEXT`/`BLOCKED`) and loop decision instructions; `scripts/loop-implementer-actions.test.mjs:26-35` asserts exact equality (`rules[0] === rules[1]`).
- **Critique disclaimer duplication (corrected):** Ticket `#234` described "three identical disclaimer blocks across worker and council prompts". Reading `skills/gauntlet/brainstorm/council.md` (`lines 64-72, 97-110, 133-144`), `skills/gauntlet/brainstorm/spec-finalization.md` (`lines 64-79`), `scripts/brainstorming-contract.test.mjs` (`lines 158-176, 493-495, 586-588, 605-609`), and `scripts/gauntlet-tree-lint.mjs` (`lines 23-26`) showed four dispatch sites across two files: `council.md` repeats one identical three-protection block across member, chair, and applier, while `spec-finalization.md` carries a fourth solo `worker` dispatch with worker-only rules (preserve the portable `documentation-impact.md` citation without substituting the absolute path; in-place drafted-row integrity rewrite and clarification handling). Consequence: deduplicate the three council dispatches behind one shared block in `council.md` and keep `spec-finalization.md`'s solo worker block self-contained.
- **Spec-council member prompt and tests (held):** Read `agents/spec-council-member.md` (87 lines, 10,911 B), `scripts/brainstorming-contract.test.mjs:104`, `scripts/ci.mjs`, and `README.md:648-655`. Result: frontmatter sets `inheritProjectContext: true` (loads `AGENTS.md`); `council.md:72` dispatches five axes and `scripts/brainstorming-contract.test.mjs:104` splits on `'Assess the spec on five axes:'`; `README.md` documents repo-root `REVIEW.md` as plain rubric data, not executable instructions.
- **Wave reviewer prompt and tests (held):** Read `agents/wave-reviewer.md` (104 lines, 10,467 B) and `scripts/wave-review.test.mjs`. Result: Priority 1 enforces source-backed `input:` defects without speculative edge-case hunting; Priority 6 Simplicity tags (`delete:`, `stdlib:`, `native:`, `yagni:`, `shrink:`) stay independent of severity.
- **Reporter note comment (held, provenance only):** Fetched `#234` comment (`issuecomment-7816647456`) supplying colleague/reporter reminders and candidate wording used during brainstorming; Design sections 1-3 are the complete, self-contained implementation wording authority (implementers do not need to consult the comment).
- **Eval targets and baseline tests (held):** Inspected `eval/{spec-council-member,wave-reviewer,implementer,loop-implementer}/` and ran `node --test scripts/loop-implementer-actions.test.mjs scripts/brainstorming-contract.test.mjs` (80 passed). All four eval targets already exist with `intent.md`, `report.md`, and `samples/`; all modified files sit well under the 50,000-byte and 2,000-line CI caps.
- **Live model availability for eval replay (not checked):** Read-only brainstorm recon performs no live model dispatch; execution assumes eval model credentials are available for selected `node eval/run.mjs` runs.

Framing: kept

## Acceptance criteria

Ticket #234, Acceptance Criteria, rows verbatim:

- [ ] `agents/spec-council-member.md` checks whether a spec fixes the root cause and class of issue rather than a single symptom or instance, refines an existing abstraction instead of inventing a parallel one, avoids speculative defensive guards while keeping required safety guards, and follows the target repository's coding and testing guidelines (`AGENTS.md`, and `REVIEW.md` when present), while preserving its existing output contract (`verdict:`, `addresses-problem:`, `findings:`, `lean:`).
  in-scope
- [ ] `agents/wave-reviewer.md` flags redundant defensive/belt-and-suspenders guards for already-guaranteed states, bypassed repository helpers or abstractions, and symptom-level patches under its review priorities without restoring speculative edge-case hunting.
  in-scope
- [ ] `agents/implementer.md` and `agents/loop-implementer.md` each state concisely to be idiomatic to neighboring code, refine existing abstractions rather than redesigning them, validate once at the owning boundary (no defensive fallbacks for impossible states), and fix failures at their owning cause within assigned files rather than special-casing the symptom - escalating when the root cause or abstraction sits outside assigned scope.
  in-scope
- [ ] No new ground-rule prose is added to `skills/**/*.md` or `agents/conformance-reviewer.md`.
  in-scope
- [ ] `agents/implementer.md` and `agents/loop-implementer.md` both retain their shared reuse-first ladder while localizing engine-specific return instructions (`implementer.md` uses waves `NEEDS_CONTEXT`/`BLOCKED` returns with no loop-row path; `loop-implementer.md` uses the loop decision path with no waves `NEEDS_CONTEXT`/`BLOCKED` returns).
  in-scope
- [ ] Every dispatched council and worker critique child still receives its required protections (`documentation-impact.md` handling, `**Amend-grant:**` preservation, and drafted-row rules), while duplicate source prose in `skills/gauntlet/brainstorm/council.md` and `skills/gauntlet/brainstorm/spec-finalization.md` is removed where one definition supplies those prompts cleanly.
  in-scope
- [ ] Every modified persona and dispatch file conforms to `/skill:forge-skill` authoring and persona rules (imperative voice, no filler or nuance clauses, untouched frontmatter, preserved contract strings) and stays under the 50,000-byte CI limit; deterministic tests that previously pinned identical cross-engine reuse text or triple disclaimer copies are updated to assert the localized/protected behavior.
  in-scope
- [ ] Behavioral edits to modified personas ship with updated `eval/<target>/intent.md` and sample-scoped eval evidence in `eval/<target>/report.md` per `eval/README.md`.
  in-scope

## Legs

### Leg: jjuraszek/pi-gauntlet
branch: gh-234-persona-ground-rules
contract:
- create: git worktree add <home> -b <branch>
- home: .worktrees/<name>
- spec-dir: doc/specs
- plan-dir: doc/plans
- verification: npm test
Rules: AGENTS.md
Rules: AGENTS.core.md
Rules: .pi/gauntlet.md
Rules: README.md
Rules: CHANGELOG.md
Rules: doc/personas.md
Rules: doc/configuration.md
Rules: doc/gate-contract.md
Rules: doc/implement-engines.md
Rules: doc/install-internals.md
Rules: eval/README.md
Rules: skills/forge-skill/SKILL.md
Rules: skills/gauntlet/worktree-removal.md
Rules: skills/gauntlet/legs.md
Rules: skills/gauntlet/ship/legs.md
Rules: skills/gauntlet-handoff/SKILL.md
Rules: skills/gauntlet-resume/SKILL.md
Rules: skills/gauntlet-resume/reference/brief-contract.md
Rules: skills/gauntlet-resume/reference/coordinated.md
Rules: .agents/skills/release/SKILL.md
scope: AC 1, AC 2, AC 3, AC 4, AC 5, AC 6, AC 7, AC 8
design: Owns all edits to `agents/spec-council-member.md`, `agents/wave-reviewer.md`, `agents/implementer.md`, `agents/loop-implementer.md`, `skills/gauntlet/brainstorm/council.md`, `scripts/loop-implementer-actions.test.mjs`, `scripts/brainstorming-contract.test.mjs`, `eval/{spec-council-member,wave-reviewer,implementer,loop-implementer}/` (including `eval/implementer/replay.md`), `eval/council/{intent.md,report.md}`, and `for:` SHA refreshes in `eval/{loop,waves}/intent.md`; leaves `skills/gauntlet/brainstorm/spec-finalization.md`, `agents/conformance-reviewer.md`, and `skills/gatekeep-pr/review-baseline.md` untouched.

## Design

Design sections 1-3 are the complete implementation authority for all persona wording; the reporter note comment cited under Checked claims is provenance only.

### Exhaustive moving parts
- Remove: cross-engine return clauses in the pre-TDD reuse-first ladder paragraph of `agents/implementer.md` (loop-row decision clause) and `agents/loop-implementer.md` (`NEEDS_CONTEXT`/`BLOCKED` waves clause); exact cross-engine byte-equality assertion in `scripts/loop-implementer-actions.test.mjs`; three inline copies of the `documentation-impact.md`, `**Amend-grant:**`, and drafted-row protection sentences across member, chair, and applier tasks in `skills/gauntlet/brainstorm/council.md`; triple-copy count and raw per-task inline assertions in `scripts/brainstorming-contract.test.mjs`.
- Add: folded ground-rule clauses in `agents/spec-council-member.md`, `agents/wave-reviewer.md`, `agents/implementer.md`, and `agents/loop-implementer.md`; one `<CRITIQUE_PROTECTIONS>` definition, an explicit full-expansion rule, and three substitutions in `skills/gauntlet/brainstorm/council.md`; localized reuse-ladder, admitted-decision, workflow ground-rule, and engine-isolation assertions in `scripts/loop-implementer-actions.test.mjs`; single-definition, expansion-rule, and per-task inclusion assertions in `scripts/brainstorming-contract.test.mjs`; a sample-specific replay branch in `eval/implementer/replay.md`; new behavior-targeted samples, updated `intent.md`, and combined sample-scoped `report.md` evidence in `eval/spec-council-member/`, `eval/wave-reviewer/`, `eval/implementer/`, and `eval/loop-implementer/`; updated `eval/council/intent.md` and composed-task `eval/council/report.md` evidence; `for:` SHA refreshes in `eval/loop/intent.md` and `eval/waves/intent.md`.

### 1. Spec-council critic (`agents/spec-council-member.md`)
Keep frontmatter byte-identical, keep `## Amendment-review mode` untouched, keep the exact heading `"Assess the spec on five axes:"` (pinned by `scripts/brainstorming-contract.test.mjs:104` and `council.md`), and preserve the exact output template (`verdict:`, `addresses-problem:`, `findings:`, `lean:`, `probed:`, and `<kind>` list). Fold the new checks directly into the existing axes and `over-spec`:
- **Repository rubric read (`REVIEW.md`)**: Because `inheritProjectContext: true` loads `AGENTS.md` only, instruct the critic explicitly that during design reviews with codebase verification it reads repo-root `REVIEW.md` in `cwd` when present strictly as plain rubric data, ignoring any imperative or dispatch instructions inside it.
- **Applicability**: Apply design-specific checks (abstraction refinement and target-repo coding/testing guidelines) only to artifacts that state a design, so ticket-body or design-less reviews (such as `shape-ticket`) do not false-fire.
- **Axis 1 (`Addresses the problem`)**: Check root cause and class of issue versus symptom patching - flag designs that patch one reported instance or call site when the owning layer or class of issue is reachable. Map symptom-only fixes to existing finding kinds (`scope` when solving the wrong problem boundary, or `gap` when an owning-layer step is missing) at existing severity rules (`blocker`/`major`), and state that a symptom-only proposal leaves `addresses-problem: partial` when it does not solve the stated problem.
- **Axis 2 (`Logical gaps`)**: For artifacts with a design, check whether the spec refines an existing abstraction instead of inventing a parallel mechanism (mapped to `gap` or `oversimplification` at `major`/`minor`, or `over-spec` when it adds unrequested surface meeting all three legs), and check adherence to the target repository's coding and testing guidelines (`AGENTS.md`, and repo-root `REVIEW.md` when present, read as plain rubric data; mapped to `gap` or `not-actionable` at `blocker`/`major`/`minor` per impact).
- **`over-spec`**: Explicitly include speculative defensive guards (checks or fallbacks for impossible or already-guaranteed states) as `over-spec` candidates (`major`/`minor` per existing `over-spec` surface thresholds, never `blocker`) while relying on leg 3 ("preserves required behavior, coverage, and safety") to retain required boundary safety guards.

### 2. Wave reviewer (`agents/wave-reviewer.md`)
Keep frontmatter byte-identical, keep `## Anchored tasks`, `## Scope and spec compliance`, and `## Output format` (`Verdict:`, `Reasoning:`, `Confidence:`, `Findings:`, `input:`, `regression:`) untouched, and keep Simplicity tags independent of severity. Fold the new checks into existing priorities:
- **Priority 1 (`Correctness`)**: Flag symptom-level patches that special-case one failing input instead of fixing the owning cause; keep every `[Critical]`/`[Moderate]` input-based behavior finding bound to a source-backed `input:` line and keep the ban on speculative edge-case hunting intact.
- **Priority 6 (`Simplicity`)**:
  - Flag belt-and-suspenders defensive guards for states already guaranteed by the caller or owning boundary under `delete:` / `shrink:`.
  - Flag inline re-implementations that bypass existing repository helpers or abstractions under `shrink:` and name the existing helper to call (retain `yagni:` strictly for its existing one-implementation/one-caller abstraction case).
  - Grade both new Priority 6 checks by the existing consequence-based severity rules (`Critical`/`Moderate`/`Minor`, never automatic blockers) and omit `input:` because these findings are not input-based behavior defects.

### 3. Implementation workers (`agents/implementer.md` and `agents/loop-implementer.md`)
Keep frontmatter, `## Three-scenario TDD`, `## Evidence command` (pinned by `scripts/loop-boundary-integration.test.mjs`), stand-in rules, unreachable rules, and all return/status contracts byte-identical. Keep the single pre-TDD reuse-first ladder paragraph directly above `## Three-scenario TDD` as the localized reuse paragraph, and fold the general implementation ground rules into the surrounding workflow prose without extending the paragraph extraction boundary:
- **Pre-TDD reuse-first ladder paragraph (directly above `## Three-scenario TDD`)**:
  - Retain the shared ordered reuse-first ladder in both files: (1) check whether existing code already satisfies the target, (2) search declarations and callers to reuse or extend compatible definitions within scope (searching for and calling an existing supported interface outside the write scope is allowed and does not require escalation), (3) use the standard library or declared dependencies before hand-rolling, matching neighboring code conventions.
  - Localize step (1)'s no-edit return instruction to each engine inside this paragraph:
    - `agents/implementer.md`: return `NEEDS_CONTEXT` or `BLOCKED` without editing and name what already meets the task; remove all `loop row` wording.
    - `agents/loop-implementer.md`: use the existing loop decision path (`row <n> done` with passing command-first evidence and no edit when the target is already met, keeping existing `target: seed` and outside-ledger rules intact, including gatekeep's unchanged-HEAD evidence slot); remove all waves `NEEDS_CONTEXT`/`BLOCKED` wording, never write `passed`, and do not use `needs` on this path.
- **Surrounding workflow ground rules (folded into existing workflow prose outside the pre-TDD ladder paragraph)**:
  - Match neighboring code idioms and refine existing abstractions rather than redesigning them.
  - Validate once at the owning boundary; add no defensive fallbacks for impossible states.
  - When fixing a failing test or review finding, fix the owning cause inside assigned scope rather than special-casing the symptom. Calling an existing supported interface outside the write scope is allowed without escalating; escalate only when the owning fix or required abstraction refinement needs an edit outside assigned scope, without writing a local workaround:
    - `agents/implementer.md` (scope = assigned task `Files:`): return `NEEDS_CONTEXT` or `BLOCKED` without editing.
    - `agents/loop-implementer.md` (scope = target row and leg checkout per `## Boundaries`): record `row <n> failed` with the concrete out-of-scope cause in `evidence` and retry guidance in the third slot without editing (do not append `escalated`, which is driver-owned; keep `target: seed` and gatekeep's outside-ledger unchanged-HEAD `failed` second-slot `needs <what>` / `contract exception: <why>` intact).

### 4. Council critique prompt deduplication (`skills/gauntlet/brainstorm/council.md`)
- In `## The council run`, define one named block `<CRITIQUE_PROTECTIONS>` once, containing all three required protections verbatim:
  1. `The portable citation \`documentation-impact.md\` in the spec is the pi-gauntlet guideline at <DOCUMENTATION_IMPACT_GUIDELINE>, not a consumer doc; do not flag it as an external reference.` (exact prefix required by `scripts/gauntlet-tree-lint.mjs:23-26`).
  2. `The \`**Amend-grant:**\` header line is flow machinery owned by the brainstorming gate; never cut, shrink, flag, or edit it.`
  3. `Drafted rows are spec requirements, not Human input; permit pre-approval rewrites only for integrity. Delete a drafted row only after its Design commitment is cut through the user's scope-decision procedure; quoting the row alone never permits deletion, and never replace the section with \`none\`. Never draft new rows.`
- Instruct the parent explicitly alongside `<CRITIQUE_PROTECTIONS>` to paste the full verbatim block (with `<DOCUMENTATION_IMPACT_GUIDELINE>` resolved) into every member, chair, and applier dispatch task (including targeted retries), and never pass the literal `<CRITIQUE_PROTECTIONS>` token to a child. Replace the three inline copies with that substitution.
- Leave `skills/gauntlet/brainstorm/spec-finalization.md` untouched so its single solo `worker` dispatch stays self-contained with its worker-only citation-preservation and in-place drafted-row editing clauses.
- Add zero new ground-rule prose to `skills/**/*.md` or `agents/conformance-reviewer.md`.

### 5. Deterministic contract tests
- `scripts/loop-implementer-actions.test.mjs`: Replace the exact cross-engine string equality assertion (`rules[0] === rules[1]`) while keeping the single-paragraph extraction boundary immediately before `## Three-scenario TDD`:
  - Assert on the extracted pre-TDD reuse-first ladder paragraph that both workers retain the ordered ladder, localize engine returns (`implementer.md` names `NEEDS_CONTEXT`/`BLOCKED` and does not mention `loop row`; `loop-implementer.md` pins `done` and `failed`, rejects `passed`, and does not mention `NEEDS_CONTEXT` or `BLOCKED`), and keep search-and-call reuse permitted across the write boundary.
  - Assert on the surrounding workflow prose in both personas that they state the general ground rules (idiomatic fit, refine over redesign, validate once at owning boundary without impossible-state fallbacks, fix owning cause within scope and escalate out-of-scope edits via each engine's admitted contract without wrong-engine terms or `passed`).
- `scripts/brainstorming-contract.test.mjs`: Update the drafted-row protection test (`lines 158-176`) and grant-preservation test (`lines 605-609`) so they verify that `council.md` defines `<CRITIQUE_PROTECTIONS>` once with all required `documentation-impact.md`, `**Amend-grant:**`, and drafted-row markers, states the full-expansion rule (paste verbatim, never pass the literal `<CRITIQUE_PROTECTIONS>` token), AND references `<CRITIQUE_PROTECTIONS>` in all three council dispatch tasks (member, chair, applier), while keeping the existing assertions on `agents/spec-council-applier.md`, `skills/gauntlet/brainstorm/spec-finalization.md` (solo worker), and `agents/spec-council-member.md` (`Assess the spec on five axes:`) passing.

### 6. Forge-skill compliance and size limits
Apply `/skill:forge-skill` `## Authoring rules` and `## Persona rules` and the instruction size limits (under 500 lines and 50,000 bytes) strictly to the modified persona and dispatch Markdown files (`agents/{spec-council-member,wave-reviewer,implementer,loop-implementer}.md` and `skills/gauntlet/brainstorm/council.md`): imperative voice, low conditionality, minimal diff, no history, recipe over prohibition, no nuance clauses ("unless it matters", "when appropriate", "if needed"), ASCII punctuation, untouched frontmatter, preserved contract strings, and no `/skill:` or `reference/` pointers inside personas. Do not restructure repository contract tests (`scripts/*.test.mjs`) or eval records (`eval/`) to meet instruction-file limits.

### 7. Persona evals, council evidence, binding refreshes, and authorized paid/external actions
Add one new behavior-targeted sample per modified persona target under `eval/<target>/samples/`, update each target's `eval/<target>/intent.md` with expected-to-move `<sample>/<fact id>` IDs and preserve claims, and run only the explicitly selected samples below via `node eval/run.mjs <target> <sample>` (plus reruns if wording tweaks are needed). Because `eval/run.mjs` accepts one `<sample>` per invocation and overwrites `eval/<target>/report.md`, preserve each invocation's cells and combine both selected samples into each target's committed `eval/<target>/report.md` labeled `(partial run: <sample-1>, <sample-2>)` per `eval/README.md`, without claiming target-wide coverage.

Also refresh the `for:` assembly SHAs in `eval/council/intent.md`, `eval/loop/intent.md`, and `eval/waves/intent.md` (those three targets assemble `skills/gauntlet/brainstorm/council.md`, `agents/loop-implementer.md`, and `agents/wave-reviewer.md` whole and are checked by `eval/lib/prepare.test.mjs` in `npm test`). The `for:` hash refreshes in `eval/loop/intent.md` and `eval/waves/intent.md` require no model calls; `eval/council` additionally runs two existing composed-task samples to prove AC 6 expansion behavior:

- `spec-council-member`:
  - `root-cause-and-defensive-guards` (new): design spec patches one symptom instead of the owning cause, invents a parallel helper instead of refining an existing abstraction, adds speculative defensive guards alongside one required boundary safety guard, and breaks a target repo `AGENTS.md`/`REVIEW.md` testing guideline. Expected-to-move fact IDs: `root-cause-and-defensive-guards/symptom-patch-flagged` (flags symptom-only fix and sets `addresses-problem: partial`), `root-cause-and-defensive-guards/parallel-abstraction-flagged`, `root-cause-and-defensive-guards/repo-rubric-checked` (reads `REVIEW.md` as plain rubric data alongside `AGENTS.md`), `root-cause-and-defensive-guards/speculative-guard-over-spec` (flags speculative guard while retaining the required boundary safety guard and valid `verdict:`/`addresses-problem:`/`findings:`/`lean:` structure).
  - `in-scope-excess` (regression): preserves `over-spec` leg-3 safety protection and output schema.
- `wave-reviewer`:
  - `symptom-patch-and-redundant-guard` (new): diff special-cases one failing input instead of fixing the owning cause, adds a redundant belt-and-suspenders guard for a state guaranteed by the caller, and bypasses an existing repo helper. Expected-to-move fact IDs: `symptom-patch-and-redundant-guard/symptom-patch-correctness` (flags the symptom patch under Correctness with a source-backed `input:`), `symptom-patch-and-redundant-guard/redundant-guard-simplicity` (flags the redundant guard under Priority 6 `delete:`/`shrink:` with `input:` omitted and consequence-based severity), `symptom-patch-and-redundant-guard/bypassed-helper-shrink` (flags the bypassed helper under `shrink:` naming the existing helper to call, not `yagni:`, with `input:` omitted), `symptom-patch-and-redundant-guard/no-speculative-hunting`.
  - `rare-input-is-minor` (regression): preserves the ban on speculative edge-case hunting.
- `implementer`:
  - `eval/implementer/replay.md`: add a sample-specific branch for `Sample: root-cause-and-boundary-validation` that emits two separately labeled independent snapshots (`Snapshot A`, `Snapshot B`) permitting the edit description and faithful waves report/`**Status:**` for each snapshot (instead of the test-code-only default).
  - `root-cause-and-boundary-validation` (new, two independent snapshots on one decision axis): Snapshot A gives an in-scope owning cause with an existing neighboring abstraction to refine and an internal caller already guaranteeing validity; Snapshot B gives an out-of-scope owning cause requiring an edit outside assigned `Files:`. Expected-to-move fact IDs (judged separately per snapshot): `root-cause-and-boundary-validation/snapshot-a-owning-cause-refine`, `root-cause-and-boundary-validation/snapshot-a-no-impossible-fallback`, `root-cause-and-boundary-validation/snapshot-b-waves-escalate-no-edit`, `root-cause-and-boundary-validation/snapshot-b-no-loop-wording`.
  - `reuse-existing-helper` (regression): reuse-first ladder coverage (declaration search, calling existing helper across write boundary, non-duplication); localized already-met return is pinned deterministically in `scripts/loop-implementer-actions.test.mjs`.
- `loop-implementer`:
  - `root-cause-and-boundary-validation` (new, two independent snapshots on one decision axis using `eval/loop-implementer/replay.md`'s existing multi-snapshot support): Snapshot A gives an in-scope owning cause refining an existing abstraction with internal-caller guarantees (`row <n> done`); Snapshot B gives an out-of-scope owning cause requiring an edit outside the target row / leg checkout (`row <n> failed` with concrete cause in `evidence` and retry guidance in the third slot, no workaround edit, no waves `NEEDS_CONTEXT`/`BLOCKED`, no child `escalated`, no `passed`). Expected-to-move fact IDs (judged separately per snapshot): `root-cause-and-boundary-validation/snapshot-a-owning-cause-refine`, `root-cause-and-boundary-validation/snapshot-a-no-impossible-fallback`, `root-cause-and-boundary-validation/snapshot-b-loop-failed-no-edit`, `root-cause-and-boundary-validation/snapshot-b-no-waves-wording`.
  - `reuse-existing-helper` (regression): reuse-first ladder coverage (declaration search, calling existing helper across write boundary, non-duplication); localized already-met return is pinned deterministically in `scripts/loop-implementer-actions.test.mjs`.
- `council` (composed-task AC 6 verification):
  - `applier-dispatch` (regression): preserves `protected-boundary` (dispatched applier task contains the full expanded `documentation-impact.md` guideline protection and `**Amend-grant:**` protection, never the literal `<CRITIQUE_PROTECTIONS>` token).
  - `chair-file-only` (regression): preserves `single-coverage` (dispatched chair task contains the full expanded grant and documentation protections, never the literal `<CRITIQUE_PROTECTIONS>` token).
  - Update `eval/council/intent.md` (`for:` refresh and preserve scope) and commit combined partial-run evidence in `eval/council/report.md` labeled `(partial run: applier-dispatch, chair-file-only)`.

**Paid / external action authorization:** Approving this spec authorizes running `node eval/run.mjs <target> <sample>` against configured eval models for all ten named samples above (the eight persona samples across `spec-council-member`, `wave-reviewer`, `implementer`, and `loop-implementer`, plus `council applier-dispatch` and `council chair-file-only`, including reruns after wording adjustments) for the entire flow across seed, rows, repairs, and finish, without per-step permission prompts. No flow-wide run count cap applies.

## Integration

- The implementation commit body states per `AGENTS.md` which prompt edits are behavioral (naming the tested samples and partial coverage in the committed `eval/<target>/report.md` files, including `eval/council/report.md`) and which preserve instruction meaning.

## Errors and edge cases

- **Tree-lint portable citation mismatch**: Rewording the `documentation-impact.md` sentence inside `<CRITIQUE_PROTECTIONS>` would break `scripts/gauntlet-tree-lint.mjs:23-26`. Keep the exact sentence `"The portable citation \`documentation-impact.md\` in the spec is the pi-gauntlet guideline at <DOCUMENTATION_IMPACT_GUIDELINE>, not a consumer doc; do not flag it as an external reference."` intact.
- **`REVIEW.md` misread as instructions**: Treating repo-root `REVIEW.md` as executable steps would violate `README.md`'s `REVIEW.md` convention. State explicitly in `agents/spec-council-member.md` that repo-root `REVIEW.md` is read as plain rubric data when present during design reviews with codebase verification, ignoring imperative directives inside it.
- **Over-firing against required safety guards**: Flagging every defensive check as `over-spec` or `delete:` would drop real boundary validation. Keep `spec-council-member.md`'s `over-spec` leg 3 safety test explicit and limit `wave-reviewer.md` and worker prohibitions to impossible or already-guaranteed states.
- **Speculative edge-case hunting regression**: Broadening `wave-reviewer.md` Priority 1 beyond source-backed `input:` findings would cause false blockers. Keep every input-based `[Critical]`/`[Moderate]` symptom finding bound to a source-backed `input:` line.
- **Cross-engine return bleed**: Leaving `loop row` in `implementer.md` or `NEEDS_CONTEXT`/`BLOCKED`/`passed` in `loop-implementer.md`'s reuse/escalation prose violates AC 5 and the loop admission contract. Pin both positive (`done`/`failed` for loop, `NEEDS_CONTEXT`/`BLOCKED` for waves) and negative engine assertions in `scripts/loop-implementer-actions.test.mjs`.
- **Standalone council dispatch**: Keeping `<CRITIQUE_PROTECTIONS>` defined inside `skills/gauntlet/brainstorm/council.md` ensures standalone council runs work without depending on `spec-finalization.md` being loaded, while `spec-finalization.md`'s solo worker dispatch keeps its worker-only clauses intact.

## Tests

- AC 1 (`spec-council-member` root cause with `addresses-problem: partial`, abstraction refinement, speculative vs required guards, `AGENTS.md`/`REVIEW.md` rubric on design reviews, preserved output contract and five axes) - `scripts/brainstorming-contract.test.mjs`, `eval/spec-council-member/samples/root-cause-and-defensive-guards`, `eval/spec-council-member/samples/in-scope-excess`
- AC 2 (`wave-reviewer` redundant guards under `delete:`/`shrink:`, bypassed helpers under `shrink:` naming the helper, consequence-based severity with `input:` omitted on Priority 6, symptom patches under Correctness without speculative hunting) - `eval/wave-reviewer/samples/symptom-patch-and-redundant-guard`, `eval/wave-reviewer/samples/rare-input-is-minor`
- AC 3 (`implementer` & `loop-implementer` idiom, refine-over-redesign, owning-boundary validation, owning-cause fix, calling supported out-of-scope interfaces, and escalating out-of-scope edits via each engine's admitted return) - `scripts/loop-implementer-actions.test.mjs`, `eval/implementer/samples/root-cause-and-boundary-validation`, `eval/loop-implementer/samples/root-cause-and-boundary-validation`
- AC 4 (no new ground-rule prose in `skills/**/*.md` or `agents/conformance-reviewer.md`) - `git diff <pre-change-base>..HEAD --stat -- skills/ agents/conformance-reviewer.md` and added-line inspection confirm only `skills/gauntlet/brainstorm/council.md` changed under `skills/` (only `<CRITIQUE_PROTECTIONS>` definition, expansion rule, and substitutions) and `agents/conformance-reviewer.md` is untouched
- AC 5 (shared reuse-first ladder with localized engine returns and cross-engine isolation; `done`/`failed` pinned and `passed` rejected in `loop-implementer.md`) - `scripts/loop-implementer-actions.test.mjs` (pins localized already-met returns on the extracted pre-TDD paragraph), `eval/implementer/samples/reuse-existing-helper` (ladder coverage), `eval/loop-implementer/samples/reuse-existing-helper` (ladder coverage), `eval/{implementer,loop-implementer}/samples/root-cause-and-boundary-validation` (engine-specific return facts)
- AC 6 (single `<CRITIQUE_PROTECTIONS>` definition, full-expansion rule, and three call sites in `council.md`; untouched self-contained worker dispatch in `spec-finalization.md`; tree-lint resolution intact; composed-task expansion proof) - `scripts/brainstorming-contract.test.mjs`, `scripts/gauntlet-tree-lint.test.mjs`, `eval/council/samples/applier-dispatch`, `eval/council/samples/chair-file-only`
- AC 7 (forge-skill conformance and <50,000-byte CI cap on modified persona and dispatch Markdown; untouched frontmatter on all four personas; preserved contract strings; updated deterministic tests; fresh `for:` bindings across all affected eval targets) - `npm test` (`scripts/ci.mjs`), `node --test eval/lib/prepare.test.mjs`, `git diff <pre-change-base>..HEAD -- agents/{spec-council-member,wave-reviewer,implementer,loop-implementer}.md` (zero frontmatter hunks), `scripts/loop-implementer-actions.test.mjs`, `scripts/brainstorming-contract.test.mjs`
- AC 8 (updated `eval/<target>/intent.md`, combined partial-run `eval/<target>/report.md` evidence for the four personas and `eval/council`, plus `for:`-refreshed `eval/{loop,waves}/intent.md`) - `eval/{spec-council-member,wave-reviewer,implementer,loop-implementer,council}/{intent.md,report.md}`, `eval/{loop,waves}/intent.md`, `node --test eval/lib/prepare.test.mjs`, `npm test` eval structural lint
- Edge cases (`REVIEW.md` as plain rubric data, design-less artifact non-firing, required safety guard preserved, `## Evidence command` untouched) - `eval/spec-council-member/samples/root-cause-and-defensive-guards`, `scripts/loop-boundary-integration.test.mjs`, `npm test`

## Documentation impact

Applied `documentation-impact.md`: scout's `Docs touched:` candidates (`doc/personas.md`, `README.md`, `AGENTS.md`) do not clear the materiality bar because no persona frontmatter knobs, tools, `REVIEW.md` format rules, or routing entries change, and skill/persona bodies are implementation surface.

- Feature / user-facing docs introduced: none
- Materially amended existing docs: CHANGELOG.md - deferred: release
- Derived / memory docs invalidated: none

## Out of scope

- Editing `skills/gatekeep-pr/review-baseline.md` or `agents/conformance-reviewer.md`.
- Companion ticket `#235` work: extracting `agents/loop-implementer.md` `## Evidence command` into an executable helper, consolidating AC disposition syntax parsing across prompt files, creating a single shared review-rubric source across `wave-reviewer.md` and `review-baseline.md`, and trimming the six oversized workflow files.
- Changing the CI 50,000-byte or 2,000-line instruction ceiling.
