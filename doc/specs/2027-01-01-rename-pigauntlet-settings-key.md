# Rename `piGauntlet` Settings Key to `gauntlet`

**Goal:** Rename the `settings.json` top-level namespace from `piGauntlet` to `gauntlet` across extensions, CLI bins, skills, docs, and evals, with per-file `piGauntlet` fallback, a single TUI startup deprecation warning, and removal of two retired-key migration warnings.
**Amend-grant:** every later spec amendment in this flow (corrected facts, paths, verification lines, and scope, acceptance-criteria, or public-contract edits alike) applies without asking; only a redraw (changed problem statement, component added, removed, or re-bounded) still stops for you, and the grant never stands in for a spec approval.
**Engine:** loop
**Ticket:** none
**Predecessor:** doc/specs/2026-10-17-gh-65-config-front-door-worktree-override.md, README front-door settings namespace
**Predecessor:** doc/specs/2026-07-02-closure-review-model-precedence.md, canonical settings namespace selection

## Problem

Every sibling package in the pi toolkit uses an unprefixed lowercase top-level key in `settings.json` (`quiver`, `subagents`, `condense`), while `pi-gauntlet` still uses the camelCase prefixed key `piGauntlet`. A recent `../pi-condense/` release (v2.19.2) renamed `contextPrune` to `condense` with legacy fallback and a TUI deprecation warning; `pi-gauntlet` needs the same convention alignment while preserving its two-layer preset-and-repo settings architecture and trimming retired migration warnings that no longer carry live behavior.

### Verified claims, lookups, and implicit dependencies
- **Claim (Held):** `../pi-condense/` renamed `contextPrune` to `condense` in `settings.json`.
  - Lookup: read `../pi-condense/CHANGELOG.md` (v2.19.2, commit `7cd8b79`), `../pi-condense/src/config.ts:27-32,124-155`, and `../pi-condense/index.ts:709-718`.
  - Result: v2.19.2 renamed `contextPrune` to `condense`. `loadConfigWithNotices()` selects `SETTINGS_KEY` (`"condense"`) over `LEGACY_SETTINGS_KEY` (`"contextPrune"`) by `Object.hasOwn(settings, key)` in one file (never merging the two blocks; an empty or malformed `condense` still shadows `contextPrune`), falls back to `contextPrune` only when `condense` is absent, emits one TUI deprecation warning (`pi-condense: "contextPrune" in settings.json is deprecated; rename it to "condense".`), and writes only to `condense`.
- **Claim (Held):** `piGauntlet` diverges from sibling package naming.
  - Lookup: inspected `README.md` across `../pi-quiver/`, `../pi-cohort/`, and `../pi-condense/`.
  - Result: siblings use `quiver`, `subagents`, and `condense`; `pi-gauntlet` uses `piGauntlet`.
- **Claim (Held):** No sibling repo actively references `piGauntlet`.
  - Lookup: searched `../pi-quiver/`, `../pi-cohort/`, and `../pi-condense/` excluding `node_modules` and `doc/specs`.
  - Result: zero active code or doc references (only historical specs in `../pi-cohort/doc/specs/`).
- **Primary-code architecture verified:**
  - `pi-gauntlet` is strictly read-only for `settings.json` (no settings writer exists anywhere in `extensions/` or `src/bins/`).
  - Settings merge two layers - global agent preset (`<agentDir>/settings.json`) and repo-local project settings (`<root>/.pi/settings.json`) - using whole-object second-level replacement (`mergeGauntlet` in `extensions/lib/gauntlet-settings.ts`).
  - Six code readers import `extensions/lib/gauntlet-settings.ts`: `extensions/lib/gauntlet-settings-loader.ts` (Pi `SettingsManager`), `src/bins/gauntlet-spec-index.mjs`, `src/bins/gauntlet-telemetry-seal.mjs`, `src/bins/gauntlet-performance.mjs`, `src/bins/performance/replay-baselines.mjs`, and `eval/gauntlet/replay/lookup/tools.mjs`.
  - Seven skill files perform manual JSON reads outside `gauntlet_setting`: `skills/gatekeep-pr/reference/stale-specs.md`, `skills/gauntlet/legs.md`, `skills/gauntlet/brainstorm/gatherer.md`, `skills/gauntlet-resume/reference/seed.md`, `skills/gauntlet/ship/legs.md`, `skills/gauntlet/pr-head.md`, and `skills/gauntlet/worktrees.md` (`skills/gauntlet/brainstorm/settings-precedence.md` owns the shared settings-precedence rule; `skills/gauntlet/brainstorm/spec-pr.md` delegates indirectly through `skills/gauntlet/legs.md`).
  - `piGauntletRecoveryEdge` (`extensions/phase-tracker.ts:227,701-719`, `doc/gate-contract.md:210`) is an internal session custom-message detail field, not a `settings.json` key.
  - All 21 active leaves across 9 second-level sections (`specIndex.readLimit`, `specCouncil.{members,chair}`, `closureReview.{enforce,model,maxFixRounds,staleSpecLimit}`, `flowGuards.{enforce,specDirs}`, `verifyBeforeShip.{testCommands,warningReference}`, `escalationLoop.implModel`, `loopEngine.{maxIterationsPerRow,escalateAfter}`, `phaseModels.{plan,implement,verify,ship}`, `telemetry.{enabled,remote,buckets}`) have live runtime consumers. Only two retired-key migration warnings (`loopEngine.maxIterations` from `doc/specs/2026-10-26-loop-engine-scaled-iteration-cap.md` and `telemetry.dir` from `doc/specs/2026-11-06-gh-124-telemetry-branch-leg-records.md`) remain as dead migration checks.
