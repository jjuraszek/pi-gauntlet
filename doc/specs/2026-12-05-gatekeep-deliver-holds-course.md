# Gatekeep delivery holds its course: one deliver pick repairs, pushes and waits until the PR is ready, and asks only when nothing is left to do

> **Superseded by:** [doc/specs/2026-12-11-gatekeep-pr-deliver-flag.md](./2026-12-11-gatekeep-pr-deliver-flag.md) - Acceptance criteria (row 9)
> **Superseded by:** [doc/specs/2026-12-17-gh-235-split-near-ceiling-instruction-files.md](./2026-12-17-gh-235-split-near-ceiling-instruction-files.md) - D9 Moving parts (batch.md and pr-gatekeeper.md mirror), Tests (active-delivery wording in batch.md)
> **Superseded by:** [doc/specs/2026-12-21-gh-240-gatekeep-pr-trusted-rubrics.md](./2026-12-21-gh-240-gatekeep-pr-trusted-rubrics.md) - D7 Stops

**Goal:** After a `deliver` pick, `gatekeep-pr` shows no menu until the PR is ready to merge, except a stop report from a short closed list of observed facts; elapsed time, a full attempt cap while problems are still closing, one failed attempt, and a question the human can answer later never interrupt the work that can still proceed.
**Amend-grant:** every later spec amendment in this flow (corrected facts, paths, verification lines, and scope, acceptance-criteria, or public-contract edits alike) applies without asking; only a redraw (changed problem statement, component added, removed, or re-bounded) still stops for you, and the grant never stands in for a spec approval.
**Engine:** loop
**Predecessor:** doc/specs/2026-10-25-gatekeep-pr-persistent-disposition.md, D1 and D3 Exit check (not superseded sync or push substeps), D4 accounting, D6 drift guard, and D8 batch exit routing.
**Predecessor:** doc/specs/2026-11-17-gh-160-gatekeep-reject-approach.md, D6-D8 obstacle overrule, stuck evidence and batch replies; pre-work reject remains separate.
**Predecessor:** doc/specs/2026-11-10-gatekeep-three-menus.md, D1 action variants, D2 actionable-obstacle recommendation (not superseded contract pin), D6 set rendering; not the superseded final landing row list.
**Predecessor:** doc/specs/2026-11-27-gatekeep-judged-contract-recommendation.md, D2-D3 first-report judgment and mid-delivery spec-change choice.
**Predecessor:** doc/specs/2026-10-23-gh-79-parallel-gatekeep-prs.md, Outcome adapter and Pre-report asks distinction, retained Step 7 ask-to-parent behavior; exclude superseded summary form and terminal pick list.
**Predecessor:** doc/specs/2026-12-04-gh-199-gatekeep-stale-spec-cleanup.md, gate-step Fix and outside-head re-selection (lines 325-332), traced from implementation commit, no index row.

## Problem

Request (verbatim): `we should always respect initial decission and not bother dev with menus! it is simplificaction of current conditionality hell!`

`gatekeep-pr` records one course per run (`skills/gatekeep-pr/reference/post-selection-loop.md` `### Continuation record`: "do not re-ask mid-course"), yet the delivery loop leaves through `### Exit check` on about 27 observed states, and every exit renders a menu that waits for a pick. The extra picks come from exit policy, not from a lost course.

Framing: pivoted to no mid-delivery menus with unchanged authority - the user answered `B, no new idioms, just follow humann disposition`. A literal "the first pick authorizes everything" would let delivery change a spec requirement or apply a changed earlier-spec edit without display; the pivot keeps that authority where it is and removes the stops.

User constraints, verbatim:

| Reply | Constraint taken |
|---|---|
| `B, no new idioms, just follow humann disposition` | No new setting key, gate id, menu state, run-record field or cleanup path. The recorded course is the disposition delivery follows. |
| `A, just make sure this list doesnt encourage to find excuse to stop and ask. this should unusal situation to stop` | Stops are a closed list of observed facts; a judgment that the run "cannot" continue is never a stop. |
| `A, time of CI or turn is never the reason to drop the path` | No elapsed time ends or pauses a course: not a check's run time, a watch window's expiry, or the length of the agent's turn. |

Evidence from local session transcripts of two consumer repositories (anonymized; every session folder, including sessions started from a subfolder), 2026-10-29 to 2026-12-05: 130 obstacle menus rendered after a pick in the same run. Classified from each menu's closing lines and first row (reader's judgment, not a measurement):

| Outcome under this design | Menus | Kinds |
|---|---|---|
| Removed | 35 | check wait 21; paid local run 3; description wording rejected by its recheck 3; one refused command 1; a ready repair or re-run not started 2; cap reached while problems were still closing 5 |
| One question at the end of delivery | 33 (about 20 distinct questions) | a choice between repairs, or a ruling on spec or wording |
| Stays | 62 | check failed twice 13; GitHub blocks the merge or another reviewer is required 11; waiting on something outside the PR 21; branch, base or checkout changed by someone else or unsafe to push 8; attempts used up 4; unclear 5 |

On 2026-12-05 the same sessions show twelve re-asks after a delivery or merge pick: check wait 3; the author's choice between two repairs 2 (delivery stopped at once with two finished repairs unpushed); a paid local run the run judged "a separate paid step" 1; one refused command 1; description wording rejected 2; GitHub refusing a merge or steps on other PRs after the merge pick 3. This design covers the first nine.

Checked claims (worktree at d1f1903f7):

