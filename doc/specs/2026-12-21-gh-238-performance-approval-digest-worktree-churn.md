# Exclude Live Worktree Lists and Non-Plan Summaries from Replay Approval Digest

**Ticket:** #238
**Goal:** Keep Step 2 replay trial setup and blind-pair preparation working across unrelated Git worktree list changes, unselected case count changes, and background telemetry summary changes that leave the execution plan unchanged, while still rejecting genuine drift in approved plan inputs.
**Amend-grant:** every later spec amendment in this flow (corrected facts, paths, verification lines, and scope, acceptance-criteria, or public-contract edits alike) applies without asking; only a redraw (changed problem statement, component added, removed, or re-bounded) still stops for you, and the grant never stands in for a spec approval.
**Engine:** loop
**Predecessor:** none

## Problem

During `/skill:gauntlet-performance` forward evaluation, Step 1 (`replay discover --json --matrix ... --profile-stdin`) returns a read-only plan with an `approvalDigest`, and Step 2 repeats that discovery command with `--approved <approvalDigest>` for trial setup and with `--approved <approvalDigest> --pair ...` for each blind-judging pair. Today, `discoverReplay` computes `approvalDigest = digest([repos, slots, plan])` (`src/bins/performance/replay-discover.mjs:170`).

Because `repos` carries live linked Git worktree paths in `roots` (from `git worktree list --porcelain -z`) and `slots` carries non-selected case counts (`omitted`) plus background telemetry summaries (`pooledRuns`, `historyModels`), any unrelated linked Git worktree added or removed - or background telemetry and unselected-case inventory updates that leave the selected cases and execution plan unchanged - changes `approvalDigest` even when every evaluated primary repository and approved execution input stays identical. (By contrast, when the matrix omits explicit `caseIds`, another session landing newer eligible work that displaces a default-selected case changes `slots[].selected` and still requires reapproval.) In the reported incident, two forward-evaluation runs (observed input: 12 trials and 9 checks each, across a 10-15 minute window) aborted after unrelated worktree removals and discarded completed trials.

As corrected by the ticket's Reporter note, the reapproval failure (`Replay inputs or plan changed: return to Step 1 for reapproval`) is thrown by `discoverReplay` (`src/bins/performance/replay-discover.mjs:170-173`) before calling either `prepareReplay` or `preparePair`, while `preparePair` maintains a separate owner-digest check (`Replay approval mismatch` at `src/bins/performance/replay-provision.mjs:178-180`).

This change builds on `doc/specs/2026-12-15-gh-222-candidate-model-role-replay.md` (candidate model replay and two-step approval) and `doc/specs/2026-09-19-gh-39-installed-bins-ship-js.md` (committed bundled JS bins), without replacing or amending either spec.

### Verified claims, lookups, and framing