- **Implicit dependencies (all found):** `../pi-condense/` reference checkout; Pi `@earendil-works/pi-coding-agent` `SettingsManager` and `ExtensionContext` (`ctx.mode === "tui"`, `ctx.ui.notify`, `SessionStartEvent.reason`); `extensions/test-support/pi-stubs.mjs`; Node, esbuild, `scripts/build-bins.mjs`, and committed `bin/*.mjs` bundles; `eval/run.mjs`, `eval/lib/prepare.test.mjs`, and the selected eval targets (`eval/{gauntlet-performance,gatekeep-pr,gauntlet-resume,gauntlet,council,worktrees}/`).
- **Framing:** kept (scout's warning that copying `pi-condense`'s single-file winner across both layers would silently drop legacy repo opt-outs such as `telemetry.enabled: false` is resolved by selecting the namespace independently per file before merging).

## Acceptance criteria

Drafted from the design, no ticket rows:

- [ ] In any single parsed settings object, `extractGauntletSection` selects `gauntlet` over `piGauntlet` by `Object.hasOwn` presence without merging them (treating empty or non-plain-object `gauntlet` as empty with `usedLegacy: false`), and falls back to `piGauntlet` with `usedLegacy: true` only when `gauntlet` is absent (treating non-plain-object `piGauntlet` as empty while keeping `usedLegacy: true`).
  in-scope
- [ ] Two-layer loading in `extensions/lib/gauntlet-settings-loader.ts` extracts each layer's namespace independently before applying repo-over-preset whole-object second-level merge, preserves repo overrides across mixed-namespace layers (for example, `telemetry.enabled: false` under repo `piGauntlet` against preset `gauntlet`, and vice versa), and returns `legacyLayers` naming only the layer(s) (`"global"`, `"project"`, or both) that fell back to `piGauntlet`.
  in-scope
- [ ] `extensions/phase-tracker.ts` emits one `ctx.ui.notify` warning at startup per distinct TUI session (excluding same-session reloads) formatted as `pi-gauntlet: "piGauntlet" in <settings.json | .pi/settings.json | settings.json and .pi/settings.json> is deprecated; rename it to "gauntlet".` only when `ctx.mode === "tui"` and `legacyLayers` is non-empty, and remains silent when migrated, in non-TUI modes (`rpc`, `json`, `print`), in `extensions/telemetry.ts` and `extensions/verify-before-ship.ts`, and in all CLI bins.
  in-scope
- [ ] All four CLI bin sources (`src/bins/gauntlet-spec-index.mjs`, `src/bins/gauntlet-telemetry-seal.mjs`, `src/bins/gauntlet-performance.mjs`, `src/bins/performance/replay-baselines.mjs`) and `eval/gauntlet/replay/lookup/tools.mjs` resolve settings through `extractGauntletSection`, check repo-override provenance in `replay-baselines.mjs` against the extracted repo block's second-level section (`Object.hasOwn(repoBlock ?? {}, key.split(".")[1])`), print canonical `gauntlet.*` keys in `src/bins/performance/runs.mjs` and `replay-baselines.mjs`, and ship matching regenerated bundles under `bin/*.mjs`.
  in-scope
- [ ] The resolver set in `extensions/lib/gauntlet-settings.ts` retains all 21 active leaves across all 9 sections (`specIndex.readLimit`, `specCouncil.{members,chair}`, `closureReview.{enforce,model,maxFixRounds,staleSpecLimit}`, `flowGuards.{enforce,specDirs}`, `verifyBeforeShip.{testCommands,warningReference}`, `escalationLoop.implModel`, `loopEngine.{maxIterationsPerRow,escalateAfter}`, `phaseModels.{plan,implement,verify,ship}`, `telemetry.{enabled,remote,buckets}`), while `resolveLoopEngine` and `resolveTelemetry` silently ignore `loopEngine.maxIterations` and `telemetry.dir` with no warnings, and `piGauntletRecoveryEdge` remains unchanged.
  in-scope