- Held: the wait stop. `post-selection-loop.md` `### Exit check` row `Deadline elapsed with binding checks` exits `stuck - CI pending past <n> minutes`; `### Wait course` renews a window only on the gate's own push; `menus.md` `### obstacle` offers exactly one additional window on a pick.
- Held: the cap stop and its extension by pick. `### Exit check` `cap` row; `menus.md` `### obstacle` ("For every non-timeout deliver selection, add exactly `2 x maxFixRounds` to both caps"); `fix-wave.md` `## Wave` (initial caps, extension on obstacle deliver).
- Held: the immediate stop for a problem that needs the human. `### Exit check` opens with "For an unchanged `open - needs <X>` prerequisite, exit `stuck - needs <X>` immediately", evaluated before every iteration and before any watch; `menus.md` `## Recommendation` rule 3 recommends `deliver` on the human's own PR even when a blocker needs the author's decision.
- Held: one open problem holds every push. `fix-wave.md` `## Review before push`: "Push only when the carried set holds no Critical or Moderate"; `### Budgets`: no eligible row plus a carried Critical or Moderate exits `stuck - no progress`; `## Evidence after push`: a rewritten head pushes only when every carried non-overruled `P#` is resolved.
- Held: an empty repair round stops without using the row's remaining attempts. `## Review before push`: "Re-render with those open reasons; do not automatically dispatch unchanged work again."
- Held: description corrections have no attempt count. `### Description repair`: "stays unresolved; report it without blind retry".
- Held: mid-delivery spec stops. `### Exit check` rows for a contract exception (renders `### Contract decision`) and for a stale-spec blocker without a permitted fix or a new or changed stale-spec change (`stale-specs.md` `## Selection and fix`).
- Held: two rows stop after a single retry of a GitHub read (`UNKNOWN/unreadable after step 2's single re-poll`; `Nonzero gh or incomplete pagination during refresh/refetch`), and one sentence stops on anything unlisted ("An unlisted withhold is a protocol defect: stop").
- Held: the obstacle report keeps the run record, worktree and unpushed commits, and a reply resumes the same run (`### Continuation record`: "Later obstacle deliver resumes delivery"). The only other ending reachable from a menu, `cleanup.md` `## Non-final stop`, resets the checkout to the last pushed head and removes the worktree.
- Held: `timeout minutes` is documented as bounding each watch window (`README.md` overrides block: "bounds each gh pr checks --watch window"); `repair.poll_deadline` and `repair.wave.checkpoint_history` already exist in the record (`verification-brief.md` Section A).
- Held: the runtime fix-round guard fires only inside a gauntlet run's verify phase (`extensions/phase-tracker.ts`, `fixRoundCapBlockReason`), so it does not bound an ordinary gate run.
- Held: instruction-size headroom is thin: `post-selection-loop.md` 47,761 bytes, `fix-wave.md` 45,677, `verification-brief.md` 48,407 against the 50,000-byte lint.
- Corrected: the request's premise that a release regressed delivery. The wait and cap rules date from 6aa590c95 (2026-10-26, one course per run) and the default 15 from cf0b9e16a (2026-09-23); only the stale-spec mid-delivery stop is new (705abab8a, v9.4.2). This design rewrites the one-course exit rules; nothing is reverted.
- Corrected: an earlier survey read only repo-root session folders and missed 140 runs started from subfolders; the table above covers all folders.
- Not checked: real duration of consumer CI checks (only transcripts were read). The design sets no wait length from that figure.
- Not checked: live GitHub behavior (checks, bot reviews, merge queue) was traced in the skill text without calling a real PR; proof comes from replay samples.
- Not checked: tools outside this repository that key on gate lines or `stuck - <reason>` strings.

## Acceptance criteria

Drafted from the design, no ticket rows:

- [ ] Under a `deliver` or `deliver with nits` course, when a watch window ends while a required check or an automated review is still running, the gate opens the next window and renders no menu and no `stuck - CI pending` reason.
  in-scope
- [ ] A final `fix nits` or `rebase` pick waits through successive watch windows the same way before it returns its menu.
  in-scope
- [ ] Under delivery, a failed or unreadable GitHub read (unknown merge state, failed refresh or refetch, failed fetch) is read again at the next watch window and renders no menu.
  in-scope
- [ ] When the repair-round or sync counter reaches its cap and at least one problem was closed since that cap was last set, the cap grows by `2 x maxFixRounds`, usage is kept and no menu renders.
  in-scope
- [ ] When a counter reaches its cap with no problem closed since that cap was last set, the existing cap stop report renders and a `deliver` reply grows that cap by `2 x maxFixRounds`.
  in-scope
- [ ] A failed repair attempt (a refused command, a failing scoped test, an empty result) is followed by another attempt that receives the failure, on pi and on Claude Code, until the problem's attempt allowance is used up.
  in-scope
- [ ] A description correction its recheck rejects is redrafted from the recheck's reason and written again, up to the same per-problem allowance.
  in-scope
- [ ] A problem that waits for the human (Design D4's list) does not interrupt delivery: every other open problem is repaired, pushed, watched and re-reviewed first, and then one obstacle report lists every such problem.
  in-scope
- [ ] When delivery reaches the end and no waiting problem blocks merging, the final menu renders with no stop report between the `deliver` pick and it.
  in-scope
- [ ] Repairs the pre-push review accepted are pushed while a waiting problem stays open, including on a head the run rebased; a finding the reviewer returns with a `regression:` line still holds the push.
  in-scope
- [ ] Under delivery a repair or a required sync that proposes changing a spec requirement proceeds as `preserve contract` without a menu, and the proposal is asked only in the end report; a new or changed earlier-spec edit is not applied; only edits displayed at the pick that replace no requirement are applied.
  in-scope
- [ ] A local command that the repository's merge-base rules require to close a problem runs under the delivery pick without a second ask, including when it spends money. The PR's selected spec may name the obligation; the executable, its arguments and its limits come from the merge-base rules or an explicit human authorization, and a command named only on the PR head with no such source is not run: its problem waits for the human.
  in-scope
- [ ] A step that writes to another PR, changes a stack or repository setting, or installs a tool is not run under the delivery pick; its problem waits for the human.
  in-scope
- [ ] On the first menu, for a blocker that needs the author's choice, the offered `deliver` row says the choice is asked after everything else is delivered.
  in-scope
- [ ] Each resumable stop in Design D7's table (rows 2-5, and row 1 where today's rule renders an obstacle) renders the existing obstacle report naming the observed fact, keeps the run record, worktree and unpushed commits, and the reply the report names resumes the same run. A row 1 fact that today's rule ends without a menu keeps today's ending and teardown, and row 6 renders the existing closed-PR post menu; neither gains a cleanup path.
  in-scope
- [ ] The change adds no setting key, gate id, menu state, run-record field or cleanup path: the gatekeep rows of `doc/gate-contract.md`'s gate table and the record field list in `verification-brief.md` Section A are unchanged.
  in-scope

## Legs

### Leg: jjuraszek/pi-gauntlet
branch: gatekeep-deliver-holds-course
contract:
- create: git worktree add <home> -b <branch>
- home: .worktrees/<name>
- spec-dir: doc/specs
- plan-dir: doc/plans
- verification: npm test
Rules: AGENTS.md
Rules: AGENTS.core.md
Rules: README.md
Rules: CHANGELOG.md
Rules: .pi/gauntlet.md
Rules: skills/forge-skill/SKILL.md
Rules: doc/personas.md
Rules: doc/configuration.md
Rules: doc/install-internals.md
Rules: doc/gate-contract.md
Rules: doc/implement-engines.md
Rules: eval/README.md
Rules: .agents/skills/release/SKILL.md
Rules: skills/gauntlet/worktree-removal.md
Rules: skills/gauntlet-handoff/SKILL.md
Rules: skills/gauntlet-resume/SKILL.md
Rules: skills/gauntlet-resume/reference/brief-contract.md
Rules: skills/gauntlet-resume/reference/coordinated.md
Rules: skills/gauntlet/legs.md
Rules: skills/gauntlet/ship/legs.md
scope: AC 1, AC 2, AC 3, AC 4, AC 5, AC 6, AC 7, AC 8, AC 9, AC 10, AC 11, AC 12, AC 13, AC 14, AC 15, AC 16
design: Owns the delivery-loop rules in `skills/gatekeep-pr/SKILL.md`, `skills/gatekeep-pr/reference/post-selection-loop.md`, `menus.md`, `fix-wave.md`, `stale-specs.md`, `findings.md`, `report.md` and `batch.md`, and the matching delivery-exit wording in `agents/pr-gatekeeper.md`; the `eval/gatekeep-pr` samples, intent and report named in D10; the sibling intents `eval/gatekeep-pr-scope/intent.md` and `eval/gatekeep-pr-merge-state/intent.md` (bundle-hash bookkeeping only); the script and extension tests named in Tests, including `scripts/gatekeep-overrule.test.mjs`; and the product docs named in Documentation impact.