- **Held - single digest and reapproval boundary:** Read `src/bins/performance/replay-discover.mjs:23-41,170-175` and ran repo-wide `rg` for `approvalDigest|discoverReplay|preparePair|prepareReplay|\.roots\b`. Line 170 is the sole `approvalDigest` calculation and line 172 throws `Replay inputs or plan changed: return to Step 1 for reapproval` before calling `preparePair` (line 173) or `prepareReplay` (line 174).
- **Held - independent pair owner guard:** Read `src/bins/performance/replay-provision.mjs:178-181,230-235`. `prepareReplay` writes `{ root, evalRunId, approvalDigest }` to `.replay-owner`, and `preparePair` independently throws `Replay approval mismatch` on mismatch.
- **Held - live `repos[].roots` downstream consumers:** Read `src/bins/performance/replay-sessions.mjs:85-89,167-172`, `src/bins/performance/replay-discover.mjs:120-124`, `src/bins/performance/replay-inputs.mjs:60-65`, and `src/bins/performance/replay-provision.mjs:221-227`. Live `roots` remain required for session ownership, spec path normalization, explicit `repo=` input bindings, and temp-directory checkout isolation.
- **Held - canonical primary identity:** Read `extensions/lib/checkout.ts:175-295` and `src/bins/performance/replay-discover.mjs:23-41`. Git targets deduplicate by canonical `primary` path rather than `repo` slug; `repositories()` stores `{ primary, repo, kind, metadata, roots }`.
- **Held - volatile non-plan fields on `slots`:** Read `src/bins/performance/replay-discover.mjs:139-140` and `src/bins/performance/replay-baselines.mjs:103-140`. `slots` contains `omitted` (non-selected eligible case counts per provenance, unused in Step 2 execution), `pooledRuns`, and `historyModels` (used only for blind-judge redaction tokens at `replay-provision.mjs:189`). Removing a linked worktree located outside all remaining repository roots (such as a sibling checkout) that owned an unselected historical session drops that case from `scanSessions` and mutates `slots[].omitted` even if `repos[].roots` is excluded (a nested worktree under `primary` can stay owned by `primary` after removal).
- **Held - committed CLI bundle:** Checked `bin/`, `package.json`, `scripts/build-bins.mjs`, and `scripts/ci.mjs`. `bin/gauntlet-performance.mjs` is a committed esbuild bundle rebuilt with `npm run build:bins` and verified fresh by `scripts/ci.mjs`.
- **Not checked - raw artifacts from the two reported runs:** Checked `gh issue view 238` and paginated issue comments (`comments: 1 fetched, 1 pages`). No raw run artifacts were supplied; synthetic reproduction and real temporary Git repository tests cover the behavior directly.
- **Framing: kept** - verified `src/bins/performance/replay-discover.mjs:169-174` is the sole comparison point and no framing concern exists.

## Acceptance criteria

Ticket #238, Acceptance criteria, rows verbatim:

- [ ] Adding or removing a linked Git worktree in an evaluated repository that leaves the evaluated primary repositories and all approved plan inputs unchanged between Step 1 plan approval and Step 2 preserves the approval digest, so both Step 2 trial setup and blind-pair preparation succeed on the approved plan without requesting reapproval.
  in-scope
- [ ] A genuine change to any approved plan input - including any evaluated primary repository identity, selected cases, models, judge, or verification command - still changes the approval digest and rejects both Step 2 trial setup and blind-pair preparation with `'Replay inputs or plan changed: return to Step 1 for reapproval'`.
  in-scope

## Legs

### Leg: jjuraszek/pi-gauntlet
branch: fix/performance-approval-digest
contract:
- create: git worktree add <home> -b <branch>
- home: .worktrees/<name>
- spec-dir: doc/specs
- plan-dir: doc/plans
- verification: node --test src/bins/gauntlet-performance-replay.test.mjs && npm run build:bins && node --test bin/gauntlet-performance.test.mjs && npm test
Rules: AGENTS.md
Rules: AGENTS.core.md
Rules: .pi/gauntlet.md
Rules: .agents/skills/release/SKILL.md
Rules: README.md
Rules: CHANGELOG.md
Rules: doc/configuration.md
Rules: doc/gate-contract.md
Rules: doc/implement-engines.md
Rules: doc/install-internals.md
Rules: doc/personas.md
Rules: eval/README.md
Rules: skills/forge-skill/SKILL.md
Rules: skills/gauntlet/worktree-removal.md
Rules: skills/gauntlet/legs.md
Rules: skills/gauntlet/ship/legs.md
Rules: skills/gauntlet-handoff/SKILL.md
Rules: skills/gauntlet-resume/SKILL.md
Rules: skills/gauntlet-resume/reference/brief-contract.md
Rules: skills/gauntlet-resume/reference/coordinated.md
scope: AC 1, AC 2
design: Owns `src/bins/performance/replay-discover.mjs`, rebuilt `bin/gauntlet-performance.mjs`, and regression tests in `src/bins/gauntlet-performance-replay.test.mjs`; excludes volatile non-plan fields from `approvalDigest` while keeping all approved execution inputs pinned and live `roots` intact downstream.

