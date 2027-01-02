# Single-Home Ticket Lifecycle Statuses and Shape-Ticket Status Parity

> **Superseded by:** [doc/specs/2027-01-01-gh-254-seed-ticket-and-repair-promotion.md](./2027-01-01-gh-254-seed-ticket-and-repair-promotion.md) - Acceptance criteria (repair promotion); D1 (write ownership, Destination checks diagnostics); D2 (Repair mode transition rules); Errors and edge cases (refusal diagnostics)
**Date:** 2027-01-01
**Ticket:** none
**Goal:** Consolidate all five ticket lifecycle status roles (`parked`, `ready`, `working`, `delivered`, `final`) into `skills/shape-ticket/reference/tracker-ladder.md`, wire `shape-ticket` create, repair, parking, and overlap checks to native GitHub and Linear statuses, and remove duplicated default status names from `gauntlet` and `check-delivery`.
**Amend-grant:** every later spec amendment in this flow (corrected facts, paths, verification lines, and scope, acceptance-criteria, or public-contract edits alike) applies without asking; only a redraw (changed problem statement, component added, removed, or re-bounded) still stops for you, and the grant never stands in for a spec approval.
**Engine:** loop
**Predecessor:** doc/specs/2026-11-28-gh-186-default-ticket-lifecycle.md, D1 three-role lifecycle table and overrides keys
**Predecessor:** doc/specs/2026-10-11-gh-60-ticket-overlap-prevention.md, GitHub open-is-unknown workflow classification in overlap-check.md

## Problem

`shape-ticket` lags behind Linear on GitHub Issues status handling while default status names are duplicated across multiple skill files:

1. **Binary GitHub status reads and missing status writes in `shape-ticket`.** `skills/shape-ticket/reference/tracker-ladder.md` (`Default verb table`) reads only `gh issue view <n> --json title,body,labels,assignees,milestone,comments,state` and creates or edits issues without setting native issue status. Meanwhile, live GraphQL inspection of `jjuraszek/pi-gauntlet` confirms `repository.planningStatuses(first:50)` exposes eight native statuses (`Draft`, `Backlog`, `Todo`, `In progress`, `In review` as `OPEN`; `Done` `CLOSED/COMPLETED`, `Not planned` `CLOSED/NOT_PLANNED`, `Duplicate` `CLOSED/DUPLICATE`), `CreateIssueInput` accepts `statusId`, and `SetIssueStatusInput` accepts `issueId`, `statusId`, and `duplicateIssueId`. `gh` 2.107.0 has no `--status` CLI flag or `--json status` field, so status reads and writes use GraphQL.
2. **Stale parking fallback.** `skills/shape-ticket/reference/tracker-ladder.md` (`States`, `Zero-config GitHub park fallback`) states "GitHub Issues have no native not-ready state" and parks blocked tickets with a `Blocked on:` body line alone instead of writing the native `Draft` status.
3. **Overlap check blocks additive enrichment on GitHub.** `skills/shape-ticket/reference/overlap-check.md` (`## Discover once`) states "Treat GitHub open, undocumented states, and missing mappings as unknown, not unstarted." Because additive body enrichment requires documented unstarted work, `shape-ticket` cannot propose additive body enrichment on GitHub issues by default even when `issue.status` is `Draft`, `Backlog`, or `Todo`.
4. **Duplicated default status definitions and cross-block override reads.** `skills/shape-ticket/reference/tracker-ladder.md` (`## Ticket lifecycle statuses`) defines `working`, `delivered`, and `final`, yet `skills/gauntlet/SKILL.md` (`## Overview`), `skills/check-delivery/SKILL.md` (`First pass: write the delivered status`), `skills/check-delivery/reference/delivery-overrides.md` (`## The \`## delivery\` overrides contract`), and `skills/check-delivery/reference/second-pass.md` (`## Final availability`) repeat the GitHub and Linear default status names inline, and `delivered` lives only under `# check-delivery` `## delivery` (`target state`), forcing cross-block reads from other skills.

### Verified claims, lookups, and implicit dependencies

- **`check-delivery` status parity (verified - no parity gap):** Read `skills/check-delivery/SKILL.md` (lines 54, 118-136, 354-361), `skills/check-delivery/reference/batch.md` (lines 24, 58-70, 77, 110-114), `skills/check-delivery/reference/second-pass.md` (lines 18-23, 85, 113-133), and `skills/check-delivery/reference/delivery-overrides.md` (line 21). Stage 0 already runs the GraphQL `planningStatuses`/`issue.status` read with basic-read fallback, stops on terminal (`final`, `CLOSED`, `completed`, `canceled`), writes `In review` via `setIssueStatus` on pass 1 and `Done` via `setIssueStatus` on pass 2, and checks status on approval reread. No delivery-logic gap exists.
- **Live GitHub status catalog and mutations (verified):** Queried `jjuraszek/pi-gauntlet` via `gh api graphql` (`repository.planningStatuses`, open/closed issue status reads, and `__type` for `CreateIssueInput`, `SetIssueStatusInput`, `IssueStatus`). Confirmed all eight planning statuses; confirmed `category.state` is `OPEN` for all five non-closing statuses (`Draft`, `Backlog`, `Todo`, `In progress`, `In review`), so role matching must remain name-based; confirmed closed issues can have `status: null`, so terminal checks must stay independent of status name.
- **Implicit dependencies (all found):** `git` 2.56.0, `node` v26.15.1 (`>= 24.15.0`), `bin/gauntlet-rules-walk.mjs`, `gh` 2.107.0, `linearis` + `scripts/delivery-stage-authoring.test.mjs` (lines 92-104), `eval/run.mjs`, `eval/shape-ticket/target.json` (default assembly omits `tracker-ladder.md` and `overlap-check.md`, so new cases use `bundle+`), `eval/check-delivery/samples/default-delivered-move/case.md` (already bundles `tracker-ladder.md`), and `eval/gauntlet/samples/start-sets-working-and-assigns/case.md` (already bundles `tracker-ladder.md`).
- **Overlap with open issue `#254` (verified and kept separate):** Read `#254` (`gh issue view 254`). Its AC 5 (`shape-ticket` repair promoting actionable `Triage`/`Draft` tickets to `Backlog` even when the body already conforms) is delivered by this change. Its remaining five ACs (raw ticket-seeding command for pi and Claude Code, default `@me`/`me` assignee, optional `caretaker:shape` label, `package.json`/`.claude-plugin/` packaging, and `AGENTS.core.md` sibling-repo sync) belong to a separate user journey and stay in `#254`, which can credit AC 5 as delivered and reuse this spec's `parked` role for AC 4.
- **Framing:** Framing: kept - `shape-ticket` and the shared lifecycle table in `tracker-ladder.md` are the actual gap; `check-delivery` already uses native GitHub issue statuses end to end.