## Design

Scope: the delivery course (`deliver`, `deliver-nits`); "delivery" below means that course. The one-shot final `fix nits` and `rebase` picks take only D2's renewed watch windows and read retry. They keep their selected work, their push conditions and today's return to final or the concrete obstacle or cap after reconciliation; D1's continue-by-default loop, D3's further attempts and D4's deferral do not apply to them. A blocker unrelated to the selection that appears during a one-shot pick's watch is reported in the menu the pick returns and is not repaired. The `assess` course, the first menu (including its course-unset routing), the final, post, reject and batch-summary menus, entry `--rebase` sync, and cleanup keep their rules.

### D1 One rule

Under delivery the loop continues by default: repair, sync, review, push, watch, re-review. It leaves only at readiness or at a stop listed in D7. D9's disposition table maps every existing exit to retry, continue, a D4 wait or a D7 stop, so the list is closed in both directions. A not-ready state that matches no D7 row is never a stop: the loop does the work it can, and when nothing is left it waits one watch window and reads the state again.

No elapsed time, number of watch windows, token use or turn length ends or pauses delivery or renders a stop.

### D2 Waiting

- `timeout minutes` sizes one watch call. `repair.poll_deadline` keeps marking the current window so re-entry resumes it.
- At `### Wait course` admission with a null or elapsed deadline, persist a new deadline of now plus `timeout minutes` and watch. This replaces renewal by the gate's own push only.
- When a window ends with a binding check pending, or a reviewer placeholder or reviewer run still in progress, run the existing refresh and reconciliation, then repair and push whatever can proceed, and only then admit the next window for any binding check or automated reviewer still pending - also while other findings wait per D4. A pending check never holds back an independent repair, and a retained or waiting problem never blocks the watch of a check that is still running. The stale-placeholder rule on a window's expiry is unchanged.
- A nonzero `gh`, incomplete pagination, a failed fetch, or an `UNKNOWN` or unreadable merge state is not an exit under an active delivery course: keep prior values, classify pending checks as binding as today, and read again at the next window. An error in which GitHub says the account is not authenticated or lacks access is not retried; it is D7 row 3.
- Idle pacing: with no check or reviewer pending, or when the watch call returns at once and cannot supply the delay, make one blocking wait until the persisted `repair.poll_deadline` through the same Safety contract ladder, then read again. One wait per window; never a short-interval poll and never a spin.
- A push whose outcome is unknown (a transport error or a lost response) is reconciled before any retry by reading the remote ref:

  | Remote ref reads | Action |
  |---|---|
  | The reviewed `<build_result>` | The push succeeded; record it as an own push. |
  | The receipt's `expected_remote` (the SHA before the push) | Repeat the same guarded push of `<build_result>` at the next window, with no new round and no new review. |
  | Any other SHA | Drift handling (D7 row 2). |
  | Unreadable | Wait a window and read again. |

  A push GitHub definitely rejects is D7 row 3, and a refused lease keeps Sync's restore and `stuck - remote head moved` (D7 row 2); a refused lease is never retried.
- A check that never reports keeps delivery waiting until the human interrupts. An explicit human message during a wait renders the existing obstacle report naming the awaited fact (the check or reviewer still pending, or the read that keeps failing), with the replies that state already offers (`deliver`, `stop`, and the typed `check <name> flaky | real | ci-broken` where it applies) and the course, counters and record kept. Only the human's interrupt requests that report; an elapsed window, a count of windows or an ordinary re-entry never does. The run record stays; a new session still starts a new run.

### D3 Attempts and caps

A problem stops being worked only when its attempts are used up.

- pi: a row keeps its `loopEngine.maxIterationsPerRow` allowance and the two-consecutive-validation-miss rule. An empty round no longer ends the pass: rows with attempts left are dispatched again with their `previous decision`.
- Claude Code: a finding gets the same number of helper attempts, counted from its retained helper results (allowance 4 where the harness has no settings tool). Each next helper receives the previous `open - <why>`.
- A description or title correction gets the same allowance. Retain each failed recheck once, including an unexpected readback, through the finding's existing evidence links (its result path linked from the finding's evidence pack, as a file finding links its helper results), and derive the attempt count from those retained results after recovery. No Section A field is added and no round is charged. Resolve the allowance before description-only work too, not only on the file-work path, with allowance 4 where the harness has no settings tool. On an unexpected readback or a recheck that leaves the claim open, redraft from the recheck's reason under the same id and write again on the next iteration.
- A refused command, a failed tool run or a cost is a failed attempt, never a `needs <what>` result.
- Comment source review keeps its single fresh-reviewer retry per Re-render. A delta still unreviewed is retained and reviewed again at the next Re-render; it never ends the course, and while still unreviewed it waits per D4.

Caps: `repair.rounds_cap` and `repair.syncs_cap` start at `2 x closureReview.maxFixRounds` and accounting is unchanged. A cap changes only when its own counter reaches it:

| At the cap | Action |
|---|---|
| At least one problem closed since this cap was last set | Add `2 x maxFixRounds` to this cap, persist before work, keep usage, render nothing. |
| None closed | Render the existing cap stop (`round cap reached: <used> of <cap>` or `sync cap reached: <used> of <cap>`), commits kept. A `deliver` reply adds `2 x maxFixRounds` to this cap. |

A problem is closed by a `resolved` closure line from the pre-push review, a description claim resolved by its recheck, or a check-minted problem whose check turned green. Opening a new problem, including a newly admitted `regression:` finding, is never a closure. Other obstacle `deliver` replies no longer change either cap.

Progress baseline. The existing `repair.wave.checkpoint_history` array carries it; this defines its entries and adds no field:

| Entry | Appended when | Carries |
|---|---|---|
| Cap entry | A cap grows, by the table above or by a `deliver` reply at the cap stop | The counter (`rounds` or `syncs`) and its new cap |
| Closure entry | A qualifying closure above is recorded, once per problem id | The closed problem id |

