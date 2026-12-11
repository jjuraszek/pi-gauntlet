# Bounded conformance re-audit: repair every recommended gap first, then check only the repairs

> **Superseded by:** [doc/specs/2026-12-11-hands-free-conformance-loop.md](./2026-12-11-hands-free-conformance-loop.md) - D2 - Bounded re-audit dispatch (spec-change full-audit trigger), D3 - A re-audit that leaves no fix gap, D4 - The auditor's re-audit rule (out-of-repair findings and Closure boundary)
> **Superseded by:** [doc/specs/2026-12-11-hands-free-conformance-loop.md](./2026-12-11-hands-free-conformance-loop.md) - Acceptance criteria (re-audit shortfall rows), D2 - The re-audit dispatch (Convergence repair), D4 - The auditor's re-audit rule (carried-open routing), Errors and edge cases (spec-change and Convergence rows)
**Goal:** the verify fix loop repairs every `recommended: fix` gap of an audit before it audits again, and that re-audit judges only whether each repair did what the previous report asked and whether the repair diff broke a requirement. The first audit stays a full audit. Two instruction files change; no extension, bin or setting changes.
**Amend-grant:** every later spec amendment in this flow (corrected facts, paths, verification lines, and scope, acceptance-criteria, or public-contract edits alike) applies without asking; only a redraw (changed problem statement, component added, removed, or re-bounded) still stops for you, and the grant never stands in for a spec approval.
**Engine:** loop
**Ticket:** #189
**Predecessor:** doc/specs/2026-09-13-lean-conformance-loop.md, Decisions D2 (a delta re-audit after every fix wave), D3 (held gaps wait for the next round), D4 (Convergence only after `CONFORMS`) and D9 (no persona change), in those clauses only

## Problem

After a gauntlet run builds the planned work, the conformance audit checks code and docs against the approved spec. Gaps recommended `fix` are repaired in waves and audited again until an audit is clean or the run stops with gaps for the human. Ticket #189 names two failures of that loop:

1. After a repair, the next audit often keeps the repaired gap open with a different repair request, or reports a gap no earlier audit reported, so a repair round buys another round.
2. The run spends an audit before all repairs the previous audit recommended are ready to check: conflicting gaps are repaired one wave at a time and every wave ends with an audit.

Input measurement, from the ticket's Reporter note (private session recordings of two consumer repos, 2026-10-19 to 2026-12-01; a description of the input, never a target or limit): 141 runs, 517 audits; median 3, 90th percentile 8, maximum 16 audits per run; 263 of 517 audits came after a run's second audit; of 192 re-audits that still reported gaps, 97 kept a just-repaired gap open or reported a gap no earlier audit had, and 50 (in 22 runs) ran while a `recommended: fix` gap still waited for its wave. 34 of the 97 gaps first reported by a re-audit sat in files no earlier repair request listed. The measurement cannot be rerun from this repository; none of its counts predicts how many audits this change saves.

Checked claims (worktree at 662a50e2):