## Design

### Moving parts

- Remove: none
- Add:
  - Inline volatile-field projection at the existing `digest(...)` boundary inside `discoverReplay` in `src/bins/performance/replay-discover.mjs`.
  - Rebuilt CLI bundle `bin/gauntlet-performance.mjs` regenerated via `npm run build:bins`.
  - Regression tests in `src/bins/gauntlet-performance-replay.test.mjs` covering unrelated worktree churn, background inventory/telemetry churn, and genuine approved-input drift at both Step 2 entry points.

### Approval digest projection (`src/bins/performance/replay-discover.mjs`)

Inside `discoverReplay`, keep the existing `requests && !plan.blockers.length` guard and single `digest(...)` call, replacing `digest([repos, slots, plan])` with an inline projection that strips only the four volatile non-plan fields before hashing:

- **`repos` projection:** `repos.map(({ roots: _roots, ...repo }) => repo)` - omits `roots` uniformly for both `git` and `jj` repositories while retaining repository order, `primary`, `repo`, `kind`, and `metadata`. Retaining `primary` and `metadata` preserves full primary repository identity even when two clones share the same `repo` slug.
- **`slots` projection:** `slots.map(({ omitted: _omitted, pooledRuns: _pooledRuns, historyModels: _historyModels, ...slot }) => slot)` - omits non-selected eligible case counts (`omitted`) and background telemetry summaries (`pooledRuns`, `historyModels`) while retaining every approved execution-plan field (`repo`, `role`, `slot`, `deployKey`, `thinkingMode`, `baseline`, `baselineSource`, optional `members`, `verificationCommand`, `verificationSource`, `verificationCwd`, `baselineDispatchable`, `selected` with each `{ id, inputDigest, judgeOutcomeRef }`, `candidates`, and `dispatchCount`) and automatically pinning any future execution field added by `planReplay`.
- **`plan`:** passed unchanged (`{ judge, judgeDisclosure, blockers, dispatchCount }`).

### Preserved contracts

- Discovery JSON output still emits the full `repos` array (including live `roots`) and full `slots` array (including `omitted`, `pooledRuns`, and `historyModels`).
- Live `repos[].roots` continues to feed `scanSessions` (`src/bins/performance/replay-sessions.mjs`), spec path normalization (`replay-discover.mjs`, `replay-sessions.mjs`), explicit `repo=` input binding (`src/bins/performance/replay-inputs.mjs`), and `replayTemp` checkout isolation (`src/bins/performance/replay-provision.mjs`).
- `prepareReplay` continues to write `{ root, evalRunId, approvalDigest }` to `.replay-owner`, and `preparePair` continues to reject owner-digest mismatches with `Replay approval mismatch` independently of `discoverReplay`'s reapproval check (`Replay inputs or plan changed: return to Step 1 for reapproval`).
- Pre-fix approval digests minted by an older executable require fresh Step 1 approval after upgrade; no legacy fallback digest path is maintained.
- Paid or external actions: none. Implementation and verification run locally (`npm run build:bins`, Node test runner, `npm test`) with no model or network calls.

## Errors and edge cases