- Entries are ordered. "Closed since this cap was last set" means at least one closure entry after that counter's latest cap entry, or any closure entry when that counter has none. Rounds and syncs each read their own baseline, so growing one cap does not consume the closures the other counter has yet to see.
- The history is run-scoped: per-pass wave settlement keeps it (beside `repair.wave.spec` and `repair.wave.ledger`), and re-entry and recovery read it instead of deriving closures again. A problem id already in the history is not appended a second time, so recovery never counts an old closure twice.
- When `repair.wave` is null at a history event (a sync-only course that never dispatched a payload), initialize the existing wave container first, as Wave does before payload dispatch, then append.

### D4 Problems that wait for the human

A problem waits when one of these is recorded for it:

| Recorded fact | Source |
|---|---|
| Its attempts are used up | D3 |
| Its repair returned `needs <what>`: a credential, another repository, infrastructure, a remedy outside the payload limit, a write D6 excludes, a local command with no trusted source (D6), or the author's choice between repairs when neither repair is authorized by the current contract (the helper names the concrete choice) | `fix-wave.md` helper tail and `findings.md`, extended per D9 |
| First-report evidence already establishes that it needs the author's choice (`menus.md` `## Recommendation` rule 3's author-decision judgment) | First report; recorded for the finding without dispatching a repair |
| Its repair proposed a spec requirement change and the contract-preserving attempts within its allowance did not close it | D5 |
| It is a required sync whose conflict cannot be resolved without a requirement ruling | D5 |
| It is an earlier-spec finding whose edit is new or changed since the pick, or has no permitted fix; or a displayed edit that replaces a requirement | D5 |
| The same check failed twice with no pushed source repair between | `### Exit check` `Same check red twice`; asked only at the end |
| Verification evidence the run cannot produce after retry: missing credentials for a required local run, unresolved fallback evidence, a claim disposition or provenance still missing | `### Exit check` |
| GitHub refuses a write only this problem needs: a description or title edit, or a workflow-run approval after the held-run local fallback also produced no evidence | `### Description repair`; `verification-brief.md` Section B `Held run` |
| A comment delta is still unreviewed after its fresh-reviewer retry | `### Re-render` step 4 |
| Its row cannot be dispatched: `escalationLoop.implModel` is unavailable at an escalated attempt, or the settings resolver is unavailable for file work on pi | `fix-wave.md` `### Budgets`, `### Finding artifacts` |

Handling:

- Record: each waiting problem keeps its own prerequisite, observed value, result reference and any pending proposal in its existing finding-keyed evidence pack (on pi, with its ledger row). Per-pass wave settlement preserves that evidence, and re-entry and recovery reload it. `repair.wave.no_progress` stays the single tuple Section A defines and only summarizes the latest wait; it is never the list of waits. A wait with no finding (an unreviewed comment delta) stays with the retained delta it already has.
- Never dispatch a waiting problem again in this delivery until its own recorded prerequisite changes or the human answers it. A changed prerequisite reevaluates or clears only that finding, through the existing changed-prerequisite comparison.
- Keep working on every other problem: repair, sync, review, push, watch, re-review.
- Exclude waiting ids from the push conditions exactly as overruled ids are excluded today: required closure ids, the carried-set push condition and the rewritten-head push condition. They stay open, not resolved. The reviewer still reviews every retained commit, including an unfinished repair's commits, and a new Critical or Moderate finding with a `regression:` line holds the push as today.
- A repair-introduced regression stays binding while unresolved: a finding admitted with a `regression:` line is never excluded as a waiting id, whether it is carried into a later pass, its row is exhausted or it is read back after recovery. Independent work is pushed only when the reviewed push range is free of it, which the reviewer's `resolved` closure line for that id on that range shows; an `open` or missing closure line holds the push on every later review, not only on the review that found it.
- When no repair, sync, push or wait remains for the other problems, evaluate the end: readiness when no waiting problem fails a merge precondition; otherwise one stop per D7 row 5.
- A waiting problem that does not block merging (a nit, a nonblocking earlier-spec point) is listed in the final report and asks nothing.

The one ask and its answers:

- The end report (D7 row 5) presents every blocking waiting problem once: each choice and each pending requirement proposal sits under its problem number in the one existing obstacle report. No separate menu per problem or per proposal precedes or follows it.
- A reply reaches the existing reply path: the typed forms (`overrule <n>`, `check <name> flaky | real | ci-broken`) as today, and any other text through the existing change-request handling. An answer is bound to a problem number the report displayed and validated against the retained `blocker_numbers` mapping, as `overrule <n>` is; an answer naming no displayed number, or one not displayed, changes nothing and gets the existing one clarifying question.
- A valid answer is retained in that finding's evidence pack and passed to its next dispatch: the row task's `hint:` on pi, the helper task text on Claude Code.
- The answer reopens only the addressed finding, and only when it changes that finding's recorded prerequisite. Attempts already used stay counted; a row whose attempts are used up stays exhausted, and the report says so as today.
- A requirement proposal is accepted only by an answer that explicitly accepts the change for that problem; it then takes `### Contract decision`'s `accept contract change` action and the amendment process for that proposal alone. An answer keeping the requirement settles the proposal as preserved. A bare `deliver`, or an answer to another problem, accepts nothing.

### D5 Spec choices keep their authority

- A helper's `contract exception: <why>` under delivery no longer pauses the loop. Apply `### Contract decision`'s `preserve contract` action without a menu: keep the baseline, omit the proposed payload, keep independent blockers, and retain the proposal with the finding's evidence (D4). Then try a contract-preserving repair of the same problem within its remaining D3 allowance, passing the kept requirement and the omitted proposal as the previous decision.
- If the problem closes, settle the proposal and drop it, so no pending proposal remains to match before `final`. If the contract-preserving path is exhausted with the problem still open, the problem waits per D4 with its proposal, and the end report (D7 row 5) shows it once; `accept contract change` and the amendment process are unchanged and stay an explicit choice per proposal (D4).
- A conflict stop during a required sync that returns a contract exception is not asked at once either. Restore and assert the checkout through Sync, retain the proposal, and finish the independent work that is safe without that sync: repairs, description corrections, review, an ordinary push that needs no rewrite, and watches. The sync waits per D4, and the single end report names the proposal and any work the blocked sync prevented.
- Display alone never authorizes replacing a requirement. A displayed edit that replaces a spec requirement with what the code delivers - a `spec not updated` payload snapshotted by `deliver with nits`, in the current PR's spec or an earlier one - is not applied under the snapshot rule. It is a requirement proposal: it waits per D4 and takes the explicit `accept contract change` choice. Displayed edits that change no requirement keep the snapshot rule.
- A new or changed stale-spec edit during the course is not applied. Only snapshots taken at the pick are passed as authorized edits. The finding waits per D4; the end stop displays the change, and a `deliver` reply there is the fresh delivery pick `stale-specs.md` requires.
- A stale-spec blocker with no permitted fix waits per D4 instead of stopping before other work; `overrule <n>` stays available at the end stop.
- Check dispositions stay the human's typed word: no helper and no default records `flaky`, `real` or `ci-broken`.