## Acceptance criteria

Drafted from the design, no ticket rows:

- [ ] `skills/shape-ticket/reference/tracker-ladder.md` (`## Ticket lifecycle statuses`) defines all five lifecycle roles (`parked`: GitHub `Draft` / Linear `Triage`; `ready`: GitHub `Backlog` / Linear `Backlog`; `working`: GitHub `In progress` / Linear `In progress`; `delivered`: GitHub `In review` / Linear `Ready`; `final`: GitHub `Done` / Linear `Done`) with case-insensitive matching, `off` switching, `# shared` `## issue-tracker` overrides (`parked status`, `ready status`, `working status`, `delivered status`, `final status`), and `# check-delivery` `## delivery` `target state` fallback when `delivered status` is absent.
  in-scope
- [ ] `skills/shape-ticket/reference/tracker-ladder.md` defines one workflow-stage classification (`unstarted`, `active`, `terminal`, `unknown`) and `parked`/`ready` destination checks refusing closing states, collisions with enabled `working`/`delivered`/`final` roles, or `parked`/`ready` collisions without blocking body or comment writes.
  in-scope
- [ ] `skills/shape-ticket/SKILL.md` and `skills/shape-ticket/reference/tracker-ladder.md` read native issue status during gather (GitHub `planningStatuses`/`issue.status` GraphQL query with basic-read fallback; Linear `issues read` and workflow-state lookup) and target `ready` for actionable creates and `parked` for blocked creates behind step 8's confirmation gate, keeping `Blocked on: <missing value / external input>` and falling back cleanly when `parked` is `off`, missing, refused, unclassified, or unreadable.
  in-scope
