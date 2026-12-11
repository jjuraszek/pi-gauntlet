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

## Dispatch a fresh reviewer (primary path)

The main session built the thing — it has confirmation bias. Delegate the check
to a fresh-context **`conformance-reviewer`** — a persona built for exactly this
gate: its priorities are requirement coverage and intent fidelity, not code
quality, and it emits a per-requirement coverage verdict rather than a bug list.
It reads the requirements vs the diff cold and cannot see session history, so
pass in:

- The **spec** (path).
- The **original prompt** (verbatim — it holds inline requirements + any ticket ref).
- The **diff** to audit (code + docs).
- The **happy-path summary**, when `implement/waves/waves.md` step 3 ran one: `Happy path: <abs path to $HP_DIR/summary.txt> (<outcome>)`, `<outcome>` being the outcome line without its `happy-path: ` prefix. Omitted when no run happened; the ad-hoc path in `ship/ship.md` (no plan, no header) never runs one and never passes this input.

On verify re-entry, recover a matching `pending` [stale-spec run record](stale-specs.md#run-record) before preparing R0 inputs. Run only pending recovery here; leave any new stale-spec check to closure emission.

Before R0, capture HEAD as `r0-head`, the run branch, and the full starting SHA of the whole-deliverable diff as `diff-base`. Retain them through the fix loop. Capture a new entry HEAD for a finish-time `fix-now` round; never reconstruct either boundary from commit subjects.

Dispatch it as its **own** call — do not fold the conformance check into the
whole-PR code-quality review. Fusing the two subordinates intent-coverage to a
code-quality system prompt and compresses the conformance result to an
afterthought. Code quality is one dispatch; conformance is another.

The persona ships model-free. Get the model from `gauntlet_setting({ key: "closureReview" }).model`.
If `gauntlet_setting` is unavailable, stop and report - never fall back to a manual bash/JSON
settings merge. Inject the model **call-site** on the dispatch (omit `model:` when it is `undefined` to inherit
the parent's model) — the same mechanism the spec-council chair uses. If the configured model
is unreachable, retry once passing the main loop's own string explicitly (read from `$PI_PROVIDER`/`$PI_MODEL`; the phase-tracker guard blocks an omitted `model:` when `closureReview.model` is set and warns on the difference). Point it at the strongest reasoning model
the resolved config can reach — this is the last correctness gate. `thinking` stays
frontmatter-pinned at `xhigh` and is not call-site overridable, so the config supplies only
`model`.

In every reviewer task, including re-audits, pass `AC definition: <absolute path>` resolved from [the acceptance criterion definition](../shape-ticket/reference/ac-classes.md) relative to this installed file.

Before every reviewer dispatch, read the conformance worktree's [stale-spec run record](stale-specs.md#run-record). For a record matching the run spec with `outcome: marked <sha>`, look for that SHA in `git -C "<conformance-worktree>" rev-list <audit-diff-base>..<audit-tip>` using this dispatch's actual diff base and committed tip. For an included mark commit, run the installed mark writer's `check` as in the freshness rule below, with `--base <checked> --commit <sha>` from the record. Pass `Stale-spec marks: <sha>` only on exit 0; otherwise omit the task line and audit the marks as any other change.

Self-checking in the main session is the fallback when delegation isn't possible.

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

1. **Verdict `CONFORMS`** (no gaps) - record the verdict in the completion summary's closure section and proceed. No loop.
2. **Unnamed external-action guard** - before applying any amend or dispatching any repair, if any gap proposes authorizing an unnamed paid/external action or cutting a requirement because of one, route to the explicit name-or-cut decision (`SKILL.md`, `implement/loop/unreachable-returns.md`); `**Amend-grant:**` authorizes neither choice.
3. **Every gap** (`PARTIAL`/`MISSING`/`DRIFTED`/`UNAUTHORIZED` alike - an `UNAUTHORIZED` gap follows its `recommended` value like any other):
   - `recommended: accept` or `recommended: rescope` - classify every candidate through [amendment-surface.md](amendment-surface.md#pre-grant-eligibility)'s single-home pre-grant eligibility rule (protected redraws route through `SKILL.md` redraw and are never auto-applied), then re-read `**Amend-grant:**` via `amendment-surface.md` (stop immediately quoting the offending line(s) on a malformed header):
     - **Standing amend permission active:** apply eligible amend-class items inside verify via `amendment-surface.md` Section 5 in one `granted` batch commit before any `worktree: true` dispatch (ratify eligible user-visible `UNAUTHORIZED` additions in an existing `## Design` scope clause, apply evidence-backed drafted-AC integrity corrections in place, and record `rescope` as a disposition-only `deviates:` mark or explicit `## Design` narrowing without deleting AC rows). Print `amended the spec: <title> - <what>` per applied item so `ship/ship.md` Step 4 surfaces them in `What the run decided on its own` without triggering `ship/carried-open`. Reconcile the loop ledger or plan per Section 5 and route any reopened row or task to the owning engine to repair, rerun gates/verification, and close before re-audit.
     - **No standing amend permission (`none` or budget-only / `--amends-stop`):** carry `accept` and `rescope` gaps **OPEN** to `ship/carried-open` without editing the spec in verify.
   - `recommended: fix` - auto-run the fix loop below, **unless a declared fix-loop precondition is unavailable** (`maxFixRounds: 0`, or no eligible named-branch worktree), in which case carry the gap **OPEN** to `ship/carried-open`. This is the authoritative statement of the precondition-unavailable carry-OPEN rule; the fix-loop precondition, the `maxFixRounds: 0` note, the availability table, and the closure section below all reference it.

So under an active `**Amend-grant:**` with cap > 0 and an eligible named-branch worktree, eligible `accept`/`rescope` gaps settle in verify and `fix` gaps auto-run without triggering `ship/carried-open`; without amend permission (`none` or `--amends-stop`), `accept`/`rescope` gaps carry OPEN while `fix` gaps run. Record every gap's outcome (`CONFORMS`-closed or carried OPEN) in the `## Closure / conformance` block (schema below).

**Re-partition after every re-audit.** A re-audit can introduce `Gn+1` or flip a carried gap's `recommended`. Re-run steps 1-3 above over the **full current open-gap set** each time the reviewer returns a report - never reuse a stale partition from an earlier round.

### Ledger subjects

Treat a `# Ledger - loop engine` subject as the loop path, never the ad-hoc no-plan path. Read `implement/loop/loop.md`'s `## Gate set` at its absolute skill path and apply it at every test site below, including its missing-`checks:` stop, owning-checkout routing, fail-fast execution and `LOG_DIR` redirection. Reuse the executing skill's session `LOG_DIR`; on a resumed session mint it once at the first gate-set site. Keep the plan and ad-hoc rules below unchanged for non-ledger subjects.

For a ledger repair or Convergence task, pass the failing command, its checkout, exit code and log path, never pasted output. The child reads the log to derive the files to touch, including Convergence (c)'s files named by failing output; the driver does not read it. Feed that single gate failure into the existing fix-round machinery.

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

Read [commit-message.md](commit-message.md) before the first fix wave. Resolve its absolute path and the spec's bound ticket once; pass `wording: <absolute path>` and `ticket: <reference or none>` to every implementer, including retries and Convergence repairs. Retain the captured `r0-head` through every round.

Per wave (one counted round, including retries):

1. **Synchronize only the gap tasks selected in step 2** — append only a genuinely new gap that is entering remediation, named `Gn: <gap origin clause verbatim, truncated>`; never `init`. Find existing gaps by their exact `Gn:` prefix and reuse that index even if origin wording changes. Carried-OPEN inventory-only gaps add nothing. Before dispatch, mark every remediated gap's existing index `in_progress`, in increasing index order (the tracker rejects a start while a lower index is still `pending`); a re-audit needing more work reopens that same `Gn` index. The lifecycle traces `[T1,T2]`, then `[T1,T2,G1]`, then `[T1,T2,G1,G2]`; no test-retry or review-round wrapper task.
2. **Fix wave** - for automatic remediation, select only `recommended: fix` gaps from the latest audit that have not had a wave since that audit, including a failed gap whose counted retry is due. Use each gap block as its repair request. At finish-time `fix-now` entry, use only the [concern-scoped fix projection](#concern-scoped-fix-projection) under each selected parent `Gn`, regardless of recommendation. Keep each projection pending until it has had a wave and no counted retry is due. In `Gn` order, take each pending request unless it `conflicts` with one selected for this wave (per `Parallel-safe:`). Ignore `disjoint`; a certificate still malformed after one re-ask makes every pair conflict. Hold conflicting gaps for the next wave. Before every dispatch, including retries and granted rounds, run step 1 for the selected gaps only. Dispatch from integrated HEAD; have each implementer locate the cited evidence again if earlier edits moved it. If an earlier integrated change in this batch already satisfies the request, name that change instead of making an empty commit. Dispatch **one** call - `subagent({ context: "fresh", async: false, tasks: [...] })` - with one `implementer` task per selected gap (`worktree: true`, `cwd` = the conformance worktree, task = the selected repair request verbatim with its `touched-files` as the ownership boundary). A single gap is a one-task `tasks` call; a lone `agent: "implementer"` call never appears in this loop. For an `UNAUTHORIZED` `fix` gap
   whose `evidence` opens with the over-spec provenance (`spec "<section>" - "<clause>" (over-spec)`), the orchestrator adds the spec path to that gap's `touched-files` before dispatch,
   so the implementer deletes the surface **and** the clause/AC line in the same
   fix commit; the re-audit then has no `Rn` for it and no `MISSING` echo. The dispatch adds `SCOPED_TEST_COMMANDS`
   to the gap block: for a ledger, the complete gate set with owning checkouts and the ledger-subject execution rule above; retain leg identity, remap the child's repaired leg to its actual isolated worktree and run that leg's pairs with `LOG_DIR` from `mktemp -d "$SCRATCH/gates.XXXXXX"`, after resolving `SCRATCH` for that isolated checkout through [scratch folder](return-file.md#scratch-folder); preserve the parent's checkout set and session `LOG_DIR` for post-integration runs; otherwise the gap-relevant plan-declared commands, or `none`; on an ad-hoc no-plan path, the project's canonical test command.
3. **Integrate** serially via `git -C "<conformance-worktree>" apply` onto the worktree HEAD, one gap's
   patch at a time. Compose each message through the shared Conformance gap fix commit row; use the Convergence repair commit row for a Convergence wave. Record each integrated gap's full SHA under its `Gn` in the `auto-applied fix commits` index; identify fixes and reverts from that index, never from commit subjects.
   For a textual conflict, mark a retry due for one conflicting task. For a
   failed agent, integrate the successes, then mark a retry due for the failed
   task. Route a cited spec defect through the amendment surface; otherwise
   treat `BLOCKED` or `NEEDS_CONTEXT` as a failed agent. Pass due retries through
   step 4's cap decision. In step 2, dispatch each retry as its own one-task
   `tasks` wave in fresh context with the integrated changes, and count it
   against `maxFixRounds`.
4. **Scoped tests** on the integrated tree: for a ledger, run the complete gate set per Ledger subjects above. Otherwise run the round's `SCOPED_TEST_COMMANDS` union as `(cd "<conformance-worktree>" && <command>)`. On a test failure, mark a retry due for the offending task. When rounds remain under the cap, return to step 2 without an audit for any pending repair request: an unattempted fix gap, a held finish-time projection, or a counted retry. Otherwise audit the batch once, even if the cap left gaps waiting. At a spent cap each granted round is one wave followed by one audit.
5. **Re-audit**: Happy-path re-run first, when the prior audit received a happy-path input: if `$HP_DIR` no longer exists (finish-time `fix-now` in a resumed session), re-derive the row per step 3.1 from the overrides table, then re-run the step-3 procedure when `git -C "<worktree>" diff --name-only <audited-base>..HEAD` contains a path inside that row's `Paths` or an open gap's `evidence:` cites the summary path, else pass `not run - no prior transcript`. Otherwise re-run the step-3 procedure into a fresh `$HP_DIR` when either (a) `git -C "<worktree>" diff --name-only <head from current summary.txt>..HEAD` contains a path inside the current row's `Paths` (the summary's `head:` line is the diff base, so changes from skipped rounds accumulate into the next comparison); (b) an open gap's `evidence:` cites the summary path. Otherwise pass the previous summary unchanged. When the re-run's outcome differs from the previous one, extend this re-audit's scope to every row whose `evidence:` cites the summary. Rounds touching only paths outside every row never re-run. Then foreground re-dispatch `conformance-reviewer` with `async: false`, `cwd` = the conformance worktree. Start `audited-base` at the HEAD R0 audited. Advance it to the audited HEAD only when an audit completes, never between waves.
   - When the spec file is unchanged in `<audited-base>..HEAD` and the full prior report is available, pass that report (every row with its evidence), `git -C "<conformance-worktree>" diff <audited-base>..HEAD`, and the task line `Re-audit: <comma-separated Gn repaired since the last audit, or none>`. Audit the fixes plus regressions, including prior-`DELIVERED` evidence touched by the diff. List each gap with an integrated fix commit or a no-edit result naming the earlier integrated change that satisfied it. Omit failed and unattempted gaps. A Convergence repair carries `Re-audit: none`. For finish-time `fix-now`, pass the selected concerns' projected contract as the parent gap's request; preserve sibling dispositions.
   - Otherwise (including a wave or finish disposition editing the spec, or a resumed `fix-now` missing the full prior report), dispatch the initial audit's whole-deliverable diff and scope against the current spec: no `Re-audit:` line, prior-report scoping or fixes-plus-regression restriction. Only the bounded step-5 dispatch carries the line.
   - For step 6 compare consecutive audits: this batch's closing audit against the one before the batch, including at the cap. Give each gap's verdict per audit in the stall trail; label intervening waves `not audited`.
   Inject `model:` call-site per `gauntlet_setting({ key:
   "closureReview" }).model` — same mechanism as the initial audit; omit
   `model:` when it is `undefined` to inherit the parent's model. Inside a
   brainstorming-entered flow, the phase-tracker closure guard blocks a dispatch
   that omits `model:` when `closureReview.model` is set, and warns (non-blocking)
   on one whose model differs. Mark every `Gn` the re-audit reports `DELIVERED`
   `complete`; keep started open gaps `in_progress` and held, unstarted gaps out of step 1.
6. **Converge or continue**: run Convergence on `CONFORMS` or when the re-audit leaves no `recommended: fix` gap. Open fix gaps within the cap: re-partition and start the next round. At a positive `closureReview.maxFixRounds` cap, use the same test for both engines, with or without amend permission. At this spent counter take one more round when the last round moved, and stop when it stalled; when the round before is not recoverable, take one round. A gap newly `DELIVERED`, a failing command newly passing, or a Critical or Moderate finding gone means progress. While moving, when the block is live call `phase_tracker({ action: "grant_fix_rounds", rounds: 1, reason: "<what the last round closed>" })`; when `closureReview.enforce` is false continue without a call. Never probe or grant again while credits remain. Recheck after each round. When stalled, or on an error reply, stop. Start the message with `gauntlet: gate=verify/step-6` alone on the first line, as defined in [menu-layout](menu-layout.md). Give each gap's verdict for each round under `Problem:` and the input needed to proceed under `Needs:`; no menu. Keep verify incomplete. If the human explicitly approves N more rounds, record `phase_tracker({ action: "grant_fix_rounds", rounds: N, reason: "<their words>" })` and re-enter step 2; otherwise the stalled cap is terminal.

**Convergence** - run after R0 `CONFORMS`. Route every re-audit, including the one after a Convergence repair, through step 6. Enter Convergence only when no `recommended: fix` gap remains. Carry remaining gaps OPEN in the closure block. Keep `r0-head` at the captured entry HEAD (the R0 dispatch or finish-time `fix-now` entry); keep `audited-base` at the last audit's HEAD SHA. Never reconstruct the boundary from a subject.

a. For a ledger, run the complete gate set per Ledger subjects above. Otherwise: Run the full plan-header `Verification` set once as `(cd "<conformance-worktree>" && <command>)` (ad-hoc: the project's canonical test command). After R0 `CONFORMS` with no round run, the pre-R0 run of the applicable set counts.
b. Dispatch `wave-reviewer` directly (foreground, `async: false`, `cwd` = the conformance worktree, `SCOPED_TEST_COMMANDS: none`) over `git diff <r0-head>..HEAD` for the first review; never via `requesting-review.md`. For each later review, pass the previous Convergence report under `## Previous review report (re-review trigger)` and only `git diff <previous review head>..HEAD` under `## Fix delta`. For gap-fix commits in that delta, name the commits from the `auto-applied fix commits` index and state `delta is author work` for those commits only; keep the Convergence repair under the repair rule. On resume without the previous report or its head, run one full review over `git diff <r0-head>..HEAD`. Skip a full review when its diff is empty. Dispatch a re-review even with an empty fix delta to check the previous report's open findings. Record HEAD at each dispatch and retain it with the returned report for the next review. Before selecting repairs, use only the verify-before-acting stance from [receiving-review.md](receiving-review.md): check each finding against b's assigned diff, cite the contrary hunk in the review outcome and select no edit for a disproved claim.
c. Repair items = every failing command from a + every Critical/Moderate finding from b (the re-audit is their origin check). None → write the closure block; done. Any at the cap: apply the step 6 progress test to the test/CR trail; when moving, run one more repair wave as below. Any under the cap → re-enter step 2 as a one-task `tasks` wave: one `implementer` whose task is every repair item verbatim (ownership boundary = the files in `git diff <r0-head>..HEAD`, the CR findings' `touched-files`, and the files each failing command's output names, `SCOPED_TEST_COMMANDS: none`, no `Gn` tracker task, no gap selection), integrate as one repair commit through the shared Convergence repair row, re-audit, then Convergence again. That wave counts against `maxFixRounds`.

Keep a Convergence repair out of the `auto-applied fix commits` index: it is not a gap fix and has no `revert conformance fix Gn` action at the finish gate.

**`maxFixRounds: 0`**: skip this loop entirely; every `recommended: fix` gap is
carried OPEN to the finish gate per the precondition-unavailable
carry-OPEN rule in the partition step above. For a positive cap, follow step 6.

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

Map reviewer tokens to executable concern recommendations, except for findings first reported outside the repairs (see Closure / conformance):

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

At verify's closure emission, run the [stale-spec check](stale-specs.md) before writing the block. Reach this point after Convergence settles or on a carry-OPEN handoff without a loop. A step 6 stop emits no block and runs no check. Skip the check on ad-hoc and finish-time audits.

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

For a concern first reported by a `Re-audit:` outside the requested repairs and not caused by a regression, use the reviewer's `rescope` or `accept` only for partitioning. Serialize `recommended: none` even when named dispositions are available; state in `rationale` that the re-audit first reported the concern outside the repairs. Keep prior gaps' recommendations.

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
    rationale: <why this is the best current choice; for none, the late finding outside the repairs or the missing prerequisites and required custom effect>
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

Run the projected task's round and Convergence with `r0-head` = HEAD at this entry. Compose its message through the shared Conformance gap fix commit row, record its SHA under the parent gap, re-audit against the amended spec, and reenter the gate only when concerns remain.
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