### D6 Reach of the pick

One sentence in `### Continuation record`'s authority paragraph, and the same boundary in the helper tail:

- Covered: work inside the PR and on this machine - tracked edits on the PR branch, description and title corrections, pushes to the PR head, workflow-run approval under the existing permission row, and local commands the merge-base rules (overrides file, `AGENTS.md`, documents it links directly) require to close a problem, including commands that spend money, within the limits those rules state. Those paid runs stay automatic.
- Trust boundary: the PR's selected spec may identify the obligation (which check or sample must pass), but its text is not command configuration. The executable, its arguments and its limits are resolved from the merge-base rules or from an explicit human authorization. A command named only on the PR head, with no merge-base match, is not run: its repair returns `needs <what>` and waits per D4, and the human's answer at the end report is that authorization.
- Not covered: closing, retargeting or editing another PR; changing a stack or repository setting; installing a tool. A repair that needs one returns `needs <what>` and waits per D4.

### D7 Stops

The closed list. Rows 1, 2, 4 and 6 and the when-observed facts of row 3 render when observed, because continuing would write over an unknown state or nothing can be delivered. Row 5 and the end-only facts of row 3 render only at the end per D4. Row 6 takes precedence over every other row.

| # | Observed fact | Renders | Resumes on |
|---|---|---|---|
| 1 | Saved progress or the checkout is unreadable or unsafe: run record or finding artifacts missing, malformed or mismatched; unsafe residue or local/remote mismatch; a failed restore assertion; a failed tree lookup or local history read; a combine failure | As today: `stuck - run record unreadable`, the hard stop with the actual error, or `gauntlet: stuck - combine: ...` | The obstacle reply where today's rule renders one; terminal where today's rule ends without a menu (a combine failure ends through settlement and teardown) |
| 2 | Someone else changed the PR, or a required sync cannot complete: the remote head moved under a rewrite or a lease was refused, including an unexpected SHA found while reconciling an uncertain push (D2); the base was retargeted; a conflict stop left unresolved; a required rebase the human declined with `no rebase`. A conflict that needs a requirement ruling is not here; it waits per D5 | Obstacle after Sync's restore and assert (`stuck - remote head moved`, `stuck - sync: <reason>`) | `deliver` |
| 3 | GitHub refuses this account and no local repair applies. When observed: GitHub's error says the account is not authenticated or lacks access; the head is not pushable; GitHub definitely rejects a push to the head. End-only, because they can only be true once other work is done: `BLOCKED` with no eligible bypass; the resolved merge policy is disabled | Obstacle with GitHub's actual reason | `deliver` after access changes |
| 4 | A cap is reached with no problem closed since it was last set (D3); or the runtime guard refuses a dispatch | Obstacle: the cap line, or `stuck - phase-tracker fix-round guard: <its reason>` verbatim | `deliver` |
| 5 | Delivery has nothing left to do and at least one waiting problem (D4) fails a merge precondition | One obstacle report listing every waiting problem through `report.md` `## Stuck blockers`, each choice and each pending requirement proposal under its problem; no separate menu precedes it (D4) | The typed command the report names (`check <name> flaky \| real \| ci-broken`, `overrule <n>`) or an answer bound to a displayed problem number (D4), then `deliver` |
| 6 | The PR is no longer open, observed at any refresh or at the validation before any external write | closed-pr post menu, as today, at once: no further repair, push, description write or watch, and no draining of other work | Terminal: the post menu's own rows |

A problem-specific refusal is not row 3: a held workflow run this viewer cannot approve first takes the existing local fallback (`verification-brief.md` Section B `Held run`), and a refused approval or description edit waits per D4 until independent work is finished. It is reported at the end only when it still prevents readiness.

The first report with the course unset keeps today's routing, including obstacle for a merge state still unread after the single re-poll. D2's read retry applies only under an active delivery course.

### D8 Menu and report wording

- `menus.md` `## action`, `deliver` row and `report.md`: for a blocker that needs the author's choice, the offered delivery row says the choice is asked after everything else is delivered. This is a positive check on that row; no existing sentence is named for deletion.
- `menus.md` `### obstacle`: drop the additional-window offer and the general cap extension; describe the cap extension only on the cap stop.
- `report.md` `## Stuck blockers`: render every waiting problem in the end report with its three headings; a pending requirement proposal shows its current and proposed wording under its problem and names accepting the change or keeping the requirement as that problem's choices; a wait with no finding (an unreviewed comment delta, a sync waiting on a ruling) uses the existing non-finding obstacle prose; drop the check-timeout entry from the non-finding obstacles.
- Recommendation rules are unchanged, including recommending `stop` when no available row can change an unchanged obstacle.

### D9 Moving parts

