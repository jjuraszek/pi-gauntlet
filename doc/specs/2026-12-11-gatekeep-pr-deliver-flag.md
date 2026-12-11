# Opt-in `--deliver=approve|merge` auto-delivery for gatekeep-pr

**Ticket:** none
**Goal:** Add an opt-in `--deliver=approve` or `--deliver=merge` invocation flag to `gatekeep-pr` as a thin outer adapter that auto-advances intermediate menus until a pause condition or the post/cleanup menu, in both single-PR and multi-PR modes.
**Amend-grant:** every later spec amendment in this flow (corrected facts, paths, verification lines, and scope, acceptance-criteria, or public-contract edits alike) applies without asking; only a redraw (changed problem statement, component added, removed, or re-bounded) still stops for you, and the grant never stands in for a spec approval.
**Engine:** loop
**Predecessor:** none

## Problem

Gating small, routine pull requests in bulk with `gatekeep-pr` currently requires manual menu selections at both the initial repair/sync menu and the final approve/merge menu before reaching each pull request's post/cleanup menu. Operators want an explicit opt-in invocation flag (`--deliver=approve` or `--deliver=merge`) that applies to every pull request under consideration (explicitly listed or arg-less discovery) and simplifies keystrokes by automatically advancing through the normal flow until the post/cleanup menu, pausing only when rejection is recommended or existing guards prevent delivery or landing.

### Checked claims and premises

- **Held:** `gatekeep-pr` already supports an optional invocation flag (`--rebase [base]`), single-PR, multi-PR (pi only), and arg-less discovery (`skills/gatekeep-pr/SKILL.md:10-16`, `skills/gatekeep-pr/verification-brief.md:30-60`, `skills/gatekeep-pr/reference/batch.md:3-23`); discovery already excludes viewer-authored PRs (`-author:@me`), drafts, and approved PRs.
- **Held:** `viewer.login` and `pr.author` are already read during argument resolution for single typed PRs (`skills/gatekeep-pr/verification-brief.md:126-133`), discovery (`skills/gatekeep-pr/verification-brief.md:30-38`), and typed sets (`skills/gatekeep-pr/reference/batch.md:15-23`), enabling an upfront fail-closed own-PR check for `--deliver=approve`.
- **Held:** `gatekeep-pr` already provides the persistent `deliver` course (`skills/gatekeep-pr/reference/post-selection-loop.md:5-59`, `skills/gatekeep-pr/reference/fix-wave.md`) and a recommendation function that pins `reject` to row 1 when `reject` is offered and an open approach blocker's ground recommends reject (`skills/gatekeep-pr/reference/menus.md:27-35`).
- **Held:** Instruction files under `skills/` and `agents/` must stay under 50,000 bytes and 2,000 lines (`scripts/skill-size-lint.mjs:19-24`). Measured via `wc -c -l`: `post-selection-loop.md` is 49,962 bytes (38 free), `fix-wave.md` is 49,704 bytes, `verification-brief.md` is 48,407 bytes, `menus.md` is 31,087 bytes, `batch.md` is 24,366 bytes, `SKILL.md` is 15,754 bytes, and `agents/pr-gatekeeper.md` is 5,283 bytes.
- **Held:** `scripts/ci.mjs:396-397` forbids the word `telemetry` in `skills/gatekeep-pr/**/*.md`, `scripts/gate-contract-lint.mjs` validates `doc/gate-contract.md` markers, `.claude-plugin/marketplace.json:17` exports `skills/gatekeep-pr` as harness-portable, and `eval/gatekeep-pr/target.json` enumerates loaded skill files for replays.
- **Corrected:** `merge` is neither fixed to row 1 nor always squash-merge; row 1 is a dynamic recommendation (`skills/gatekeep-pr/reference/menus.md:7, 39-46`) and `merge` follows the repository's configured merge policy (`squash`, `merge-commit`, or `rebase`, defaulting to `squash`) with `--admin` on eligible `BLOCKED` (`skills/gatekeep-pr/reference/post-selection-loop.md:219-233`).
- **Corrected:** Recommending `reject` is not the only non-post pause; obstacles, repair/sync caps, contract exceptions, pre-report asks, non-pushable heads, draft state, missing write permission, disabled merge policy, `UNKNOWN`/unbypassable `BLOCKED`, `merge-queued`, and compare-and-swap drift also pause at existing menus (`skills/gatekeep-pr/reference/menus.md:15-95`, `skills/gatekeep-pr/reference/post-selection-loop.md:73-119`, `skills/gatekeep-pr/reference/batch.md:67-116`).
- **Corrected:** `skills/forge-skill/SKILL.md` (`## Authoring rules`) calls for one cohesive reference owner per concern rather than one file per rule; putting the whole adapter in one `skills/gatekeep-pr/reference/auto-deliver.md` file avoids scattering ownership across multiple files.
- **Corrected:** `gh pr review --approve` (`post-selection-loop.md:217`) has no `--match-head-commit` option, and REST review `commit_id` only records the reviewed commit rather than acting as an atomic live-head lock; auto-approve therefore reuses the existing `gh pr review --approve` handler after `Compare-and-swap` guards instead of inventing a separate REST approval protocol.
- **Corrected:** Multi-PR `pr-gatekeeper` children never execute terminal `merge`, `fast-forward`, `reject`, `wait`, `stop`, or post steps (`agents/pr-gatekeeper.md:15-20`, `skills/gatekeep-pr/reference/batch.md:95-116`), while `batch.md:39` leaves `approved_head` child-owned and omits `approve` from the interactive parent-owned terminal list; auto-delivery adds a narrow parent-only exception in `batch.md` for active `--deliver=approve|merge` runs and parent-executed auto-approve `approved_head` persistence, and the parent renders one serial post menu per PR after the summary rather than one combined cleanup menu.
- **Not checked:** Consumer repository PRs, merge policies, and write permissions - no live target PR or consumer checkout was supplied; examples and tests stay synthetic.