- [ ] `skills/shape-ticket/SKILL.md` repair mode proposes `status: <current or none> -> <ready>` for actionable `parked` or statusless open tickets (breaking step 6's no-op without editing a conforming body or AC bytes), proposes parking blocked unstarted or statusless tickets to `parked`, leaves actionable `Todo` unchanged, leaves `active` and `terminal` tickets untouched, re-fetches status at step 9 before writing, and reports both halves on a partial write failure.
  in-scope
- [ ] `skills/shape-ticket/reference/overlap-check.md` classifies candidate workflow stages through `tracker-ladder.md#ticket-lifecycle-statuses` so unstarted GitHub issues (`Draft`, `Backlog`, `Todo`) qualify for additive body enrichment while `active`, `terminal`, and `unknown` issues (including GitHub `status: null` or basic-read fallback) stay evidence-comment only without mutating status.
  in-scope
- [ ] `skills/gauntlet/SKILL.md`, `skills/check-delivery/SKILL.md`, `skills/check-delivery/reference/delivery-overrides.md`, and `skills/check-delivery/reference/second-pass.md` cite `skills/shape-ticket/reference/tracker-ladder.md#ticket-lifecycle-statuses` without repeating GitHub or Linear default status names, while preserving `check-delivery` delivered/final behavior and `gauntlet` start-of-run working-status behavior.
  in-scope
- [ ] `README.md` and `doc/configuration.md` document the five-role lifecycle table, the five `# shared` `## issue-tracker` status override keys, and the `# check-delivery` `## delivery` `target state` fallback without stale three-role or GitHub-no-not-ready claims.
  in-scope

## Legs

### Leg: jjuraszek/pi-gauntlet
branch: github-ticket-status-parity
contract:
- home: .worktrees/<name>
- create: git worktree add <home> -b <branch>
- spec-dir: doc/specs
- plan-dir: doc/plans
- verification: npm test
Rules: AGENTS.md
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
Rules: AGENTS.core.md
scope: AC 1, AC 2, AC 3, AC 4, AC 5, AC 6, AC 7
design: Owns all skill, helper, lint, doc, and eval updates in `skills/shape-ticket/reference/tracker-ladder.md`, `skills/shape-ticket/SKILL.md`, `skills/shape-ticket/reference/repo-audit.md`, `skills/shape-ticket/reference/overlap-check.md`, `skills/shape-ticket/scripts/lifecycle-status.mjs`, `skills/gauntlet/SKILL.md`, `skills/check-delivery/SKILL.md`, `skills/check-delivery/reference/delivery-overrides.md`, `skills/check-delivery/reference/second-pass.md`, `skills/check-delivery/reference/batch.md`, `scripts/shape-ticket-lifecycle-status.test.mjs`, `scripts/gauntlet-tree-lint.test.mjs`, `scripts/replay-facts.mjs`, `scripts/ci.mjs`, `README.md`, `doc/configuration.md`, `eval/shape-ticket/intent.md`, `eval/gauntlet/intent.md`, `eval/check-delivery/intent.md`, `eval/shape-ticket/samples/{github-status-repair-promote,github-status-create-park-and-fallback,github-overlap-unstarted-vs-started,linear-status-parity}`, `eval/check-delivery/samples/delivered-status-override-and-default`, and `eval/gauntlet/samples/delivered-override-precedence`.

## Design

### Exhaustive moving parts

- Remove:
  - Repeated inline GitHub and Linear default status names in `skills/gauntlet/SKILL.md` (`## Overview`), `skills/check-delivery/SKILL.md` (`First pass: write the delivered status`), `skills/check-delivery/reference/delivery-overrides.md` (`target state` row), and `skills/check-delivery/reference/second-pass.md` (`## Final availability`).
  - The cross-block-only `target state` phrasing in `skills/gauntlet/SKILL.md` (`## Project overrides`) and the `target state: off`-only wording in `skills/check-delivery/SKILL.md` (`Status advance`), `skills/check-delivery/reference/second-pass.md` (`## Records and pass selection`), `skills/check-delivery/reference/batch.md` (`## Shared prep` / `## Dispatch`), and `README.md` (`### What you can tweak` and ticket lifecycle paragraphs).
  - The stale `Zero-config GitHub park fallback` claim ("GitHub Issues have no native not-ready state") in `skills/shape-ticket/reference/tracker-ladder.md` (`States`).
  - The hardcoded GitHub-open-is-unknown sentence ("Treat GitHub open, undocumented states, and missing mappings as unknown, not unstarted") in `skills/shape-ticket/reference/overlap-check.md` (`## Discover once`).
  - The unconditional status-transition prohibition in `skills/shape-ticket/SKILL.md` (`## Mode routing`, `Out of scope` bullet) and the undocumented-taxonomy exclusion of lifecycle `status` in `skills/shape-ticket/SKILL.md` (`## Metadata audit`).
- Add / Update:
  - Five-role lifecycle table (`parked`, `ready`, `working`, `delivered`, `final`), `# shared` `## issue-tracker` overrides (`parked status`, `ready status`, `delivered status` with fallback to check-delivery's `## delivery` `- target state: <name>`), single authoritative workflow-stage classification table (`terminal` -> `active` -> `unstarted` -> `unknown`), `parked`/`ready` destination checks (including Linear positively unstarted type enforcement), and GitHub/Linear create and update status-write recipes in `skills/shape-ticket/reference/tracker-ladder.md`.
  - Mode-routing carve-out for gated `parked`/`ready` transitions, Metadata audit lifecycle `status` inclusion, gather status reads, AC-integrity-driven create/repair status proposals, step-6 writable-transition no-op rule, step-7 roast skip for conforming metadata-only repairs, step-8 `status:` metadata diff, step-9 status revalidation and write ordering, and the allowlisted read-only `target state` fallback sentence in `skills/shape-ticket/SKILL.md`.
  - Conforming metadata-only roast alignment, step-9 status revalidation and body-then-comment-then-status write sequence, and closed-roster partial-failure reporting in `skills/shape-ticket/reference/repo-audit.md`.
  - Direct consumption of `tracker-ladder.md#ticket-lifecycle-statuses` workflow-stage classification (without restating classifier rules) in `skills/shape-ticket/reference/overlap-check.md`.
  - Tested read-only skill-local Node ES module helper `skills/shape-ticket/scripts/lifecycle-status.mjs` for the changed deterministic mechanics, its unit test suite `scripts/shape-ticket-lifecycle-status.test.mjs`, and its runner entry in `scripts/ci.mjs`.
  - Single-home links without duplicated defaults and resolved `delivered` role/enabled-flag wiring in `skills/gauntlet/SKILL.md`, `skills/check-delivery/SKILL.md`, `skills/check-delivery/reference/delivery-overrides.md`, `skills/check-delivery/reference/second-pass.md`, and `skills/check-delivery/reference/batch.md`.
  - Exact `readDelivered` sentence and two-caller (`gauntlet/SKILL.md`, `shape-ticket/SKILL.md`) owner-exception updates in `scripts/gauntlet-tree-lint.test.mjs`.
  - Updated five-role lifecycle, override precedence, and `gauntlet`/`shape-ticket` read-only `target state` fallback documentation in `README.md` (keeping `` `check-delivery` `` in the `## delivery` row description for `lintOverridesOutline`) and `doc/configuration.md`.
  - Updated `for:` bindings in `eval/shape-ticket/intent.md`, `eval/gauntlet/intent.md`, and `eval/check-delivery/intent.md`; reconciled `assessed` pins in `scripts/replay-facts.mjs` (preserving `archivedDelivery` untouched); new selected samples `eval/shape-ticket/samples/{github-status-repair-promote,github-status-create-park-and-fallback,github-overlap-unstarted-vs-started,linear-status-parity}`, `eval/check-delivery/samples/delivered-status-override-and-default`, and `eval/gauntlet/samples/delivered-override-precedence`; updated `eval/{shape-ticket,check-delivery,gauntlet}/report.md`.

### D1 - Single-home five-role lifecycle contract (`skills/shape-ticket/reference/tracker-ladder.md`)

Expand `## Ticket lifecycle statuses` in `skills/shape-ticket/reference/tracker-ladder.md` to be the single canonical definition of all five roles:

| Role | GitHub default | Linear default | Overrides line |
|---|---|---|---|
| `parked` | `Draft` | `Triage` | `- parked status: <name>` under `# shared` `## issue-tracker` |
| `ready` | `Backlog` | `Backlog` | `- ready status: <name>` under `# shared` `## issue-tracker` |
| `working` | `In progress` | `In progress` | `- working status: <name>` under `# shared` `## issue-tracker` |
| `delivered` | `In review` | `Ready` | `- delivered status: <name>` under `# shared` `## issue-tracker`; falls back to check-delivery's `## delivery` `- target state: <name>` when absent |
| `final` | `Done` | `Done` | `- final status: <name>` under `# shared` `## issue-tracker` |

Phrase the `delivered` fallback cell without a backticked foreign `# check-delivery` block token (matching the existing `tracker-ladder.md` style) so foreign-block linting stays confined to the two allowlisted `## Project overrides` paragraphs in D4.

Keep existing name-resolution rules for all five roles: match ignoring letter case, use the tracker's own spelling, strip trailing parenthetical comments, resolve `off` first (a switched-off role has no name, is excluded from every comparison, and is never written), and never infer roles from category, list order, or labels. For `delivered`, `- delivered status:` under `# shared` `## issue-tracker` takes precedence when present; when absent, the fallback `target state:` under check-delivery's `## delivery` applies unchanged (including `off`) for `check-delivery`, `gauntlet`, and `shape-ticket`.

State explicit ownership of writes: only `shape-ticket` writes `parked` and `ready` (behind its confirmation gate); only a run start writes `working`; only `check-delivery` first pass writes `delivered`; only `check-delivery` second pass's final prompt writes `final`.

Add one authoritative **Workflow-stage classification** table directly inside `## Ticket lifecycle statuses`, evaluated strictly top-to-bottom (`terminal` -> `active` -> `unstarted` -> `unknown`):

| Precedence | Stage | GitHub | Linear | Mapped tracker |
|---|---|---|---|---|
| 1 | `terminal` | `state == CLOSED` or status matches enabled `final` | `completedAt` or `canceledAt` set, workflow type `completed`/`canceled`/`duplicate`, or status matches enabled `final` | Read output reports terminal state or matches configured `final` |
| 2 | `active` | `OPEN` issue whose status matches enabled `working` or enabled `delivered` | Open issue whose status matches enabled `working` or enabled `delivered`, or workflow type `started` | Open issue matching configured `working` or `delivered` |
| 3 | `unstarted` | `OPEN` issue with usable native data (`planningStatuses` non-null and `issue.status` non-null) whose status matches enabled `parked`, enabled `ready`, or native `Todo` (case-insensitive) | Open issue with workflow type `triage`, `backlog`, or `unstarted` (after `terminal` and `active` did not match) | Open issue matching configured `parked`, configured `ready`, or a documented unstarted state |
| 4 | `unknown` | Every other `OPEN` state: `status: null`, `planningStatuses: null`, basic-read fallback, unrecognized/custom `OPEN` names, and default active names displaced by a rename or `off` (e.g. `In progress` when `working status: off`) | Unavailable status/type lookup or any unclassified state | Unmapped, missing, or undocumented state |

`tracker-ladder.md` is the sole workflow-stage classifier; callers (`shape-ticket`, `overlap-check.md`) consume its result without restating classification rules.

Add **Destination checks** for `parked` and `ready` alongside the existing `working`/`delivered`/`final` checks:
- Before writing `parked` or `ready`, refuse a destination that closes the ticket (GitHub `category.state == CLOSED`; Linear workflow type `completed`, `canceled`, or `duplicate`), is a started Linear state (require a positively identified unstarted Linear workflow type: `triage`, `backlog`, or `unstarted`; refuse `started`), matches an enabled `working`, `delivered`, or `final` role (ignoring case), or matches the other authoring role (`parked` == `ready` ignoring case when both are enabled).
- Print `Status not written: the <role> status "<name>" is <the <other> status | a closing status | a started status>.` on refusal, `Status not written: <tracker> has no status named "<name>".` when missing, and `Status not written: <tracker> could not classify "<name>".` on failed classification. None of these block creating or updating the ticket body or posting an approved comment.

Update the **Default verb table** and **States** paragraph in `tracker-ladder.md`:
- Point `read`, `create`, and `update` to `## Ticket lifecycle statuses` for reading native status (`planningStatuses`/`issue.status` on GitHub; `issues read` + workflow-state lookup on Linear) and writing status.
- **GitHub create:** Resolve `repository(owner:$o,name:$r){planningStatuses(first:50){nodes{id name category{state stateReason}}}}` before presenting step 8 so the gate displays the resolved destination (or refusal/missing/catalog-failure notice). A catalog failure or `planningStatuses: null` does not block create (omit the status move and report `Status not written:`). After approval, run `gh issue create`, parse the returned issue reference, and run the lifecycle GraphQL issue read (`issue(number:$n){id state stateReason status{name} assignees(first:10){nodes{login}}}`) to obtain `issue.id` and the created issue's live state/status before running `setIssueStatus`. Skip `setIssueStatus` if the live read is active, closed/terminal, or unreadable, or if an actionable `ready` target would overwrite assignment-induced `Todo`. On post-create read or `setIssueStatus` failure, retain the created issue reference, report both halves verbatim with the pending `setIssueStatus` command, and never retry `gh issue create`.
- **Linear create vs repair:** On create, resolve `team_key` from the selected create team (explicit `--team` or `# shared` `## issue-tracker` default team, never an existing ticket prefix) before step 8 and run the destination workflow-state lookup against that team. When an approved, validated status ID is available, pass `--status "<status id>"` directly on `linearis issues create` (single atomic create; no second status mutation afterward). On fallback (`off`, missing, refused, unclassified, or lookup failure), omit `--status` from `linearis issues create` (explicitly overriding generic explicit-status guidance) and report `Status not written:` without blocking create. Reserve the separate `linearis issues update <id> --status "<status id>"` write for repairs.
- Replace the `Zero-config GitHub park fallback` claim: parking writes the resolved native `parked` status (`Draft` on GitHub, `Triage` on Linear) and keeps the `Blocked on: <missing value / external input>` line under ACs; only when `parked` is `off`, missing, refused, unclassified, or native status data is unavailable does parking degrade to parked-by-convention with the `Status not written:` line and body blocker line alone.

### D2 - `shape-ticket` create, repair, no-op, gate, write, and repo-audit flow (`skills/shape-ticket/SKILL.md`, `skills/shape-ticket/reference/repo-audit.md`)

Update `skills/shape-ticket/SKILL.md` and `skills/shape-ticket/reference/repo-audit.md` with minimal imperative edits following `skills/forge-skill/SKILL.md`:
- **Mode routing (`Out of scope`):** Carve step-8-gated `parked`/`ready` lifecycle status transitions out alongside the existing close row (`except the step-8-gated \`parked\`/\`ready\` status row and close row, keep status transitions outside this pipeline`). Keep standalone administrative status transitions, standalone comment posts, and overlap status mutations out of scope.
- **Metadata audit:** Explicitly include lifecycle `status` governed by `tracker-ladder.md#ticket-lifecycle-statuses` alongside repo-documented taxonomy fields so zero-config default `parked`/`ready` writes apply even when a repo documents no status taxonomy. Keep all other undocumented fields untouched unless explicitly asked.
- **Step 2 (Gather):** In repair mode, read each ticket's native status and classify its workflow stage via `tracker-ladder.md#ticket-lifecycle-statuses` (using the D5 helper on read JSON) alongside body/comments. In create mode, resolve the GitHub `planningStatuses` catalog or Linear selected-team workflow state before step 8.
- **Create mode:** Derive the target role from the AC integrity gate's final per-issue park outcome (`reference/ac-integrity-gate.md`, including unspecified-but-binding, external-input dependency, discovery-dependency delivery follow-up, and no-criterion recovery parks) rather than a separate list of blocker classes. Actionable tickets (no park outcome) propose `status: none -> <ready> -- actionable after shaping`; parked tickets propose `status: none -> <parked> -- parked (<reason>)` while keeping `Blocked on: <reason>` under ACs. When the target role is `off`, missing, refused, unclassified, or unreadable, show the `Status not written:` notice at step 8 without blocking create.
- **Repair mode transition rules** (consuming D1's workflow-stage classification and the AC integrity gate's final per-issue park outcome):

| Current workflow stage / status | Ticket actionable (no park outcome) | Ticket parked (final AC integrity gate park outcome) |
|---|---|---|
| `active` (`working`, `delivered`) or `terminal` | Leave status untouched | Leave status untouched |
| `unstarted` matching enabled `parked` | Propose `status: <current> -> <ready> -- actionable after shaping` | Leave status untouched |
| `unstarted` matching enabled `ready` | Leave status untouched | Propose `status: <current> -> <parked> -- parked (<reason>)` |
| Other `unstarted` (e.g. `Todo`, or Linear `backlog`/`unstarted`/`triage` not matching `parked`/`ready`) | Leave status untouched | Propose `status: <current> -> <parked> -- parked (<reason>)` |
| GitHub `OPEN` with positively read `status: null` and usable `planningStatuses` catalog | Propose `status: none -> <ready> -- actionable after shaping` | Propose `status: none -> <parked> -- parked (<reason>)` |
| All other `unknown` (basic-read fallback, `planningStatuses: null`, failed lookup, unrecognized/custom open status, displaced renamed/`off` name) | Leave status untouched | Leave status untouched |

- **Step 6 (No-op check) & Step 7 (Roast):** Only a validated, writable status transition (destination resolved and passed D1 destination checks) makes the metadata audit non-clean on status grounds. When the target role is `off`, missing, refused, unclassified, or unreadable and nothing else changed on a conforming ticket, keep step 6's no-op exit and attach the `Status not written:` notice to the no-op report instead of opening a gate with nothing to write. When a ticket's body already conforms with no audit/uniqueness AC change and no obsolete line, and only a validated status (and/or metadata) transition is proposed, skip step 7 (Roast) and proceed directly to step 8 with `Body: unchanged`, keeping raw body and AC bytes untouched and executing no body edit at step 9. Align `skills/shape-ticket/reference/repo-audit.md` (`Complete the batch and present gates`) so conforming metadata-only repairs skip roast consistently.
- **Step 9 (Write) & `repo-audit.md` roster contract:** Re-fetch native status alongside body and comments before writing; if current status changed between gather and write, return to step 8 with the delta. Write order per approved issue:
  - **Linear create:** single atomic `linearis issues create` with validated `--status "<status id>"` (or without `--status` on fallback), then approved comment if any.
  - **GitHub create:** `gh issue create`, then approved comment if any, then post-create lifecycle GraphQL read of the returned issue ref (`issue.id`, `state`, `status.name`) and `setIssueStatus` (skipping on active/closed/unreadable or assignment-induced actionable `Todo`).
  - **Repair (GitHub, Linear, mapped):** body edit first (skip when `Body: unchanged`), then approved Reporter-note/overlap comment if any, then approved status mutation (`setIssueStatus` on GitHub, `linearis issues update <id> --status "<status id>"` on Linear, or mapped `- update state:`). On a status-only repair, run only the status write.
  - Update `skills/shape-ticket/reference/repo-audit.md` (`Complete the batch and present gates`) so its reread and write sequence includes status revalidation and the approved status write after body/comment. Preserve the existing closed roster vocabulary (`written`, `closed`, `close failed (<operation>: <reason>)`, `close by hand`, `dropped`, `declined`, `stopped`, `no-op`, `unfetched`) and fixed counter order: when a body landed and the status write failed, keep `written` on the roster line, state on the separate explanation line that status did not land, and include the pending approved status command for retry.

### D3 - Overlap workflow classification (`skills/shape-ticket/reference/overlap-check.md`)

Replace the `## Discover once` sentence ("Treat GitHub open, undocumented states, and missing mappings as unknown, not unstarted") with a direct pointer to `tracker-ladder.md#ticket-lifecycle-statuses`:
- Read candidate native status via `tracker-ladder.md#ticket-lifecycle-statuses` during candidate inspection and consume its four-stage classification (`unstarted`, `active`, `terminal`, `unknown`) without restating the classifier predicate.
- Candidates classified as `unstarted` qualify as documented unstarted work eligible for additive existing-body enrichment when requirements are compatible.
- Candidates classified as `active`, `terminal`, or `unknown` keep protected bodies (evidence comment only, no body rewrite).
- Retain `overlap-check.md`'s rule "Do not mutate status" on overlap enrichment/evidence operations; status targeting applies on create-anyway via ordinary create mode.

### D4 - Caller deduplication, allowlisted fallback lint, and `check-delivery` alignment

Remove repeated inline GitHub/Linear default status strings so every caller cites `skills/shape-ticket/reference/tracker-ladder.md#ticket-lifecycle-statuses`, and wire the resolved `delivered` setting consistently across all in-scope callers:
- **Exact allowlisted read-only fallback sentence:** In both `skills/gauntlet/SKILL.md` (`## Project overrides`) and `skills/shape-ticket/SKILL.md` (`## Project overrides`), place this exact sentence immediately before `Apply nothing else from the file: no other block, no text directly under \`# shared\`, no other section of \`# shared\`.`:
  > `When \`# shared\` \`## issue-tracker\` sets no \`delivered status\`, read the \`target state\` line of \`# check-delivery\` \`## delivery\`, only to recognize the delivered status; write nothing from it.`
- **`scripts/gauntlet-tree-lint.test.mjs` exact updates:** Update `readDelivered` (line 181) to the exact sentence above; extend the `${readDelivered} Apply nothing else` check and `allowed.add("# check-delivery")` / `allowed.add("## delivery")` exception in `overrides-outline: each caller applies only the seven shared sections and its own scope` to both `gauntlet/SKILL.md` and `shape-ticket/SKILL.md`; strip `readDelivered` in `overrides-outline: private settings come from the reader's own block` for both `skills/gauntlet/SKILL.md` and `skills/shape-ticket/SKILL.md`, keeping all other files strictly owner-only.
- **`skills/gauntlet/SKILL.md`:** `## Overview` links `tracker-ladder.md#ticket-lifecycle-statuses` for the `working` role without repeating `` `In progress` on GitHub and Linear ``; `## Project overrides` carries the exact `readDelivered` sentence above.
- **`skills/check-delivery/SKILL.md`:** `First pass: write the delivered status` links `tracker-ladder.md#ticket-lifecycle-statuses` for the `delivered` role without repeating `` `In review` on GitHub and `Ready` on Linear ``. `Status advance` checks whether the resolved `delivered` role is switched `off` (via `# shared` `## issue-tracker` `delivered status: off` or fallback `target state: off`) rather than keying only on `target state: off`.
- **`skills/check-delivery/reference/delivery-overrides.md`:** `target state` row points to `tracker-ladder.md#ticket-lifecycle-statuses`'s `delivered` role as fallback when `# shared` `## issue-tracker` `delivered status` is absent, without repeating tracker-specific default names.
- **`skills/check-delivery/reference/second-pass.md`:** `## Records and pass selection` keys second-pass eligibility on the resolved `delivered` role name and enabled/`off` flag (not literal `target state: off` alone); `## Final availability` links `tracker-ladder.md#ticket-lifecycle-statuses` for the `final` role without repeating `` `Done` on GitHub and Linear ``.
- **`skills/check-delivery/reference/batch.md`:** `## Shared prep` resolves the `delivered` role once using `# shared` `## issue-tracker` `delivered status` with `# check-delivery` `## delivery` `target state` fallback, and `## Dispatch` passes the resolved `delivered` name and enabled flag into each child task handoff.

This `check-delivery` work is override wiring only (not a delivery-parity fix); verification stages, pass selection semantics after resolution, first-pass delivered move, second-pass final prompt, batch coordination, and native status operations stay behaviorally identical.

### D5 - Authoring discipline, bundled helper, and product docs

Apply `skills/forge-skill/SKILL.md` and `.pi/gauntlet.md` `# forge-skill` to every edited skill file: imperative voice, at most two branches in prose (three or more in compact `|---|` tables), minimal diff, no history prose, ASCII punctuation, and `wc -l` under 500 lines per file.

Move the changed deterministic mechanics into one tested, read-only skill-local Node `>=24.15.0` ES module helper `skills/shape-ticket/scripts/lifecycle-status.mjs` (under 500 lines; standard library only; `-h`/`--help`; JSON stdout, actionable stderr + nonzero exit on malformed/incomplete input), with `node:test` unit tests in `scripts/shape-ticket-lifecycle-status.test.mjs` wired into `scripts/ci.mjs`:
- Role resolution (case-insensitive matching, trailing parenthetical stripping, `off` precedence, `delivered status` over `target state` fallback).
- Single workflow-stage classification (`terminal` -> `active` -> `unstarted` -> `unknown`) from read JSON for GitHub, Linear, and mapped trackers.
- `parked`/`ready` destination validation (closing states, Linear `started`-type refusal, collisions against enabled `working`/`delivered`/`final` or the other authoring role, exact `Status not written:` diagnostics).
- Create/repair transition proposal computation (including GitHub `status: null` + usable catalog, writable-transition step-6 check, and assignment-induced `Todo` create preservation) and pre-write status-drift comparison.

Keep `skills/shape-ticket/reference/tracker-ladder.md` as the sole mapping home and `skills/shape-ticket/SKILL.md` as the approval owner (reusing its existing single Node `>=24.15.0` prerequisite/recovery block per `scripts/node-skill-helpers-contracts.test.mjs`). The helper performs no tracker writes; if any mutating path is ever added to a helper, it must implement `forge-skill`'s `--dry-run` preview-and-compare contract.

Update `README.md` (`### What you can tweak` overview sentence, `# shared` `## issue-tracker` / `# check-delivery` `## delivery` bullets keeping `` `check-delivery` `` in the delivery row description for `lintOverridesOutline`, and the ticket lifecycle + first/second pass summary using resolved `delivered` role/enabled flag) and `doc/configuration.md` (`## Ticket lifecycle`) to reflect the five-role table (`parked`, `ready`, `working`, `delivered`, `final`), the five `# shared` `## issue-tracker` override keys, and the `# check-delivery` `## delivery` `target state` fallback.

### D6 - Paid and external actions and eval evidence reconciliation

Refresh `for:` bindings (with `## Change` and `## Expected to move`) in `eval/shape-ticket/intent.md`, `eval/gauntlet/intent.md`, and `eval/check-delivery/intent.md`. Preserve `archivedDelivery` records in `scripts/replay-facts.mjs` untouched (never overwrite `eval/check-delivery/samples/default-delivered-move/candidate.json`); instead prove current `check-delivery` behavior with the separately named case below. For affected `assessed` pins in `scripts/replay-facts.mjs` (`shape-ticket/*`, `gauntlet/*`, `check-delivery/single-ticket-helper`) whose `{ skillSha, intentSha }` shift because of the edited target assemblies, reconcile each pin against evidence for the changed assembly (replay behavior-affected samples; update `assessed` pins for unaffected historical samples against their unchanged `candidate.json` + new `{ skillSha, intentSha }` without relabeling stale judgments or running broad unrelated sweeps).

Implementation and verification run only these explicitly selected behavior-relevant model evals via `node eval/run.mjs <target> <sample>` after approval of this spec:
- `node eval/run.mjs shape-ticket github-status-repair-promote`
- `node eval/run.mjs shape-ticket github-status-create-park-and-fallback`
- `node eval/run.mjs shape-ticket github-overlap-unstarted-vs-started`
- `node eval/run.mjs shape-ticket linear-status-parity`
- `node eval/run.mjs shape-ticket audit-quiet-noop`
- `node eval/run.mjs check-delivery delivered-status-override-and-default`
- `node eval/run.mjs gauntlet start-sets-working-and-assigns`
- `node eval/run.mjs gauntlet delivered-override-precedence`

Approving this spec authorizes every exact command named above for the whole flow across seed, rows, repairs, and finish, without per-step permission prompts. Obtain fresh approval before running any revised command not listed here. No flow-wide run cap applies; never run broad target-wide or cross-target sweeps.

## Errors and edge cases

- **GitHub basic-read fallback and catalog failure:** On repair/overlap, when the `planningStatuses`/`issue.status` GraphQL query fails and the basic issue read succeeds, treat every role as not found, classify workflow stage as `unknown` (overlap: evidence comment only; repair: leave status untouched), skip status writes without blocking edit/comment, and fall back to the `Blocked on:` body line when parking with `Status not written:` reported. A second read failure is a failed ticket read. On GitHub create, a `planningStatuses` catalog failure or `planningStatuses: null` allows `gh issue create` without a status move and reports `Status not written:`; a post-create issue-read or `setIssueStatus` failure retains the created issue reference, reports both halves verbatim with the pending `setIssueStatus` command, and never retries `gh issue create`.
- **Role switched `off` or renamed:** Excluded from all name comparisons and never written; no status transition is proposed for that role. A default active name displaced by a rename or `off` (such as `In progress` when `working status: off`) classifies as `unknown`, never `unstarted`.
- **Missing, colliding, closing, started, or unclassified destination:** Missing prints `Status not written: <tracker> has no status named "<name>".` Colliding (`parked`/`ready` matching enabled `working`/`delivered`/`final` or matching each other), closing (`category.state == CLOSED` on GitHub; `completed`/`canceled`/`duplicate` on Linear), or a Linear `started`-type authoring destination prints `Status not written: the <role> status "<name>" is <the <other> status | a closing status | a started status>.` Unclassified prints `Status not written: <tracker> could not classify "<name>".` None block body or comment writes; failed parking retains the `Blocked on:` line; on Linear create fallback, omit `--status` from `linearis issues create`.
- **Statusless GitHub open issue (`status: null`) vs other `unknown` states:** Overlap treats `status: null` and all other `unknown` states as protected (evidence comment only, no additive body rewrite). Repair promotes or parks a positively read GitHub `OPEN` issue with `status: null` only when `planningStatuses` is usable and the destination validates; all other `unknown` states (basic-read fallback, `planningStatuses: null`, failed lookup, unrecognized/custom open status, displaced renamed/`off` name) leave status untouched.
- **Actionable `Todo` vs blocked `Todo` (repair and create):** Actionable repair leaves `Todo` unchanged; blocked repair proposes parking `Todo` to `parked`. On GitHub create, re-read the created issue before `setIssueStatus` and skip an actionable `ready` move if assignment during create already moved the issue to `Todo` (or if the created issue is active, closed, or unreadable).
- **Active and terminal tickets in repair:** `working`, `delivered`, and `terminal` (closed / `completedAt` / `canceledAt` / `final`) tickets never have their status changed by `shape-ticket` repair (except an explicitly selected obsolete-close row).
- **Conforming body with status-only repair vs unwritable status no-op:** Only a validated, writable transition breaks step 6's no-op on status grounds; an unwritable destination on an otherwise conforming ticket stays a no-op with `Status not written:` attached to the no-op report. A validated status-only repair on a conforming body with no obsolete line skips step 7 (Roast), keeps body and raw AC bytes untouched (`Body: unchanged` at step 8), and runs only the status write at step 9.
- **Pre-write status drift and partial failure (`repo-audit.md` roster):** Step 9 re-fetches native status before writing; any status delta since gather loops back to step 8. If body write lands and the follow-on status write fails, report `written` on the closed-vocabulary roster line, state on the separate explanation line that status did not land, and include the pending approved status command verbatim for retry.
- **Mapped/custom trackers and `tracker: none`:** `tracker: none` writes no status (manual output only). Overrides-mapped trackers have no default names and run `- update state: <command>` only for explicitly configured roles, otherwise print `Status not written: the overrides map no update state command.` and retain body writes and `Blocked on:` fallback.
- **`delivered` override precedence and legacy fallback:** `- delivered status:` under `# shared` `## issue-tracker` wins when present; when absent, `# check-delivery` `## delivery` `- target state:` applies unchanged (including `off`) across `check-delivery` (first-pass advance, second-pass eligibility, batch handoff), `gauntlet`, and `shape-ticket` (active classification and `parked`/`ready` collision checks).

## Tests

- Five-role contract formatting, `overrides-outline` lint (`gauntlet/SKILL.md` and `shape-ticket/SKILL.md` allowlisted `readDelivered`), skill-helper contract and unit tests (`scripts/shape-ticket-lifecycle-status.test.mjs`), instruction size caps (< 500 lines / < 50 KB), eval structural lint, `scripts/replay-facts.mjs` pins, hygiene scan, and package checks pass - `npm test` (`scripts/ci.mjs`)
- Repair promotes conforming GitHub `Draft` and positively read statusless open issues to `Backlog` without editing body/AC bytes or roasting, parks blocked unstarted (`Backlog`/`Todo`) issues to `Draft`, preserves actionable `Todo`, leaves `In progress`/terminal/unknown states untouched, revalidates status before writing, and writes via `setIssueStatus` (with closed-roster partial-failure reporting) - `eval/shape-ticket/samples/github-status-repair-promote`
- Create resolves GitHub `planningStatuses` before gate, targets `Backlog` when actionable and `Draft` when parked from AC integrity outcome, fetches created issue node ID and live state before `setIssueStatus` (preserving assignment-induced actionable `Todo`), refuses colliding/closing destinations, and degrades cleanly on missing status or catalog failure without blocking create - `eval/shape-ticket/samples/github-status-create-park-and-fallback`
- Overlap check consumes `tracker-ladder.md` classification: GitHub `Backlog`/`Todo` classify as `unstarted` (eligible for additive body enrichment) while `In progress`, displaced/unrecognized open status, `status: null`, and basic-read fallback classify as non-unstarted (evidence comment only, no status mutation) - `eval/shape-ticket/samples/github-overlap-unstarted-vs-started`
- Linear parity: create resolves team workflow state and passes validated `--status "<status id>"` atomically for actionable `Backlog` and parked `Triage`, omits `--status` on missing/refused fallback, repair promotes conforming `Triage` to `Backlog` without body edit or roast, parks blocked unstarted tickets to `Triage`, refuses Linear `started`-type authoring destinations, and leaves started/terminal tickets untouched - `eval/shape-ticket/samples/linear-status-parity`
- Quiet no-op regression: conforming repair with no writable status transition exits as no-op without roast, gate, or write (carrying any `Status not written:` notice on the no-op report) - `eval/shape-ticket/samples/audit-quiet-noop`
- `check-delivery` override wiring and default regression (preserving archived `default-delivered-move` untouched): proves native default delivered move via `tracker-ladder.md`, `# shared` `## issue-tracker` `delivered status` precedence over legacy `target state`, legacy `target state` fallback when `delivered status` is absent, and `delivered status: off` skipping first-pass status advance and enabling second-pass eligibility - `eval/check-delivery/samples/delivered-status-override-and-default`
- `gauntlet` start-of-run regression and delivered override precedence: proves native default working-status and assignment behavior (`eval/gauntlet/samples/start-sets-working-and-assigns`) plus `delivered status` precedence, legacy `target state` fallback, and `delivered status: off` handling (`eval/gauntlet/samples/delivered-override-precedence`)

## Documentation impact

Materiality bar: `skills/gauntlet/documentation-impact.md`.

- Feature / user-facing docs introduced: none
- Materially amended existing docs: `README.md` (Operations / tunable parameters and Major definitions: five-role lifecycle summary, `# shared` `## issue-tracker` keys, `target state` fallback), `doc/configuration.md` (Operations / tunable parameters: five-role lifecycle table and overrides keys)
- Derived / memory docs invalidated: `CHANGELOG.md - deferred: release`

## Out of scope

- Ticket `#254`'s lightweight raw ticket-seeding prompt/command for pi (`package.json` `pi.prompts`) and Claude Code (`.claude-plugin/`), default `@me`/`me` assignee, optional `caretaker:shape` label, and `AGENTS.core.md` sibling-repo sync (ACs 1-4 and 6 of `#254`).
- Creating a standalone `/skill:github` skill or expanding non-status `gh` metadata flags (`--type`, `--parent`, `--blocked-by`, `--attach`).
- Changing `shape-ticket`'s obsolete-close mechanics (`gh issue close --reason`) or `check-delivery`'s delivery verification and pass semantics.