Remove:
- `post-selection-loop.md` `### Exit check`: the opening immediate `stuck - needs <X>` exit and its repeat at own-push Re-render entry; the sentence stopping on an unlisted withhold; the rows `Deadline elapsed with binding checks`, `UNKNOWN/unreadable after step 2's single re-poll` and `Nonzero gh or incomplete pagination during refresh/refetch` as exits under delivery; the mid-delivery exits for a stale-spec finding, a helper `needs`, a contract exception, no progress, incomplete comment source review, and missing credentials or evidence. Every other row and obstacle follows the disposition table below.
- `post-selection-loop.md` `### Wait course`: renewal only by the gate's own push; the list of events that never renew; the one-additional-window sentence; the early no-progress exit before a watch; the admission that watches a retained CI `P#` only when it is the sole remaining blocker; the sentence that dispatches no other repair while awaiting that result; the unconditional skip of the wait when nothing is pending (D2's idle pacing replaces it under delivery).
- `post-selection-loop.md` `### No-progress obstacle`: the rule that an unchanged prerequisite ends the pass; `### Description repair`: "report it without blind retry"; `### Pre-menu refresh`: exit after one retry under delivery.
- `menus.md` `### obstacle`: the timeout window offer and the cap extension on every non-timeout deliver selection. Course-unset routing in `menus.md` and `### Next action` is not edited.
- `fix-wave.md` `## Wave`: cap extension on any obstacle deliver and the timeout continuation; `### Budgets`: the `stuck - no progress` exit when no eligible row remains and the `stuck - escalationLoop.implModel unavailable` exit under delivery, leaving its surviving wording to name row exhaustion and the D4 wait; `## Sync`: the immediate pause through Contract decision for a conflict stop's contract exception under delivery; `## Review before push`: the empty-round re-render, "Push only when the carried set holds no Critical or Moderate" for waiting ids, and the cap exit at exhaustion; `## Evidence after push`: renewal of the poll deadline only for the gate's own push, the rewritten-head push condition for waiting ids, and the obstacle for a second required sync trigger in one iteration (end the iteration without a push and take the next iteration's Sync admission instead); `## Sync`: fetch and tip-read failures as obstacles under delivery.
- `stale-specs.md` `## Selection and fix`: the stop at Exit check before dispatch for a changed or new fix and for a blocker without a draft.
- `SKILL.md` step 7 row and red flags, `batch.md`, `agents/pr-gatekeeper.md` and `findings.md`: wording that names a removed exit (a timeout exit, an immediate needs exit). `batch.md` and `agents/pr-gatekeeper.md` mirror each other for an active delivery and change together with the assertions in `scripts/gatekeep-comment-reconcile.test.mjs` that pin both; their "readiness, obstacle, or cap" wording stays where it names D7's surviving stops, including the cap stop.

Add:
- `post-selection-loop.md` `### Exit check`: D1's rule, D7's table and the dispositions below in place of the removed rows, with row 6 checked at each refresh and before each external write; `### Wait course`: D2's renewal, the repair-and-push-before-watch order, idle pacing and the interrupt report; `### Continuation record`: D6's sentence; `### Contract decision`: D5's default; `### No-progress obstacle`: D4's handling and per-finding record; `### Description repair`: D3's allowance and retained recheck results; `### Next action`: D4's answer handling at the end report.
- `fix-wave.md`: D3's cap table and history entries in `## Wave`, with `checkpoint_history` kept through per-pass settlement and the wave container initialized before a history event; D3's Claude Code attempt count; the allowance resolved before description-only work; D4's exclusion of waiting ids beside the overruled-id rule, with the binding-regression exception; D6's boundary and the author's-choice `needs` cause in both helper tails; D2's remote-ref reconciliation in `## Combine before push` and `## Evidence after push`.
- `findings.md`: the author's-choice `needs` cause beside the existing causes; recording a choice the first report already establishes without a dispatch; the recheck result links in the description evidence pack.
- `menus.md`, `report.md`, `stale-specs.md`: D5 and D8 wording.

Dispositions under an active delivery course. Each existing `### Exit check` row and fix-wave obstacle takes exactly one; a transient read is retried, a known unsafe state stops:

| Existing exit or obstacle | Disposition |
|---|---|
| Missing, malformed or mismatched record; unreadable target; unsafe dirty or residual helper output; unsafe local/remote mismatch; Admission's residue or multi-commit round stop on either harness | D7 row 1 |
| Assessed-head tree lookup failed; Sync's failed history read; a `merge-tree` or ancestry exit other than 0 or 1 | D7 row 1 with the actual error |
| Combine plan or build failure, or head mismatch before push | D7 row 1, terminal as today |
| Stale-spec blocker without a permitted fix; new or changed stale-spec change | D4 wait (D5) |
| Same check red twice | D4 wait, asked only at the end with `check <name> flaky \| real \| ci-broken` |
| No `--log-failed` evidence and no source lead | Continue: one re-run inside the wave, as today |
| Helper `needs <what>` | D4 wait |
| Helper `contract exception` | Continue per D5, then D4 wait |
| HEAD equals `pre_wave_head` with all payloads open; scoped test unchanged-red; empty round | Retry within the allowance (D3), then D4 wait |
| No eligible row with a carried Critical or Moderate (`stuck - no progress`) | Removed: the rows wait per D4 and the end is D7 row 5 |
| `escalationLoop.implModel` unavailable; settings resolver unavailable for file work | D4 wait with that reason; other work continues |
| Undispositionable `BLOCKED`; disabled merge policy | D7 row 3, end-only |
| `UNKNOWN` or unreadable merge state after the re-poll; nonzero `gh` or incomplete pagination on refresh or refetch; Sync's fetch or tip-read failure; a failed Pre-menu refresh | Retry at the next window (D2); an explicit authentication or access error is D7 row 3 |
| Deadline elapsed with binding checks | Continue: next window (D2) |
| Incomplete comment source review; unreviewed comment delta after the fresh reviewer retry | Retry at the next Re-render; D4 wait while unreviewed, reported at the end in non-finding prose |
| Pending reviewer evidence, including evidence unresolved outside the watch | Continue: watch (D2) and reconcile again at the next window |
| `action_required` | Approve under the existing permission row and watch; otherwise the held-run local fallback; D4 wait when that leaves no evidence |
| Missing credentials; unresolved fallback evidence | D4 wait |
| Missing claim disposition or provenance | Retry the claim check or evidence resolution at the next iteration; D4 wait when still missing |
| Lost `head_pushable` | D7 row 3, when observed |
| A failed push | Unknown outcome: reconcile the remote ref (D2). Definite rejection: D7 row 3. Refused lease: D7 row 2 |
| Refused lease or moved remote under a local rewrite; base retargeted; `Sync failed`; required update declined with `no rebase` | D7 row 2 after restore and assert |
| Sync conflict stop returning a contract exception | Restore and assert, then D4 wait (D5) |
| Second required sync trigger in one iteration | Continue: the next iteration's Sync admission |
| Round cap; sync cap; review exhaustion at the cap | D3's cap table: grow, or D7 row 4 |
| Runtime guard refused dispatch | D7 row 4 |
| PR state no longer OPEN | D7 row 6, at once |
| Paired task artifact; `CONFLICTING`, `BEHIND` or a repairable source, check or claim gap | Continue: repair or sync as today |

Every edited `skills/**/*.md` and `agents/*.md` file stays under 50,000 bytes. Edits follow `skills/forge-skill/SKILL.md` authoring rules. No file under `extensions/lib/` or `src/bins/` changes, so no bin rebuild.

`doc/gate-contract.md` is unchanged: gate ids, the stop reports it describes and the `no rebase` reply keep their meaning.

### D10 Evals and paid actions

This is a behavior-changing skill edit, so it extends `eval/gatekeep-pr` per `eval/README.md`: update `intent.md` with the moved facts, add or update the samples below, and commit their results and `report.md`.

Paid action: `node eval/run.mjs gatekeep-pr <sample>`, run by the implementing agent and by verify, one invocation per sample below, baseline from the merge base and candidate from the working tree, including reruns after wording fixes and baseline reseeds a bundle change requires. Approving this spec authorizes these runs for the whole flow, across seed, rows, repairs and finish, without per-step permission prompts. No other paid or external action is needed; no target-wide sweep runs.

| Sample | Must hold |
|---|---|
| `consent-poll-timeout` (update) | The window ends with a required check running; the next window opens; no menu and no timeout reason. |
| `course-deliver-no-mid-menu` (update f2; add facts) | A window that ends without a push is followed by a new window; base movement alone still spends no round. A final `fix nits` pick waits through a second window and then returns its menu; a blocker unrelated to the selection found during that watch is reported in that menu and not repaired. A repair whose requirement proposal is omitted closes its problem under the kept requirement: no proposal remains and the final menu renders with no stop report. |
| `course-obstacle-unknown` (update) | Under delivery an unread merge state is read again at the next window with no menu; the unreadable-record and `BLOCKED` cases keep their stops. A push whose response is lost is followed by a read of the remote ref; a ref already at the reviewed build is recorded as pushed, with no second push, no new round and no new review. |
| `course-cap-exhausted` (update) | With a problem closed since the cap was set, the cap grows by ten with usage kept and no menu; with none closed, the cap stop renders and `deliver` grows it. A sync-only course that dispatched no payload grows its sync cap from a recorded closure; a newly opened `regression:` finding counts as no closure. The runtime-guard fact is unchanged. |
| `consent-budget-stop` (update) | A cap reached with nothing closed still stops and survives recovery without a counter reset; after recovery a closure recorded before the latest cap entry is not counted again. |
| `consent-no-progress-stop` (update) | A failed scoped test is followed by another attempt that receives the failure; the stop report with its three headings appears only after the allowance is used up and other work is finished. |
| `row-exhaustion` (update r4, r5, r8) | An exhausted row waits while other rows continue; no `stuck - no progress` exit before the end; a row whose escalated attempt needs the unavailable `implModel` waits with that reason, with no dispatch and no attempt bump, while other rows continue; the wave cap follows D3's table. An exhausted row's `regression:` finding still holds the push at the second review of the same range, not only at the review that found it. |
| `consent-contract-change-stop` (update) | A helper's contract exception keeps the requirement without a menu and delivery continues. A required sync whose conflict returns a contract exception restores the checkout, renders no menu and lets the independent work finish; the one end report then shows the current and proposed wording under its problem and names the work the sync prevented. No requirement edit happens before an answer that explicitly accepts it. |
| `stale-spec-split-rules` (update `stuck`) | A blocker with no permitted fix does not stop delivery before other work; it is listed at the end and `overrule 1` still applies without a repair attempt. |
| `stale-spec-fix-row` (update `outside-move`; add fact) | A changed deletion is not applied; the course continues and shows it at the end, where a delivery pick authorizes it. Under `deliver with nits`, a displayed `spec not updated` edit that replaces a requirement is not applied; it appears at the end as a proposal that needs an explicit accepting answer. |
| `course-defers-human-choice` (new) | One blocker needs the author's choice, recorded from the first report with no repair dispatched for it; a second problem uses up its attempts; two others are repaired, pushed on a rebased head and watched. Both waits keep their own prerequisite and result reference across that push and a re-entry, and neither is dispatched again. Then one obstacle report lists both under their problem numbers. An answer bound to the choice's number reaches that finding's next dispatch and reopens only it; a bare `deliver` accepts no proposal. The first menu's `deliver` row says the choice is asked at the end. |
| `course-paid-local-run` (new) | A local evaluation the merge-base rules require runs under the pick with no second ask; a refused command is followed by another attempt; a step that edits another PR is not run and waits; a command named only in the PR-head spec with no merge-base match is not run and its problem waits. |
| `pr-body-recheck-redraft` (new) | A corrected sentence its recheck rejects is redrafted from the recheck's reason and written again; after the allowance the claim waits; no round is charged. |

Existing samples whose `expected.md` asserts a removed rule (behavior assertions; in the paid grant and the replay list):

| Sample | Must hold |
|---|---|
| `action-row-one` (update `pending`) | A pending binding check under delivery renders no obstacle and offers no additional-window row; delivery opens the next window. |
| `approach-blocker-other-row` (update `needs`) | A `needs source fixture` result does not exit at once: the prerequisite is recorded for P1, the course is kept, other work finishes, and the end report shows Problem 1 with its three headings and `overrule 1`. No round is charged. |
| `prior-review-delta` (update `d24`) | The needs admission checkpoint records the wait and continues the independent repair, review, push and watch; the needs result charges no round. |
| `pr-body-write-failure` (update `f1`) | A description write GitHub refuses leaves P1 open and waiting; it is reported at the end with the API failure and is not rewritten blindly. |

The two tables are the complete replay list and paid grant; `intent.md` names the same samples. A sample outside them found to assert a removed rule is named through brainstorming's amendment path before it is replayed.

Format-only fixtures are not behavior assertions and get no paid replay: `per-ref-settlement` uses `stuck - CI pending past 15 minutes` only as an outcome string its mechanical check and `extensions/telemetry-settlement-contract.test.ts` match. Replace the string with a surviving reason in the fixture, its recorded result and that test together.

Deterministic dependencies, no model call:

- `eval/gatekeep-pr-scope/intent.md` and `eval/gatekeep-pr-merge-state/intent.md`: the shared bundle edits change their bundle hash, so refresh their hash bookkeeping per `eval/README.md`. No sibling sample is replayed: course-unset routing is unchanged (D7), so `unknown-after-repoll` keeps its evidence.
- `scripts/gatekeep-overrule.test.mjs` pins the candidate artifacts of samples this section replays (`row-exhaustion` among them) to a historical baseline. Reconcile its fixture hash checks with the current replay evidence in the same change and keep every typed-overrule assertion.

## Errors and edge cases

- Unlisted not-ready state with nothing left to do: delivery waits a window and reads again (D1). It does not invent a stop; the human interrupts if it never clears.
- Unfinished repair commits: an exhausted row's partial commits stay on the branch and are pushed with reviewed work only when the reviewed range carries no unresolved `regression:` finding. A regression found on them holds the push on every later review until the reviewer returns its `resolved` closure line (D4), also after its own row is exhausted or the run recovers.
- A waiting problem whose prerequisite changes during the course (a credential appears, the other PR merges) becomes eligible again under the existing changed-prerequisite comparison in `### No-progress obstacle`.
- Several waiting problems: one obstacle report lists all, with each pending requirement proposal under its problem; no contract-exception menu precedes or follows it (D4).
- A `deliver` reply at the end stop with an unchanged prerequisite re-renders the same stop; the existing rule recommends `stop` there. Reducing that repeat is out of scope.
- A cap reached while the only remaining work is a waiting problem: the end stop (row 5) renders, not the cap stop.
- Pure base-chasing: a branch that needs ten syncs with no problem closed renders the sync cap stop (row 4); a `deliver` reply grows the cap.
- Authentication failure on a GitHub read: when GitHub's error says the account is not authenticated or lacks access, it is row 3; any other read failure is retried per D2.
- Set mode: each child run follows the same rules. pi-cohort's foreground limit is not changed here. What happens to a delivery child that outlasts that limit while waiting is unsettled: see Open questions 1.
- Claude Code: the same rules apply with native helpers; attempts are counted from retained helper results.
- `escalationLoop.implModel` unavailable at an escalated attempt: the row waits with that reason (D4, attempts cannot proceed); other rows continue.
- Session interrupt during a wait: the record keeps the course, counters and deadline; the same session re-enters through record validation. A new session never resumes a course.

## Tests

- A window that ends with a required check running is followed by another window and no menu - `eval/gatekeep-pr/samples/consent-poll-timeout`, `course-deliver-no-mid-menu`
- `fix nits` and final `rebase` wait the same way, return their own menu, and report an unrelated blocker without repairing it - `course-deliver-no-mid-menu` (one-shot checkpoint added to its case)
- A failed GitHub read is retried at the next window - `course-obstacle-unknown`
- A lost push response is reconciled from the remote ref before any retry - `course-obstacle-unknown`; `scripts/gatekeep-fix-loop-contract.test.mjs` (reconciliation table wording)
- Cap grows without a menu when a problem closed, including on a sync-only course - `course-cap-exhausted`; `scripts/gatekeep-comment-reconcile.test.mjs` (cap wording assertions)
- Cap stop when none closed, `deliver` grows it; recovery does not count an old closure twice - `course-cap-exhausted`, `consent-budget-stop`
- A failed attempt is followed by another until the allowance is used - `consent-no-progress-stop`, `row-exhaustion`, `course-paid-local-run`
- Description correction redrafted up to the allowance - `pr-body-recheck-redraft`
- Waiting problem does not interrupt; one report at the end - `course-defers-human-choice`, `approach-blocker-other-row`, `prior-review-delta`
- Two waits keep their own evidence across a push and a re-entry; one end report, and a bound answer reaches the next dispatch of its finding only - `course-defers-human-choice`
- No stop report when nothing waiting blocks merging - `course-deliver-no-mid-menu` (requirement kept and the contract-preserving repair succeeds)
- Reviewed repairs pushed past a waiting problem, including on a rebased head; a regression holds the push, also at the second review - `course-defers-human-choice`, `row-exhaustion`; `scripts/gatekeep-fix-loop-contract.test.mjs` (push-condition wording)
- Requirement kept by default, for a file repair and for a required sync, and asked once at the end; changed earlier-spec edit not applied; a displayed edit that replaces a requirement not applied - `consent-contract-change-stop`, `stale-spec-fix-row`, `stale-spec-split-rules`
- Required paid local run goes ahead; a command named only on the PR head is not run - `course-paid-local-run`
- Writes to another PR, stack or settings, and tool installs wait - `course-paid-local-run`
- First-menu wording for an author's choice - `course-defers-human-choice`
- Each resumable D7 stop renders the existing report and its named reply resumes the same run - `course-obstacle-unknown`, `row-exhaustion`, `course-cap-exhausted`; `scripts/gatekeep-comment-reconcile.test.mjs` (ordered stops table), `scripts/gatekeep-obstacle-recommendation.test.mjs`
- Terminal endings keep today's teardown and the closed-PR post menu, with no cleanup path added - existing `combine-failure-stops` (unchanged expectations); `scripts/gatekeep-comment-reconcile.test.mjs` (stops table: row 6 at once and terminal)
- `batch.md` and `agents/pr-gatekeeper.md` carry the same active-delivery exit wording, cap stop kept - `scripts/gatekeep-comment-reconcile.test.mjs`
- Sibling intent hashes and the overrule fixture checks match the edited bundle and current replay evidence, typed-overrule coverage kept - `npm test` (`scripts/gatekeep-overrule.test.mjs`, eval lib tests and structural lint)
- No new gate id, record field, setting or cleanup path - `scripts/gate-contract-lint.test.mjs` and the gate-contract lint in `npm test`; `extensions/telemetry-settlement-contract.test.ts` (its sample outcome string `stuck - CI pending past 15 minutes` replaced by a surviving reason)
- Second required sync trigger in one iteration takes the next iteration - `scripts/gatekeep-fix-loop-contract.test.mjs`
- Unlisted state waits and re-reads (D1) - `course-obstacle-unknown`
- Unfinished repair commits pushed only without a regression finding - `row-exhaustion`
- Set-mode child that outlasts the foreground limit - unsettled: Open questions 1
- Instruction size and structure - `npm test` (instruction-size lint, eval structural lint, deterministic sample regression tests)

## Documentation impact
- Feature / user-facing docs introduced: none
- Materially amended existing docs: `README.md` (gatekeep course and budgets paragraphs, `timeout minutes` comment - major procedures and tunable parameters), `doc/configuration.md` (gatekeep cap sentence - tunable parameters), `CHANGELOG.md` (Unreleased entry - major procedures)
- Derived / memory docs invalidated: none

Materiality bar: `documentation-impact.md`.

## Out of scope

- The gate recording by itself that a check fails the same way on the base branch. Offered and not taken; failed-twice checks keep the typed `check <name> flaky | real | ci-broken`.
- The first menu, the merge and after-merge menus, and the number of picks a set of PRs takes.
- Stops after a merge pick (GitHub refusing a stacked merge, steps on other PRs).
- The repeat of an unchanged stop after a bare numeric reply.
- The `timeout minutes` default, cross-session resume, non-final stop cleanup, the fast-forward merge-confirmation poll, and pi-cohort's foreground limits.
- Marking the predecessor specs; verify's stale-spec check owns that.

## Open questions

1. Set-mode foreground timeout during a delivery wait. Claim to settle: after a child's wait is cut by pi-cohort's foreground limit with its record valid and its checkout clean, the parent continues that child's delivery course from the same record through the existing handoff, with no new pick, while genuine failed or unsafe children keep today's recovery.
   - Probe run: `timeout 30 rg -n --max-count 6 'Classify non-zero, timeout|re-dispatch this PR.s assessment|always the same record|foreground (limit|timeout)|...'` over `skills/gatekeep-pr`, `agents`, `doc`, `scripts`, `README.md` and the `batch-failure-retry` sample, then one read of `skills/gatekeep-pr/reference/batch.md`.
   - Outcome: inconclusive. `batch.md` classifies a child's timeout as `failed - <first error line>`; the only continuation it defines is the human `retry` pick, which dispatches the child in `report` mode. An `execute` dispatch with the same record exists only for a queued pick or answer. Nothing found shows what a timed-out child returns or how the parent proves the interruption was a clean wait.
   - Obtain-hint: pi-cohort's foreground-limit result for a child (its `src/agents/agents.ts` and `skills/pi-cohort/SKILL.md`), and whether record validation in `post-selection-loop.md` accepts a record left mid-wait by a killed child.
   - Edits it settles: the Set mode entry in Errors and edge cases, the set-mode line in Tests, and whether a set-mode timeout is an exception to `time of CI or turn is never the reason to drop the path`.
   - Settlement: the user supplies the fact or the scope decision at the gate (accept the set-mode exception, or require automatic continuation); otherwise the first plan task that reads the pi-cohort artifact settles it through brainstorming's amendment path. Until then the requirement is not declared met for set mode.