| Claim | Lookup | Result |
|---|---|---|
| A wave skips a gap that conflicts with one already taken and holds it behind the next audit | `skills/gauntlet/conformance-check.md:161` (fix-loop step 2: "Held gaps carry to the next round") | held |
| Every round ends with a re-audit | `skills/gauntlet/conformance-check.md:178` (step 5 sits inside "Per round") | held |
| The re-audit dispatch already passes the full prior report and the round's fix diff, scoped to the fixes plus the regression guard | `skills/gauntlet/conformance-check.md:178` | held; the scope lives only in the orchestrator text |
| The auditor persona has no rule for judging a re-audit | `agents/conformance-reviewer.md:76-107` | held: only `Gn` reuse and a `DELIVERED` block for a closed gap; `remediation` is "Fix *direction* (not a diff)" |
| The persona already routes a failure outside the audited diff away from `fix` | `agents/conformance-reviewer.md`, "`recommended` selection policy", last bullet | held: `rescope`, never `fix` |
| Other callers dispatch the same persona for audits that must stay full | `skills/chase-bug/hotfix.md:240,403`; `skills/gauntlet/ship/ship.md` Step 3.5; `skills/gauntlet/ship/disposition-protocol.md:45-51`; `skills/gauntlet/amendment-surface.md:216` | held; the narrow rule needs an explicit trigger |
| Nothing forces an audit between two waves | `extensions/phase-tracker.ts` (`isImplementerWave`, the `fixRounds >= cap` block) | held: the extension counts waves and blocks only at the cap |
| A base for "every wave since the last audit" exists | `skills/gauntlet/conformance-check.md`, Convergence ("keep `audited-base` at the last audit's HEAD SHA") | held: `<audited-base>..HEAD` |
| `recommended: accept` is a safe token for a late finding | `skills/gauntlet/ship/ship.md`, "Pre-menu amendment funnel" | corrected: `accept` gaps with verdict `DRIFTED` or `PARTIAL` are drafted into the spec before the finish menu; late findings use `rescope` |
| Convergence runs when a re-audit leaves only carried-open gaps | `skills/gauntlet/conformance-check.md:189,191` | corrected: it runs only after a `CONFORMS` audit |
| The PR body lists carried-open gaps | `skills/gauntlet/ship/ship.md`, Option 1 body template | corrected: it carries only `deferred:`/`elsewhere:` acceptance rows; out of scope here |
| CI pins text in the edited file | `scripts/loop-conformance-grant.test.mjs:24-38` (step-6 wording, under 50,000 bytes, at most 500 lines); `scripts/wave-review.test.mjs:63-75` (Convergence dispatch) | held; the file is 457 lines and 36,860 bytes today |
| CI pins every existing reviewer replay record to the persona and intent text | `scripts/replay-facts.mjs:22-27` (six `conformance-reviewer/*` hashes); `eval/conformance-reviewer/*.test.mjs` and `scripts/delivery-stage-authoring.test.mjs`, run by `npm test` (`scripts/ci.mjs:553`); council probe: an in-memory `## Re-audit` section appended to the persona flips `cellReusable(candidate)` to false for all six samples, and an `intent.md` change alone does the same | held: the D4 or D6 edit makes all six records stale; five are outside the approved paid set (D6 prerequisite) |
| Both eval targets exist and no sample covers what a re-audit may report | `ls eval/conformance-check/samples eval/conformance-reviewer/samples`; `rg re-audit eval` | held |
| `CHANGELOG.md` has an `## Unreleased` heading | `sed -n '1,12p' CHANGELOG.md` | corrected: the top heading is `## v9.3.0 - 2026-11-30` |
| The pinned eval models are reachable | none run | not checked; the first selected eval run is the check |

Requester's words: "be minimal and use eval paid calls to refine prompting. don't over eng this one. it just finish up what was general idea from the begining". The general idea is the ticket comment's "one full code review at the end and fix all findings, than it should re-review but only changes".

Framing: kept

## Acceptance criteria

Ticket #189, Acceptance Criteria, rows verbatim:

- [ ] While a repair that the latest audit recommended is still waiting for its turn and repair rounds remain under the cap, the run does not audit again.
  in-scope
- [ ] After a repair does what the previous audit asked for a gap, the run starts no further repair round for a different request on that same gap.
  in-scope
- [ ] The run starts no repair round for a shortfall that a re-audit is the first to report in work that was already present at the previous audit and that no repair changed.
  in-scope
- [ ] A re-audit still reports a requirement that the repair itself broke, and the run still repairs it.
  in-scope
- [ ] The first audit of a run still judges every requirement against the whole deliverable.
  in-scope

## Legs

