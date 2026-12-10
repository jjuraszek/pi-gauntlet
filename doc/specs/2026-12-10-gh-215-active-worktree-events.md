# Emit active worktree events on pi.events

**Ticket:** #215
**Goal:** Publish a single active-worktree event on Pi's shared event bus (`pi.events`) carrying `{ path, branch }` whenever a gauntlet or `gatekeep-pr` run binds or releases a linked worktree, emitting the primary checkout and its live branch on release.
**Amend-grant:** every later spec amendment in this flow (corrected facts, paths, verification lines, and scope, acceptance-criteria, or public-contract edits alike) applies without asking; only a redraw (changed problem statement, component added, removed, or re-bounded) still stops for you, and the grant never stands in for a spec approval.
**Engine:** loop
**Predecessor:** none

## Problem

When a gauntlet run or `gatekeep-pr` verification starts from a repository's primary checkout, it operates inside an isolated linked Git worktree while Pi's session working directory remains on the primary checkout. Downstream terminal UI extensions such as `pi-quiver`'s opt-in compact footer (`jjuraszek/pi-quiver#53`) read Pi's session directory and Git branch, so they continue displaying the primary checkout and its branch throughout the run. Because a repository can hold several linked worktrees simultaneously, inspecting `git worktree list` alone cannot identify which linked worktree belongs to the active Pi session.

### Verified claims and lookups

- **Pi shared event bus (`pi.events`) and session replacement lifecycle** - source: ticket #215; lookup: read `node_modules/@earendil-works/pi-coding-agent/dist/core/event-bus.d.ts:1-8`, `dist/core/event-bus.js:1-23`, `dist/core/extensions/types.d.ts:595-690,1228-1242`, `dist/core/agent-session-runtime.js:102-260`, `dist/core/resource-loader.js:262`, `dist/core/extensions/loader.js:429-433,519-523`, `CHANGELOG.md:3121`, and searched `extensions/` with `rg "pi\.events"`; result: **held** - `pi.events.emit(channel, data)` and `pi.events.on(channel, handler)` exist on the shared extension event bus, succeed with zero listeners, isolate handler errors, and do not replay past events. No extension in `extensions/` currently emits on `pi.events`. Pi 1.5.2 has no `session_switch` or `session_fork` events; `/new`, `/resume`, and `/fork` emit `session_shutdown` on the outgoing runtime, dispose it, construct a fresh extension runtime and event bus, and emit `session_start` with `reason: "new" | "resume" | "fork"`, while `session_tree` fires within the same runtime.
- **Session cwd stays on primary checkout** - source: ticket #215; lookup: read `skills/gauntlet/worktrees.md:13-50,128-206`, `skills/gatekeep-pr/reference/assessment.md:16-24`, and Pi's built-in footer `dist/modes/interactive/components/footer.js:138`; result: **held** - both workflows keep Pi's cwd on the primary checkout and pass linked worktree paths explicitly (when a session itself already runs in a linked worktree, `worktrees.md` Step 0 reuses that checkout directly).
- **Extension-host boundary and tool registration** - source: `extensions/phase-tracker.ts:675-755,944-1545`, `extensions/phase-tracker.test.ts:90-128`, `extensions/telemetry.ts:818-833`, `extensions/lib/telemetry-leg.ts:1-90`, `package.json:42-48`, `scripts/ci.mjs:95-115,742-756`; lookup: read those files directly; result: **held** - `pi.events` is in-process inside Pi's extension host and unreachable from shell commands or fresh subagent children (`PI_SUBAGENT_DEPTH > 0`). `package.json#pi.extensions` and `scripts/ci.mjs` pin four extension entrypoints and assert explicit `extensions/lib/*.ts` helpers in `npm pack`; `extensions/phase-tracker.ts` already hosts `gauntlet_setting`, `plan_check`, and `phase_tracker` (the latter two with `exposure: "model-only"` and `executionMode: "sequential"` so their transcript tool results persist for session replay without parallel races), `extensions/phase-tracker.test.ts`'s `harness()` currently omits `pi.events`, and `extensions/telemetry.ts` isolates leg tracking via `registerLegTelemetry(pi)` in `extensions/lib/telemetry-leg.ts`.
- **Existing checkout resolver** - source: `extensions/lib/checkout.ts:8-97` and `extensions/lib/checkout.test.ts`; lookup: read both files; result: **held** - `checkoutOf` and `checkoutOfSync` resolve `{ toplevel, isPrimary, via }` via Git (`rev-parse --path-format=absolute --show-toplevel --git-dir --git-common-dir`, where `isPrimary` is `gitDir === commonDir`) or JJ (`jj root`, where `isPrimary` is `isDir(join(toplevel, ".jj", "repo"))` so added JJ workspaces are `isPrimary: false`), returning `undefined` outside Git/JJ, but do not resolve the checked-out branch or linked Git primary checkout path.
- **Workflow bind and release boundaries** - source: `skills/gauntlet/SKILL.md:183`, `skills/gauntlet/worktrees.md`, `skills/gauntlet/brainstorm/spec-pr.md:55-92`, `skills/gauntlet/pr-head.md`, `skills/gauntlet-resume/SKILL.md`, `skills/gauntlet-resume/reference/seed.md:32-39`, `skills/gauntlet/ship/ship.md:313-415`, `skills/gauntlet/worktree-removal.md`, `skills/gatekeep-pr/reference/assessment.md:16-26`, `skills/gatekeep-pr/reference/batch.md:23-120`, `skills/gatekeep-pr/reference/cleanup.md:1-120`, `.claude-plugin/marketplace.json`; lookup: read those files directly; result: **held** - both workflows separate focus transitions (provision, reuse, redraw, resume, spec-only draft PR exit, finish/stop, teardown) from physical `git worktree add`/`remove`, and `gatekeep-pr` is listed in `.claude-plugin/marketplace.json` so its skill prose must stay portable to Claude Code where Pi-only tools are absent.
- **Single-event prompt vs ticket #215 two-event rows** - source: `gh issue view 215` (0 comments) vs user prompt; lookup: fetched issue body and comment history; result: **corrected** - ticket #215 ACs 1, 2, and 4 specify separate creation and teardown events with teardown identifying the released worktree, whereas the user chose a single active-worktree event carrying `{ path, branch }` where teardown, run end (including kept worktrees), reset, and session switch emit the primary checkout and its live current branch (`deviates:` recorded below).
- **Implicit dependency - repo worktree wrapper** - source: `.pi/gauntlet.md` and `skills/gatekeep-pr/reference/assessment.md:22-24`; lookup: read `.pi/gauntlet.md`; result: **not found** - this repository defines no `# shared` `## worktrees` wrapper, so wrapper-driven worktree paths are verified with synthetic fixtures.
- **Implicit dependency - consumer worktree wrappers, native tools, and teardown hooks** - source: `skills/gauntlet/worktrees.md:73-157`, `skills/gauntlet/worktree-removal.md:104-218`; lookup: inspected workflow definitions; result: **not checkable** - consumer configurations vary across installs, so publication hooks workflow bind and release boundaries rather than built-in git commands alone.
- **Other implicit dependencies** - Git (`git --version`, `git worktree list --porcelain`, `git branch --show-current`), Pi host and `EventBus`, Node test tooling, GitHub issue #215, and downstream consumer reference `jjuraszek/pi-quiver#53` (open issue; no code dependency or listener required): **found**.