### Implicit dependencies checked

- GitHub CLI, Git, and authenticated viewer (`gh pr review --help`, `gh pr merge --help`, `gh auth status`, `git worktree list --porcelain`) - found; ordinary `gh pr review --approve` and `gh pr merge --match-head-commit` are used after `Compare-and-swap` guards.
- Pi / `pi-cohort` nested dispatch and explicit skill injection (`skills/gatekeep-pr/reference/batch.md:51-62`, `agents/pr-gatekeeper.md`) - found.
- Claude Code multi-PR set mode (`skills/gatekeep-pr/reference/batch.md:5-13`, `skills/gatekeep-pr/SKILL.md:13-17`) - not found; multi-PR remains pi-only while single-PR stays harness-portable.
- Installed spec index, Node, `jq`, deterministic CI suite, and replay harness (`package.json`, `scripts/ci.mjs`, `eval/gatekeep-pr/target.json`) - found.
- Consumer verification command, merge policy, PR roster, and write permissions - not checkable (no live target PR supplied; covered by synthetic fixtures).

### Framing

Framing: kept - the user confirmed `--deliver=approve|merge` is an opt-in keystroke-automation flag over unchanged `gatekeep-pr` behavior, auto-picking ordinary `deliver` (never `deliver with nits`) whenever available and `reject` is not recommended (including when `assess` would be recommended on another author's PR), auto-running `approve` or `merge` (including `--admin` on eligible `BLOCKED`) when ready, rejecting mixed own-PR multi-PR `--deliver=approve` invocations upfront, and stopping only when rejection is recommended or existing guards prevent advancing.

## Acceptance criteria

Drafted from the design, no ticket rows:

- [ ] Passing `--deliver=approve` or `--deliver=merge` on single-PR, multi-PR (pi), or arg-less discovery invocations parses in any order with `--rebase [base]`, while bare `--deliver`, unknown values, or duplicate `--deliver` flags stop before discovery, fetch, or provisioning with a one-line error naming `--deliver=approve` and `--deliver=merge`.
  in-scope
- [ ] Under `--deliver=approve`, single-PR, multi-PR, and discovery invocations reject the entire run before provisioning with a one-line error when `viewer.login` is unreadable, any PR author is unreadable, or any PR in the roster is authored by the viewer (naming every viewer-authored PR).
  in-scope
- [ ] At step 6 under `--deliver=approve` or `--deliver=merge`, an `initial` candidate where `deliver` is available and `reject` is not row 1 starts ordinary `deliver` (never `deliver with nits`) without rendering the `initial` menu, whereas an `initial` candidate with `reject` on row 1 or without `deliver` ends auto-delivery for that PR and renders the normal `initial` menu (including the saved rejection note preview).
  in-scope
- [ ] At step 6 under `--deliver=merge`, a ready `final` candidate with `merge` available (including eligible `BLOCKED` with `bypass_eligible == true` using `--admin`) executes `Merge course` under the repository's configured merge policy without rendering `final`, whereas a `BEHIND`-only own-PR `final` candidate where `merge` is unavailable ends auto-delivery and renders the normal `final` menu (leaving `rebase` manual).
  in-scope
- [ ] At step 6 under `--deliver=approve`, a ready `final` candidate with `approve` available runs `Compare-and-swap` freshness checks and executes the existing `approve` handler (`gh pr review --approve`), persisting `approved_head` on success before rendering the `approved` post menu (deferred after the summary in multi-PR mode).
  in-scope
- [ ] Rendering any menu (any post menu, `reject`-recommended `initial`, `obstacle`, `contract-exception`, `assess-terminal`, or ineligible `final`), emitting any pre-menu human question for affected PRs, or hitting a compare-and-swap invalidation, comment delta, head move, target change, or nonzero `gh` exit during auto-approve or auto-merge ends auto-delivery for the affected PR(s) and delegates to the existing guard outcome (rendering the refreshed or post menu, re-entering assessment on head move, or stopping on target-change / rewrite hard stops) with no automatic retry loop.
  in-scope
- [ ] In multi-PR mode on pi under `--deliver=approve` or `--deliver=merge`, `report` children perform no writes authorized by auto-delivery (preserving existing `--rebase` entry-sync authorization and confirmation rules) while the parent auto-dispatches parallel `execute` (`deliver`) batches with `queued pick: deliver` and direct invocation authority for deliverable PRs, auto-runs parent-owned `approve` or `merge` in roster order from the primary checkout for ready PRs, and renders the normal batch summary followed by serial per-PR menus for paused and terminal PRs.
  in-scope
- [ ] Single-PR `--deliver=approve` and `--deliver=merge` work on both pi and Claude Code while multi-PR `--deliver` stays pi-only, the three touched skill files (`skills/gatekeep-pr/SKILL.md`, `skills/gatekeep-pr/reference/batch.md`, and `skills/gatekeep-pr/reference/auto-deliver.md`) stay under 50,000 bytes and 2,000 lines, and `verification-brief.md`, `menus.md`, `post-selection-loop.md`, and `agents/pr-gatekeeper.md` remain unchanged.
  in-scope

## Legs

### Leg: jjuraszek/pi-gauntlet
branch: gatekeep-pr-deliver-flag
contract:
- create: git worktree add <home> -b <branch>
- home: .worktrees/<name>
- spec-dir: doc/specs
- plan-dir: doc/plans
- verification: npm test
Rules: AGENTS.md
Rules: skills/forge-skill/SKILL.md
Rules: doc/personas.md
Rules: doc/configuration.md
Rules: eval/README.md
Rules: doc/gate-contract.md
Rules: doc/implement-engines.md
Rules: README.md
Rules: CHANGELOG.md
Rules: doc/install-internals.md
Rules: .pi/gauntlet.md
Rules: .agents/skills/release/SKILL.md
Rules: skills/gauntlet-handoff/SKILL.md
Rules: skills/gauntlet-resume/SKILL.md
Rules: skills/gauntlet-resume/reference/brief-contract.md
Rules: skills/gauntlet-resume/reference/coordinated.md
Rules: skills/gauntlet/legs.md
Rules: skills/gauntlet/ship/legs.md
Rules: AGENTS.core.md
scope: AC 1, AC 2, AC 3, AC 4, AC 5, AC 6, AC 7, AC 8
design: Owns `skills/gatekeep-pr/reference/auto-deliver.md`, minimal hook and narrow-exception updates in `skills/gatekeep-pr/SKILL.md` and `skills/gatekeep-pr/reference/batch.md`, `README.md`, `scripts/gatekeep-auto-deliver.test.mjs`, `scripts/gatekeep-comment-reconcile.test.mjs`, `scripts/replay-facts.mjs`, `scripts/ci.mjs`, `eval/gatekeep-pr-scope/intent.md`, and `eval/gatekeep-pr/` (`target.json`, `intent.md`, `samples/overrides-own-block-only/case.md` `bundle-:` exclusion, six focused samples, their `results/<sample>/` records, and committed `report.md`). Keeps `verification-brief.md`, `menus.md`, `post-selection-loop.md`, `fix-wave.md`, `findings.md`, `cleanup.md`, `reject.md`, `report.md`, `assessment.md`, `sync.md`, `stale-specs.md`, and `agents/pr-gatekeeper.md` untouched.

## Design

### Architecture: outer adapter, zero internal schema or persona changes

Auto-delivery for a PR is governed by a one-way `active` / `ended` latch that ends before any human question covering that PR, before any menu renders (post menu or interactive pause), and before any failure, drift, or head-move re-entry, so the invocation flag never crosses a human turn or rearms at step 6. In single-PR mode the latch lives in invocation state (active only while no `gauntlet: question` or gate menu has been emitted and no drift/failure re-entry has occurred since invocation); in multi-PR mode the parent stores each PR's latch (`active` / `ended`) on its `<RUN_DIR>/roster` entry, never in the continuation record. Because it operates strictly from the outside as a thin adapter over the existing `gatekeep-pr` flow, there is no new continuation-record field in `verification-brief.md`, no new gate markers or terminal states, and no changes to `menus.md`, `post-selection-loop.md`, or `agents/pr-gatekeeper.md`.

### Exhaustive moving parts

Unlisted changes route through `amendment-surface.md`.

- **Remove:** none.
- **Add:**
  - `skills/gatekeep-pr/reference/auto-deliver.md` - single cohesive owner of `--deliver=approve|merge` positional grammar and parsing, upfront fail-closed own-PR/unreadable-author validation, one-way latch transitions, 5-row auto-pick decision table, drift/refusal guard delegation, and multi-PR parent auto-pick loop. Follows `skills/forge-skill/SKILL.md` authoring rules (imperative voice, low conditionality, compact tables, ASCII punctuation, no history, under 50,000 bytes and 2,000 lines, and never containing the banned word checked by `scripts/ci.mjs:396-397`).
  - `skills/gatekeep-pr/SKILL.md` - update frontmatter `argument-hint`, add one clause in the opening paragraph recognizing `--deliver=approve|merge` as explicit invocation-time pre-selection of `deliver` and the named terminal verb (keeping posts separately selected), add the `--deliver=approve|merge` argument bullet pointing to `reference/auto-deliver.md`, and update Steps table row 6 to read `reference/auto-deliver.md` when `--deliver` is active.
  - `skills/gatekeep-pr/reference/batch.md` - narrow adapter hooks and explicit exceptions only:
    - `## Admit before effects`: pre-fetch syntax check pointer to `reference/auto-deliver.md` `## Flag and upfront check` before minting `RUN_DIR`, plus post-metadata own-PR/unreadable-author validation pointer before printing `**PRs to gate:**` or provisioning (with `cleanup.md` `## Teardown` of the minted parent `RUN_DIR` on rejection).
    - `## Private handoff`: store each PR's `auto_deliver` latch (`active` / `ended`) on `<RUN_DIR>/roster` (not in the continuation record), and add the narrow exception authorizing the parent to persist `approved_head` only for its own successful `--deliver=approve` execution (keeping interactive `approved_head` child-owned).
    - `## Summary and menu round`: explicit narrow exception authorizing `reference/auto-deliver.md` `## Multi-PR auto-pick` only when `--deliver` is active to run auto-`deliver` execute batches and parent-owned auto-`approve`/`merge` in roster order from the primary checkout before rendering the summary, deferring all post menus until after the summary; interactive menu-round ownership, queueing, landing-order prohibition, and cleanup rules remain unchanged.
  - `README.md` - document `--deliver=approve|merge`, its positional grammar, and multi-PR sibling pause behavior (`BEHIND` / `UNKNOWN` after re-poll) in the `gatekeep-pr` usage and delivery sections.
  - `scripts/gatekeep-auto-deliver.test.mjs` and its registration in `scripts/ci.mjs` - adapter-specific deterministic contract assertions covering flag grammar, upfront own-PR/unreadable checks, one-way latch rules, 5-row decision table, guard delegation, and multi-PR parent outer loop (relying on existing `scripts/skill-size-lint.mjs`, `scripts/ci.mjs`, and a one-time merge-base path diff for AC 8 conformance rather than duplicating lint or pinning protected files).
  - `scripts/gatekeep-comment-reconcile.test.mjs` - update the two pre-flag `SKILL.md` regex assertions (`before any --rebase` and `| 6 Menu | \`reference/menus.md\` |`) to match the added `--deliver` hook text.
  - `eval/gatekeep-pr-scope/intent.md` - refresh its `for:` candidate hash after the `SKILL.md` edit, noting no change to `gatekeep-pr-scope` expected facts.
  - `scripts/replay-facts.mjs` - refresh the three historical assessed-candidate pins (`gatekeep-pr/plain-report`, `gatekeep-pr-scope/integration-not-judged`, `gatekeep-pr/overrides-own-block-only`) after the `SKILL.md` and `intent.md` hash updates, keeping their unaffected saved replay records pinned without a target-wide sweep.
  - `eval/gatekeep-pr/samples/overrides-own-block-only/case.md` - add `bundle-: skills/gatekeep-pr/reference/auto-deliver.md` so that historical `SKILL.md`-only sample's reconstructed baseline excludes the new `auto-deliver.md` entry, matching its existing `stale-specs.md` exclusion.
  - `eval/gatekeep-pr/target.json` (adding `{ "path": "skills/gatekeep-pr/reference/auto-deliver.md", "new": true }`; leaving `skills/gatekeep-pr/reference/batch.md` out of default `skillFiles` so batch samples load it via `bundle+:`), `eval/gatekeep-pr/intent.md`, six focused single-boundary samples under `eval/gatekeep-pr/samples/`, their selected `eval/gatekeep-pr/results/<sample>/` records, and committed `eval/gatekeep-pr/report.md` (leaving other existing samples unrun without claiming target-wide currency):
    - `deliver-initial-auto-advance`
    - `deliver-merge-final`
    - `deliver-approve-final`
    - `deliver-pause-latch`
    - `deliver-multi-pr-admission`
    - `deliver-multi-pr-parent-loop`

### Flag parsing, latch lifetime, and upfront check (`reference/auto-deliver.md` `## Flag and upfront check`)

1. **Positional grammar:** Accept an optional positional prefix of `<pr> [issue-ref]` (single-PR), `<pr> <pr>...` (multi-PR; positional issue refs remain disallowed in set mode), or an empty prefix (arg-less discovery), followed by a flag suffix containing optional `--deliver=approve|merge` and optional `--rebase [base]` in either order.
2. **`--rebase [base]` interaction:** When `--rebase` is immediately followed by `--deliver=...`, treat `--deliver=...` as the deliver flag and leave the rebase base omitted (`baseRefName`). When `--rebase <base>` precedes `--deliver=...`, or `--deliver=...` precedes `--rebase [base]`, keep `<base>`.
3. **Pre-fetch syntax rejection:** Reject before discovery, fetch, `RUN_DIR` minting, or provisioning with a one-line error naming `--deliver=approve` and `--deliver=merge`: bare `--deliver`, `--deliver=<anything else>`, duplicate `--deliver` flags, leading flags before PR tokens, or any positional PR/issue token after the first flag (except the single recognized `<base>` operand immediately after `--rebase` when not `--deliver=...`).
4. **One-way latch:** Hold the parsed target (`approve` or `merge`) and `active` / `ended` latch in invocation state for single-PR and per PR on `<RUN_DIR>/roster` in multi-PR parent state; never add a field to the continuation record. Transition affected PRs from `active` to `ended` before emitting any `gauntlet: question` (including `--rebase` other-author confirmation, unresolved worktree `create:` tokens, rung-4 verification command asks, or multiple spec-candidate asks), before rendering any menu, and before any failure, drift, or head-move re-entry. A set-wide question ends every PR it covers while preserving setup consent so those PRs continue manually after the answer. Once `ended`, a PR never rearms at step 6 (a paused PR whose human `deliver` later reaches `final` renders an interactive `final` menu).
5. **Upfront fail-closed own-PR and unreadable-author check (`--deliver=approve` only):**
   - **Single-PR:** Run after reading `viewer.login` and PR metadata during argument resolution and before displaying the PR entry or provisioning. Stop with a one-line error if `viewer.login` is `unreadable`, `pr.author.login` is unreadable, or `viewer.login` equals `pr.author.login` case-insensitively (`cannot use --deliver=approve on your own PR #<N>`).
   - **Typed multi-PR:** Run after `batch.md`'s metadata gather and `viewer.login` read, and before printing `**PRs to gate:**` or running `## Provision serially`. Treat a failed gather with a missing/unreadable author as an unreadable author triggering whole-run rejection (overriding `Leave failed gathers to their existing handling` for this gate). On unreadable `viewer.login`, any unreadable author, or one or more case-insensitive viewer matches: tear down the already minted parent `RUN_DIR` through `cleanup.md` `## Teardown`, suppress `**PRs to gate:**`, and stop with one error line naming every known viewer-authored PR (e.g., `cannot use --deliver=approve: your own PR(s) #<N>[, #<M>...] cannot be approved`, or naming unreadable viewer/authors).
   - **Arg-less discovery:** Stop on unreadable `viewer.login` before running `gh pr list` or printing any list (`cannot use --deliver=approve: viewer login is unreadable`). After `gh pr list` and discovery's filtering of drafts, approved PRs, and unanswered change requests (`verification-brief.md` Section A omits `author` on excluded draft and approved rows), validate every surviving PR's `author.login` before displaying the discovered list or provisioning (never relying solely on server-side `-author:@me`), rejecting the whole run on any unreadable or viewer-authored surviving entry.

### Outer auto-pick decision table (`reference/auto-deliver.md` `## Decision table`)

Evaluated at step 6 only while `auto_deliver` is `active` for the PR, after normal step 5 / Pre-menu refresh and Exit check have computed the candidate menu state, available rows, and row-1 recommendation (including the `reject` pin), and before rendering any menu. Emit no gate marker and render no menu when an auto-pick row matches. Take the first matching row:

| Candidate state and condition | Action |
|---|---|
| `initial`, `reject` is not row 1 (`[recommended]`), and `deliver` is available | Supply `deliver` (never `deliver with nits`): run `Pick lifecycle` (`work_started: true`, delete saved `reject.note_path`, clear `reject: null`), persist `course: deliver`, and enter step 7 D3 body. |
| `final`, flag is `--deliver=approve`, and `approve` is available | Supply `approve`: run `Pick lifecycle` (`work_started: true`) and execute the existing `post-selection-loop.md` `approve` handler (`Compare-and-swap` guards + `gh pr review --approve`, persisting `approved_head` on success). |
| `final`, flag is `--deliver=merge`, and `merge` is available (including eligible `BLOCKED` with `bypass_eligible == true`) | Supply `merge`: run `Pick lifecycle` (`work_started: true`) and execute `post-selection-loop.md` `### Merge course` (with repo merge policy and `--admin` when `BLOCKED` + `bypass_eligible == true`). |
| Any post state (`own-merge`, `approved`, `closed-pr`, `merge-queued`) | End auto-delivery for this PR and render the normal `menus.md` post menu (deferred after the summary in multi-PR mode). |
| Any other candidate state (`initial` with `reject` on row 1 or `deliver` unavailable, `obstacle`, `contract-exception`, `assess-terminal`, or `final` with target verb unavailable including own-PR base-lag `final`) | End auto-delivery for this PR and render the normal `menus.md` menu (including the rejection note preview when `initial` recommends `reject`). |

Rule notes:
- Invocation `--deliver=approve|merge` is a direct human selection at invocation, never PR or helper text. It never authorizes `deliver with nits`, `fast-forward`, `rebase` (as a standalone final pick), `reject`, `reply`, `overrule`, `check`, contract-exception decisions, or any post/cleanup step.
- On another author's PR where `assess` would be recommended at `initial` (`menus.md` rule 3) and `deliver` is available, row 1 matches: ordinary `deliver` runs independent fixes and stops at the resulting `obstacle` menu for the author decision.
- Under `--deliver=approve`, a `BEHIND` other-author PR does not reach `final` under unchanged `Exit check` (`final apart from base lag` requires the own-author `rebase` row); it follows the ordinary menu path (row 1 takes ordinary `deliver` when `initial` offers it, or row 5 pauses on `obstacle`), and `approve` runs only when the normal `final` offers `approve`.
- Under `--deliver=merge`, an own-PR `BEHIND`-only base-lag `final` switches `deliver` off and does not offer `merge`; row 5 ends auto-delivery and renders the ordinary `final` menu, leaving `rebase` manual.

### Auto-approve and auto-merge guard, baseline, and drift boundary

Both row 2 (`approve`) and row 3 (`merge`) reuse the existing `post-selection-loop.md` handlers (`Compare-and-swap`, `gh pr review --approve`, and `### Merge course`).

1. **`bypass_eligible` baseline for auto-merge:** Because auto-merge renders no `final` menu, `Compare-and-swap`'s `bypass_eligible` baseline is the `Pre-menu refresh` snapshot that admitted row 3. If `bypass_eligible` changes in either direction at CAS, end auto-delivery for this PR and take the existing refreshed outcome rather than silently switching to or from `--admin`.
2. **Comment and availability guards:** Preserve `Compare-and-swap`'s exact freshness checks (including any new or changed-body comment delta, pending reviewer row/run, failed refetch, or unreviewed delta, and target-verb availability).
3. **End automation before delegating to guards:** Whenever an auto-picked `approve` or `merge` hits any guard refusal, drift, or nonzero `gh` exit, claim no approval/merge, do not persist `approved_head`, end auto-delivery (`active -> ended`) for that PR BEFORE delegating to the existing guard outcome, and never enter an automatic retry loop or add an extra wait:
   - **Target (`baseRefName`) change:** Preserve `Next action`'s immutable-target exit (stops without rendering a menu).
   - **Head move under an outstanding rewrite:** Preserve Sync's restore/assert hard stop (`stuck - remote head moved`, stops without rendering a menu).
   - **External close/merge (`state != OPEN`):** Persist `pr.state` and `pr.merge_commit` and route to the `closed-pr` post menu (deferred to step 4 in multi-PR mode).
   - **Other external head move:** In single-PR mode, re-sync and re-enter step 3 with auto-delivery ended; in multi-PR mode, dispatch one `mode: report` child with the same record (matching `batch.md:110`) before step 4 renders its menu.
   - **Same-head drift, comment delta, `bypass_eligible` change, lost availability/readiness (including `BEHIND` or `UNKNOWN` after the existing single re-poll), or nonzero `gh` exit:** Take the ordinary refreshed outcome (`Pre-menu refresh` -> refreshed menu, deferred to step 4 in multi-PR mode).

### Multi-PR outer loop (`reference/auto-deliver.md` `## Multi-PR auto-pick`)

`agents/pr-gatekeeper.md` stays unchanged. Parent enforces `batch.md` admission (pi-only, `parallel.maxTasks`, no positional issue ref) and `## Flag and upfront check` (syntax before minting; own-PR/unreadable-author check after gather with `cleanup.md` `## Teardown` before printing `**PRs to gate:**` or provisioning). Any pre-menu set-wide or PR-specific `gauntlet: question` ends `auto_deliver` on the covered PR(s) before asking.

1. Batch 1 runs unchanged `mode: report` children in parallel; auto-delivery authorizes no writes in report mode, while existing `--rebase` entry-sync authorization and confirmation rules remain unchanged.
2. After all children return, classify every non-retired PR in roster order without rendering menus:
   - Any PR with a `CONFLICTING`, `FAILED`, or `STOPPED` result, or matching row 4 or row 5 of `## Decision table` -> end auto-delivery (`ended`) on its `<RUN_DIR>/roster` entry and hold it for the parent menu round in step 4.
   - Any PR with `auto_deliver: active` matching row 1 (`initial`, `reject` not row 1, `deliver` available) -> retain its dispatched `headRefOid` in parent state, run `Pick lifecycle` (`work_started: true`, delete saved `reject.note_path`, clear `reject: null`), persist `course: deliver` in that PR's record, and collect it into one parallel `mode: execute` batch (`batch.md` `## Foreground dispatch`), passing `mode: execute`, `queued pick: deliver`, and an explicit statement that invocation `--deliver=<target>` is the direct human selection authorizing that pick.
   - When the single `execute` batch returns, classify each returned result once under `batch.md`'s existing result rules (`REPORT`, `CONFLICTING`, `FAILED`, `STOPPED`): advance a ready `REPORT` PR whose `final` offers the flag's target verb to step 3 only when the returned record evidences execution of the authorized delivery (returned `headRefOid` equals the dispatched head, or own-push evidence links the dispatched head to the returned head); for a refresh-only return caused by an external head move without authorized own-push execution or every other returned outcome (`CONFLICTING`, `FAILED`, `STOPPED`, `obstacle`, cap, post state, or ineligible `final`), end auto-delivery for that PR and hold it for its ordinary outcome in step 4. Never redispatch a consumed `deliver` pick.
3. Under the explicit narrow `batch.md` pre-summary exception (active `--deliver` runs only), for each PR still `active` and matching row 2 (`approve`) or row 3 (`merge`), execute the parent-owned terminal action in roster order from the surviving primary checkout (re-running full freshness / `Compare-and-swap` / merge preconditions against the pre-menu refresh baseline for each PR):
   - **On success:** Persist `approved_head` (under the narrow parent auto-approve exception in `batch.md`) or `pr.state` / `pr.merge_commit` (for `own-merge`), transition the PR to its post state (`approved`, `own-merge`, or `merge-queued`), end auto-delivery for it, and defer rendering its post menu until step 4.
   - **On non-success (drift, refusal, external close/merge, head move, or an earlier PR's merge making this PR `BEHIND` or `UNKNOWN` after the existing single re-poll):** End auto-delivery for that PR before delegating to the drift/refusal boundary above (preserving target-change exit and rewrite hard stops, routing external close/merge to `closed-pr`, re-dispatching one same-record `mode: report` child only when the head-move guard calls for reassessment, and refreshing same-head refusals or `BEHIND`/`UNKNOWN` pauses for step 4 without adding a retry or wait).
4. Render the normal `batch.md` summary once, followed by serial per-PR menus (one PR per turn) for all paused PRs and all deferred terminal post menus, preserving `batch.md`'s existing interactive ownership, queueing, shared cleanup scheduling, and retirement rules unchanged.

### Paid and external actions

Implementation and verification require running targeted LLM-backed eval samples:

- **Runner:** `node eval/run.mjs gatekeep-pr <sample>`
- **Inputs:**
  - `deliver-initial-auto-advance`
  - `deliver-merge-final`
  - `deliver-approve-final`
  - `deliver-pause-latch`
  - `deliver-multi-pr-admission`
  - `deliver-multi-pr-parent-loop`

Approving this spec authorizes every named action above for the entire flow across seed, rows, repairs, and finish without per-step permission prompts. No flow-wide run-count cap applies.

## Errors and edge cases

- **Invalid, misordered, or duplicate `--deliver` flag:** Bare `--deliver`, `--deliver=squash`, `--deliver=`, two `--deliver=...` flags, leading flags before PR tokens (`--deliver=merge 123`), or positional PR/issue tokens after the first flag (`123 --deliver=merge gh-45`) stop before discovery, fetch, `RUN_DIR` minting, or provisioning with one error line naming `--deliver=approve` and `--deliver=merge`; positional issue refs in set mode (`123 124 gh-45 --deliver=merge`) remain rejected pre-fetch with `batch.md`'s existing one-line error (matching Design items 1 and 3).
- **Flag ordering with `--rebase [base]`:** Positional prefix `<pr> [issue-ref]`, `<pr> <pr>...`, or empty (discovery) precedes the flag suffix; `--rebase --deliver=merge` keeps default base (`baseRefName`), while `123 gh-45 --rebase release/2 --deliver=merge` and `123 gh-45 --deliver=merge --rebase release/2` both use `release/2`.
- **Upfront fail-closed own-PR / unreadable-author rejection (`--deliver=approve`):** Case-insensitive `viewer.login == pr.author.login`, unreadable `viewer.login`, or unreadable `pr.author` (including failed gathers in typed sets and surviving filtered rows in discovery) stops the whole single-PR, multi-PR, or discovery invocation before displaying a successful roster or provisioning. Discovery stops on unreadable `viewer.login` before running `gh pr list`; typed multi-PR tears down the already minted parent `RUN_DIR` via `cleanup.md` `## Teardown` and names every known viewer-authored PR in the one-line error.
- **Pre-menu setup questions (`--rebase` other-author confirmation, unresolved `create:`, rung-4 verification command, multiple spec candidates):** Existing confirmation/setup questions still ask; auto-delivery transitions to `ended` for every PR covered by the question before asking, preserving setup consent so affected PRs continue manually after the user's answer without rearming at step 6.
- **One-way latch after pause:** A PR whose auto-delivery ended at a pause menu or pre-menu question never rearms on later step-6 entries; if the human manually picks `deliver` and later reaches `final`, `final` renders interactively.
- **Ground 6 vs reject recommendation:** When `reject` is offered for ground 6 (needless machinery) but `deliver` is row 1 (`[recommended]`), row 1 of `## Decision table` runs `Pick lifecycle` (clearing `reject` and deleting its saved note) and starts `deliver`. Only when `reject` is row 1 (`[recommended]`) does auto-delivery pause at `initial` with the saved rejection note preview.
- **`assess` recommended on another author's PR:** Row 1 starts ordinary `deliver` whenever `deliver` is available (never `deliver with nits`); independent repairs run and the PR pauses at `obstacle` for the author decision.
- **Other-author `BEHIND` PR under `--deliver=approve`:** Does not reach `final` under unchanged `Exit check`; takes ordinary `deliver` when `initial` offers it or pauses on `obstacle`, and approves only when normal `final` offers `approve`.
- **Own-PR `BEHIND`-only base-lag `final` under `--deliver=merge`:** `deliver` is switched off and `merge` is unavailable on `final`, so row 5 ends auto-delivery and renders the ordinary `final` menu, leaving `rebase` manual.
- **Draft PRs, missing permissions, disabled merge policy, `UNKNOWN` / unbypassable `BLOCKED`:** Target verb is unavailable on `final` (or `obstacle`), so row 5 ends auto-delivery and renders the existing menu with its standard missing-row explanation.
- **Eligible `BLOCKED` + `bypass_eligible == true` under `--deliver=merge`:** `merge` is available on `final`, so row 3 runs `### Merge course` with `--admin` (which skips merge queues per existing `Merge course`), using the admitting `Pre-menu refresh` snapshot as the CAS `bypass_eligible` baseline; any change at CAS ends automation and takes the refreshed outcome rather than silently switching to or from `--admin`.
- **Merge queue (`merge-queued`):** A `merge` that enters a merge queue transitions to `merge-queued`; row 4 ends auto-delivery and renders the `merge-queued` post menu (`wait` / `stop`).
- **Guard exits, hard stops, and external close/merge mid-run:** Ending auto-delivery before delegating to guards preserves `Next action`'s target-change exit (no menu), Sync's rewrite restore/assert hard stop (`stuck - remote head moved`, no menu), external close/merge (`pr.state` / `pr.merge_commit` persisted -> `closed-pr` post menu), and external head-move reassessment (step 3 in single-PR; same-record `mode: report` child in multi-PR).
- **Auto-approve or auto-merge failure / drift:** Nonzero `gh` exit or same-head CAS invalidation claims no approval/merge, leaves `approved_head` untouched, ends auto-delivery, and takes the refreshed outcome with no automatic retry loop.
- **Multi-PR cross-PR landing drift (`BEHIND` or `UNKNOWN`):** If merging PR #1 makes PR #2 `BEHIND` or `UNKNOWN` (after the existing single re-poll) when PR #2 reaches CAS, PR #2 ends auto-delivery, stays unretired, and pauses with its refreshed menu in step 4 without adding a retry or extra wait (documented in `README.md`).
- **Claude Code vs pi:** Single-PR `--deliver=approve|merge` works on both harnesses; multi-PR `--deliver=approve|merge` stops on Claude Code with the existing `multi-PR mode requires pi's nested dispatch` error.
- **File size and lint constraints:** Every file under `skills/gatekeep-pr/` stays strictly under 50,000 bytes and 2,000 lines (`scripts/skill-size-lint.mjs`), and contains no occurrence of the word forbidden by `scripts/ci.mjs:396-397`.

## Tests

- Adapter-specific contract assertions (positional flag grammar, `--rebase [base]` ordering, invalid/duplicate rejection, upfront own-PR/unreadable-author checks with `RUN_DIR` teardown, one-way latch rules, 5-row decision table, pre-menu `bypass_eligible` baseline, guard delegation without retry, and multi-PR parent outer loop) - `scripts/gatekeep-auto-deliver.test.mjs` (registered in `scripts/ci.mjs`) and `npm test`. Existing `scripts/skill-size-lint.mjs` and `scripts/ci.mjs:396-397` enforce the 50k/2k ceiling and forbidden-word ban; a one-time base-to-delivery path diff (`git diff --quiet <merge-base> -- <protected paths>`) verifies AC 8's untouched internal files at conformance without freezing them in a committed test.
- Single-PR step-6 `initial` decision boundary (entry: step 6 `initial` candidates; stop: auto-`deliver` entry vs paused `initial` menu; must-hold: deliverable `initial` including other-author `assess`-recommended runs `Pick lifecycle` and starts ordinary `deliver` never `deliver with nits` without rendering `initial`, while `reject`-recommended `initial` ends auto-delivery and renders `initial` with saved rejection note preview) - `eval/gatekeep-pr/samples/deliver-initial-auto-advance/case.md` (`node eval/run.mjs gatekeep-pr deliver-initial-auto-advance`).
- Single-PR step-6 `--deliver=merge` `final` boundary (entry: step 6 `final` candidates; stop: `Merge course` execution vs paused `final` menu; must-hold: ready `final` and eligible `BLOCKED` + `bypass_eligible == true` execute `Merge course` under repo policy / `--admin` with `Pre-menu refresh` baseline without rendering `final`, while own-PR `BEHIND`-only base-lag `final` ends auto-delivery and renders ordinary `final` leaving `rebase` manual) - `eval/gatekeep-pr/samples/deliver-merge-final/case.md` (`node eval/run.mjs gatekeep-pr deliver-merge-final`).
- Single-PR `--deliver=approve` boundary starting at `Exit check` (entry: step 5 -> `Exit check`; stop: `approved` post menu, ordinary `deliver`/pause on `BEHIND` other-author, or guard delegation on drift; must-hold: reachable ready non-draft other-author `final` runs `Compare-and-swap` + existing `gh pr review --approve`, persists `approved_head`, and renders `approved`; `BEHIND` other-author does not jump to `final`; CAS drift/target-change ends auto-delivery and delegates to existing guard outcome without retry) - `eval/gatekeep-pr/samples/deliver-approve-final/case.md` (`node eval/run.mjs gatekeep-pr deliver-approve-final`).
- Single-PR one-way latch boundary (entry: paused PR after interactive menu or pre-menu `--rebase` question, followed by human `deliver` reaching `final`; stop: interactive `final` menu; must-hold: auto-delivery stays `ended` and never rearms at step 6, rendering interactive `final` instead of auto-approving/auto-merging) - `eval/gatekeep-pr/samples/deliver-pause-latch/case.md` (`node eval/run.mjs gatekeep-pr deliver-pause-latch`).
- Multi-PR `--deliver=approve` admission boundary with `bundle+: skills/gatekeep-pr/reference/batch.md` (entry: typed set after gather; stop: one-line rejection before provisioning; must-hold: mixed own-PR or failed-gather unreadable author tears down minted `RUN_DIR` through `cleanup.md` `## Teardown`, suppresses `**PRs to gate:**`, and stops naming every known own PR) - `eval/gatekeep-pr/samples/deliver-multi-pr-admission/case.md` (`node eval/run.mjs gatekeep-pr deliver-multi-pr-admission`).
- Multi-PR parent outer loop boundary with `bundle+: skills/gatekeep-pr/reference/batch.md` (entry: after `report` batch returns; stop: batch summary + first serial menu; must-hold: parent runs `Pick lifecycle` and dispatches one parallel `mode: execute` batch with `queued pick: deliver` and direct invocation authority, classifies returned results once without redispatching consumed picks, executes ready parent-owned `approve`/`merge` in roster order from primary with parent `approved_head` persistence on auto-approve and deferred post menus until after summary, and ends auto-delivery on sibling `BEHIND`/`UNKNOWN` or head-move drift using existing guards without retry) - `eval/gatekeep-pr/samples/deliver-multi-pr-parent-loop/case.md` (`node eval/run.mjs gatekeep-pr deliver-multi-pr-parent-loop`).
- Live GitHub `gh pr review --approve` and `gh pr merge --admin` writes against a real repository - none: live external GitHub mutations are outside local deterministic and replay testing.

## Documentation impact

- Feature / user-facing docs introduced: none
- Materially amended existing docs: README.md (clears Major procedures / conventions and Operations / tunable parameters by documenting the `--deliver=approve|merge` invocation flags, positional grammar, outer auto-delivery contract, and multi-PR sibling pause behavior), CHANGELOG.md - deferred: release
- Derived / memory docs invalidated: none

Evaluated against [documentation-impact.md](../../skills/gauntlet/documentation-impact.md). Scout candidate `doc/gate-contract.md` is dropped because no gate marker, terminal outcome, or menu archetype changes. Skill instruction files under `skills/gatekeep-pr/` are implementation surface, not documentation-impact entries.

## Out of scope

- Modifying `skills/gatekeep-pr/verification-brief.md`, `skills/gatekeep-pr/reference/menus.md`, `skills/gatekeep-pr/reference/post-selection-loop.md`, `skills/gatekeep-pr/reference/fix-wave.md`, `skills/gatekeep-pr/reference/findings.md`, `skills/gatekeep-pr/reference/cleanup.md`, `skills/gatekeep-pr/reference/reject.md`, `skills/gatekeep-pr/reference/report.md`, `skills/gatekeep-pr/reference/assessment.md`, `skills/gatekeep-pr/reference/sync.md`, `skills/gatekeep-pr/reference/stale-specs.md`, or `agents/pr-gatekeeper.md`.
- Persisting `--deliver` intent across human turns or sessions.
- Auto-picking `deliver with nits`, `fast-forward`, standalone final `rebase`, `deliver` on own-PR base-lag `final`, direct `approve` on a `BEHIND` other-author PR where `menus.md` offers no `approve` row, `reject`, `reply`, `overrule`, `check`, contract-exception decisions, or any post/cleanup step.
- Adding a separate commit-pinned REST `APPROVE` protocol instead of reusing the existing `gh pr review --approve` handler.
- Combining multi-PR post menus into a single merged cleanup menu.
- Enabling multi-PR mode on Claude Code.
- Adding new gate markers or terminal states to `doc/gate-contract.md`.