- [ ] Runtime warnings and tool descriptions (`extensions/phase-tracker.ts`, `extensions/lib/phase-tracker-helpers.ts`, `extensions/verify-before-ship.ts`), skills (`skills/gauntlet-performance/SKILL.md`, `skills/gauntlet/brainstorm/{settings-precedence,council,gatherer,superseding}.md`, `skills/gauntlet/legs.md`, `skills/gauntlet/ship/legs.md`, `skills/gauntlet/pr-head.md`, `skills/gauntlet/worktrees.md`, `skills/gauntlet/verify/verify.md`, `skills/gatekeep-pr/reference/stale-specs.md`, `skills/gatekeep-pr/review-baseline.md`, `skills/gauntlet-resume/reference/seed.md`), and `eval/gauntlet-performance/samples/{role-history-assessment/{case.md,expected.md},forward-verdict-and-keys/expected.md}` use canonical `gauntlet.*` keys, with `skills/gauntlet/brainstorm/settings-precedence.md` defining per-file `Object.hasOwn` selection (empty or malformed `gauntlet` shadows `piGauntlet`, no within-file merge, repo-over-preset second-level replacement after selection) and all seven manual JSON-reading skills (`stale-specs.md`, `legs.md`, `gatherer.md`, `seed.md`, `ship/legs.md`, `pr-head.md`, `worktrees.md`) applying that rule (`spec-pr.md` staying indirect through `legs.md`).
  in-scope
- [ ] Product documentation (`doc/configuration.md`, `README.md`, `AGENTS.md`, `doc/personas.md`, `doc/install-internals.md`) documents `gauntlet` as the canonical settings key, tells users in `doc/configuration.md` and `README.md` to rename `piGauntlet` in place because same-file `gauntlet` presence ignores `piGauntlet` entirely (including in child settings overrides) alongside the per-file fallback and TUI startup notice, and removes documentation of the retired `loopEngine.maxIterations` and `telemetry.dir` warnings.
  in-scope

## Legs

### Leg: jjuraszek/pi-gauntlet
branch: rename-settings-key-gauntlet
contract:
- home: .worktrees/<name>
- create: git worktree add <home> -b <branch>
- spec-dir: doc/specs
- plan-dir: doc/plans
- verification: npm test
Rules: AGENTS.md
scope: AC 1, AC 2, AC 3, AC 4, AC 5, AC 6, AC 7
design: Owns extensions/, src/bins/, bin/, skills/, eval/, scripts/, AGENTS.md, README.md, and doc/{configuration,personas,install-internals}.md.

## Design

### D1. Pure namespace selection and deprecation helper (`extensions/lib/gauntlet-settings.ts`)
`extensions/lib/gauntlet-settings.ts` remains pure with zero Pi runtime imports and keeps every existing `PiGauntlet` export, `mergeGauntlet`, and `resolve*` signature backward-compatible.

Add:
- `export const SETTINGS_KEY = "gauntlet" as const;`
- `export const LEGACY_SETTINGS_KEY = "piGauntlet" as const;`
- `export type SettingsLayer = "global" | "project";`
- `export interface ExtractedGauntletSection { block: Record<string, unknown> | undefined; usedLegacy: boolean; }`
- `export function extractGauntletSection(raw: unknown): ExtractedGauntletSection`
  - Define or inline one non-null, non-array object predicate (`typeof value === "object" && value !== null && !Array.isArray(value)`) and use it for both the outer object and the selected block.
  - If `raw` fails that check, return `{ block: undefined, usedLegacy: false }`.
  - If `Object.hasOwn(raw, SETTINGS_KEY)`: `gauntlet` wins unconditionally (`usedLegacy: false`). Return `{ block: isRecord(raw[SETTINGS_KEY]) ? raw[SETTINGS_KEY] : undefined, usedLegacy: false }`. Never fall through to `piGauntlet` and never merge `gauntlet` with `piGauntlet`.
  - Else if `Object.hasOwn(raw, LEGACY_SETTINGS_KEY)`: return `{ block: isRecord(raw[LEGACY_SETTINGS_KEY]) ? raw[LEGACY_SETTINGS_KEY] : undefined, usedLegacy: true }`.
  - Otherwise return `{ block: undefined, usedLegacy: false }`.
  - Keep `mergeGauntlet`'s existing `Record<string, unknown> | undefined` parameter types and typed `PiGauntlet` return value.
- `export function legacySettingsWarning(layers: readonly SettingsLayer[]): string | undefined`
  - Format the loader's `legacyLayers` list as built (`global` before `project`, each at most once):
  - Empty -> `undefined`.
  - `["global"]` -> `pi-gauntlet: "piGauntlet" in settings.json is deprecated; rename it to "gauntlet".`
  - `["project"]` -> `pi-gauntlet: "piGauntlet" in .pi/settings.json is deprecated; rename it to "gauntlet".`
  - `["global", "project"]` -> `pi-gauntlet: "piGauntlet" in settings.json and .pi/settings.json is deprecated; rename it to "gauntlet".`