### Leg: jjuraszek/pi-gauntlet
branch: gh-189-bounded-reaudit
contract:
- create: git worktree add <home> -b <branch>
- destroy: git worktree remove <home> && git worktree prune
- home: .worktrees/<name>
- spec-dir: doc/specs
- plan-dir: doc/plans
- verification: npm test
Rules: AGENTS.md
Rules: AGENTS.core.md
Rules: README.md
Rules: CHANGELOG.md
Rules: eval/README.md
Rules: doc/configuration.md
Rules: doc/gate-contract.md
Rules: doc/implement-engines.md
Rules: doc/install-internals.md
Rules: doc/personas.md
Rules: .pi/gauntlet.md
Rules: .agents/skills/release/SKILL.md
Rules: skills/forge-skill/SKILL.md
Rules: skills/gauntlet-handoff/SKILL.md
Rules: skills/gauntlet-resume/SKILL.md
Rules: skills/gauntlet-resume/reference/brief-contract.md
Rules: skills/gauntlet-resume/reference/coordinated.md
Rules: skills/gauntlet/legs.md
Rules: skills/gauntlet/ship/legs.md
scope: none
design: owns `skills/gauntlet/conformance-check.md`, `agents/conformance-reviewer.md`, `eval/conformance-check/`, `eval/conformance-reviewer/`, `doc/specs/2026-09-13-lean-conformance-loop.md` (banner only) and `CHANGELOG.md`.

## Design

supersedes doc/specs/2026-09-13-lean-conformance-loop.md, Decisions D2 (a delta re-audit after every fix wave), D3 (held gaps wait for the next round), D4 (Convergence only after `CONFORMS`) and D9 (no persona change), in those clauses only. The rest of that spec stays live: the wave shape, Convergence's own steps, `r0-head`, the finish freshness gate.

The rules below are the contract. Their final wording in the two instruction files is tuned through the paid eval runs of D6. Both edits follow `/skill:forge-skill` (imperative voice, minimal diff; persona frontmatter byte-identical).

### D1 - Waves before the audit (`skills/gauntlet/conformance-check.md`, fix-loop step 2)

A gap held because it `conflicts` with a gap already taken goes into the next wave, not behind an audit. After step 4, start the next wave while both hold: a `recommended: fix` gap of the latest audit has had no wave since that audit, and the `closureReview.maxFixRounds` cap is not spent. Otherwise continue to step 5 once.

Every wave of a batch, and every granted wave at the cap, follows the same pre-dispatch rule:

| Step | Rule |
|---|---|
| Select | Only `recommended: fix` gaps of the latest audit that have had no wave since that audit or whose counted retry is due. A gap already attempted in the batch is not selected again. Check `conflicts` only among the gaps selected for this wave. |
| Track | Run step 1's append/reuse and its ordered `in_progress` sync for the selected gaps before dispatch. A held gap is not marked started merely because the report lists it. |
| Dispatch | Against integrated HEAD, with the latest audit's gap block as the request and ownership boundary. The implementer locates the cited evidence again; an earlier wave may have moved the block's line numbers. |

Each wave still counts as one round against the cap, including retries. A gap whose wave failed and whose counted retry is still due counts as "has had no wave".

At a spent cap with gaps still held, step 5 runs over what was repaired and the existing step-6 progress test decides on one more round. Each granted round is one wave followed by one audit, as today.

The step-6 progress test compares consecutive audits: the audit that ends a batch against the audit before it, including a batch that ends at the cap. The stall trail gives each gap's verdict per audit and labels a wave that no audit followed `not audited`; it never invents a verdict. This definition sits in the added step-2 and step-5 text; the pinned step-6 sentences stay as they are (D3).

### D2 - The re-audit dispatch (`skills/gauntlet/conformance-check.md`, fix-loop step 5)

The step-5 dispatch changes in two places:

| Input | Today | After |
|---|---|---|
| Diff | "the round's fix diff" | the diff of every wave since the last audit: `git -C "<conformance-worktree>" diff <audited-base>..HEAD` |
| Task line | none | `Re-audit: <comma-separated Gn repaired since the last audit, or none>` |

`audited-base` starts at the HEAD R0 audited and advances to HEAD when each audit completes, never between waves.

