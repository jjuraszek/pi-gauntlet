# Deliverable Conformance Check

Tests passing proves the code runs. It does **not** prove the code does what was
asked. This check confronts deliverables (code **and** docs) against the
requirements. Docs named in a spec's "Documentation impact" section - any of
the three classes (introduced, materially amended, derived/memory invalidated) -
are origin requirements the same as code: a missing or drifted doc from that
section is a conformance gap, not a code-review nit. See
`documentation-impact.md` for what that section
contains and how its entries are scoped.

## Why this is distinct from code review

Work flows `prompt/spec → plan → code/doc`. Each hop is lossy: the plan can
drop or reinterpret a requirement, and code can drift from the plan. Reviewing
**plan vs code** (what `requesting-review.md` does) is *single-step*
verification — it confirms the last hop, but inherits any drift the plan already
introduced.

This check is the **closing loop**: confront the final outcome (code + doc)
against the *origin* (spec + original prompt), skipping the plan. It catches
requirements lost anywhere in the chain, not just in the last step. Run it even
when plan-vs-code review passed clean — they measure different things against
different reference points.

## Unified verify closure and entry points

Every post-implement verify caller enters here:

| Entry point | R0 reviewers dispatched | Delta reviewers | Previous report / HEAD source | Fallback when pair unavailable |
|---|---|---|---|---|
| Normal verify (`implement/loop/loop.md`, `implement/waves/waves.md`, `verify/verify.md`) | `conformance-reviewer` + whole-diff `wave-reviewer` | Bounded `conformance-reviewer` `Re-audit:`; `wave-reviewer` `## Fix delta` only when code commits landed since `previous-code-review-head` | R0 reports paired with `r0-head`, advancing per completed audit | Fresh R0 baseline |
| Ad-hoc ship (`ship/ship.md` Step 3.5, no prior closure) | Owner-dispatched R0 (`conformance-reviewer` + whole-diff `wave-reviewer`) | Same as normal verify | R0 reports paired with `r0-head` | Fresh R0 baseline |
| Ship Step 3.5 closure freshness | Reuse existing closure when fresh; dispatch fresh R0 when stale (HEAD moved past closure/mark) | Same as normal verify when refreshed | Fresh closure or refreshed R0 pair | Fresh R0 baseline |
| Finish-time `fix-now` (`ship/disposition-protocol.md` step 4) / verify resume (`../gauntlet-resume/reference/restore-loop.md`) | None when stored `(report, reviewed HEAD)` pair exists | Repair + bounded delta against stored `(report, reviewed HEAD)` pair | Stored `(report, reviewed HEAD)` pair | Obtain fresh whole-diff R0 baseline (never pair an unrelated report with R0) |

## Parallel R0 audit (primary path)