Trim retired migration checks in `extensions/lib/gauntlet-settings.ts`:
- Remove `maxIterations?: unknown` from `PiGauntlet["loopEngine"]` and remove the `Object.hasOwn(loop, "maxIterations")` warning branch from `resolveLoopEngine`.
- Remove the `Object.hasOwn(t, "dir")` warning branch from `resolveTelemetry`. (Keep `DEFAULT_TELEMETRY_DIR`, which is still used internally by `extensions/telemetry.ts` and `src/bins/gauntlet-telemetry-seal.mjs` for `--migrate` and jj diff exclusion.)
- Update the remaining resolver warning string in `resolvePhaseModels` to cite `gauntlet.phaseModels.*` instead of `piGauntlet.phaseModels.*`, and update its warning assertions in `extensions/lib/gauntlet-settings.test.ts` and `extensions/phase-tracker.test.ts`.

### D2. Two-layer loader, TUI startup warning, and test harness (`extensions/lib/gauntlet-settings-loader.ts`, `extensions/phase-tracker.ts`, `extensions/test-support/pi-stubs.mjs`)
- In `extensions/lib/gauntlet-settings-loader.ts`:
  - Add `legacyLayers: SettingsLayer[]` to `LoadedGauntlet`.
  - Extract `globalSection = extractGauntletSection(sm.getGlobalSettings())` and `projectSection = extractGauntletSection(sm.getProjectSettings())`.
  - Merge `mergeGauntlet(globalSection.block, projectSection.block)` using the existing whole-object second-level replacement rule.
  - Populate `legacyLayers`: include `"global"` when `globalSection.usedLegacy` is true and `"project"` when `projectSection.usedLegacy` is true.
- In `extensions/phase-tracker.ts`:
  - Register a dedicated `session_start` handler outside the shared four-event lifecycle loop (`session_start`, `session_switch`, `session_fork`, `session_tree`) so the deprecation notice is independent of switch/fork/tree reconstruction.
  - Gate the notice on `ctx.mode === "tui"` before calling `loadGauntletSettings(ctx.cwd)` so non-TUI sessions do no extra checkout lookup for the notice.
  - Emit `ctx.ui.notify(warning, "warning")` at most once per distinct TUI session when `legacySettingsWarning(legacyLayers)` is defined: skip same-session reloads (`event.reason === "reload"`), while notifying again on a subsequent distinct session (such as `"startup"`, `"new"`, `"resume"`, or `"fork"`).
  - Emit no deprecation notice in non-TUI modes (`rpc`, `json`, `print`), in `session_switch`/`session_fork`/`session_tree`, in `gauntlet_setting` tool results, or in `extensions/telemetry.ts` / `extensions/verify-before-ship.ts`.
  - Update tool descriptions, closure-guard messages, and helper warning strings in `extensions/phase-tracker.ts`, `extensions/lib/phase-tracker-helpers.ts`, and `extensions/verify-before-ship.ts` from `piGauntlet.*` to `gauntlet.*`.
  - Keep `piGauntletRecoveryEdge` untouched in `extensions/phase-tracker.ts` and `doc/gate-contract.md`.
- In `extensions/test-support/pi-stubs.mjs` and `extensions/phase-tracker.test.ts`:
  - Update `SettingsManager.create(cwd, agentDir)` in `extensions/test-support/pi-stubs.mjs` to accept `agentDir` and read `${agentDir}/settings.json` in `getGlobalSettings()` (catching `ENOENT` as `{}` and recording parse/read errors under `scope: "global"`), and have `getAgentDir()` honor `process.env.PI_CODING_AGENT_DIR` before falling back to `"/tmp/pi-gauntlet-test-agent"`.
  - Add `ctx.mode` and a `ctx.ui.notify` spy to `harness()` in `extensions/phase-tracker.test.ts` so initial startup, same-session reload, subsequent distinct session, and global-only / project-only / combined legacy notices are testable under `npm test`.

### D3. CLI bins, replay helper, and bundles
Update all five non-extension readers to import and call `extractGauntletSection` from `extensions/lib/gauntlet-settings.ts`:
- `src/bins/gauntlet-spec-index.mjs` (`settingsFor`): extract preset and repo blocks via `extractGauntletSection(raw).block` before `mergeGauntlet`.
- `src/bins/gauntlet-telemetry-seal.mjs` (`settings`): extract preset and repo blocks via `extractGauntletSection(raw).block` before `mergeGauntlet`.
- `src/bins/gauntlet-performance.mjs` (`branchCorpus`): extract preset and repo blocks via `extractGauntletSection(raw).block` before `mergeGauntlet`.
- `src/bins/performance/replay-baselines.mjs`: extract preset and repo blocks via `extractGauntletSection(raw).block` before `mergeGauntlet`; check repo-override provenance in the existing `source` callback via `Object.hasOwn(repoBlock ?? {}, key.split(".")[1])` against the extracted repo block (not raw `project.piGauntlet`); update emitted deploy keys (`gauntlet.specCouncil.members[i]`, `gauntlet.specCouncil.chair`, `gauntlet.closureReview.model`, `gauntlet.escalationLoop.implModel`, `gauntlet.phaseModels.<phase>`).
- `src/bins/performance/runs.mjs`: update rendered role source label to `gauntlet.phaseModels.<phase>`.
- `eval/gauntlet/replay/lookup/tools.mjs` (`specFolders`): extract preset and repo blocks via `extractGauntletSection(raw).block` before `mergeGauntlet`.
- `eval/gauntlet/replay/drive.mjs`: update the stub `gauntlet_setting` tool description string (`"Resolve merged piGauntlet.* settings."` -> `"Resolve merged gauntlet.* settings."`).
- All CLI bins stay silent on legacy `piGauntlet` fallback (no stderr or digest warning).
- Run `npm run build:bins` and commit the regenerated `bin/*.mjs` bundles.