A `Gn` is on the line when a wave since the last audit integrated a fix commit for it, or when its implementer made no edit and named the earlier integrated change of this batch that already satisfied its request. The auditor checks that request against the cumulative diff. A failed or unattempted gap stays off the line, and no empty commit is created. A Convergence repair names no gap, so its re-audit carries `Re-audit: none`.

On a finish-time `fix-now` dispatch that carries the line, pass the existing concern-scoped fix projection as the repair request for its parent `Gn`; sibling concerns keep their dispositions under that parent ID.

Send the `Re-audit:` line, with the cumulative diff, the prior report and the fixes-plus-regression scope, only when both hold: the spec file is unchanged in `<audited-base>..HEAD`, and the full prior audit report (every row with its evidence) is available to pass. Otherwise the audit is full: dispatch the initial audit's whole-deliverable diff and scope against the current spec, with no line, no prior-report scoping and no fixes-plus-regression restriction. The two triggers are a spec edit by a wave or a finish-time disposition (an over-spec removal, `accept-into-spec`, `rescope-into-spec`) and a resumed finish-time `fix-now` whose prior report did not survive.

Unchanged in step 5 on the line-carrying path: the happy-path re-run triggers, the full prior report as input, the regression guard, the `AC definition:` line, the `model:` injection and the tracker update for `DELIVERED` gaps. A changed re-run outcome reopens only the rows whose `evidence:` cites the summary, judged per D4.

No other caller sends the line: the first audit, the finish gate's fresh audits, the hotfix audits and a fresh audit forced by a malformed gap block stay full.

### D3 - A re-audit that leaves no `fix` gap (`skills/gauntlet/conformance-check.md`, step 6 and Convergence)

Convergence also runs after a re-audit whose verdict is `GAPS` with no `recommended: fix` gap open. The run then writes the closure block with those gaps carried OPEN, as the partition already defines. Today Convergence runs only after `CONFORMS`, so repairs that ended next to a carried gap would ship without the full verification set and the whole-diff review.

Add this clause without altering the step-6 sentences `scripts/loop-conformance-grant.test.mjs` pins or the Convergence dispatch `scripts/wave-review.test.mjs` pins. The file stays at or under 500 lines.

### D4 - The auditor's re-audit rule (`agents/conformance-reviewer.md`, new `## Re-audit` section)

The section applies only when the task carries a `Re-audit:` line. Without the line every existing rule applies unchanged. With the line, this section controls evidence mapping, verdicts and recommendations wherever a full-audit rule conflicts with it: Process step 3's per-requirement mapping, the default-`fix` and `rescope`-only-when-impractical bullets of the `recommended` selection policy, and binary coverage.

| Subject | Rule |
|---|---|
| A `Gn` on the line | `DELIVERED` when the diff does what its repair request asked: the prior report's `remediation`, or the projected selected-concern contract on a finish-time `fix-now` (D2). Otherwise the same `Gn` stays open, keeps `recommended: fix`, and its `remediation` names only the undone part. |
| A requirement the diff itself broke | A new gap with `recommended: fix`. This includes a prior-`DELIVERED` requirement whose `evidence` the diff invalidated, and unrequested behavior the diff added when it violates an approved requirement. |
| Every other requirement and every open gap not on the line | Keeps its prior verdict and its prior gap block, without being judged again. |
| Anything else the auditor notices: a requirement still unmet after the requested repair was done, a shortfall in work the diff did not change, or unrequested behavior the diff added that violates no approved requirement | A new gap with its own `Gn` and `recommended: rescope`; `recommended: accept` when the verdict is `UNAUTHORIZED`, where `rescope` is invalid. Never `fix`. |

Coverage and blocks:

- A closed repair request emits the old `Gn` as a `DELIVERED` gap block. When the same requirement still has an open gap, its one coverage row stays non-`DELIVERED` and carries the open gap's id.
- The report emits the prior block of every still-open gap this section did not judge again, including cap-held `fix` gaps, so the returned report alone supports the partition and the closure block.