After step-1 verification passes and any applicable happy-path run finishes, recover any matching `pending` [stale-spec run record](stale-specs.md#run-record) (leave new stale-spec checks to closure emission). Capture `r0-head = HEAD`, `audited-base = HEAD`, `previous-code-review-head = HEAD`, the run branch, and the full starting SHA of the whole-deliverable diff as `diff-base`. Retain them through the repair loop; capture a new entry HEAD for finish-time `fix-now`, and never reconstruct boundaries from commit subjects.

Dispatch two fresh-context read-only reviewers in parallel in one `subagent({ async: false, tasks: [...] })` batch (sequentially on harnesses without parallel dispatch), keeping conformance and code quality in separate personas:

1. **`conformance-reviewer`** (`cwd` = worktree): pass the spec path, verbatim original prompt, full diff (code + docs), `AC definition: <absolute path>` resolved from [the acceptance criterion definition](../shape-ticket/reference/ac-classes.md) relative to this installed file, optional happy-path summary (`Happy path: <abs path to $HP_DIR/summary.txt> (<outcome>)`, omitted when no run happened or on ad-hoc `ship/ship.md`), and optional validated `Stale-spec marks: <sha>`. Get `model` from `gauntlet_setting({ key: "closureReview" }).model` (stop and report if `gauntlet_setting` is unavailable; omit `model:` when `undefined` to inherit the parent's model; `thinking` stays frontmatter-pinned at `xhigh`).
2. **`wave-reviewer`** (`cwd` = worktree, no `model:` override): pass the whole-diff payload from [wave-reviewer.md](wave-reviewer.md) with `SCOPED_TEST_COMMANDS: none`, `BASE_SHA` = `diff-base`, and `HEAD_SHA` = `HEAD`.

Format each R0 and delta task with `Spec: <absolute spec path>` and `Review range: <base>..<head>` on separate lines. Use full SHAs: `diff-base` to `r0-head` for R0, then the reviewer's delta base to the integrated HEAD. Label the delta's repaired IDs `Repaired findings: <comma-separated Gn or Fn IDs, or none>`; omit carried gaps and amend-only changes from that line. In each conformance task put the verbatim prompt between `Original prompt:` and `End original prompt` lines.

Before every reviewer dispatch, read the conformance worktree's [stale-spec run record](stale-specs.md#run-record). For a record matching the run spec with `outcome: marked <sha>`, check `git -C "<conformance-worktree>" rev-list <audit-diff-base>..<audit-tip>` using this dispatch's actual diff base and committed tip. For an included mark commit, run the installed mark writer's `check` as in the freshness rule below with `--base <checked> --commit <sha>`. Pass `Stale-spec marks: <sha>` only on exit 0; otherwise omit the task line and audit the marks as any other change.

**Partial-batch retry.** If one reviewer in a parallel or delta batch fails (unreachable model or malformed output/certificate), preserve the good report for the same HEAD and retry only the failed reviewer once (on an unreachable model, pass the main loop's own string from `$PI_PROVIDER`/`$PI_MODEL`, since the phase-tracker guard blocks an omitted `model:` when `closureReview.model` is set). If the retry also fails, stop at `verify/step-6` before selecting any repairs.

**Terminal `REJECT` check.** Check `wave-reviewer`'s verdict before applying any amends or entering repair. If `wave-reviewer` returns `REJECT` (at R0 or delta review), do not auto-apply amends or enter auto-repair; keep `verify` active and stop at `verify/step-6` quoting the `REJECT` finding and cited hunk.

Apply [receiving-review.md](receiving-review.md)'s verify-before-acting stance to `wave-reviewer`'s findings against the diff, dropping disproved claims with cited hunks. Seed `whole-diff minors:` from R0 `Minor` lines. On clean R0 acceptance (no `fix` gaps, no surviving `Critical`/`Moderate` findings, no pending amends), close any waves plan-task indices reopened by step-1 verification repairs. Self-checking in the main session is the fallback when delegation is unavailable.

## Source of truth (priority order)

| Order | Source | Why |
|---|---|---|
| 1 | The written spec (`doc/specs/…`) | Canonical. Brainstorm already fetched the ticket, reconciled its ACs, recorded deviations here. |
| 1 | The spec's `## Acceptance criteria` section | Same priority as the spec body. The ticket's AC rows verbatim with dispositions; `in-scope` criteria are requirements, `deviates:`/`deferred:`/`elsewhere:` rows are recorded drift - read per the `conformance-reviewer` persona. |
| 2 | Original prompt | Catches inline requirements never folded into the spec. |
| 3 | Re-fetch the ticket | **Fallback only**, when no spec exists. Skip when a spec exists — the live ticket may have drifted. |

Project's issue-tracker skill (for the fallback) is named in the gauntlet overrides file (see Project overrides in `verify/verify.md`).

## Drift = red flag

Spec vs prompt/ticket disagree → **STOP and reconcile**, do not absorb silently.

- Intentional, recorded deviation → spec wins (it was review-gated).
- Unrecorded divergence → spec silently dropped/altered a requirement = conformance
  failure. Fix spec or code, re-verify. No completion claim over unreconciled drift.

## Coverage rule

Default: **1 requirement source = 1 spec = code covering every requirement.**
The requirement source is whatever sits at the top of the priority table — a
ticket if there is one, otherwise the spec + original prompt. No ticket is fine;
spec + prompt is a first-class source, not a degraded one. "Every requirement" =
explicit acceptance criteria / spec clauses **+** quotable notes (written
sentences in the ticket body, comments, or inline in the prompt - quotable
verbatim, never derived inferences). Source and solution must end in sync.

Multi-spec effort → allowed **only if the spec explicitly says** it covers a
defined subset and names the deferred requirements. Silent partial coverage = failure.

## When the check finds gaps

The reviewer **proposes, it does not dispose.** It emits structured gap blocks
(see `../../agents/conformance-reviewer.md`); the orchestrator (the main session running
the verify gate) drives disposition, fixes, and re-audit. The reviewer never edits,
dispatches, or re-audits itself.

### Disposition — verdict-then-`recommended` partition, no menu

Render the enumerated gap list — each as `Gn [VERDICT] origin — remediation
(recommended: fix|accept|rescope)` — then partition and act, in this exact order.
No prompt, no menu: this partition is deterministic and exhaustive.

1. **Verdict `CONFORMS`** (no gaps) with zero surviving `Critical`/`Moderate` code findings and a passing engine check at integrated HEAD - record the verdict in the completion summary's closure section and proceed. No loop.
2. **Unnamed external-action guard** - before applying any amend or dispatching any repair, if any gap or code finding first proposes authorizing an unnamed paid/external action or cutting a requirement because of one, route to the explicit name-or-cut decision (`SKILL.md`, `implement/loop/unreachable-returns.md`); `**Amend-grant:**` authorizes neither choice.
3. **No-recommendation preflight** - if a concern cannot name an executable recommendation (`recommended: none`), route it to `verify/step-6` quoting the missing prerequisite.
4. **Every gap** (`PARTIAL`/`MISSING`/`DRIFTED`/`UNAUTHORIZED` alike - an `UNAUTHORIZED` gap follows its `recommended` value like any other):
   - `recommended: accept` or `recommended: rescope` - classify every candidate through [amendment-surface.md](amendment-surface.md#pre-grant-eligibility)'s single-home pre-grant eligibility rule (protected redraws route through `SKILL.md` redraw and are never auto-applied), then re-read `**Amend-grant:**` via `amendment-surface.md` (stop immediately quoting the offending line(s) on a malformed header):
     - **Standing amend permission active:** apply eligible amend-class items inside verify via `amendment-surface.md` Section 5 in one `granted` batch commit before any `worktree: true` dispatch (ratify eligible user-visible `UNAUTHORIZED` additions in an existing `## Design` scope clause, apply evidence-backed drafted-AC integrity corrections in place, and record `rescope` as a disposition-only `deviates:` mark or explicit `## Design` narrowing without deleting AC rows). Print `amended the spec: <title> - <what>` per applied item so `ship/ship.md` Step 4 surfaces them in `What the run decided on its own` without triggering `ship/carried-open`. Reconcile the loop ledger or plan per Section 5 and route any reopened row or task to the owning engine to repair, rerun gates/verification, and close before re-audit. Permit at most one consecutive amend-only batch and its verification; if that re-audit requires another amend-only batch, stop at `verify/step-6` naming the unresolved clause and reason (reset this counter only after a verified code repair wave).
     - **No standing amend permission (`none` or budget-only / `--amends-stop`):** carry `accept` and `rescope` gaps **OPEN** to `ship/carried-open` without editing the spec in verify.
   - `recommended: fix` - enter the unified repair loop below, **unless a declared fix-loop precondition is unavailable** (`maxFixRounds: 0`, or no eligible named-branch worktree), in which case carry the gap **OPEN** to `ship/carried-open` when no blocking code findings or failing checks exist. When surviving `Critical`/`Moderate` `Fn` findings or a failing engine check cannot be repaired because preconditions fail, do not manufacture a conformance gap or declare closure - stop at `verify/step-6` naming the blocking findings/failure and missing prerequisite. Code-review repair waves draw from `maxFixRounds` (including `maxFixRounds: 0` audit-only mode). This is the authoritative statement of the precondition-unavailable carry-OPEN rule; the fix-loop precondition, the `maxFixRounds: 0` note, the availability table, and the closure section below all reference it.
5. **Cross-report reconciliation** - after any granted spec amends commit, reconcile both reports against the amended contract before repair dispatch. Retire code-review findings invalidated or superseded by a granted amend (recording the reason and commit/clause) so a repair worker never undoes a `granted` decision. Deduplicate defects reported by both `conformance-reviewer` and `wave-reviewer` so each surviving defect is repaired once while retaining its linked `Gn` gap ID for tracker and revert-index accounting.

So under an active `**Amend-grant:**` with cap > 0 and an eligible named-branch worktree, eligible `accept`/`rescope` gaps settle in verify and surviving `fix` gaps plus blocking `Fn` findings auto-run without triggering `ship/carried-open`; without amend permission (`none` or `--amends-stop`), `accept`/`rescope` gaps carry OPEN while repairs run. Record every gap's outcome (`CONFORMS`-closed or carried OPEN) in the `## Closure / conformance` block (schema below).

**Re-partition after every re-audit.** A re-audit can introduce `Gn+1` or flip a carried gap's `recommended`. Re-run steps 1-5 above over the **full current open-gap and code-finding set** each time reviewers return - never reuse a stale partition from an earlier round.

### Ledger subjects

Treat a `# Ledger - loop engine` subject as the loop path, never the ad-hoc no-plan path. Read `implement/loop/loop.md`'s `## Gate set` at its absolute skill path and apply it at every test site below, including its missing-`checks:` stop, owning-checkout routing, fail-fast execution and `LOG_DIR` redirection. Reuse the executing skill's session `LOG_DIR`; on a resumed session mint it once at the first gate-set site. Keep the plan and ad-hoc rules below unchanged for non-ledger subjects.

For a ledger repair task (conformance gap, code-review finding, or failing verification command), pass the failing command, its checkout, exit code and log path, never pasted output. The child reads the log to derive the files to touch; the driver does not read it. Feed that single gate failure into the repair loop below.

### Fix loop - SDD wave-loop mirror, per round

Mirrors `implement/waves/waves.md`'s wave loop and reuses its
`plan_tracker` progress surface. Runs entirely inside the gate — it invokes
**no** phase-transition `phase_tracker` calls (`start`/`complete`/`skip`/`reset`
- `phase_tracker({ phase: "implement" })` errors while verify is `in_progress`;
the only `phase_tracker` call inside the loop is the cap grant
`grant_fix_rounds` in step 6) and does **not** enter SDD's phase machinery.
Only the fan-out/integrate/review shape and `plan_tracker` are reused. Every execution dispatch is foreground with top-level `async: false`, including retries and prose-described dispatches; an unexpected async handle is a configuration failure: stop and report, never poll or relaunch. `forceTopLevelAsync` is incompatible; see [pi-cohort dispatch configuration](https://github.com/jjuraszek/pi-cohort/blob/main/doc/configuration.md).

**Precondition — worktree required.** The loop needs a worktree HEAD to branch
fixes from. On the ad-hoc `ship/ship.md` paths that run in a
normal repo (`GIT_DIR == GIT_COMMON`) or detached HEAD, there is no such HEAD:
skip this loop and carry every `fix` gap OPEN per the precondition-unavailable
carry-OPEN rule in the partition step above, resolving it at finish via the
canonical Disposition catalog and availability table below. `fix-now` is
unavailable there; any other disposition is offered only when its table
prerequisites hold.

Read [commit-message.md](commit-message.md) before the first fix wave. Resolve its absolute path and the spec's bound ticket once; pass `wording: <absolute path>` and `ticket: <reference or none>` to every implementer, including retries and code-review or verification repairs. Retain the captured `r0-head` through every round.

Before granting or dispatching any proposed spec edit, regardless of recommendation, apply the [protected-redraw rule](amendment-surface.md#pre-grant-eligibility). Route a protected edit to redraw without dispatching its repair.

The repair set consists of surviving `recommended: fix` conformance gaps, surviving `wave-reviewer` `Critical`/`Moderate` `Fn` findings, and any failing engine verification check from a prior repair wave.

Per wave (one counted round, including retries):

1. **Synchronize only the gap tasks selected in step 2** - append only a genuinely new `Gn` gap entering remediation, named `Gn: <gap origin clause verbatim, truncated>`; never `init`. Reuse existing `Gn:` indices even if origin wording changes; carried-OPEN gaps add nothing. Mark each remediated `Gn` index `in_progress` in increasing index order before dispatch. Code-review `Fn` findings and verification failures ride without new tracker tasks (in waves mode, reopen owning plan-task indices per `implement/waves/waves.md` and close them once the relevant delta check accepts, closing any pre-R0 step-1 verification repair indices at that acceptance if not already closed on clean R0).
2. **Fix wave (serial certificate groups)** - select pending items from the repair set (at finish-time `fix-now` entry, use only the [concern-scoped fix projection](#concern-scoped-fix-projection) under each selected parent `Gn`). Strictly follow [requesting-review.md](requesting-review.md)'s `## Fix fan-out` grammar: never merge or co-schedule groups from different `Parallel-safe:` lines; execute `Gn` certificate groups and `Fn` certificate groups serially within this single repair loop, counting each repair wave toward `maxFixRounds`. Within the active certificate group, take each pending item unless it `conflicts` with one selected for this wave (ignore `disjoint`) and hold conflicting items for the next wave. Run step 1 for selected `Gn` gaps before dispatch. Dispatch **one** foreground call - `subagent({ context: "fresh", async: false, tasks: [...] })` - with one `implementer` task per selected item (`worktree: true`, `cwd` = the conformance worktree, task = repair request verbatim with its `touched-files` as the ownership boundary; a single item is a one-task `tasks` call). Have each implementer re-locate cited evidence if earlier edits moved it; if an earlier integrated change already satisfies the request, name it instead of making an empty commit. For an `UNAUTHORIZED` `fix` gap whose `evidence` opens with `spec "<section>" - "<clause>" (over-spec)`, add the spec path to `touched-files` so the implementer deletes surface and clause together. Add `SCOPED_TEST_COMMANDS`: for a ledger, the complete gate set with owning checkouts (remapping the child's repaired leg to its isolated worktree and `LOG_DIR` from `mktemp -d "$SCRATCH/gates.XXXXXX"` after resolving `SCRATCH` through [scratch folder](return-file.md#scratch-folder)); otherwise gap-relevant plan-declared commands or `none` (ad-hoc: canonical test command).
3. **Integrate** serially via `git -C "<conformance-worktree>" apply` onto worktree HEAD, one patch at a time. Compose each message through `commit-message.md`'s unified `Verify repair commit` row. Record each integrated conformance gap's full SHA under its `Gn` in `auto-applied fix commits` (`Gn: SHA`); keep code-review-only and verification-only repair commits outside that revert index. On textual conflict or failed agent, integrate successes and mark a retry due for the failed task (route a cited spec defect through `amendment-surface.md`; treat `BLOCKED`/`NEEDS_CONTEXT` as a failed agent). Dispatch each due retry as its own one-task `tasks` wave in fresh context and count it against `maxFixRounds`.
4. **Engine verification (single mandatory integrated-HEAD check)** - whenever code commits landed since the last passing verification, run the engine's verification command on integrated HEAD: complete gate set per Ledger subjects for a ledger; full plan verification set as `(cd "<conformance-worktree>" && <command>)` for waves; canonical test command for ad-hoc. A passing engine check at integrated HEAD is required before closure regardless of reviewer verdicts. If verification fails, feed the failing check into step 2's bounded repair loop (or stop at `verify/step-6` if unrepairable). When rounds remain under the cap and pending repair requests exist, return to step 2; otherwise proceed to step 5.
5. **Bounded delta verification** - every repair wave or verify-time granted spec amend must be verified before closure:
   - **Happy-path re-run:** only when the prior audit received a happy-path input. If `$HP_DIR` no longer exists (resumed finish-time `fix-now`), re-derive the row per step 3.1 from the overrides table and re-run when `git -C "<worktree>" diff --name-only <audited-base>..HEAD` touches that row's `Paths` or an open gap cites the summary path, else pass `not run - no prior transcript`. Otherwise re-run into a fresh `$HP_DIR` when `git -C "<worktree>" diff --name-only <head from current summary.txt>..HEAD` touches the row's `Paths` or an open gap cites the summary path; else pass the previous summary unchanged. On outcome change, extend scope to every row citing the summary.
   - **Bounded delta `conformance-reviewer`:** dispatch fresh-context `conformance-reviewer` (`async: false`, `cwd` = worktree, `model:` from `gauntlet_setting({ key: "closureReview" }).model` as in R0) with the full prior report, `git -C "<conformance-worktree>" diff <audited-base>..HEAD`, and `Re-audit: <comma-separated repaired Gn and amended-clause Gn, or none>` - including when only granted spec amends landed (pass the amended spec clauses alongside the prior report so the reviewer checks repaired gaps, amended clauses, and touched-file regressions without whole-diff re-discovery; any concrete late missed requirement encountered routes to `fix` within the cap, never automatic `rescope`). A code-review or verification repair without gap fixes carries `Re-audit: none`. For finish-time `fix-now`, pass the selected concerns' projected contract and preserve sibling dispositions. Advance `audited-base` to the audited HEAD on completion. Fall back to a whole-deliverable R0 audit only when the prior `(report, reviewed HEAD)` pair is unavailable.
   - **Bounded delta `wave-reviewer`:** dispatch fresh-context `wave-reviewer` (`async: false`, `cwd` = worktree, `SCOPED_TEST_COMMANDS: none`, `## Previous review report (re-review trigger)` + `## Fix delta` over `<previous-code-review-head>..HEAD`) **only when code commits landed since `previous-code-review-head`** (skip on amend-only batches). Name commits implementing conformance `Gn` gaps from `auto-applied fix commits` and mark them `delta is author work` so defects in newly written requirement code retain full `[Critical]`/`[Moderate]` severity; keep code-review-only repair commits under the regression-only rule. Advance `previous-code-review-head` to the reviewed HEAD on completion. On resume without a prior `(report, reviewed HEAD)` pair, obtain a fresh whole-diff R0 baseline instead of pairing an unrelated report with R0.
   - **Retry, `REJECT`, and `Minor` carry-forward:** apply partial-batch retry to any failed delta reviewer, and check `REJECT` at delta review before partitioning findings (stopping at `verify/step-6` on `REJECT`). Apply `receiving-review.md` to drop disproved code findings. Preserve unresolved R0 `Minor` lines in `whole-diff minors:`, retire only those explicitly fixed or superseded, and append new delta `Minor` lines under unique stable ship selectors so earlier Minors never disappear or collide on reused `Fn` IDs.
   - Mark every `Gn` reported `DELIVERED` `complete`, keep started open gaps `in_progress`, and close reopened waves plan-task indices once the relevant delta check accepts. For step 6 compare consecutive audits; label intervening waves `not audited`.
6. **Converge or continue**: first re-run the partition (steps 1-5 above) over the full current open-gap and code-finding set, including the consecutive amend-only cycle limit (if a granted amend-only batch lands, verify it via step 5 before returning here; if a second consecutive amend-only batch is required, stop at `verify/step-6`). At finish-time `fix-now` entry only, release each unattempted finish-time projection back to its audited recommendation at the spent cap and carry any remaining `accept` or `rescope` concern OPEN to finish after verification and delta review; its earlier `fix-now` pick does not qualify it for progress credit. After re-partitioning settles, close and emit `## Closure / conformance` when zero open `fix` gaps, zero surviving `Critical`/`Moderate` code findings, a passing engine check at integrated HEAD, and zero open reopened tasks/rows hold. Otherwise continue within `maxFixRounds`. At a positive `closureReview.maxFixRounds` cap, use the same test for both engines, with or without amend permission. At this spent counter take one more round when the last round moved, and stop when it stalled; when the round before is not recoverable, take one round. A gap newly `DELIVERED`, a failing command newly passing, or a Critical or Moderate finding gone means progress. While moving, when the block is live call `phase_tracker({ action: "grant_fix_rounds", rounds: 1, reason: "<what the last round closed>" })`; when `closureReview.enforce` is false continue without a call. Never probe or grant again while credits remain. Recheck after each round. When stalled, or on an error reply, stop. Start the message with `gauntlet: gate=verify/step-6` alone on the first line, as defined in [menu-layout](menu-layout.md). Give each gap's verdict for each round under `Problem:` and the input needed to proceed under `Needs:`; no menu. Keep verify incomplete. If the human explicitly approves N more rounds, record `phase_tracker({ action: "grant_fix_rounds", rounds: N, reason: "<their words>" })` and re-enter step 2; otherwise the stalled cap is terminal.

**`maxFixRounds: 0`**: skip implementer repair waves only (steps 1-4). When a verify-time granted spec amend landed, route directly to step 5's bounded delta `conformance-reviewer` audit (then step 6's re-partition and closure) before closing. Carry every `recommended: fix` gap OPEN to `ship/carried-open` when no blocking code findings or failing checks exist, or stop at `verify/step-6` when blocking `Fn` findings or failing checks remain. For a positive cap, follow step 6.

### Unified `verify/step-6` causes and replies

Offer extra rounds only on a cap stall. Every `verify/step-6` stop uses this table:

| Stop cause | Evidence shown | Accepted replies | Resume path |
|---|---|---|---|
| Cap stall (`step-6` progress test shows no progress) | Per-gap, per-finding, and check trail | Grant `N` more rounds; correction/amendment request; `stop` | Extra rounds -> repair loop + delta; amendment -> `amendment-surface.md` then delta/R0; `stop` -> end run without dispatch or edits |
| `wave-reviewer` `REJECT` (R0 or delta) | Quoted `REJECT` finding + cited hunk | Correction/amendment request; `stop` | Apply direction/amendment, then fresh R0 or delta over new HEAD; `stop` -> end run |
| Exhausted reviewer retry (unreachable model or malformed output after 1 retry) | Failed reviewer + error or malformed block | Fix model/prerequisite and retry; `stop` | Re-dispatch only the failed reviewer for the same HEAD; `stop` -> end run |
| Missing repair prerequisite (`maxFixRounds: 0`, normal checkout, detached HEAD) with blocking `Fn` findings or failing check | Blocking findings/check failure + missing prerequisite | Restore prerequisite; correction/amendment request; `stop` | Re-enter repair loop or fresh R0 once prerequisite holds; `stop` -> end run |
| No executable recommendation (`recommended: none` preflight) or consecutive amend-only cycle limit reached | Unresolved gap/clause + missing prerequisite or cycle reason | Supply missing fact or amendment/cut decision; `stop` | Apply decision via `amendment-surface.md` then delta/R0; `stop` -> end run |
| Unrepairable failing engine verification check | Failing command + output | Fix/amendment direction; `stop` | Apply direction then re-run engine check and delta; `stop` -> end run |

## Concern decomposition

The main verification orchestrator — **not** `conformance-reviewer` — decomposes
each carried-open gap into concerns when it writes the completion summary. A
**gap** is the reviewer's overall finding; a **concern** (`Gn/Cn`) is one
consequence within it that could reasonably receive a *different* disposition.
Observations that necessarily move together stay one concern.

The orchestrator reasons from:

- The final reviewer coverage row and structured gap block.
- The origin spec and original prompt already supplied to verification.
- Session-observed blockers, prerequisite checks, and fix-loop outcomes.
- The round history and current touched-file/resource ownership.

Per gap, apply these rules **in order**:

1. Extract atomic unmet clauses and remediation actions from `origin`,
   `evidence`, and `remediation`. Add a session-observed blocker **only** when a
   tool result or fix-loop outcome established it.
2. **Split** two points when either could be fixed, accepted, rescoped, or
   followed up without imposing the same disposition on the other.
3. **Keep together** when one action is meaningful only with the other, or no
   different disposition could be executed independently.
4. Map **every** unmet clause, remediation action, and established blocker to at
   least one concern. Do **not** add a requirement absent from the origin or
   prompt — invent nothing.
5. Order concerns by first appearance in the origin/remediation and assign
   `C1`, `C2`, and so on (source order).

A valid decomposition has no omitted source point, no invented requirement or
evidence, and a concern-scoped remediation plus ownership estimate for every
`fix-now` candidate. Shared evidence may appear in multiple concerns. When the
source cannot support a safe split, the fallback is **one indivisible `Gn/C1`**
concern carrying the complete gap and the known blocker; decomposition never
blocks on obtaining richer prose from the unchanged reviewer.

Field derivation is explicit: `title` and `unresolved` summarize the unmet
clause; `origin` narrows the gap `origin` to this concern's specific clause
without inventing a new requirement; `remediation` states the concern-scoped
remediation action drawn from the gap `remediation`; `impact` states the
consequence already implied by the origin requirement; `evidence` copies
reviewer evidence plus verified session observations;
`touched-files`/`touched-resources` narrow the gap ownership where supported,
otherwise `unknown`/`none`. For an `UNAUTHORIZED` concern there is no origin
requirement to narrow: keep `origin: none (scope creep)` verbatim — never invent
an origin clause; derive `unresolved` from the reviewer's `evidence`/`remediation`
as a plain description of the unrequested behavior; and derive `impact` from the
consequence of retaining, removing, or ratifying that behavior, not from an origin
requirement. These per-concern fields persist the exact contract
the concern-scoped fix projection consumes after pruning. **`evidence: absent`
is an unmet-delivery fact, not
an external blocker** — never relabel missing implementation evidence as a
blocker. A malformed structured reviewer gap block — missing its stable `Gn`
label or any required field (`verdict`, `origin`, `evidence`, `remediation`,
`touched-files`, `touched-resources`, `recommended`) — or, for any non-`UNAUTHORIZED`
gap (including re-audit blocks), an `origin` lacking a locator or a nonempty
quoted fragment — triggers a **fresh
audit**; a complete structured reviewer gap block does not — the orchestrator
decomposes it or emits the indivisible fallback.

## Disposition catalog and availability

Each concern lists **every** supported disposition, its concrete effect, and
current availability. This table is the single availability contract, referenced
by both this verify gate and `ship/ship.md`:

|Disposition|Ordinary gap effect|`UNAUTHORIZED` effect|Available when|
|---|---|---|---|
|`fix-now`|Complete missing implementation or validation.|Remove the unrequested code or behavior.|Named-branch worktree; `maxFixRounds > 0`; concern ownership is known; every required local/external resource is accessible.|
|`accept-into-spec`|Ratify intentional implemented behavior when the written contract is stale.|Ratify the unrequested behavior as approved scope.|A writable spec exists and there is concrete behavior to ratify.|
|`rescope-into-spec`|Explicitly remove or defer the origin requirement from this workflow.|Unavailable: scope creep has no origin requirement to defer.|The verdict is not `UNAUTHORIZED` and a writable spec exists.|
|`follow-up`|Keep the concern valid but transfer it to separately owned work.|Transfer a separately valid decision or removal task.|The concern can stand alone and the project defines an executable issue-tracker convention. Without one, mark unavailable and direct the user to `custom` to name another durable owner.|
|`custom`|Execute another user-defined disposition after its effect is clarified.|Same.|Always visible; executable only after the user supplies a concrete effect. It is never an automatic recommendation.|

A failed condition leaves the disposition visible and names the exact missing
prerequisite. `touched-files: unknown` makes `fix-now` unavailable until
ownership is established. A normal checkout (`GIT_DIR == GIT_COMMON`) or detached
HEAD cannot dispatch the isolated fix loop at all - it has no named-branch
worktree to branch fixes from - so `fix-now` stays unavailable there regardless
of ownership; those `fix` gaps are carried OPEN per the precondition-unavailable
carry-OPEN rule in the partition step above and resolved manually at finish.
`maxFixRounds: 0`
(audit-only) likewise leaves `fix-now` visible but unavailable — the user
configured no auto-fix loop, and finish-time selection never bypasses or resets
that cap; a concrete `custom`/manual-fix disposition remains possible. `UNAUTHORIZED` cards
replace the primary question with
`Should this unrequested behavior become part of the current workflow?`, so
removal and ratification are not presented as missing-feature choices.

Map reviewer tokens to executable concern recommendations:

- `fix` maps to `fix-now`; for `UNAUTHORIZED`, that means removal.
- `accept` maps to `accept-into-spec`; for `UNAUTHORIZED`, that means ratification.
- `rescope` maps to `rescope-into-spec` and is invalid for `UNAUTHORIZED`.
- `follow-up` may replace an unavailable `fix-now`/`rescope-into-spec` **only**
  when the concern remains valid, has separate ownership, and the issue-tracker
  action is executable.

The orchestrator may choose another named disposition only when current evidence
supports its stated effect. If no named executable disposition is available, the
concern serializes `recommended: none` and its `rationale` must name the exact missing
prerequisites plus the concrete custom effect still required. `custom` is never
auto-recommended, so `none` never silently resolves to `custom`.

At finish, read the recommendation from the stored concern card. For `recommended: none`, render `No recommendation - pick one` even when named options have letters, and exclude the concern from the recommended set. When the human's reply decides every recommended item (a bare `1`, or numbered lines covering them) but leaves a `recommended: none` item unanswered, the item is re-asked by its number, alone, never re-rendering the whole menu. Use the same one-line reply form as any item: a letter picks the shown option and records that option's disposition token (`accept` -> `accept-into-spec`, `rescope` -> `rescope-into-spec`, `follow-up` stays `follow-up`); free text is `custom(<text>)` and requires a concrete effect. Validate and normalize the custom effect immediately: ambiguous or unexecutable -> clarify and keep the concern open; never relabel a lettered pick as `custom`, and never relabel a `custom` result as a model recommendation.

**Never recommend an unavailable disposition or an unexecutable `custom`
placeholder.**

`revert` is a separate action, not a generic concern disposition. The commit
index stays gap-granular (`Gn: SHA`). A listed gap-level commit makes
revert visible on every concern card under that gap, with an explicit warning
that the **entire gap commit** is reverted. Existing light-revert semantics
remain: revert the indexed commit, re-audit, and return to the decision gate
only if a concern remains open.

## Closure / conformance

Emit this block in the verify completion summary. It is the durable handoff
`ship/ship.md` Step 3.5 consumes — parseable even if session
context was pruned. Verify completes when every gap is either fixed
(`CONFORMS`) or carried OPEN as a deferred gap - `accept`/`rescope`,
or a `recommended: fix` gap carried OPEN per the precondition-unavailable
carry-OPEN rule in the partition step above (the loop never started). Route open
fix gaps at the cap through step 6. Keep verify incomplete on a step 6 stop or
when a started fix loop blocks or fails.

At verify's closure emission, run the [stale-spec check](stale-specs.md) before writing the block. Reach this point after delta verification settles or on a carry-OPEN handoff without a loop. A step 6 stop emits no block and runs no check. Skip the check on ad-hoc and finish-time audits.

### Handoff sentinel and freshness anchor - every handoff

Every `## Closure / conformance` block - a `CONFORMS` no-card handoff and a
carried-open GAPS handoff alike - **opens with a sentinel of two lines, plus `spec-marks:` when the check committed marks after this audit, plus `happy-path:` when a run happened, plus `Deferred/deviates per spec:` when the spec has such rows** that lets
the finish gate re-verify freshness after context pruning, with no session
history:

```text
status: CONFORMS (0 open)      # or: status: GAPS (N open)
audited-base: <full HEAD SHA at audit time>
spec-marks: <full SHA of the mark commit>
happy-path: passed | failed - attributed to G<n>,... | failed - unattributable | not run - <reason>
Deferred/deviates per spec: AC2 deviates: <why>; AC3 deferred to <ref>; AC5 deferred to <ref>
```

`N` = count of open concerns (decision units), matching the number of emitted
concern cards. Record `audited-base` as the full 40-char HEAD SHA at audit time;
never abbreviate. The `happy-path:` line is present exactly when a happy-path run happened, carrying the value of the reviewer's `Happy path:` output line of the final audit (the text after `Happy path: `; the transcript the final verdict was audited against). It is not a concern card: `N` and the card count ignore it. The `Deferred/deviates per spec:` line is present exactly when the spec's `## Acceptance criteria` carries at least one `deferred:` or `deviates:` row, built by the orchestrator from those rows (`AC<n> deferred to <ref>` or `AC<n> deviates: <why>`, `;`-joined, row order); it is informational: `N` and the card count ignore it, it never triggers a re-audit, and those rows never produce a concern card. `ship/ship.md` Step 3.5 renders each of these lines as one informational line. This block is the **single source** for the freshness rule;
`ship/ship.md` links here rather than restating it.

**Freshness rule.** The audit-input rule requires deliverables committed before
auditing, so `audited-base` captures the audited state; freshness compares that
commit to the **current working tree**, not to HEAD (a commit-to-commit diff
misses staged/unstaged edits when HEAD has not moved). With `spec-marks:`, run the installed `gauntlet-spec-marks check --base <audited-base> --commit <spec-marks> --worktree <abs> --successor <run spec path> --spec-dir <dir> ...` with each resolved spec folder and the configured mark prefix, if any (`--mark-prefix`). A failed check means stale; on success substitute that SHA for `audited-base` in the comparison below. Omit `spec-marks:` on any later audit's block. Run:

```bash
ROOT=<abs worktree path passed in with the audit>
git -C "$ROOT" diff --stat <audited-base> -- .          # tracked changes since the audited commit (staged + unstaged)
git -C "$ROOT" status --porcelain --untracked-files=all # new/untracked deliverables
```

Any output from either command, any doubt, a missing/mismatched sentinel, or any
closure block not opening with the sentinel above (e.g. a legacy
`Gn: PARTIAL - recommended: ...` row) triggers a fresh audit - never infer
`CONFORMS` from the absence of cards. This is a lightweight freshness check (two
git commands on the normal path).

**Sentinel validation.** `status: CONFORMS` requires `N = 0` and **no** emitted
concern cards; `status: GAPS` requires `N > 0` exactly matching the emitted card
count (`Gn/Cn` blocks), not merely gap headers. The optional `spec-marks:` line immediately follows `audited-base:` and counts toward nothing. A mismatch is stale -> re-audit. The optional `happy-path:` and `Deferred/deviates per spec:` lines are accepted in any order after `audited-base:` and count toward nothing.

**Audit-time input rule.** Stage or commit untracked deliverables before
auditing, since `git diff <base> -- .` omits untracked files from the reviewer
payload.

For each carried-open gap, emit a durable gap header plus one card per concern
(decomposition and derivation rules above). In rendered cards, recommendation
lists, clarification lists, and final disposition records, every user-facing
identifier carries both its ID **and** title; bare `Gn`/`Cn` or grouped
identifier lists without titles are prohibited. The only exceptions are the
machine/interaction tokens the grammar requires: bare handles inside the
`Recorded:` disposition line and accepted legacy replies, the literal
`revert conformance fix Gn` action identifiers, and
the flat `auto-applied fix commits` index below. The surrounding prompt or list
must map each token to its titled concern or gap before asking for input.

```text
G1 - Source-image validation is incomplete
  verdict: PARTIAL
  origin: <requirement source and clause> - "<quoted clause>"
  evidence: <current file:line or observed state>
  blocker: <specific blocker, or none>
  touched-files: <paths or unknown>
  touched-resources: <resources or none>
  round history: R1 <verdict/action>, R2 <verdict/action>, ...

  G1/C1 - End-to-end OCR output has not been validated
    unresolved: <plain statement of the concern>
    impact: <why it matters to the current workflow>
    origin: <requirement source and clause, narrowed from the gap origin> - "<quoted clause>"; or none (scope creep) for UNAUTHORIZED
    remediation: <concern-scoped remediation action>
    evidence: <concern-specific evidence or blocker>
    touched-files: <concern-scoped paths, narrowed from the gap; or unknown>
    touched-resources: <concern-scoped resources, narrowed from the gap; or none>
    available dispositions:
      fix-now: <effect and availability>
      accept-into-spec: <effect and availability>
      rescope-into-spec: <effect and availability>
      follow-up: <effect and availability>
      custom: <effect and availability>
    recommended: <available named disposition, or none>
    rationale: <why this is the best current choice; for none, the missing prerequisites and required custom effect>
```

All concerns in a gap must be represented.

Emit a single flat revert index of every recorded per-gap commit SHA, including gaps that later converged to `CONFORMS` (a closed gap has no card above). Keep all entries for the finish gate's revert option:

```
auto-applied fix commits: <Gn: SHA>, <Gm: SHA>, ... (revertable)
```

Then the trailing `whole-diff minors:` section - read `whole-diff-minors.md` now (same directory); it is present in every block, a `CONFORMS` handoff too.

## Concern-scoped fix projection

When the finish gate selects `fix-now` on some concerns of a gap, the fix loop
above runs against a **projected** contract, not the original whole-gap block.
For each parent gap with selected `fix-now` concerns, project only those
concerns into one gap-scoped fix contract:

- The parent gap ID.
- The selected concern IDs and titles.
- Their origin clauses, concern remediations, and evidence.
- The **union** of the selected concerns' touched files/resources (ownership
  boundary).

Rescoped, accepted, and followed-up sibling concerns are **excluded** from the
projection. The `implementer` receives this projected contract in place of the
original whole-gap block.

Run the projected task's repair wave and bounded delta verification with `r0-head` = HEAD at this entry. Compose its message through `commit-message.md`'s unified `Verify repair commit` row, record its SHA under the parent gap, re-audit against the amended spec, and reenter the gate only when concerns remain.
Gap-level revert stays available through the flat commit index. The gate records
the final result by concern ID and title before showing branch integration
options.

## Checklist

- [ ] Located canonical requirements (spec → prompt → ticket fallback)
- [ ] Enumerated every requirement: explicit ACs / spec clauses + quotable notes + inline prompt reqs (verbatim-quotable only)
- [ ] Every non-UNAUTHORIZED gap's origin carries locator + verbatim quote
- [ ] Checked spec ↔ prompt/ticket drift; reconciled any divergence
- [ ] Each requirement mapped to where it's satisfied (code/doc) + evidence
- [ ] Multi-spec? Subset declared in spec; deferred ACs noted as out of scope
- [ ] Gaps reported, or all rows satisfied

Can't check all boxes (or unreconciled drift)? Not complete. Report the gap.