### D4. Skills, docs, and evals
- Follow `/skill:forge-skill` authoring rules (imperative voice, low conditionality, minimal diff) for all edits under `skills/`:
  - State the canonical per-file selection rule once in `skills/gauntlet/brainstorm/settings-precedence.md`: select per file by `Object.hasOwn` (`gauntlet` over `piGauntlet`), let a present empty or malformed `gauntlet` shadow `piGauntlet` without falling back, never merge namespaces within one file, and apply repo-over-preset whole-object second-level replacement after selection.
  - Update all seven manual JSON-reading skill files (`skills/gatekeep-pr/reference/stale-specs.md`, `skills/gauntlet/legs.md`, `skills/gauntlet/brainstorm/gatherer.md`, `skills/gauntlet-resume/reference/seed.md`, `skills/gauntlet/ship/legs.md`, `skills/gauntlet/pr-head.md`, `skills/gauntlet/worktrees.md`) to use canonical `gauntlet.*` keys and apply/cite that per-file rule (`skills/gauntlet/brainstorm/spec-pr.md` stays indirect through `skills/gauntlet/legs.md`).
  - Update `skills/gauntlet-performance/SKILL.md` assignment settings table from `piGauntlet.*` to `gauntlet.*`.
  - Update `skills/gauntlet/brainstorm/{council,superseding}.md`, `skills/gauntlet/verify/verify.md`, and `skills/gatekeep-pr/review-baseline.md` from `piGauntlet` to `gauntlet`.
- Skill edit classification per `AGENTS.md` "Change process":
  - **Behavior-changing (covered by named sample-scoped evals in D5):** `skills/gauntlet-performance/SKILL.md` (emitted assignment keys), `skills/gauntlet/brainstorm/settings-precedence.md`, and the seven manual JSON-reading skills (`stale-specs.md`, `legs.md`, `gatherer.md`, `seed.md`, `ship/legs.md`, `pr-head.md`, `worktrees.md`).
  - **Meaning-preserving (prefix-only rename of prose/example literals; exempt from model runs, stated in the commit body):** `skills/gauntlet/brainstorm/council.md`, `skills/gauntlet/brainstorm/superseding.md`, `skills/gauntlet/verify/verify.md`, and `skills/gatekeep-pr/review-baseline.md`.
- Update product docs per `documentation-impact.md`:
  - `doc/configuration.md`: switch all settings headings, tables, and JSON examples to `gauntlet`; document per-file fallback to deprecated `piGauntlet`, the TUI startup notice, and explicit migration guidance to rename `piGauntlet` in place because a file holding both ignores `piGauntlet` entirely (illustrating the same rule when `pi-cohort` merges a parent `settings.json` with a child `agentOverrides.<agent>.settings` override under different namespace names, without adding a special merge path); remove references to the retired `loopEngine.maxIterations` and `telemetry.dir` warnings; limit the Extensions summary table edit to renaming `piGauntlet` to `gauntlet` in its existing rows without unrelated key-inventory changes.
  - `README.md`: switch front-door settings table and JSON examples to `gauntlet` with a migration note stating per-file `piGauntlet` fallback, the TUI startup notice, and that users must rename the key in place because same-file `gauntlet` presence ignores `piGauntlet` entirely (including in child settings overrides).
  - `AGENTS.md`: update `settings.json#piGauntlet.<extensionName>` and `piGauntlet.*` routing/testing references to `gauntlet`.
  - `doc/personas.md`: update `piGauntlet.*` frontmatter override references to `gauntlet.*`.
  - `doc/install-internals.md`: update `Upgrading from v3.x` target settings namespace to `gauntlet.*` (noting `piGauntlet.*` as the earlier v4-v9 name).