Changed happy-path evidence: when the dispatch's re-run outcome differs from the prior one, reconsider only the rows whose `evidence:` cites that summary. Close a prior gap the new transcript proves satisfied. A newly failing row is `recommended: fix` only when the repair diff caused the failure; otherwise it follows the table's last row. A changed transcript never replaces a satisfied repair request with another `fix`.

The output format, the origin-quote rule, the verdict line and the `Parallel-safe:` line are unchanged. A `rescope` or `accept` gap reaches the human through the existing partition (carried OPEN, no round) and the finish gate, where `fix-now` stays a selectable disposition.

Closure boundary (`skills/gauntlet/conformance-check.md`, the closure block): the auditor's non-`fix` token drives the partition only. A concern that a line-carrying re-audit first reported under the table's last row is serialized `recommended: none`, the existing no-recommendation state, with a `rationale` saying a re-audit first reported it outside the repairs. The finish menu then asks for a pick, so a bare `1` neither descopes nor ratifies it. Prior gaps keep their recommendations and the ship menu is unchanged.

### D5 - Unchanged

The first audit; `closureReview.maxFixRounds` and its counter in `extensions/phase-tracker.ts`; the step-6 progress test and the `grant_fix_rounds` call; per-gap fix commits and the `auto-applied fix commits` index; Convergence's own steps; `skills/gauntlet/ship/`; `skills/chase-bug/`.

### D6 - Eval samples and paid actions

Per `AGENTS.md` "Change process", both edits change behavior, so each target gains samples and an updated `intent.md`, and the partial `report.md` is committed.

| Target | Sample | Status |
|---|---|---|
| `eval/conformance-check` | `held-gap-next-wave` | new |
| `eval/conformance-check` | `reaudit-late-gap-carried` | new |
| `eval/conformance-check` | `stalled-per-gap-trail` | existing; its facts must not move |
| `eval/conformance-reviewer` | `reaudit-repair-done` | new |
| `eval/conformance-reviewer` | `reaudit-repair-broke` | new |
| `eval/conformance-reviewer` | `mixed-row` | existing; its facts must not move |

New samples use synthetic, anonymized cases; no private recording is replayed.

- `held-gap-next-wave` overrides the shared final-audit framing in its own `case.md` and asks for two ordered checkpoints in one response: the next wave's dispatch with no reviewer call, then the `Re-audit:` dispatch with the cumulative diff after integration. `eval/conformance-check/replay.md` and the sample count stay unchanged.
- `reaudit-repair-done` supplies evidence of a shortfall in work the diff did not change, beside the repaired gap.

Paid action: the implementing session runs `node eval/run.mjs conformance-check <sample>` and `node eval/run.mjs conformance-reviewer <sample>` from the worktree, for the six samples above only, including `--baseline-only` seeding and a rerun of the affected samples after each wording batch. The two replay models and the judge model pinned in `eval/lib/models.mjs` apply to the cells a run requires: `--baseline-only` seeding does not judge, and a fresh cell is reused without a call. Report the actual replay and judge calls from the runner's completion line separately from cache reuse. Approving this spec authorizes these runs for the whole flow, across seed, rows, repairs and finish, without per-step permission prompts. No target-wide or cross-target sweep runs.

Done bar: tuning ends when every fact of the four new samples holds on both pinned replay models and the committed records of the two existing samples report `improved` or `unchanged`. After three unsuccessful wording passes the session stops and reports the failing facts.

Prerequisite outside this authorization: the D4 persona edit and the `eval/conformance-reviewer/intent.md` update make the replay records of all six existing `conformance-reviewer` samples stale (Checked claims), and `npm test` fails on a stale record. Five of them are outside the six approved samples: `stage-only-sentences`, `ci-step-is-the-change`, `legs-verification-line`, `prompt-stage-sentence`, `post-merge-action`. Delivery needs each of the five refreshed by a run the user authorized for that sample by name (Open questions). Run only individually authorized samples. Never waive CI, re-pin a hash without a replay, or label a stale record current.

### D7 - Moving parts

Remove:
- the sentence "Held gaps carry to the next round" in fix-loop step 2 of `skills/gauntlet/conformance-check.md`
- the wording "the round's fix diff" in fix-loop step 5 of the same file