Framing: kept - binding publication to workflow focus transitions with a single `{ path, branch }` event already avoids coupling display state to raw filesystem creation or deletion.

Builds on `doc/specs/2026-09-17-gh-37-worktree-by-path.md` (keep Pi's process cwd on the primary checkout and carry operation paths explicitly) and `doc/specs/2026-11-11-leg-trees-located-not-recorded.md` (use validated worktree paths rather than deriving paths from branch names; its no-`home:` cleanup read-back was later superseded by `doc/specs/2026-12-02-gh-191-one-worktree-removal-mechanism.md`). Downstream reference `jjuraszek/pi-quiver#53` motivates the consumer contract without creating a delivery leg or dependency in `pi-quiver`.

## Acceptance criteria

Ticket #215, Acceptance Criteria, rows verbatim:

- [ ] When a gauntlet run or `gatekeep-pr` verification started from the primary checkout provisions or binds to a linked worktree (including switching to a different bound worktree on resume or a new run), `pi-gauntlet` emits a documented creation event on Pi's shared event bus (`pi.events`) carrying both the worktree directory location and its active Git branch.
  deviates: emit one active-worktree event carrying path and branch (emitting the primary checkout and its current branch on teardown) instead of separate creation and teardown events
- [ ] When that gauntlet run or `gatekeep-pr` verification tears down the worktree, resets the run, or switches away from the session, `pi-gauntlet` emits a documented teardown event on Pi's shared event bus (`pi.events`) identifying the released worktree so downstream listeners relinquish the active-worktree override.
  deviates: emit one active-worktree event carrying path and branch (emitting the primary checkout and its current branch on teardown) instead of separate creation and teardown events
- [ ] Headless runs and standalone `pi-gauntlet` installations with no listener subscribed to either event complete without error and without requiring `pi-quiver` or any other footer extension.
  in-scope
- [ ] Both events (their channel names and payload shapes for worktree location and branch) and their override/relinquish semantics are documented in `pi-gauntlet` documentation discoverable from the repository `README.md`, referencing `pi-quiver`'s compact footer (`jjuraszek/pi-quiver#53`) as a consumer.
  deviates: emit one active-worktree event carrying path and branch (emitting the primary checkout and its current branch on teardown) instead of separate creation and teardown events

## Legs

### Leg: jjuraszek/pi-gauntlet
branch: gh-215-active-worktree-events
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
Rules: doc/configuration.md
Rules: doc/personas.md
Rules: doc/install-internals.md
Rules: doc/gate-contract.md
Rules: doc/implement-engines.md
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
Rules: CHANGELOG.md
scope: AC 1, AC 2, AC 3, AC 4
design: Owns extensions/lib/checkout.ts, extensions/lib/active-worktree.ts, extensions/phase-tracker.ts, extensions/lib/checkout.test.ts, extensions/active-worktree.test.ts, extensions/phase-tracker.test.ts, scripts/ci.mjs test registration and npm pack helper assertions, regenerated bin/*.mjs bundles if affected, skill call sites in skills/gauntlet/SKILL.md, skills/gauntlet/worktrees.md, skills/gauntlet/brainstorm/spec-pr.md, skills/gauntlet-resume/SKILL.md, skills/gauntlet/ship/ship.md, skills/gatekeep-pr/reference/assessment.md, skills/gatekeep-pr/reference/batch.md, skills/gatekeep-pr/reference/cleanup.md, eval/ship/target.json, eval/worktrees/intent.md, eval/gauntlet-resume/intent.md, eval/ship/intent.md, eval/gatekeep-pr/intent.md, targeted eval samples and sample-scoped reports under eval/, README.md, and doc/configuration.md.

## Design

### Single active-worktree event contract

`pi-gauntlet` publishes one event channel on Pi's shared `pi.events` bus:

- Channel: `"gauntlet:worktree"` (exported as `WORKTREE_EVENT_CHANNEL`).
- Payload (`ActiveWorktreeEvent`):
  ```ts
  export interface ActiveWorktreeEvent {
    path: string;
    branch: string | null;
  }
  ```
- Semantics (replaces the ticket's two-event creation/teardown wording):
  - **Primary-start scope**: publication applies to sessions started from a primary checkout (or outside a repo). When a Pi session is already rooted in a linked checkout (`checkoutOfSync(ctx.cwd)?.isPrimary === false`), `pi-gauntlet` publishes no override events for that session's own worktree operations so last-event-wins listeners stay on the session's linked checkout; outgoing `session_shutdown` release from a primary-start session is unaffected.
  - **Bind / switch**: whenever a gauntlet run or `gatekeep-pr` verification started from the primary checkout provisions, reuses, redraws, resumes, or switches to a linked worktree, `pi-gauntlet` emits `{ path: <canonical worktree path>, branch: <live branch or null> }` on `"gauntlet:worktree"`.
  - **Release**: whenever that run tears down the worktree, finishes with the worktree kept on disk (e.g., `Create PR`, `Keep as-is`, spec-only draft PR publication, or stopping `gatekeep-pr`), resets the run (`phase_tracker` `reset`), completes or skips `ship`, discards the run, exits `gatekeep-pr` with a terminal marker, or switches away via Pi session replacement (`session_shutdown` on the outgoing bus and reason-tagged `session_start` on the new bus) or `session_tree` navigation, `pi-gauntlet` emits `{ path: <canonical primary checkout path>, branch: <live primary branch or null> }` on `"gauntlet:worktree"`.
  - **Subscriber initialization and last-event-wins**: listeners treat each event as the current active checkout state (last event wins); no listener needs to match a released path or run Git itself to recover the primary checkout and branch. Because `pi.events` does not replay past events and replay publication can occur during `session_start`, consumers subscribe at extension factory load time and treat the absence of any event (e.g., cold idle `startup`) as the session's own checkout being active.
  - Headless runs (`!ctx.hasUI`) and standalone `pi-gauntlet` installs with zero listeners subscribed to `"gauntlet:worktree"` complete without error and without requiring `pi-quiver` or any other footer extension.
  - The single `"gauntlet:worktree"` channel, its `{ path, branch }` payload (including `branch: null`), factory-time subscription / `session_start` publication / default-checkout semantics, and bind/release/session-replacement rules are documented in `pi-gauntlet` documentation discoverable from `README.md` and detailed in `doc/configuration.md`, referencing `pi-quiver`'s compact footer (`jjuraszek/pi-quiver#53`) as a consumer.

### Checkout resolution (`extensions/lib/checkout.ts`)

Keep `checkoutOf`, `checkoutOfSync`, `parseCheckout`, `gitSync`, and `jjSync` unchanged in signature and return shape so existing callers and tests stay unaffected. Add two additive helpers (with injectable Git/JJ runners matching `checkout.ts`'s `(args, cwd)` test seam):

- `resolveActiveCheckout(targetPath, gitFn?, jjFn?)`:
  1. Verifies `targetPath` exists as a directory (canonicalizing via `realpathSync`); returns `null` when missing or not a directory.
  2. Classifies the checkout using `checkoutOfSync(canonicalTarget, gitFn, jjFn)` (which uses `rev-parse --path-format=absolute --show-toplevel --git-dir --git-common-dir` for Git and `jj root` with `isDir(join(toplevel, ".jj", "repo"))` for JJ, preserving `isPrimary: false` for added JJ workspaces). Returns `null` when neither Git nor JJ resolves (existing non-repo directories are rejected).
  3. Canonicalizes `toplevel` with `realpathSync` (falling back to `toplevel` if needed). For Git (`via === "git"`), queries the live branch via `gitFn(["branch", "--show-current"], canonicalToplevel)` (trimmed; empty string or non-zero exit yields `null`). For plain JJ (`via === "jj"`), sets `branch: null`.
  4. Returns `{ path: string, branch: string | null, isPrimary: boolean }`.
- `resolvePrimaryCheckout(sessionCwd, gitFn?, jjFn?)`:
  1. Resolves `checkoutOfSync(sessionCwd, gitFn, jjFn)`.
  2. When `via === "git"`:
     - If `isPrimary === true`, uses canonical `realpathSync(toplevel)` directly (never `dirname(gitCommonDir)`, which fails on relative paths, submodules, and `--separate-git-dir` layouts).
     - If `isPrimary === false` (linked Git worktree recovery), resolves the primary checkout path from the first `worktree ` entry of `gitFn(["worktree", "list", "--porcelain"], toplevel)` canonicalized via `realpathSync` rather than directory metadata layout, falling back to canonical `toplevel` if unavailable.
     - Queries the live checked-out branch at that canonical primary root via `gitFn(["branch", "--show-current"], primaryPath)` (never assumes `"main"`; empty/detached/error yields `null`).
  3. When `via === "jj"` and `isPrimary === true`: returns `{ path: realpathSync(toplevel), branch: null }`. Linked JJ primary recovery is not required for primary-start runs; an added JJ workspace is never misclassified as primary.
  4. Outside Git and JJ: returns `{ path: realpathSync(sessionCwd), branch: null }`.

### Isolated active-worktree module (`extensions/lib/active-worktree.ts`)

Create a self-contained module mirroring `extensions/lib/telemetry-leg.ts`:

- Exports `WORKTREE_EVENT_CHANNEL = "gauntlet:worktree"`, `ActiveWorktreeEvent`, `ActiveWorktreeDeps` (`{ env?: NodeJS.ProcessEnv; gitFn?: typeof gitSync; jjFn?: typeof jjSync }`, defaulting to `process.env`, `gitSync`, `jjSync`), `WorktreeToolDetails` (`{ action: "bind" | "release"; path?: string; branch?: string | null; isPrimary?: boolean; error?: string }`), `reduceActiveWorktreeState`, `replayActiveWorktree`, and `registerActiveWorktree(pi, deps?)`.
- Shared state reducer (`reduceActiveWorktreeState` / `replayActiveWorktree(entries)`):
  - Used identically for session branch replay and live event processing; tracks `{ boundPath: string | null, gauntletRunActive: boolean, shipTerminal: boolean }`.
  - Ignores any tool result with `isError === true` or `details?.error` (including failed `gauntlet_worktree` `bind` results, which carry `{ action: "bind", error: string }` and no `path`/`isPrimary`, and rejected `phase_tracker` calls such as `skip ship` without a reason).
  - For accepted `phase_tracker` results (`!isError && !details?.error`):
    - Detects terminal ship completion or skip strictly from the snapshot transition where `details.phases.ship.status` enters `"complete"` or `"skipped"` (comparing against prior `shipTerminal`, never reading a nonexistent `details.phase`).
    - Makes `gauntletRunActive` sticky across gauntlet phases: arms on accepted `start`, `substep`, or `grant_fix_rounds` (and stays armed across non-ship `complete`/`skip` phase boundaries); clears on accepted `reset` or an accepted terminal `ship` transition.
    - Clears `boundPath = null` on accepted `reset` or an accepted terminal `ship` transition. A subsequent `start <phase> force: true` after `skip ship` re-arms `gauntletRunActive` while `boundPath` stays `null` until the workflow explicitly rebinds the retained home checkout when taking it back.
  - For accepted `gauntlet_worktree` results (`!isError && !details?.error`):
    - `bind`: sets `boundPath = details.isPrimary ? null : (details.path ?? null)`.
    - `release`: clears `boundPath = null` and `gauntletRunActive = false` (covers explicit end releases such as spec-only draft PR publication and ship Discard without inferring termination from `complete brainstorm`).
  - For assistant messages: when `boundPath !== null` and `!gauntletRunActive`, an assistant message whose first non-empty line matches `/^gauntlet: (?:done|stuck)\b/` clears `boundPath = null` (`gatekeep-pr` terminal fallback).
- `registerActiveWorktree(pi, deps?)`:
  - Checks primary-start eligibility via `checkoutOfSync(ctx.cwd, gitFn, jjFn)?.isPrimary !== false`. When `ctx.cwd` is itself a linked checkout (`isPrimary === false`), suppresses publication on `pi.events` for that session's own worktree operations.
  - Guards event emission on top-level host execution (`Number(env.PI_SUBAGENT_DEPTH || 0) === 0`) so nested subagent children never emit on a parent bus. When nested (`PI_SUBAGENT_DEPTH > 0`), `gauntlet_worktree` still validates/resolves the path, maintains only local state, and returns normal `WorktreeToolDetails` without publishing.
  - Registers tool `gauntlet_worktree` with `exposure: "model-only"`, `executionMode: "sequential"` (matching `phase_tracker` and `plan_tracker`), and parameters `{ action: "bind" | "release", path?: string }`:
    - `bind`: requires `path`; resolves relative paths against `ctx.cwd` (`isAbsolute(path) ? path : resolve(ctx.cwd, path)`), then calls `resolveActiveCheckout(absPath, gitFn, jjFn)`. If missing, not a directory, or outside Git/JJ, returns `{ action: "bind", error: "..." }` with an error message without emitting or altering tracked state. Otherwise updates tracked state (`boundPath = resolved.isPrimary ? null : resolved.path`), emits `{ path: resolved.path, branch: resolved.branch }` on `"gauntlet:worktree"` (when eligible and top-level), and returns `{ action: "bind", path: resolved.path, branch: resolved.branch, isPrimary: resolved.isPrimary }`.
    - `release`: resolves primary checkout solely from `ctx.cwd` via `resolvePrimaryCheckout(ctx.cwd, gitFn, jjFn)` (emitting `{ path: realpathSync(ctx.cwd), branch: null }` outside Git/JJ), clears `boundPath = null` and `gauntletRunActive = false`, emits `{ path: primary.path, branch: primary.branch }` on `"gauntlet:worktree"` (when eligible and top-level), and returns `{ action: "release", path: primary.path, branch: primary.branch, isPrimary: true }`.
  - Automatic extension-owned release and session lifecycle hooks (using Pi 1.5.2's real events; do not register nonexistent `session_switch` or `session_fork`):
    - `tool_result` for `phase_tracker`: feeds the event through `reduceActiveWorktreeState`. When an accepted `reset` or accepted terminal `ship` transition clears an active `boundPath`, resolves primary via `resolvePrimaryCheckout(ctx.cwd, gitFn, jjFn)` and emits `{ path: primary.path, branch: primary.branch }`.
    - `message_end`: when `boundPath !== null` and `!gauntletRunActive`, extracts assistant text and feeds it through `reduceActiveWorktreeState`; if the first non-empty line matches `/^gauntlet: (?:done|stuck)\b/`, resolves primary via `resolvePrimaryCheckout(ctx.cwd, gitFn, jjFn)` and emits `{ path: primary.path, branch: primary.branch }`.
    - `session_shutdown`: if `boundPath !== null` (primary-start session), clears `boundPath` and emits `resolvePrimaryCheckout(ctx.cwd, gitFn, jjFn)` on the outgoing bus so listeners on the outgoing runtime release before disposal.
    - `session_start`: replays `ctx.sessionManager.getBranch()` via `replayActiveWorktree`. If `boundPath` is non-null and `resolveActiveCheckout(boundPath, gitFn, jjFn)` succeeds, emits its live `{ path, branch }`. Otherwise clears `boundPath` and, when `event.reason` is `"new"`, `"resume"`, or `"fork"` (or `boundPath` was set in the replayed branch but no longer exists/resolves), emits `resolvePrimaryCheckout(ctx.cwd, gitFn, jjFn)` even with no prior emission in this fresh closure. On a cold idle `"startup"` (`boundPath === null`), emits nothing.
    - `session_tree`: same-runtime navigation; records whether `boundPath` was active before navigation, replays `ctx.sessionManager.getBranch()` via `replayActiveWorktree`, emits the live bound worktree if valid, else clears `boundPath` and emits `resolvePrimaryCheckout(ctx.cwd, gitFn, jjFn)` whenever a prior binding was active or the replayed `boundPath` no longer exists/resolves.

### Extension host wiring (`extensions/phase-tracker.ts`)

Add exactly a two-line import and `registerActiveWorktree(pi)` call in `extensions/phase-tracker.ts`'s default export, leaving all existing flow guards, phase state, `plan_check`, `gauntlet_setting`, and `package.json#pi.extensions` untouched. Update `extensions/phase-tracker.test.ts`'s `harness()` to provide a Pi-shaped `events` bus (`emit`/`on`) rather than making the real host `pi.events` optional, and add `extensions/lib/active-worktree.ts` to `scripts/ci.mjs`'s `npm pack` required-files assertions.

### Skill call sites

All skill edits follow `/skill:forge-skill` authoring rules (imperative voice, minimal diff, harness-portable guard on Claude Code skills):

- `skills/gauntlet/worktrees.md` Step 4: after emitting `Worktree ready at <full-path>` (covers fresh built-in, keyed wrapper, native tool, Step 0 linked reuse, and PR-head home), call `gauntlet_worktree({ action: "bind", path: "<full-path>" })` for single-member runs and for the home leg of coordinated runs (do not bind companion legs over home focus), except when provisioning for `gauntlet-resume` (which defers binding until restoration succeeds).
- `skills/gauntlet/SKILL.md` (`## Amending an approved spec` redraw path): after `phase_tracker({ action: "reset" })` (which emits primary) and `phase_tracker({ action: "start", phase: "brainstorm" })`, explicitly call `gauntlet_worktree({ action: "bind", path: "<worktree>" })` to rebind the retained home checkout since redraw skips checklist steps 2-3.
- `skills/gauntlet/brainstorm/spec-pr.md` (`## Publish row 4` / `### Draft-PR cleanup`): after successful draft PR creation and ownership-based cleanup, explicitly call `gauntlet_worktree({ action: "release" })` whether the home tree was removed or kept. On retryable PR creation failure, keep the active binding intact.
- `skills/gauntlet-resume/SKILL.md` (`## Restore rules` / `## Post-restore continuation`, inside `eval/gauntlet-resume/target.json`'s loaded slice): call `gauntlet_worktree({ action: "bind", path: "<worktree>" })` for the selected, verified home checkout only after entry checks pass and actual gauntlet restoration succeeds across brief, bare-worktree, and spec-seed (reused or newly created) routes; do not bind on a refused entry check, hotfix dispatch, or a `worktree: no` brainstorming offer.
- `skills/gauntlet/ship/ship.md` (Option 5 / Discard): call `gauntlet_worktree({ action: "release" })` after successful Discard (which does not complete `ship`). Options 1-4 and PR-subject row 1 (including options that keep the worktree on disk) rely on automatic extension-owned release triggered by accepted `phase_tracker({ action: "complete", phase: "ship" })`.
- `skills/gatekeep-pr/reference/assessment.md`: after recording the digest `worktree` block (created or reused) in single-PR mode, call `gauntlet_worktree({ action: "bind", path: "<worktree.path>" })` when `gauntlet_worktree` is available (skip on harnesses without it, such as Claude Code).
- `skills/gatekeep-pr/reference/batch.md`: gate every `gauntlet_worktree` call on tool availability (skip when absent):
  - `## Foreground dispatch`: call `gauntlet_worktree({ action: "release" })` before dispatching the parallel child batch so parent focus stays on primary during fan-out.
  - `## Summary and menu round`: immediately before presenting a PR's serial report/menu (when its worktree exists) or running its queued parent-owned post steps (while its worktree exists), call `gauntlet_worktree({ action: "bind", path: "<pr.worktree>" })`; call `gauntlet_worktree({ action: "release" })` at the end of that focus (including upon worktree deletion and before moving to the next PR).
  - `## Between batches and retirement`: call `gauntlet_worktree({ action: "release" })` upon PR retirement and at parent teardown.
- `skills/gatekeep-pr/reference/cleanup.md`: on `## Teardown` and `## Non-final stop`, call `gauntlet_worktree({ action: "release" })` when `gauntlet_worktree` is available (skip when absent).

### Moving parts

- Remove: none
- Add:
  - `resolveActiveCheckout` and `resolvePrimaryCheckout` in `extensions/lib/checkout.ts`
  - `extensions/lib/active-worktree.ts` (`WORKTREE_EVENT_CHANNEL`, `ActiveWorktreeEvent`, `ActiveWorktreeDeps`, `WorktreeToolDetails`, `reduceActiveWorktreeState`, `replayActiveWorktree`, `registerActiveWorktree`)
  - Two-line import and `registerActiveWorktree(pi)` call in `extensions/phase-tracker.ts`, plus a Pi-shaped `events` mock in `extensions/phase-tracker.test.ts`
  - Unit tests in `extensions/lib/checkout.test.ts` and `extensions/active-worktree.test.ts` (wired into `scripts/ci.mjs`'s test list) and `extensions/lib/active-worktree.ts` in `scripts/ci.mjs`'s `npm pack` assertions
  - Regenerated `bin/*.mjs` bundles via `npm run build:bins` if `extensions/lib/checkout.ts` edits change any bundled bin output
  - Skill call sites in `skills/gauntlet/SKILL.md`, `skills/gauntlet/worktrees.md`, `skills/gauntlet/brainstorm/spec-pr.md`, `skills/gauntlet-resume/SKILL.md`, `skills/gauntlet/ship/ship.md`, `skills/gatekeep-pr/reference/assessment.md`, `skills/gatekeep-pr/reference/batch.md`, and `skills/gatekeep-pr/reference/cleanup.md`
  - Updated `eval/ship/target.json` (loading finish/Discard instructions and `## Completion`), updated `eval/worktrees/intent.md`, `eval/gauntlet-resume/intent.md`, `eval/ship/intent.md`, and `eval/gatekeep-pr/intent.md`, targeted eval samples (`eval/worktrees/samples/emit-active-worktree-bind`, `eval/gauntlet-resume/samples/emit-active-worktree-bind`, `eval/ship/samples/emit-active-worktree-release`, `eval/gatekeep-pr/samples/emit-active-worktree-lifecycle`), and sample-scoped reports in `eval/<target>/report.md`
  - Event-contract and model-only-tool documentation in `README.md` and `doc/configuration.md`

### Paid and external actions

Implementation and verification run four selected model-eval samples using `node eval/run.mjs <target> <sample>`:

- `node eval/run.mjs worktrees emit-active-worktree-bind`
- `node eval/run.mjs gauntlet-resume emit-active-worktree-bind`
- `node eval/run.mjs ship emit-active-worktree-release`
- `node eval/run.mjs gatekeep-pr emit-active-worktree-lifecycle`

Approving this spec authorizes every named model-eval action above for the whole flow across seed, rows, repairs, and finish, without per-step permission prompts.

## Errors and edge cases

- **`bind` with missing, non-directory, or non-repo `path`**: returns `{ action: "bind", error: "..." }`, emits no event, and preserves prior tracked state.
- **`bind` with relative `path`**: resolves against `ctx.cwd` before canonicalizing and checking repository identity.
- **`bind` on a primary checkout path**: resolves canonical primary path and live branch, emits `{ path, branch }`, and records `isPrimary: true` (`boundPath = null`).
- **Session already rooted in a linked checkout (`checkoutOfSync(ctx.cwd)?.isPrimary === false`)**: publishes no `"gauntlet:worktree"` override events for its own worktree operations (leaves last-event-wins listeners on the session's linked checkout), without suppressing outgoing `session_shutdown` release from a primary-start session.
- **Detached HEAD, plain `jj` workspace, or unreadable Git branch**: resolves `{ path: <canonical path>, branch: null }` without throwing; added JJ workspaces keep `isPrimary: false` (never treated as primary).
- **Primary checkout on a non-`main` branch, submodule, or separate Git metadata directory**: `resolvePrimaryCheckout` uses canonical `--show-toplevel` for primary Git checkouts (and `git worktree list --porcelain` for linked Git primary recovery), queries `gitFn(["branch", "--show-current"], primaryPath)` live, and never hardcodes `"main"` or `dirname(gitCommonDir)`.
- **`release` after the linked worktree was already deleted on disk, or with `ctx.cwd` outside Git/JJ**: all release paths resolve from `ctx.cwd` via `resolvePrimaryCheckout(ctx.cwd)` (never relying on the deleted worktree path); outside Git and JJ emits `{ path: realpathSync(ctx.cwd), branch: null }`.
- **Rejected `phase_tracker` calls (`isError` or `details.error`) and force-restart after `skip ship`**: rejected tracker results (such as `skip ship` without a reason) are ignored in both live handling and replay, leaving the active binding intact. A `start <phase> force: true` after an accepted `skip ship` keeps `boundPath === null` until the workflow explicitly rebinds the retained home checkout.
- **Redraw after `phase_tracker` `reset`**: reset emits primary and clears `boundPath`, then redraw's explicit `bind` restores the retained linked checkout (`linked -> primary -> linked`).
- **Spec-only draft PR publication vs retryable failure**: successful publication and ownership-based cleanup explicitly releases whether the tree was removed or kept; retryable PR creation failure keeps the linked binding intact.
- **Headless runs (`!ctx.hasUI`) and zero listeners**: `pi.events.emit` executes without error, with no dependency on `pi-quiver` or `ctx.ui`; Pi's `EventBus` isolates listener exceptions.
- **Nested subagents (`PI_SUBAGENT_DEPTH > 0`)**: skip `pi.events.emit` while still maintaining local tool state and returning normal `WorktreeToolDetails`.
- **Session replacement (`session_shutdown` + fresh-instance `session_start` with `reason: "new" | "resume" | "fork"`) and `session_tree`**: outgoing `session_shutdown` emits primary on the outgoing bus when a binding is active; destination `session_start` replays its branch and emits the live bound worktree if valid or `resolvePrimaryCheckout(ctx.cwd)` when idle or when the replayed worktree was deleted on disk (even with no prior emission in the fresh closure). Cold idle `"startup"` emits nothing. `session_tree` re-emits the destination branch's live bound worktree or releases to primary when navigating away from a bound branch or into a deleted binding.
- **`gatekeep-pr` terminal exit without explicit `release` call**: `message_end` seeing `^gauntlet: (?:done|stuck)\b` while `boundPath !== null` and `!gauntletRunActive` emits primary `{ path, branch }` automatically; ship Discard uses explicit `release` instead of loosening the gauntlet guard.
- **Claude Code / non-pi harnesses**: `gatekeep-pr` skill instructions gate `gauntlet_worktree` on tool availability, so Claude Code runs skip it cleanly without error.
- **Coordinated multi-repo gauntlet and multi-PR `gatekeep-pr`**: coordinated gauntlet binds only the home leg (companions do not clobber home focus); multi-PR `gatekeep-pr` releases before parallel fan-out, binds an existing selected PR worktree only during its serial menu or parent-owned post steps, and releases upon deletion, retirement, before the next focus, and at parent teardown.

## Tests

- Bind to a linked worktree (including relative path against `ctx.cwd`, synthetic wrapper path, and switching from one worktree to another) emits canonical `{ path, branch }` on `gauntlet:worktree` - `extensions/active-worktree.test.ts`
- Explicit `release` (including after worktree deletion, spec-only draft PR exit, and ship Discard), accepted `phase_tracker` `reset`/`complete ship`/`skip ship` (including kept-worktree ship finishes), and `gatekeep-pr` terminal `message_end` marker emit `{ path: primary, branch: livePrimaryBranch }` (including non-`main` primary) - `extensions/active-worktree.test.ts`
- Redraw sequence after reset emits `linked -> primary -> linked`; refused `skip ship` (`details.error`) leaves the binding intact both live and after replay; `gauntletRunActive` stays sticky between phases; force-restart after `skip ship` stays released until explicitly rebound - `extensions/active-worktree.test.ts`
- Session replacement (`session_shutdown` on outgoing registration/bus + fresh registration/bus `session_start` with `reason: "new" | "resume" | "fork"` for active-to-idle and active-to-active, including deleted bound worktree), `session_tree` navigation, and quiet cold idle `startup` - `extensions/active-worktree.test.ts`
- Primary-start scope: session rooted in a linked checkout emits no override events for its own worktree operations, without suppressing outgoing release from a primary-start session - `extensions/active-worktree.test.ts`
- Headless (`hasUI: false`) and zero-listener runs complete without error and without `pi-quiver`; nested subagents (`PI_SUBAGENT_DEPTH > 0`) return normal tool details and maintain local state without emitting - `extensions/active-worktree.test.ts`
- `bind` with missing, non-directory, or non-repo path returns `{ action: "bind", error }` and emits nothing without altering prior state; `bind` on primary emits `{ path, branch }` with `isPrimary: true` - `extensions/active-worktree.test.ts`
- Canonical Git primary resolution (relative `gitCommonDir`, submodule / separate Git metadata dir, linked Git primary recovery via `git worktree list --porcelain`), detached HEAD, plain `jj` (preserving `isPrimary: false` for added JJ workspaces), and non-repo `ctx.cwd` fallback `{ path: realpath(ctx.cwd), branch: null }` - `extensions/lib/checkout.test.ts`, `extensions/active-worktree.test.ts`
- `worktrees.md` Step 4 binds the home worktree via `gauntlet_worktree` - `eval/worktrees` (`emit-active-worktree-bind`)
- `gauntlet-resume/SKILL.md` binds the verified restored home worktree via `gauntlet_worktree` in the restore/post-restore path (covering brief, bare-worktree, and spec-seed reused or newly created) and does not bind on a refused entry check, hotfix, or `worktree: no` routes - `eval/gauntlet-resume` (`emit-active-worktree-bind`)
- `ship/ship.md` (with `eval/ship/target.json` loading finish/Discard and `## Completion`) relies on `phase_tracker({ action: "complete", phase: "ship" })` automatic release for Options 1-4 (including kept-worktree options) and calls `gauntlet_worktree({ action: "release" })` on successful Discard - `eval/ship` (`emit-active-worktree-release`)
- `gatekeep-pr` (bundling `reference/batch.md` via `bundle+`) binds on single-PR provision/reuse, releases on teardown/stop, keeps primary during batch fan-out and after serial focus while binding a selected PR during serial focus, and skips cleanly when `gauntlet_worktree` is absent - `eval/gatekeep-pr` (`emit-active-worktree-lifecycle`)
- Single-event contract (including factory-time subscription, `session_start` publication, and default-checkout semantics) and `gauntlet_worktree` documentation discoverable from `README.md` and detailed in `doc/configuration.md` referencing `jjuraszek/pi-quiver#53`, plus `extensions/phase-tracker.test.ts` and `scripts/ci.mjs` (`npm test`, including `npm pack` helper check) pass - `scripts/ci.mjs` (`npm test`) and conformance verification

## Documentation impact

Evaluated against `documentation-impact.md`:

- Feature / user-facing docs introduced: none
- Materially amended existing docs: `README.md` (Communication contracts / integrations: discoverable summary and link to the `gauntlet:worktree` `pi.events` contract referencing `jjuraszek/pi-quiver#53`, plus adding `gauntlet_worktree` to the model-only tool list), `doc/configuration.md` (Communication contracts / integrations: full `gauntlet:worktree` channel name, `{ path, branch }` payload including `null` branch semantics, factory-time subscription / `session_start` publication / default-to-session-checkout rules, bind/release/session-replacement semantics, `jjuraszek/pi-quiver#53` consumer reference, and `gauntlet_worktree` in the model-only tool list)
- Derived / memory docs invalidated: `CHANGELOG.md - deferred: release`

## Out of scope

- Emitting separate creation and teardown event channels or carrying a released-worktree path field in the teardown payload (superseded by the single active `{ path, branch }` event model).
- Rendering active worktree or branch information in Pi's terminal footer (owned by downstream UI extensions such as `jjuraszek/pi-quiver#53`).
- Adding any code or runtime dependency between `pi-gauntlet` and `pi-quiver` or any other sibling extension.
- Publishing events for internal scratch worktrees outside gauntlet and `gatekeep-pr` (such as wave repair, hotfix, or housekeeping).
- Adding a fifth extension entrypoint to `package.json#pi.extensions`.