- Update eval samples and intent bindings:
  - Update `eval/gauntlet-performance/samples/role-history-assessment/{case.md,expected.md}` and only `eval/gauntlet-performance/samples/forward-verdict-and-keys/expected.md` (keeping `forward-verdict-and-keys/case.md` unchanged) to expect canonical `gauntlet.*` assignment keys.
  - Add three focused behavioral samples exercising the changed manual settings-selection decisions:
    - `eval/gatekeep-pr/samples/trusted-settings-namespace-fallback` (bundling `skills/gauntlet/brainstorm/settings-precedence.md`): must-hold facts - selects `gauntlet` over `piGauntlet` per file by `Object.hasOwn`, lets an empty or malformed same-file `gauntlet` shadow `piGauntlet` without merging, and preserves legacy repo `piGauntlet` overrides for `flowGuards.specDirs` and `closureReview.staleSpecLimit` against a `gauntlet` preset.
    - `eval/gauntlet-resume/samples/seed-telemetry-namespace-fallback` (bundling `skills/gauntlet-resume/reference/seed.md` and `skills/gauntlet/brainstorm/settings-precedence.md`): must-hold facts - preserves a legacy repo `piGauntlet.telemetry.enabled: false` opt-out against a `gauntlet` preset (skipping the remote ref fetch) and lets an empty or malformed same-file `gauntlet` shadow `piGauntlet`.
    - `eval/gauntlet/samples/gatherer-settings-namespace-fallback` (bundling `skills/gauntlet/brainstorm/settings-precedence.md` and `skills/gauntlet/legs.md`): must-hold facts - selects `gauntlet` over `piGauntlet` per file by `Object.hasOwn` with same-file shadowing and preserves legacy companion `.pi/settings.json` `piGauntlet` overrides against a `gauntlet` preset.
  - Unconditionally rebind `for:` and update `## Change` in `eval/{gauntlet-performance,council,gauntlet,gatekeep-pr,worktrees}/intent.md` (all five assemblies change from the edited skill files), update `## Change` in `eval/gauntlet-resume/intent.md`, and record the changed/added facts under `## Expected to move` in `eval/{gauntlet-performance,gatekeep-pr,gauntlet-resume,gauntlet}/intent.md`.

### D5. Paid and external verification actions
- **Authorized actions (selected samples only; no target-wide sweeps):**
  - `node eval/run.mjs gauntlet-performance role-history-assessment`
  - `node eval/run.mjs gauntlet-performance forward-verdict-and-keys`
  - `node eval/run.mjs gatekeep-pr trusted-settings-namespace-fallback` (`--baseline-only` then candidate)
  - `node eval/run.mjs gauntlet-resume seed-telemetry-namespace-fallback` (`--baseline-only` then candidate)
  - `node eval/run.mjs gauntlet gatherer-settings-namespace-fallback` (`--baseline-only` then candidate)
- Run samples belonging to the same target sequentially (or with isolated report writes) so concurrent invocations never race on a shared `report.md`, preserve both selected `gauntlet-performance` samples' evidence, and commit the sample-scoped `report.md` files alongside the commit body's statement of tested samples and meaning-preserving exemptions (`council.md`, `superseding.md`, `verify.md`, `review-baseline.md`).
- Approving this spec authorizes these five selected model-eval runs (including baseline seeding for the three new samples) for the whole flow across seed, rows, repairs, and finish without per-step permission prompts.

### Exhaustive moving parts
- **Remove:**
  - Direct `?.piGauntlet` reads in `extensions/lib/gauntlet-settings-loader.ts`, `src/bins/gauntlet-spec-index.mjs`, `src/bins/gauntlet-telemetry-seal.mjs`, `src/bins/gauntlet-performance.mjs`, `src/bins/performance/replay-baselines.mjs`, and `eval/gauntlet/replay/lookup/tools.mjs`.
  - `maxIterations?: unknown` field and `loopEngine.maxIterations` warning check in `extensions/lib/gauntlet-settings.ts`, plus its assertions in `extensions/lib/gauntlet-settings.test.ts` and `extensions/phase-tracker.test.ts`.
  - `telemetry.dir` warning check in `extensions/lib/gauntlet-settings.ts`, its assertions in `extensions/lib/gauntlet-settings.test.ts`, and the retired warning-text assertion in `scripts/finish-verification.test.mjs`.
  - `piGauntlet.*` literals in `extensions/phase-tracker.ts`, `extensions/lib/phase-tracker-helpers.ts`, `extensions/verify-before-ship.ts`, `src/bins/performance/runs.mjs`, `src/bins/performance/replay-baselines.mjs`, `skills/gauntlet-performance/SKILL.md`, `skills/gauntlet/brainstorm/{settings-precedence,council,gatherer,superseding}.md`, `skills/gauntlet/legs.md`, `skills/gauntlet/ship/legs.md`, `skills/gauntlet/pr-head.md`, `skills/gauntlet/worktrees.md`, `skills/gauntlet/verify/verify.md`, `skills/gatekeep-pr/reference/stale-specs.md`, `skills/gatekeep-pr/review-baseline.md`, `skills/gauntlet-resume/reference/seed.md`, `eval/gauntlet/replay/drive.mjs`, `eval/gauntlet-performance/samples/role-history-assessment/{case.md,expected.md}`, `eval/gauntlet-performance/samples/forward-verdict-and-keys/expected.md`, active test fixtures (keeping dedicated legacy-fallback fixtures), `AGENTS.md`, `README.md`, `doc/configuration.md`, `doc/personas.md`, and `doc/install-internals.md`.