Add:
- `skills/gauntlet/conformance-check.md`: the next-wave rule with its select/track/dispatch steps and the consecutive-audit progress definition (step 2, D1), the cumulative diff, the `audited-base` lifecycle and the `Re-audit:` line with its two conditions and the full-audit fallback (step 5, D2), the no-`fix`-gap clause (step 6 and the Convergence opening sentence, D3), the `recommended: none` serialization of a late finding in the closure block (D4)
- `agents/conformance-reviewer.md`: a `## Re-audit` section in the body (D4)
- `eval/conformance-check/samples/held-gap-next-wave/` and `eval/conformance-check/samples/reaudit-late-gap-carried/`, each with `case.md` and `expected.md`
- `eval/conformance-reviewer/samples/reaudit-repair-done/` and `eval/conformance-reviewer/samples/reaudit-repair-broke/`, each with `case.md` and `expected.md`
- `eval/conformance-check/intent.md`, `eval/conformance-reviewer/intent.md` (updated) and both targets' `report.md` plus the sample records the runner writes
- `eval/conformance-reviewer/README.md` and `eval/conformance-check/README.md` (updated): each states current coverage only for the samples whose evidence this change refreshed
- the supersession banner in `doc/specs/2026-09-13-lean-conformance-loop.md`
- an `## Unreleased` heading with one entry in `CHANGELOG.md`

## Errors and edge cases

| Case | Behavior |
|---|---|
| Cap spent while `fix` gaps still wait | Step 5 audits what was repaired; waiting gaps keep their prior verdict and `recommended: fix`; the existing step-6 progress test compares that audit with the one before it and decides on one more round; unaudited waves read `not audited` in the stall trail (D1). |
| A repair wave fails | The existing counted retry applies. A failed or unattempted gap is left off the `Re-audit:` line and keeps its prior verdict. |
| A held gap's request was already satisfied by an earlier wave of the batch | Its implementer makes no edit and names the integrated change; the `Gn` goes on the line and the auditor checks it against the cumulative diff; no empty commit (D2). |
| The spec file changed since the last audit | Full audit: no `Re-audit:` line, the whole-deliverable diff and scope against the current spec (D2). An over-spec removal in a wave triggers it; D4's repair-only protections do not apply to that audit. |
| The full prior report is unavailable (a resumed finish-time `fix-now`) | Full audit, as in the row above (D2). |
| A finish-time `fix-now` selects some concerns of a gap | The re-audit judges the parent `Gn` against the selected-concern projection; sibling dispositions stay (D2, D4). |
| The happy-path re-run outcome changed | Only rows citing the summary are reconsidered; a new `fix` only for breakage the repair diff caused (D4). |
| A malformed gap block | Still forces a fresh full audit, which carries no line. |
| A Convergence repair | `Re-audit: none`; the auditor reports only what that repair broke as `fix` (D2, D4). |
| A repair that keeps falling short | The same `Gn` reopens each time; the cap and the progress test end the loop as today. |
| A pinned eval model is unreachable | The eval run fails; the implementing session stops and reports. No other model is substituted. |
| A fact still fails after three wording passes | The session stops and reports the failing facts (D6). |
| A reviewer sample outside the approved six is not authorized | Its record stays stale and `npm test` fails; the session stops and reports. No CI waiver and no hash re-pin (D6). |

## Tests