- **Unrelated linked Git worktree added after approval:** Adding a new linked worktree to an evaluated repository after Step 1 approval (leaving primary repositories and all approved plan inputs unchanged) preserves `approvalDigest`; both `--approved <digest>` (trial setup) and `--approved <digest> --pair ...` (blind-pair preparation) succeed without reapproval.
- **Unrelated linked Git worktree removed after approval:** Removing a linked worktree located outside all remaining repository roots (such as a sibling checkout) that existed at Step 1 approval - including one that owned an unselected past session transcript, which changes `slots[].omitted` - preserves `approvalDigest`; both Step 2 entry points succeed without reapproval.
- **Worktree churn between trial setup and blind-pair preparation:** Adding or removing an unrelated linked worktree between `--approved` and `--approved --pair` without restoring the Step 1 worktree list preserves `approvalDigest` and matches `.replay-owner`; blind-pair preparation succeeds.
- **Background telemetry churn:** Sealing a new telemetry record unrelated to any selected case's spec to `refs/telemetry/records` during Step 2 (changing `slots[].pooledRuns` and `slots[].historyModels` while leaving selected cases, their inputs, and execution settings unchanged) preserves `approvalDigest`.
- **Default-selected case displacement by newer eligible work:** When the matrix omits explicit `caseIds`, Step 2 recomputes default selection (`eligible.slice(0, 3)`). If another session lands a newer eligible case (such as a newer spec commit or snapshot) that displaces an approved default-selected case, `slots[].selected` changes and both `--approved` and `--approved --pair` still fail closed with `Replay inputs or plan changed: return to Step 1 for reapproval`; the existing Step 1/Step 2 workflow is unchanged.
- **Worktree removal that drops a selected session case:** If removing a linked worktree located outside all remaining repository roots (such as a sibling checkout) actually drops a session transcript that belongs to a *selected* case from discovery, `selected` changes (or `plan.blockers` gains `missing cases`, leaving `approvalDigest` undefined), so both `--approved` and `--approved --pair` fail closed with `Replay inputs or plan changed: return to Step 1 for reapproval`. (A nested worktree's transcript can remain owned by `primary` with unchanged inputs after removal, in which case Step 2 still succeeds.)
- **AC 1 coverage gap - live `repo.roots` in `specPath` normalization and `base_sha` lookup:** Excluding `repos[].roots` from the digest hash does not exclude derived changes when a retained `captured-snapshot` persists an absolute `spec_path` pointing into a removed sibling checkout (`replay-discover.mjs:121-124` normalizes `specPath` against live `repo.roots` before hashing into `id`), or when a `primary`-owned `session-transcript` references a spec path in a removed sibling checkout (`replay-sessions.mjs:87` resolves `base_sha` via `repo.roots`). Those derived mutations change `slots[].selected` and still trigger reapproval even though the snapshot/transcript and primary repository are unchanged; this is a known AC 1 coverage gap under projection-only scope, not genuine input drift (see `## Open questions`).
- **Genuine approved-input drift at both Step 2 entry points (valid replans vs. lost matrix matches):** For any approved-input change that still yields a valid replan against the approved matrix - including switching to a second clone with the same origin `repo` slug but different `primary`/`metadata`, or changing selected case IDs, case input contents (`inputDigest`), baseline or candidate models, judge, or `verificationCommand` - `approvalDigest` changes and both `--approved` and `--approved --pair` throw `Replay inputs or plan changed: return to Step 1 for reapproval`. By contrast, if a target primary repository is replaced by a different-origin checkout whose `repo` slug no longer matches the approved matrix, `planReplay` fails closed earlier with `Duplicate or unknown replay slot in matrix` before either Step 2 mode reaches the digest comparison (see `## Open questions`).
- **Blockers, owner mismatch, and temp isolation:** Non-empty `plan.blockers` keeps `approvalDigest` undefined and rejects `--approved`; mismatched `.replay-owner` still throws `Replay approval mismatch` in `preparePair`; temp directories inside any live `repos[].roots` checkout still throw `Replay temp location inside a source checkout` in `replayTemp`.

## Tests

- Adding an unrelated linked Git worktree after Step 1 approval changes `repos[].roots`, preserves `approvalDigest`, and allows both `--approved` trial setup and `--approved --pair` blind-pair preparation to succeed - `src/bins/gauntlet-performance-replay.test.mjs`
- Removing an unrelated sibling linked Git worktree outside all remaining repository roots that existed at Step 1 approval (owning an unselected session transcript, asserting that `slots[].omitted` changes between Step 1 and post-removal discovery), and churning linked worktrees between trial setup and blind-pair preparation without restoring the Step 1 list, preserves `approvalDigest` and allows both Step 2 entry points to succeed - `src/bins/gauntlet-performance-replay.test.mjs`
- Background telemetry churn from sealing a telemetry record unrelated to the selected specs - asserting that both `slots[].pooledRuns` and `slots[].historyModels` change while `slots[].selected` and case inputs stay fixed - preserves `approvalDigest` across Step 2 - `src/bins/gauntlet-performance-replay.test.mjs`
- Genuine drift in evaluated primary repository identity for a valid replan (same-origin different `primary`), selected cases / case inputs, baseline or candidate models, judge, and `verificationCommand` changes `approvalDigest` and rejects both `--approved` trial setup and `--approved --pair` blind-pair preparation with `'Replay inputs or plan changed: return to Step 1 for reapproval'` - `src/bins/gauntlet-performance-replay.test.mjs`
- Removing a sibling linked worktree outside all remaining repository roots that owns a selected session-transcript case - rediscovering through `primary` and asserting the selected case actually disappears - fails closed with `'Replay inputs or plan changed: return to Step 1 for reapproval'`, while `replayTemp` checkout isolation remains enforced - `src/bins/gauntlet-performance-replay.test.mjs`
- Rebuilt `bin/gauntlet-performance.mjs` bundle stays fresh and passes bundled discovery smoke and full CI checks - `bin/gauntlet-performance.test.mjs` and `scripts/ci.mjs` (`npm test`)

## Open questions

1. **Derived `repo.roots` leak in `specPath` normalization and `base_sha` lookup (AC 1 coverage gap):** Under the authorized inline projection in `replay-discover.mjs`, removing a sibling linked checkout still mutates `slots[].selected` (`id` / `inputDigest`) when a retained `captured-snapshot` stores an absolute `spec_path` into that removed checkout (`replay-discover.mjs:121-124`) or a `primary`-owned `session-transcript` references it (`replay-sessions.mjs:87`). **Gate decision:** keep inline-projection scope and accept this sibling-path scenario as an AC 1 gap / follow-up, or widen scope to decouple `specPath` normalization and `base_sha` lookup from live `repo.roots` (if widened, verify at both Step 2 entry points using a retained snapshot with an absolute `spec_path` into a removed sibling checkout).
2. **Pre-digest failure when a different-origin primary repo drops its matrix slot (AC 2 exact-error gap):** Replacing an evaluated primary repository with a different-origin checkout whose `repo` slug no longer matches the approved matrix fails closed in `planReplay` with `Duplicate or unknown replay slot in matrix` before either Step 2 mode reaches the digest comparison. **Gate decision:** accept that pre-digest fail-closed error under inline-projection scope (keeping AC 2 intact), or widen scope so lost repo-slot matches under `--approved` return `'Replay inputs or plan changed: return to Step 1 for reapproval'`.

## Documentation impact
- Feature / user-facing docs introduced: none
- Materially amended existing docs: CHANGELOG.md - deferred: release
- Derived / memory docs invalidated: none

Evaluated against `../../skills/gauntlet/documentation-impact.md`. Draft `Docs touched:` candidates (`README.md - Candidate model replay`, `doc/gate-contract.md - Gates`, `doc/personas.md - Subagent personas`, `doc/configuration.md - telemetry`) are dropped because none documents `approvalDigest` internals or is invalidated by this change.

## Out of scope

- Caching Step 1 or Step 2.1 payloads on disk to eliminate Step 2 rediscovery (kept read-only Step 1 and live drift checking at both Step 2 entry points).
- Editing `skills/gauntlet-performance/reference/forward-eval.md`, personas, or eval fixtures.
- Removing live `git worktree list` enumeration from `repositories()`.
- Relaxing `preparePair`'s `.replay-owner` check or `replayTemp`'s checkout isolation check.
- Accepting pre-fix approval digests across a package upgrade.