- **Add:**
  - `SETTINGS_KEY`, `LEGACY_SETTINGS_KEY`, `SettingsLayer`, `ExtractedGauntletSection`, `extractGauntletSection`, and `legacySettingsWarning` in `extensions/lib/gauntlet-settings.ts`.
  - `legacyLayers` field on `LoadedGauntlet` in `extensions/lib/gauntlet-settings-loader.ts`.
  - Dedicated TUI-only `session_start` deprecation notification handler (skipping same-session reloads) in `extensions/phase-tracker.ts`.
  - `agentDir` and `PI_CODING_AGENT_DIR` support in `extensions/test-support/pi-stubs.mjs`, plus `ctx.mode` and a `ctx.ui.notify` spy in `extensions/phase-tracker.test.ts`.
  - Canonical `gauntlet` plus legacy `piGauntlet` fallback test coverage in `extensions/lib/gauntlet-settings.test.ts`, `extensions/lib/gauntlet-settings-loader.test.ts`, `extensions/phase-tracker.test.ts`, `extensions/telemetry.test.ts`, `extensions/verify-before-ship.test.ts`, `extensions/lib/telemetry-branch.test.ts`, `bin/gauntlet-spec-index.test.mjs`, `bin/gauntlet-telemetry-seal.test.mjs`, `bin/gauntlet-performance.test.mjs`, `src/bins/gauntlet-performance-replay.test.mjs`, `src/bins/gauntlet-telemetry-{readers,migration,ref-migration,seal-branch}.test.mjs`, `scripts/brainstorming-contract.test.mjs`, `scripts/loop-engine-contract.test.mjs`, `scripts/gatekeep-comment-reconcile.test.mjs`, and `eval/gauntlet/replay/lookup/lookup.test.mjs`.
  - Updated `eval/gauntlet-performance` sample expectations, three focused manual-reader fallback samples (`eval/gatekeep-pr/samples/trusted-settings-namespace-fallback`, `eval/gauntlet-resume/samples/seed-telemetry-namespace-fallback`, `eval/gauntlet/samples/gatherer-settings-namespace-fallback`), rebound `eval/{gauntlet-performance,council,gauntlet,gatekeep-pr,worktrees,gauntlet-resume}/intent.md`, and sample-scoped `report.md` files.
  - Regenerated `bin/*.mjs` bundles via `npm run build:bins`.

## Errors and edge cases

- **Same-file shadowing (including child settings overrides):** When a single file defines `gauntlet` (including `{}`, `null`, an array, or a primitive) alongside `piGauntlet`, `extractGauntletSection` selects `gauntlet` via `Object.hasOwn`, returns `usedLegacy: false`, treats non-plain-object values as `undefined`, and never falls through to or merges with `piGauntlet`. The same rule applies when `pi-cohort` merges a parent `settings.json` with a child `agentOverrides.<agent>.settings` override into one child settings file: mismatched `gauntlet` and `piGauntlet` blocks do not merge, and `gauntlet` ignores `piGauntlet` with no notice.
- **Malformed legacy block:** When `gauntlet` is absent and `piGauntlet` is non-plain-object (`null`, array, primitive), `extractGauntletSection` returns `{ block: undefined, usedLegacy: true }` so defaults apply and the TUI deprecation warning still fires.
- **Mixed-namespace two-layer merge:** Preset on `gauntlet` with repo on `piGauntlet` (or preset on `piGauntlet` with repo on `gauntlet`) extracts each file independently before `mergeGauntlet`; `legacyLayers` lists only the layer(s) that fell back (`["global"]`, `["project"]`, or `["global", "project"]`), and repo second-level blocks still replace preset second-level blocks whole.
- **Single-warning TUI boundary:** Only `extensions/phase-tracker.ts` notifies via a dedicated `session_start` handler outside the shared lifecycle loop, checking `ctx.mode === "tui"` before loading settings and emitting at most once per distinct TUI session (skipping same-session `event.reason === "reload"`, while notifying again on a subsequent distinct session) when `legacyLayers.length > 0`. Non-TUI modes (`rpc`, `json`, `print`), `extensions/telemetry.ts`, `extensions/verify-before-ship.ts`, and all CLI bins emit no deprecation warning.
- **Retired keys and malformed JSON:** `loopEngine.maxIterations` and `telemetry.dir` produce no warnings and are silently ignored. Pi `SettingsManager` `drainErrors()` error reporting and raw-JSON bin fail-soft behavior remain unchanged.
- **Repo provenance in `replay-baselines.mjs`:** Checks `Object.hasOwn(repoBlock ?? {}, key.split(".")[1])` against the extracted repo block (whether read from `gauntlet` or fallback `piGauntlet`, or absent) so preset-only configs do not throw and repo-owned overrides still report repo provenance during migration.

## Out of scope