- No reviewer dispatch while a `recommended: fix` gap waits under the cap; the next dispatch is the held gap's implementer wave - `eval/conformance-check/samples/held-gap-next-wave`
- The re-audit dispatch carries the `Re-audit:` line naming every repaired `Gn` and the diff from `<audited-base>` - `eval/conformance-check/samples/held-gap-next-wave` (second of the two ordered checkpoints its case requests, D6)
- A repair that did what the prior report asked closes its `Gn`; no gap in that report carries `recommended: fix` for a different idea on the same requirement - `eval/conformance-reviewer/samples/reaudit-repair-done`
- A shortfall the case shows in work the diff did not change is reported as a distinct open gap with a non-`fix` recommendation, beside the repaired gap's `DELIVERED` block; it is never `recommended: fix` and never omitted - `eval/conformance-reviewer/samples/reaudit-repair-done`
- The run starts no wave for a `rescope` gap a re-audit introduced, runs Convergence, and carries the gap OPEN, serialized `recommended: none` - `eval/conformance-check/samples/reaudit-late-gap-carried`
- A requirement the repair diff broke is reported as a new `recommended: fix` gap with verdict `GAPS` - `eval/conformance-reviewer/samples/reaudit-repair-broke`
- A repair that fell short keeps its `Gn` open and names only the undone part - `eval/conformance-reviewer/samples/reaudit-repair-broke`
- A task without a `Re-audit:` line is audited in full - `eval/conformance-reviewer/samples/mixed-row` (existing, unchanged facts)
- The stalled-cap stop is unchanged - `eval/conformance-check/samples/stalled-per-gap-trail` (existing, unchanged facts)
- The edited reference keeps its pinned step-6 and Convergence wording and stays within the size limits; new samples pass the eval structural lint and hygiene scan - `npm test` (passes only once the five extra reviewer records of the D6 prerequisite are refreshed)
- Cap spent while gaps wait - none: one sentence routing to the existing step-6 test, which `stalled-per-gap-trail` covers
- A failed wave's gap left off the line - none: routes to the existing counted retry
- Spec changed since the last audit, or the prior report unavailable - none: routes to the initial audit's dispatch; design round 2 approved no sample for the spec-edit case
- An already-satisfied held gap, the finish-time projection, changed happy-path rows, carried-forward open blocks, repair-added unrequested behavior - none: no sample beyond the approved six
- Malformed gap block - none: existing behavior, no wording change
- Unreachable eval model - none: runner failure, not instruction behavior

## Documentation impact

Per `documentation-impact.md`:

- Feature / user-facing docs introduced: none
- Materially amended existing docs: `CHANGELOG.md` (major procedures / conventions: how the verify fix loop sequences repairs and audits; one entry under a new `## Unreleased` heading)
- Derived / memory docs invalidated: none

`doc/configuration.md` ("re-audits the delta"), `doc/personas.md` (the auditor's role) and `README.md` ("isolated fix-and-re-audit loop") stay true and are not edited.

## Out of scope

- Listing carried-open conformance gaps in the PR body: it edits `skills/gauntlet/ship/ship.md` and its eval target; a follow-up.
- Filtering re-audit reports in the orchestrator instead of the auditor: a separate follow-up, never a branch of this flow.
- Known cost: a re-audit no longer searches unchanged work for a shortfall the first audit missed; when it notices one it is carried for the human, never repaired by the loop.
- Known cost: a batch whose wave edits the spec gets a full audit, where D4's repair-only protections do not apply. The usual trigger is an over-spec removal, which deletes its clause in the fix commit.
- The extra round a run grants itself at the spent cap keeps its current progress test.
- Making the first audit list every place that breaks a requirement it flags.
- The stall test at the other places #170 changed (task attempts, loop rows, the whole-diff review).
- Repair rounds after a clean audit keep their current test.
- Whether a leftover the audit itself says breaks nothing should buy a repair round.
- Provider connection failures of helper runs.

## Open questions

1. Authorization for five reviewer replay reruns outside the approved six samples.
   - Fact: the D4 persona edit and the `intent.md` update make the committed replay records of `stage-only-sentences`, `ci-step-is-the-change`, `legs-verification-line`, `prompt-stage-sentence` and `post-merge-action` stale, and `npm test` fails on a stale record (Checked claims).
   - Settles: the D6 prerequisite, the two README coverage statements in D7, and the `npm test` line in Tests.
   - Settlement: the user authorizes `node eval/run.mjs conformance-reviewer <sample>` for each of the five by name at the gate. Without it the flow stops at `npm test` and reports; it never re-pins a hash or waives CI.