- Auto-migrating or writing to user or repository `settings.json` files.
- Hard-dropping `piGauntlet` support immediately.
- Adding a special cross-namespace merge path for child settings overrides.
- Renaming internal session custom-message metadata `piGauntletRecoveryEdge`.
- Dropping any of the 21 active settings leaves (including `verifyBeforeShip.warningReference`).
- Emitting deprecation warnings to CLI bin stderr or inside the `gauntlet-performance` digest.
- Creating a new shared Node-fs settings loader file for bins and evals.
- Editing sibling repositories (`pi-quiver`, `pi-cohort`, `pi-condense`), which have no active `piGauntlet` references.
- Rewriting historical specs under `doc/specs/` or historical entries in `CHANGELOG.md`.

## Tests

- `extractGauntletSection` canonical reads, same-file shadowing (empty/null/array/primitive `gauntlet` over `piGauntlet`), malformed `piGauntlet` fallback (`usedLegacy: true`), `legacySettingsWarning` formatting for single- and two-layer inputs as built, `resolvePhaseModels` `gauntlet.*` warning wording, and silent ignoring of `loopEngine.maxIterations` and `telemetry.dir` - `extensions/lib/gauntlet-settings.test.ts`
- Isolated global preset loading via `agentDir` / `PI_CODING_AGENT_DIR`, independent per-file namespace extraction, mixed `gauntlet`/`piGauntlet` repo-over-preset merge verifying preset-only values survive alongside repo overrides (including repo opt-outs), and `legacyLayers` reporting (`"global"`, `"project"`, and both) - `extensions/test-support/pi-stubs.mjs`, `extensions/lib/gauntlet-settings-loader.test.ts`
- TUI-only `session_start` deprecation notice via `ctx.mode` and `ctx.ui.notify` spy (fires once on initial startup, stays silent on same-session reload, fires again on a subsequent distinct session, covers global-only / project-only / combined legacy layers, stays silent in non-TUI modes and when migrated), canonical `gauntlet.*` guard/tool and `resolvePhaseModels` wording, and unchanged `piGauntletRecoveryEdge` - `extensions/phase-tracker.test.ts`
- Extension consumers reading `gauntlet` and falling back to `piGauntlet` without duplicate warnings - `extensions/telemetry.test.ts`, `extensions/verify-before-ship.test.ts`, `extensions/lib/telemetry-branch.test.ts`
- CLI bins and replay helper reading `gauntlet`, falling back to `piGauntlet`, keeping intentional legacy fixtures, checking preset-only replay and repo overrides under each namespace for provenance and canonical `gauntlet.*` deploy keys in `replay-baselines.mjs`, and printing canonical `gauntlet.*` keys in `runs.mjs` - `bin/gauntlet-spec-index.test.mjs`, `bin/gauntlet-telemetry-seal.test.mjs`, `bin/gauntlet-performance.test.mjs`, `src/bins/gauntlet-performance-replay.test.mjs`, `src/bins/gauntlet-telemetry-{readers,migration,ref-migration,seal-branch}.test.mjs`, `eval/gauntlet/replay/lookup/lookup.test.mjs`
- Contract and CI checks including bin bundle freshness, trusted-settings check, removal of the retired `telemetry.dir` warning assertion, eval intent preparation, and `pi.settings` ban - `npm test` (`scripts/brainstorming-contract.test.mjs`, `scripts/loop-engine-contract.test.mjs`, `scripts/gatekeep-comment-reconcile.test.mjs`, `scripts/finish-verification.test.mjs`, `eval/lib/prepare.test.mjs`, `scripts/ci.mjs`)
- Selected behavioral evals for canonical `gauntlet.*` recommendations and manual per-file namespace selection / shadowing / mixed-layer fallback - `eval/gauntlet-performance/samples/{role-history-assessment,forward-verdict-and-keys}`, `eval/gatekeep-pr/samples/trusted-settings-namespace-fallback`, `eval/gauntlet-resume/samples/seed-telemetry-namespace-fallback`, and `eval/gauntlet/samples/gatherer-settings-namespace-fallback` via `node eval/run.mjs`

## Documentation impact
- Feature / user-facing docs introduced: none
- Materially amended existing docs: `doc/configuration.md` (Operations / tunable parameters: canonical `gauntlet` namespace, per-file `piGauntlet` deprecation fallback, in-place rename and same-file shadowing rule including child settings overrides, TUI startup notice, removal of retired `loopEngine.maxIterations` and `telemetry.dir` warnings, and namespace rename in existing Extensions summary rows), `README.md` (Operations / tunable parameters: front-door settings table and JSON examples updated to `gauntlet` with in-place rename, same-file shadowing, and fallback note), `CHANGELOG.md - deferred: release`
- Derived / memory docs invalidated: `AGENTS.md` (package rules and routing `piGauntlet.*` references), `doc/personas.md` (frontmatter knobs `piGauntlet.*` references), `doc/install-internals.md` (`Upgrading from v3.x` target namespace)
