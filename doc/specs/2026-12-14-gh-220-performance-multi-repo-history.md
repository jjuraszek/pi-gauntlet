# Multi-repo, major-release, and per-role history assessment for `/skill:gauntlet-performance`

> **Superseded by:** [doc/specs/2026-12-15-gh-222-candidate-model-role-replay.md](./2026-12-15-gh-222-candidate-model-role-replay.md) - 1. Reusable multi-repo target resolution (RepoTarget union); 6. Concise role-first skill surface (frontmatter description)
**Ticket:** #220
**Goal:** Make `gauntlet-performance` and `/skill:gauntlet-performance` safely refresh and pool telemetry across repositories by `pi-gauntlet` major release without pushing, aggregate per-role `(model, thinking)` and parent phase-driver history, and deliver concise role-first assignment advice.
**Amend-grant:** every later spec amendment in this flow (corrected facts, paths, verification lines, and scope, acceptance-criteria, or public-contract edits alike) applies without asking; only a redraw (changed problem statement, component added, removed, or re-bounded) still stops for you, and the grant never stands in for a spec approval.
**Engine:** loop
**Predecessor:** doc/specs/2026-11-06-gh-124-telemetry-branch-leg-records.md, performance refresh and corpus selection
**Predecessor:** doc/specs/2026-09-18-gh-35-gauntlet-performance-telemetry-report.md, corpus inputs and version grouping
**Predecessor:** doc/specs/2026-09-26-council-telemetry-roster-assessment.md, roster grouping and assessment scope
**Predecessor:** doc/specs/2026-11-18-gh-157-skill-read-telemetry.md, recommendation priority and reply layout

## Problem

Operators assign models and thinking levels across `pi-gauntlet` workflow roles and invoke `/skill:gauntlet-performance` to review past run history, but five concrete gaps prevent reliable cross-repo role-assignment decisions:

1. **Publishing reads**: `readTelemetryBranch` (`extensions/lib/telemetry-branch.ts:151-178`) calls `syncTelemetryBranch`, which executes `git push` when local `refs/telemetry/records` is ahead of `refs/telemetry/fetched/<remote>`, and reads only the fetched tracking ref (omitting local unpushed records). Three consumers call `readTelemetryBranch`: `src/bins/gauntlet-performance.mjs:64`, `src/bins/gauntlet-spec-index.mjs:675`, and `extensions/telemetry.ts:435`. Broadening performance discovery across multiple repositories before separating read-only refresh from publication would trigger unintended remote pushes (`doc/configuration.md:441`).
2. **Broken multi-repo and subdirectory inputs**: `skills/gauntlet-performance/SKILL.md:13-16` already promises additive `--dir` arguments alongside the current repository, yet `src/bins/gauntlet-performance.mjs:201-208` drops `cwd` whenever any `--dir` is supplied and `corpusFor` scans raw filesystem YAML without resolving Git toplevels, linked worktrees, or shared repository identities. In addition, `SKILL.md:13` instructs running from the repository root, breaking invocation-relative paths from subdirectories. Observed motivating scenario from `#220` (input description, not a threshold): `refs/telemetry/fetched/origin` holds 101 paths under `jjuraszek/pi-gauntlet/` (25 under `gauntlet/`), while `node bin/gauntlet-performance.mjs --dir src/bins --dir skills/gauntlet-performance --json` returns zero runs even though both paths resolve inside this checkout.
3. **Fragmented version and council pools**: `src/bins/performance/versions.mjs:9-49` groups by `(repo, full semver)` and `src/bins/performance/council.mjs:31-40` groups by `(repo, sorted roster)` with no version dimension. Minor/patch bumps fragment version rollups and repo-scoped council grouping blocks assessment until one repository alone reaches 5 runs, while mixing distinct major releases inside one repo's council pool.
4. **No per-role history rollup**: Run telemetry already records `derived.personas.<role>` (`{ dispatches, models[], tokens? }`, with `<provider>/<model>:<thinking>` recorded in `models[]` when pi-cohort reports it, verified on `refs/telemetry/fetched/origin:jjuraszek/pi-gauntlet/gauntlet/doc/specs/2026-12-14-gh-219-plan-widget-theme-refresh.yaml` and `extensions/telemetry.test.ts:1461,1635`), `derived.reviews.<role>`, `derived.phases.<phase>` (`{ model, thinking, duration_s, tokens }`), and `agent_overrides`, while leg telemetry (`extensions/lib/telemetry-leg.ts:139-145`) records pooled `models[]`, `tokens`, `cost`, `gauntlet_version`, and `items` without `derived.personas`. The digest exposes none of this as a per-role history view.
5. **Skill reply mismatch**: `skills/gauntlet-performance/SKILL.md:21-34` leads with repeated skill-read tuning within one exact `(repo, version)` and requires reproducing every run's full `skill reads:` table, leaving operators without concise role-assignment advice.

Follow-up `#222` (forward candidate replay and snapshot capture) will reuse the multi-repo target-resolution contract built here across single checkouts, monorepo subdirectories, linked worktrees, declared `gauntlet.md` siblings, and explicit repository lists.

### Verified claims and implicit dependencies

- **Held**: `readTelemetryBranch` pushes via `syncTelemetryBranch` (`extensions/lib/telemetry-branch.ts:151-178`); `checkoutOfSync` and `resolvePrimaryCheckout` resolve subdirectories and linked worktrees (`extensions/lib/checkout.ts:90-107,166-186`); `telemetryRepo` derives shared identity from origin, overrides `issue-tracker` `repo:`, or primary basename (`extensions/lib/telemetry-branch.ts:22-35`); run and leg deduplication already exist (`src/bins/gauntlet-performance.mjs:227,236`); `extensions/lib/overrides.ts` provides `readSharedSection(root, "siblings")`, while `extensions/phase-tracker.ts:1043-1079` duplicates `parseClone` and sibling validation inline; leg records omit `derived.personas` (`extensions/lib/telemetry-leg.ts:139-145`); `eval/gauntlet-performance/samples/` contains `gate-line-first`, `isolated-skill-reads`, and `recurring-skill-reads`.
- **Corrected**:
  - `SKILL.md:13-16` documents additive `--dir`, whereas `gauntlet-performance.mjs:201` drops `cwd` and skips Git resolution; fixing the existing path loader covers explicit repository lists without adding a conflicting flag.
  - `#220` does not prescribe automatic sibling discovery and `.pi/gauntlet.md` declares no `## siblings`; operator decided pathless runs reuse declared `# shared` `## siblings` from `gauntlet.md` (not arbitrary adjacent directories), and explicit paths suppress auto-siblings while retaining the invocation checkout.
  - Consumer repositories do not declare their own `pi-gauntlet` major version (`package.json` `9.6.1` belongs to installed `pi-gauntlet`); operator decided the CLI defaults its inclusive floor to `<installed pi-gauntlet major>.0.0`, overridden by `--since <version>` or disabled by `--all-versions` so separate major pools remain accessible.
  - Initial check stated persona records omit thinking; real run telemetry records `<provider>/<model>:<thinking>` in `derived.personas.<role>.models[]`, so single-model persona runs attribute cleanly to `(role, model[:thinking])` while multi-model runs stay pooled at role level and bare `provider/model` entries label thinking `unrecorded`.
- **Missing / unverified implicit dependencies**:
  - `actual pending local telemetry history`: `git rev-list --left-right --count refs/telemetry/records...refs/telemetry/fetched/origin` returned `0/0` (not found - verified via isolated Git fixtures).
  - `optional checkout .pi/settings.json`: file lookup in checkout returned missing (not found - `readLayer` defaults to `{}`).
  - `user's sibling repo set and monorepo service-origin records`: only this checkout and its fetched ref were inspected (not checkable - verified via multi-repo, sibling, and subdirectory fixtures).

Framing: kept

## Acceptance criteria

Ticket #220, Acceptance criteria, rows verbatim:

- [ ] Non-publishing single-repo and multi-repo telemetry discovery: invoking `gauntlet-performance` or `/skill:gauntlet-performance` with no path arguments or with one or more repository paths refreshes and reads each target repository's telemetry corpus without ever running `git push` or writing to any checkout working tree or ref on a remote (permitting read-only refresh of local Git tracking metadata), includes local unpushed telemetry records when ahead of published history, reports unavailable or missing published history explicitly rather than silently treating it as zero runs, and falls back to local YAML files only for a bare non-git telemetry directory; when repository paths are supplied, it resolves each checkout, linked worktree, or subdirectory inside a checkout (including monorepo service folders) to its shared repository identity, retains the current checkout's telemetry corpus whenever invoked inside a checkout alongside added repository paths, and deduplicates runs by `(repo, run_id)` across primary checkouts and linked worktrees.
  in-scope
- [ ] Major-release and cross-repo pooling with per-repo visibility: `gauntlet-performance` pools eligible recorded runs by `pi-gauntlet` major version (such as `9.x`, keeping different major versions separate) and across all selected repositories in both the `by_version` and `council` aggregates (in both text and `--json` outputs, preserving the optional inclusive `--since <version>` floor) so a council roster reaching 5 runs within the same major version across multiple repositories is assessed as one pool instead of staying blocked per repository, while also emitting per-repository summary breakdowns (run counts, wall, tokens, and cost) alongside the pooled major-release rollup so cross-repo comparisons remain transparent across heterogeneous repositories.
  in-scope
- [ ] Per-role `(model, thinking)` history aggregation: `gauntlet-performance` aggregates recorded `derived.personas.<role>` and `derived.phases.<phase>` across the pooled corpus in both text and `--json` outputs - prioritizing the requester's target roles (`spec-council-member`, `spec-council-synthesizer`, `conformance-reviewer`, `wave-reviewer`, `plan-writer`, `loop-implementer`, `implementer`, and parent phase drivers `piGauntlet.phaseModels.*`) alongside any other recorded persona - attributing per-`(role, model[:thinking])` totals only where recorded fields support an unambiguous pairing (leaving inseparable multi-model role totals such as `spec-council-member` at role level and marking unrecorded thinking levels explicitly as unrecorded), preserving per-repo run counts, and distinguishing roles with zero recorded runs from roles whose leg telemetry omits `derived.personas` (such as `pr-gatekeeper` and `delivery-checker`).
  in-scope
- [ ] Honest history assessment report: `/skill:gauntlet-performance` renders a concise history assessment across recorded roles (leading with the requester-prioritized council, verification, planning, implementation, and phase-driver roles) that gives concrete role-assignment takeaways and names the relevant deployable configuration key (`piGauntlet.specCouncil.*`, `piGauntlet.closureReview.model`, `piGauntlet.escalationLoop.implModel`, `piGauntlet.phaseModels.*`, or `subagents.agentOverrides.<agent>`) when history supports a change, limits non-council recommendations to supported cost, call-count, or failure/proxy observations (never claiming a non-council quality win from cost or run-level proxies alone), distinguishes weak or single-run evidence from zero recorded runs or unmeasured leg roles, and labels any call-site-only `:thinking` override rather than presenting it as a deployable preset `agentOverrides` setting.
  in-scope
- [ ] Single human-invocable skill contract preserved: `/skill:gauntlet-performance` keeps `disable-model-invocation: true`, preserves argument-free history assessment, and performs no working-tree, report-file, or remote writes on invocation (keeping report rendering gated on the explicit menu choice, while permitting read-only local Git tracking-ref refresh).
  in-scope

## Legs

### Leg: jjuraszek/pi-gauntlet
branch: gh-220-performance-multi-repo-history
contract:
- create: git worktree add <home> -b <branch>
- home: .worktrees/<name>
- spec-dir: doc/specs
- plan-dir: doc/plans
- verification: npm run build:bins && npm test
Rules: AGENTS.md
Rules: AGENTS.core.md
Rules: .pi/gauntlet.md
Rules: README.md
Rules: doc/configuration.md
Rules: doc/personas.md
Rules: eval/README.md
Rules: skills/forge-skill/SKILL.md
Rules: skills/gauntlet/legs.md
scope: AC 1, AC 2, AC 3, AC 4, AC 5
design: Owns all changes in `extensions/lib/checkout.ts`, `extensions/lib/telemetry-branch.ts`, `extensions/phase-tracker.ts`, `src/bins/gauntlet-performance.mjs`, `src/bins/performance/{shared,versions,council,runs}.mjs`, rebuilt `bin/gauntlet-performance.mjs`, `bin/gauntlet-spec-index.mjs`, and `bin/gauntlet-telemetry-seal.mjs` (via `npm run build:bins`, with spec-index and seal runtime behavior unchanged), `skills/gauntlet-performance/SKILL.md`, `README.md`, `doc/configuration.md`, tests (`extensions/lib/checkout.test.ts`, `extensions/lib/telemetry-branch.test.ts`, `extensions/phase-tracker.test.ts`, `src/bins/gauntlet-telemetry-readers.test.mjs`, `src/bins/gauntlet-performance-rollup.test.mjs`, `bin/gauntlet-performance.test.mjs`), and targeted eval assets under `eval/gauntlet-performance/`.

## Design

Chosen approach: **Approach A (Reuse-only)** - fold reusable multi-repo target resolution into `extensions/lib/checkout.ts`, add non-publishing refresh plus ahead-local merge to `extensions/lib/telemetry-branch.ts`, add per-role aggregation to `src/bins/performance/runs.mjs`, and add zero new source files.

### Moving parts

- **Remove:**
  - Inline `parseClone` helper in `extensions/phase-tracker.ts` (preserving its fail-closed leg-matching, reason-string, and branch-worktree selection logic).
  - Cwd-dropping `if (!opts.dirs.length)` branch and raw-directory-only `corpusFor` shortcut in `src/bins/gauntlet-performance.mjs`.
  - `(repo, full version)` grouping in `src/bins/performance/versions.mjs`.
  - Repo-scoped `(repo, sorted roster)` grouping in `src/bins/performance/council.mjs`.
  - Repo-root `cwd` requirement, skill-read-first recommendation priority, and mandatory full per-run `skill reads:` reproduction in `skills/gauntlet-performance/SKILL.md`.
- **Add:**
  - `parseCloneUrl`, `resolveDeclaredSiblings`, `resolveRepoTargets`, `SiblingResolution`, and `RepoTarget` in `extensions/lib/checkout.ts`, imported by `extensions/phase-tracker.ts` (`parseCloneUrl` only), `src/bins/gauntlet-performance.mjs`, and future `#222`.
  - Optional `publish?: boolean` (default `true`) on `readTelemetryBranch`'s existing options object, read-only tracking-ref refresh via `trackingRef(remote)` and `fetchBranch`, local-only commit-path diff merge, optional per-record `localAhead`, and structured `TelemetryReadStatus` on the return object in `extensions/lib/telemetry-branch.ts`.
  - `majorOf` in `src/bins/performance/shared.mjs`.
  - Repeatable comma-separated `--dir <path[,path...]>`, `--all-versions`, installed `pi-gauntlet` major default floor, lock-free primary `.pi/settings.json` resolution, `resolveRepoTargets` integration, internal `personas`/`reviews`/`events` plumbing, `by_repo` and `roles` output wiring, and explicit target/floor notices in `src/bins/gauntlet-performance.mjs` and regenerated `bin/gauntlet-performance.mjs`, `bin/gauntlet-spec-index.mjs`, and `bin/gauntlet-telemetry-seal.mjs` (spec-index and seal behavior unchanged).
  - Major-version cross-repo pooling preserving all existing `by_version` metrics and `{ p50, max }` shapes plus `aggregateByRepo`/`renderByRepo` in `src/bins/performance/versions.mjs`.
  - `(major, sorted roster)` cross-repo pooling with contributing-repo visibility, preserved `chairs[]`, and deterministic ordering in `src/bins/performance/council.mjs`.
  - `aggregateRoles` and `renderRoles` in `src/bins/performance/runs.mjs`.
  - Concise role-first history assessment, role-to-config/thinking-pin table, invocation-cwd CLI forwarding, and consistent `--json` drill-in in `skills/gauntlet-performance/SKILL.md`.
  - Material doc updates in `README.md` (including `Project-specific overrides` `## siblings` reader list) and `doc/configuration.md`.
  - Automated tests and fixture migration in `extensions/lib/checkout.test.ts`, `extensions/lib/telemetry-branch.test.ts`, `extensions/phase-tracker.test.ts`, `src/bins/gauntlet-telemetry-readers.test.mjs`, `src/bins/gauntlet-performance-rollup.test.mjs`, and `bin/gauntlet-performance.test.mjs`.
  - Targeted eval sample `eval/gauntlet-performance/samples/role-history-assessment`, aligned expectations in `eval/gauntlet-performance/samples/{isolated-skill-reads,recurring-skill-reads}/expected.md`, updated `eval/gauntlet-performance/intent.md`, and sample-scoped `eval/gauntlet-performance/report.md`.

### 1. Reusable multi-repo target resolution (`extensions/lib/checkout.ts`, `extensions/phase-tracker.ts`)

Add three exported helpers and two exported contract types to `extensions/lib/checkout.ts` so `#220` and `#222` share one canonical target-resolution boundary without depending on telemetry identity, while `extensions/phase-tracker.ts` shares `parseCloneUrl`:

```ts
export interface SiblingResolution {
  line: string;
  url: string;
  name?: string;
  identity?: string;
  path?: string;
  status:
    | "found"
    | "invalid-config"
    | "not-found"
    | "not-a-checkout"
    | "no-origin"
    | "unparseable-origin"
    | "wrong-repo"
    | "equals-home";
}

export type RepoTarget =
  | { kind: "git"; root: string; primary: string; source: "cwd" | "explicit" | "sibling" }
  | { kind: "dir"; path: string; source: "explicit" };
```

- `parseCloneUrl(raw: string): { name: string; identity: string } | null` - extracts the shared clone-URL parser from `extensions/phase-tracker.ts` (and `skills/shape-ticket/reference/repo-audit.md`), accepting `ssh`, `https`, `http`, `git` URLs and scp `[user@]host:path`, rejecting missing host/path, bare words, local paths, and `file://`, and returning case-preserved `name` and lowercased `host/path` `identity` with trailing `/` and `.git` stripped. `extensions/phase-tracker.ts` imports `parseCloneUrl` and keeps its existing fail-closed leg-matching (`matching.length ? matching : siblings`), raw-line-prefixed reason strings, and single branch-worktree selection logic unchanged.
- `resolveDeclaredSiblings(primary: string): SiblingResolution[]` - reads `- sibling: <clone url>` entries from `# shared` `## siblings` via `readSharedSection(primary, "siblings")`, anchors each at `<dirname(primary)>/<name>`, verifies the path exists, is its own Git toplevel (`git -C <path> rev-parse --show-toplevel` equals canonical `<path>`), and has `git -C <path> config --get remote.origin.url` parsing to the exact configured `identity`. Never clones, fetches, or mutates anything. Returns typed `SiblingResolution` entries with the raw `line`, `url`, parsed `name`/`identity`, resolved `path`, and `status`.
- **Git primary normalization helper**: normalize every Git checkout candidate (invocation `cwd`, explicit paths, and found siblings - including a sibling that is itself a linked worktree) through `co.via === "git"` and `resolvePrimaryCheckout(co.toplevel).path`, implementing an explicit fallback to `co.toplevel` if `resolvePrimaryCheckout` throws or returns empty.
- `resolveRepoTargets({ cwd, rawPaths }): { targets: RepoTarget[]; warnings: string[] }`:
  - **Path expansion**: Each entry in `rawPaths` is resolved relative to `cwd`. If `existsSync(resolve(cwd, raw))` is true (preserving paths with literal commas), keep it as one path; otherwise split on `,`, trim whitespace, and drop empty tokens.
  - **Current checkout**: Inspect `cwd` via `checkoutOfSync(cwd)` (distinguishing confirmed non-Git directories from failed/ambiguous discovery). When `co?.via === "git"`, normalize `primary` via `resolvePrimaryCheckout(co.toplevel).path` (fallback `co.toplevel`) and retain `{ kind: "git", root: co.toplevel, primary, source: "cwd" }` as the first target. On ambiguous `cwd` checkout discovery failure, record a warning rather than treating `cwd` as a bare directory.
  - **Pathless runs (`rawPaths` empty)**: If `cwd` is inside a Git checkout, expand `resolveDeclaredSiblings(primary)`. For each `status === "found"` sibling, normalize its Git checkout via `checkoutOfSync(sibling.path)` (`co.via === "git"`) and `resolvePrimaryCheckout(co.toplevel).path` (fallback `co.toplevel`), append `{ kind: "git", root: co.toplevel, primary: siblingPrimary, source: "sibling" }`, and append a non-blocking warning string for each unavailable sibling. If `cwd` is confirmed outside Git, return zero targets with a clear `no repository found at <cwd>` warning.
  - **Explicit paths (`rawPaths` non-empty)**: Suppress automatic `gauntlet.md` sibling expansion (so `--dir .` inside a checkout selects only the current repository). Retain the invocation Git checkout when `cwd` is inside Git. For each supplied path:
    - If the path does not exist, record a warning and skip it without aborting other targets.
    - Check `statSync(absPath).isDirectory()` before probing `checkoutOfSync` (so regular files inside a checkout do not walk up via `nearestExistingDir`). If not a directory, record a non-blocking `not a directory` warning and skip it.
    - Probe checkout status on `absPath`:
      - If confirmed Git (`co.via === "git"`), normalize `primary = resolvePrimaryCheckout(co.toplevel).path` (fallback `co.toplevel`) and enqueue `{ kind: "git", root: co.toplevel, primary, source: "explicit" }`.
      - If checkout discovery failed ambiguously (for example, `git` execution error or timeout rather than a confirmed "not a git repository" exit), record a non-blocking warning and skip the path (never silently fall back to bare YAML).
      - Only when confirmed non-Git, enqueue `{ kind: "dir", path: absPath, source: "explicit" }` (bare non-Git YAML fallback). During bare YAML directory traversal (`yamlFiles`), prune any nested checkout directories (subdirectories containing `.git` or `.jj`) so working-tree YAML inside nested repositories never enters the bare corpus.
  - **Deduplication**: Deduplicate Git targets before any settings read or network fetch strictly by canonical `realpath(primary)`. Read each distinct enabled primary with its own settings and local/fetched refs; required post-parse run and leg deduplication collapses any shared `(repo, run_id)` or `legId` records across independent clones. Deduplicate bare directory targets by canonical `realpath(path)`.

### 2. Non-publishing telemetry refresh (`extensions/lib/telemetry-branch.ts`, `src/bins/gauntlet-performance.mjs`)

Extend the existing second options object of `readTelemetryBranch(root, { remote = "origin", prefix = "", publish = true } = {})` (keeping `prefix: string | string[]`, leaving `src/bins/gauntlet-spec-index.mjs` and `extensions/telemetry.ts` unchanged with default `publish: true`) and preserve the `{ records, warning? }` return shape while adding optional per-record `localAhead?: boolean` and structured `status?: TelemetryReadStatus`:

```ts
export interface TelemetryRecordBlob {
  path: string;
  bytes: string;
  localAhead?: boolean;
}

export interface TelemetryReadStatus {
  source: "fetched" | "cached" | "local-only" | "empty";
  warnings: string[];
  localAheadCommits?: number;
  localAheadRecords?: number;
  diverged?: boolean;
  publishedPrefixRecords: number;
}
```

- **Status conditions and count units**:
  - `source`: `"fetched"` when `fetchBranch` succeeded and `trackingRef(remote)` exists; `"cached"` when `fetchBranch` failed but an existing `trackingRef(remote)` was read; `"local-only"` when `trackingRef(remote)` is absent and local `refs/telemetry/records` contributed records under `prefix`; `"empty"` when neither `trackingRef(remote)` nor local-ahead records contain any blobs under `prefix`.
  - `localAheadCommits`: count of local-only commits (`left` from `git rev-list --left-right --count`).
  - `localAheadRecords`: count of `localAhead: true` record blobs emitted under `prefix`.
  - `publishedPrefixRecords`: count of blobs read from `trackingRef(remote)` under `prefix` before merging local records or applying any version floor.
- **Lock-free settings resolution in `src/bins/gauntlet-performance.mjs` (not in `telemetry-branch.ts`)**:
  - Do NOT import `loadGauntletSettings` (`extensions/lib/gauntlet-settings-loader.ts` imports `@earendil-works/pi-coding-agent` and `SettingsManager` creates transient `.pi/settings.json.lock` directories on read).
  - Keep the bin's lock-free, read-only two-layer JSON read (`readLayer` on `$PI_CODING_AGENT_DIR/settings.json` or `~/.pi/agent/settings.json` + `<primary>/.pi/settings.json`, followed by `mergeGauntlet` and `resolveTelemetry` from `extensions/lib/gauntlet-settings.ts`).
  - Root the project layer at canonical `<primary>/.pi/settings.json` so linked worktrees and the primary checkout agree on one repository-level telemetry configuration (intentionally differing from the runtime recorder's `<toplevel>/.pi/settings.json` read in `doc/configuration.md:437`, which targets the active worktree).
  - Keep the `telemetry.enabled === false` short-circuit and explicit `<repo>: telemetry disabled in settings` notice in the bin before any Git ref I/O; otherwise pass `{ remote: t.remote, prefix: ["gauntlet", ...LEG_SKILLS].map(key => `${label}/${key}/`), publish: false }` into `readTelemetryBranch(primary, ...)`.
- **When `publish === false` in `readTelemetryBranch`**:
  1. Never call `syncTelemetryBranch` and never execute `git push`.
  2. Resolve the tracking ref via existing `trackingRef(remote)` (`refs/telemetry/fetched/origin` for `"origin"`, `refs/telemetry/fetched/telemetry` for any configured URL or filesystem remote); pass `remote` strictly as the Git transport argument, never interpolated into a ref name.
  3. Attempt read-only refresh via existing `fetchBranch(primary, remote)` (bounded `gitRun` helper with forced refspec `+refs/telemetry/records:<tracking>`, updating only the local tracking ref). On fetch error, record `fetchError` (stale cache if tracking ref exists, else missing remote history).
  4. Inspect `trackingRef(remote)` and local `refs/telemetry/records` via `git rev-parse --verify`:
     - If `trackingRef(remote)` exists, read blobs under `prefix` from `trackingRef(remote)` as fetched candidates and set `publishedPrefixRecords` to that count.
     - Check for published history per selected repository prefix before merging local records or filtering versions: if `publishedPrefixRecords === 0` (either tracking ref is absent or a populated central tracking ref has zero blobs under `<prefix>`), record an explicit missing-published-history warning (`<repo>: no published telemetry history found` when local-ahead records exist, or `<repo>: no published or local telemetry history found` when none exist).
     - If local `refs/telemetry/records` exists:
       - When `trackingRef(remote)` exists, run `git rev-list --left-right --count refs/telemetry/records...<tracking>`. If `left > 0`, isolate only paths added or modified by local-only commits via `git rev-list --reverse --topo-order refs/telemetry/records ^<tracking>` and per-commit `git diff-tree` (matching the existing replay logic in `syncTelemetryBranch`), filter changed paths to `prefix`, read each changed path's final blob from `refs/telemetry/records` (when present at tip), and emit those blobs with `localAhead: true`. Untouched pre-divergence ancestor blobs are NOT marked `localAhead: true`, so remote corrections survive divergence.
       - If `left > 0 && right > 0`, set `diverged: true` and emit `<repo>: local telemetry ref diverged from <remote> (<left> local, <right> remote); local ahead records take precedence`.
       - When `trackingRef(remote)` is absent, read the full local tree under `prefix` from `refs/telemetry/records` and emit all blobs with `localAhead: true`.
     - Return both fetched and local-ahead candidates without collapsing by path before YAML parsing (paths derive from spec locations, not run IDs); post-parse deduplication resolves duplicate identities.
  5. When `fetchBranch` fails and `trackingRef(remote)` exists, emit `<repo>: offline refresh failed (<reason>); using cached tracking ref`.

### 3. CLI options, installed-major default floor, deduplication, and digest JSON contract (`src/bins/gauntlet-performance.mjs`, `bin/gauntlet-performance.mjs`)

- **CLI flags**:
  - `--dir <path[,path...]>` (repeatable; each value may carry comma-separated paths).
  - `--since <X.Y.Z>` (optional inclusive semver floor; overrides default major floor).
  - `--all-versions` (disables version floor; includes all recorded majors and unversioned records).
  - `--json` (structured JSON output).
  - Passing both `--since` and `--all-versions` prints a usage error to stderr and exits 1.
- **Installed-major default floor**:
  - Read `package.json` version dynamically relative to `import.meta.url` (`../package.json` for `bin/gauntlet-performance.mjs`, falling back to `../../package.json` for `src/bins/gauntlet-performance.mjs`; never hardcoded).
  - Parse major `M` from installed `M.m.p`. When neither `--since` nor `--all-versions` is given, set effective inclusive floor to `${M}.0.0` with `floorSource = "default-major"` (`${M}.x`).
  - If `package.json` cannot be read or its `version` is not valid semver and neither `--since` nor `--all-versions` was supplied, print an explicit error to stderr instructing the operator to pass `--since <version>` or `--all-versions` and exit 1.
  - When `--since <ver>` is given, set effective floor to `<ver>` with `floorSource = "since"`.
  - When `--all-versions` is given, set effective floor to `null` with `floorSource = "all"`.
- **Deduplication and conflict precedence**:
  - Parse all fetched, local-ahead, and bare-directory candidate blobs before deduplicating (never pre-dropping a fetched blob by path).
  - Runs deduplicate by `(row.repo, row.run_id)`. When duplicate identities appear (e.g., same record in fetched and local-ahead, or passed via primary + worktree + independent clone + bare dir), prefer `localAhead: true` over fetched/bare, breaking remaining ties deterministically by lexicographic path.
  - Legs deduplicate by `legId` (`(leg.repo, leg.skill, leg.session, leg.ts)`) with the same `localAhead` then lexicographic path precedence.
- **Corpus header, notices, and JSON schema**:
  - Preserve top-level `since` in `--json` as the effective inclusive floor string (e.g. `"9.0.0"`) or `null` (when `--all-versions` is active), alongside `corpus`, `floor`, `targets`, `warnings`, `runs`, `by_version`, `by_repo`, `council`, `roles`, `tickets`, `prs`, `unattributed`, and `skipped`.
  - Always print target summaries, active floor (`since: 9.0.0 (default: installed 9.x; pass --all-versions or --since <ver> to widen)` when default floor is active), and every target/sibling/disabled/offline/missing-history/divergence warning in text output (even when 0 records remain).
  - When 0 records remain because of the default floor while raw records existed, print an explicit notice naming the active floor and how to widen (`no records found for default floor 9.0.0 (installed 9.x); N earlier/unversioned record(s) excluded - pass --all-versions or --since <version>`).
  - Rebuild and commit `bin/gauntlet-performance.mjs`, `bin/gauntlet-spec-index.mjs`, and `bin/gauntlet-telemetry-seal.mjs` via `npm run build:bins`.

Example `--json` digest contract (fixing `since`, `floor`, `targets`, `warnings`, and `roles` with attributed, `mixed`, `no_runs`, and `unmeasured_leg` entries):

```json
{
  "corpus": { "org/repo-a": 3, "org/repo-b": 2 },
  "since": "9.0.0",
  "floor": { "since": "9.0.0", "source": "default-major", "installed_major": "9.x" },
  "targets": [
    { "kind": "git", "source": "cwd", "primary": "/path/to/repo-a", "repo": "org/repo-a", "status": "fetched", "published_prefix_records": 3, "local_ahead_records": 0 },
    { "kind": "git", "source": "sibling", "primary": "/path/to/repo-b", "repo": "org/repo-b", "status": "cached", "published_prefix_records": 2, "local_ahead_records": 1 }
  ],
  "warnings": ["org/repo-b: offline refresh failed (timeout); using cached tracking ref"],
  "roles": [
    {
      "major": "9.x",
      "roles": [
        {
          "role": "conformance-reviewer",
          "kind": "persona",
          "status": "recorded",
          "runs": 4,
          "shipped": 3,
          "truncated": 1,
          "per_repo": { "org/repo-a": 2, "org/repo-b": 2 },
          "assignments": [
            {
              "assignment": "attributed",
              "model": "anthropic/claude-opus-4-6",
              "thinking": "xhigh",
              "runs": 4,
              "shipped": 3,
              "truncated": 1,
              "dispatches": 5,
              "tokens": 420000,
              "cost": 3.84,
              "per_repo": { "org/repo-a": 2, "org/repo-b": 2 },
              "reviews": { "nonzero_exit": 0, "findings": { "blocker": 1, "major": 2, "minor": 3 } }
            }
          ]
        },
        {
          "role": "spec-council-member",
          "kind": "persona",
          "status": "recorded",
          "runs": 5,
          "shipped": 5,
          "truncated": 0,
          "per_repo": { "org/repo-a": 3, "org/repo-b": 2 },
          "assignments": [
            {
              "assignment": "mixed",
              "models": ["anthropic/claude-opus-4-6:xhigh", "openai/gpt-5.4:xhigh"],
              "runs": 5,
              "shipped": 5,
              "truncated": 0,
              "dispatches": 10,
              "tokens": 980000,
              "cost": 8.21,
              "per_repo": { "org/repo-a": 3, "org/repo-b": 2 },
              "reviews": null
            }
          ]
        },
        {
          "role": "wave-reviewer",
          "kind": "persona",
          "status": "no_runs",
          "runs": 0,
          "shipped": 0,
          "truncated": 0,
          "per_repo": {},
          "assignments": []
        },
        {
          "role": "pr-gatekeeper",
          "kind": "leg",
          "skill": "gatekeep-pr",
          "status": "unmeasured_leg",
          "legs": 2,
          "per_repo": { "org/repo-a": 2 },
          "models": ["anthropic/claude-sonnet-4-6"],
          "tokens": 180000,
          "cost": 0.92
        }
      ]
    }
  ]
}
```

### 4. Major-release pooling and per-repo breakdowns (`src/bins/performance/shared.mjs`, `versions.mjs`, `council.mjs`)

- `shared.mjs`: add `majorOf(version)` returning `"<major>.x"` for valid semver `X.Y.Z` and `"unknown"` when missing/unparseable.
- `versions.mjs`:
  - `aggregate(entries)` groups by `major = majorOf(row.version)` across all selected repositories, sorted ascending by numeric major (`"unknown"` last).
  - Preserve ALL existing `by_version` metric fields and nested `{ p50, max }` shapes (`n`, `shipped`, `truncated`, `wall_s: { p50, max }`, `tokens: { p50, max }`, `cost: { p50, max }`, `dispatches: { p50 }`, `grants: { p50, max }`, `reopens: { p50, max }`, `loops: { p50, max }`, `findings: { blocker: { p50 }, major: { p50 }, minor: { p50 } }`, `models`), replacing `(repo, version)` with `major` and adding `repos: string[]` (sorted contributing repo names) and `cost_total`.
  - Compute `cost_total` over the same shipped, non-truncated population (`row.status === "shipped" && !row.truncated`) as the `p50`/`max` stats, summing observed numeric `row.cost` values via `sumOrNull` so absent costs yield `null` (distinct from `0`).
  - Add `aggregateByRepo(entries)` and `renderByRepo(agg)` grouping by `(major, repo)` (sorted by major ascending with `"unknown"` last, then repo ascending), emitting the same metric shape (`major`, `repo`, `n`, `shipped`, `truncated`, `wall_s`, `tokens`, `cost`, `cost_total`, `dispatches`, `grants`, `reopens`, `loops`, `findings`, `models`) in both text (`by repo`) and `--json` (`by_repo`) so cross-repo heterogeneity remains visible alongside the pooled major rollup.
- `council.mjs`:
  - `aggregate(entries)` groups by `(major = majorOf(row.version), sorted roster)` across all selected repositories (removing repo from the grouping key and adding major).
  - Sort council pools deterministically by major descending (`"unknown"` last), then most-recent run descending (`b.last - a.last`) within each major.
  - Track `major`, `repos` (map of `repo -> run count`), `roster`, `runs`, `assessed: runs >= 5`, `members`, `chairs` (preserving the existing `chairs[]` array shape), and `flags`.
  - A roster reaching 5 runs in the same major across multiple repositories (e.g., 2 runs in repo A + 3 runs in repo B on `9.x`) is assessed as one pool; runs from `8.x` stay in their own separate pool.
  - Keep existing member metrics (`dispatches`, `total`, `unique`, `applied`, `unique_applied`, `deferred`, `rejected`, `unique_applied_nonminor_per_run`), `chairs[]` synthesis metrics, and flags (`low_unique_applied`, `high_rejection`).
  - Update `renderText(agg)` to print `major: <major>   repos: <repoA=N, repoB=M>` (sorted by repo name) in place of `repo: <repo>`, preserving `roster (<runs> runs): ...`, member table, `chair:` lines, `not enough runs to assess (<runs> of 5)`, and `flag:` lines.

### 5. Per-role `(model, thinking)` and phase-driver history (`src/bins/performance/runs.mjs`, `src/bins/gauntlet-performance.mjs`)

Plumb the required per-role inputs in `src/bins/gauntlet-performance.mjs` and add `aggregateRoles(entries, legs)` and `renderRoles(roleGroups)` in `src/bins/performance/runs.mjs`, pooled by `major` across all selected repositories and emitted in both text (`roles`) and `--json` (`roles`):

- **Internal entry plumbing (`loadRecord` and `main`)**:
  - Extend `loadRecord`'s internal entry (alongside `row`, `skillReadCoverage`, `readPhases`, `council`) with `personas` (`derived.personas`), `reviews` (`derived.reviews`), `events` (dispatch and phase-start/model-change records from `d.events` when present), and `events_dropped` (`num(derived.events_dropped) ?? 0`).
  - Keep these internal payloads off public `row` / `runs[]` JSON.
  - Pass `(entries, legs)` explicitly into `aggregateRoles(entries, legs)` (not through the entries-only `SECTIONS` loop) so filtered legs participate directly.
- **Major pools and run eligibility**:
  - Include every major pool present in `entries` OR `legs` (so leg-only major pools, grouped by `majorOf(leg.gauntlet_version)`, are emitted rather than dropped), sorted ascending by numeric major (`"unknown"` last).
  - Count all eligible recorded runs passing the active floor for role coverage, and report `runs`, `shipped`, and `truncated` counts on every role and assignment bucket so advice can distinguish shipped from truncated or in-progress runs.
- **Role priority order per major pool**:
  1. Target personas in requester priority order: `spec-council-member`, `spec-council-synthesizer`, `conformance-reviewer`, `wave-reviewer`, `plan-writer`, `loop-implementer`, `implementer`.
  2. Parent phase drivers (`phase:brainstorm`, `phase:plan`, `phase:implement`, `phase:verify`, `phase:ship`). Only `plan`, `implement`, `verify`, and `ship` map to `piGauntlet.phaseModels.<phase>`; `phase:brainstorm` carries no `piGauntlet.phaseModels` key and represents session-startup model history.
  3. Any other recorded persona in `derived.personas` (sorted alphabetically, e.g., `scout`, `context-builder`, `spec-summarizer`, `spec-council-applier`, `stale-spec-judge`, `worker`).
  4. Unmeasured leg-only summaries: emit `pr-gatekeeper` (`skill: "gatekeep-pr"`), `delivery-checker` (`skill: "check-delivery"`), and `leg:shape-ticket` (`skill: "shape-ticket"`) with `status: "unmeasured_leg"`, `legs`, `per_repo`, pooled `models`, `tokens`, and `cost` **only when matching legs exist in that major pool** (omit when 0 matching legs exist in that pool so unmeasured legs are never confused with zero-run personas).
- **Unambiguous persona attribution rules**:
  - Parse each entry in `models[]` into `{ model, thinking }` by splitting an optional trailing `:(off|minimal|low|medium|high|xhigh|max)` suffix; bare `provider/model` yields `thinking: "unrecorded"`.
  - Read persona token totals from `persona.tokens` (summing `TOKEN_KEYS` via `sumOrNull`) and persona cost from `persona.tokens?.cost` (`sumOrNull` across observed numeric values; `null` when absent).
  - Require evidence covering ALL dispatches of that role in the run before assigning bundled `dispatches`, `tokens`, `cost`, and matching `derived.reviews[role]` (`nonzero_exit`, `findings`) to one `(model, thinking)` pair:
    - When `models.length === 1` and `dispatches === 1`: attribute directly to `assignment: "attributed"` with `{ model, thinking }`.
    - When `models.length === 1` and `dispatches > 1`: inspect recorded `events` for `kind === "dispatch"` matching that role (requiring `events_dropped === 0`). Attribute to `assignment: "attributed"` only when the count of matching dispatch events equals `dispatches` and every one of them names that same model string. If `events_dropped > 0`, fewer matching events were recorded than `dispatches`, or any dispatch omitted its model, keep the run's bundled totals (including tokens, cost, and reviews) at role level under `assignment: "unrecorded"` (incomplete coverage).
    - When `models.length > 1` or dispatch events record conflicting model/thinking strings (e.g., `spec-council-member` or escalated `loop-implementer`): attribute `dispatches`, `tokens`, `cost`, `runs: 1`, `per_repo[repo] += 1`, and matching `derived.reviews[role]` (`nonzero_exit`, `findings`) to `assignment: "mixed"` (listing the sorted observed `models[]`) without guessing per-model splits. (Council per-member quality remains in `council`, where `derived.council.members` already stores exact per-`model:thinking` finding outcomes.)
    - When `models.length === 0` or missing: attribute to `assignment: "unrecorded"`.
- **Phase-driver attribution and phase-wide labeling**:
  - Because `derived.phases.<phase>.tokens` accumulates parent plus all child subagents dispatched during that phase, label phase duration, tokens, and cost explicitly as **phase-wide (parent + subagents)** (`phase_duration_s`, `phase_tokens`, `phase_cost` in `--json`; `phase-total (incl. subagents)` in text), and keep parent-only call evidence (`parent_calls` count and big-call stats when recorded) separate. Never charge child-inclusive phase spend to the parent driver model.
  - Because `derived.phases.<phase>.model` is overwritten on phase restart or mid-phase switch, attribute a phase record to `assignment: "attributed"` (`{ model, thinking }`, with `thinking || "unrecorded"`) only when `model` is present and recorded phase/model events (with `events_dropped === 0`) do not show multiple distinct drivers for that phase.
  - When a phase was restarted or switched drivers mid-phase, keep it at `assignment: "mixed"` (listing observed drivers).
  - When `model` is missing while phase duration, usage, or `parent_calls` are recorded, count the run under `assignment: "unrecorded"` (never drop it as `no_runs`).
- Include every prioritized target role (items 1-2 above) in each major pool's role summary even when it has `0` recorded runs (`status: "no_runs"`), so operators and the skill clearly distinguish zero recorded runs from weak/single-run evidence (`runs: 1` or `2`) and from unmeasured leg roles (`status: "unmeasured_leg"`).

### 6. Concise role-first skill surface (`skills/gauntlet-performance/SKILL.md`)

Edit `skills/gauntlet-performance/SKILL.md` following `/skill:forge-skill` rules (imperative voice, low conditionality, minimal diff):

- Preserve frontmatter `disable-model-invocation: true`, updated description covering optional comma-separated repo paths, `--dir`, `--since`, and `--all-versions`.
- **Run the digest**:
  - Run `node <cli>` from the **invocation working directory** (never `cd` to repo root first) so relative paths resolve against the caller's subdirectory.
  - Forward user-supplied `--dir`, `--since`, and `--all-versions` verbatim; when the user supplies plain comma-separated or whitespace-separated repository paths without `--dir`, pass them via `--dir <path[,path...]>`.
  - Retain truncated-output full-page reading. On missing CLI or `no records found`, stop without rendering the menu, and **always relay** every unavailable-target, missing-published-history, disabled-telemetry, stale-cache, divergence, and default-floor widening notice from the digest before stopping.
- **Role-to-setting and thinking-knob reference (inlined into `SKILL.md`)**:

| Role | Deployable model key | Thinking knob / pin rule |
|---|---|---|
| `spec-council-member` | `piGauntlet.specCouncil.members[]` (`provider/model[:thinking]`) | Frontmatter-pinned `thinking: xhigh`; preset `subagents.agentOverrides.spec-council-member.thinking` is ignored; `:thinking` suffix on the model string is a call-site override. |
| `spec-council-synthesizer` | `piGauntlet.specCouncil.chair` (`provider/model[:thinking]`; unset -> `agentOverrides` -> main loop) | Frontmatter-pinned `thinking: xhigh`; preset `subagents.agentOverrides.spec-council-synthesizer.thinking` is ignored; `:thinking` suffix on `chair` is a call-site override. |
| `conformance-reviewer` | `piGauntlet.closureReview.model` (`provider/model[:thinking]`; unset -> `agentOverrides` -> main loop) | Frontmatter-pinned `thinking: xhigh`; preset `subagents.agentOverrides.conformance-reviewer.thinking` is ignored; `:thinking` suffix on `closureReview.model` is a call-site override. |
| `wave-reviewer` | `subagents.agentOverrides.wave-reviewer.model` | Frontmatter unset; deployable via `subagents.agentOverrides.wave-reviewer.thinking`. |
| `plan-writer` | `subagents.agentOverrides.plan-writer.model` (unset -> inherits `plan` phase model) | Frontmatter unset; deployable via `subagents.agentOverrides.plan-writer.thinking`. |
| `loop-implementer` | Ordinary attempts: `subagents.agentOverrides.loop-implementer.model`; escalated attempt: `piGauntlet.escalationLoop.implModel` (`provider/model[:thinking]`) | Frontmatter unset; ordinary thinking via `subagents.agentOverrides.loop-implementer.thinking`; escalated `:thinking` via `piGauntlet.escalationLoop.implModel`. Name `escalationLoop.implModel` only when the recorded dispatch path proves escalation (never guess from a `mixed` bucket). |
| `implementer` | Ordinary waves: `subagents.agentOverrides.implementer.model`; escalated round: `piGauntlet.escalationLoop.implModel` (`provider/model[:thinking]`) | Frontmatter unset; ordinary thinking via `subagents.agentOverrides.implementer.thinking`; escalated `:thinking` via `piGauntlet.escalationLoop.implModel`. Name `escalationLoop.implModel` only when the dispatch path is known. |
| `phase:plan`, `phase:implement`, `phase:verify`, `phase:ship` | `piGauntlet.phaseModels.<phase>` (`provider/model[:thinking]`) | `:thinking` suffix supported directly on `piGauntlet.phaseModels.<phase>` (no `agentOverrides` key). |
| `phase:brainstorm` | None (session startup model chosen by operator) | Session startup reasoning level; never recommend `piGauntlet.phaseModels.brainstorm`. |
| Other unpinned personas (`spec-council-applier`, `spec-summarizer`, `stale-spec-judge`, `pr-gatekeeper`, `delivery-checker`, etc.) | `subagents.agentOverrides.<agent>.model` | Frontmatter unset; deployable via `subagents.agentOverrides.<agent>.thinking` (`pr-gatekeeper` and `delivery-checker` report as `unmeasured_leg` when only leg records exist). |

- **Active major pool and evidence rules**:
  - When multiple majors are present (e.g., via `--since` or `--all-versions`), select the **highest known semver major** present in the corpus as the **active major pool** for current role and council advice. Report older assessed major pools only as historical context and never borrow runs from an older major to pass the active major's 5-run council gate. Keep `"unknown"` version rows separate and never promote them as the active major pool.
  - Retain the explicit `shipped < 2` small-sample notice (`sample too small`, naming `n` and `shipped` for the version/major) in section 1, independent of council's 5-run gate.
  - For non-council roles, treat 1-2 observations (`runs <= 2` or `shipped <= 2`) as weak evidence (report observations and recommend gathering more data rather than changing settings); recommend a non-council adjustment only with `>= 3` runs in the active major showing a consistent cost, call-count, or failure/proxy signal.
  - Never attribute child-inclusive phase-wide tokens/cost to the parent phase driver model; cite parent-only `parent_calls` evidence separately.
- **Reply - exactly this, in this order**:
  - Keep gate marker `gauntlet: gate=gauntlet-performance/reply-exactly-this-in-this-order`.
  - **1. Role-assignment assessment** (concise, role-first): Lead with the requester-prioritized roles (council, verification/reviewers, planning, implementation, parent phase drivers) from the active major pool, giving concrete keep/adjust/gather-more takeaways backed by sample counts, repos, and numbers. Retain the `shipped < 2` small-sample notice (`n`, `shipped`) when applicable. Name the exact deployable configuration key from the table above when history supports a change; report `phase:brainstorm` as session-startup model history with no `piGauntlet.phaseModels` key; label call-site-only `:thinking` overrides on frontmatter-pinned personas (`spec-council-member`, `spec-council-synthesizer`, `conformance-reviewer`) rather than presenting them as deployable preset `agentOverrides` knobs. Limit non-council recommendations to supported cost, call-count, or failure/proxy observations (never claim a non-council quality win from cost or run-level proxies alone). Distinguish weak/1-2 run evidence from zero recorded runs (`no_runs`) and from unmeasured leg roles (`pr-gatekeeper`, `delivery-checker`). Include a compact secondary note on repeated skill reads only when the digest shows an actionable recurring `pi-gauntlet:skills/...` hot spot; do not dump every run's full `skill reads:` table in the default chat reply (full digest remains in menu item 1 `render report`).
  - **2. Cornerstones**: 3-5 bullets summarizing pooled active-major corpus size, repo count, per-repo breakdown highlights (`by repo`), truncated count, active version floor, and any unavailable-target/missing-history/stale-cache/divergence warnings.
  - **3. Council assessment**: Render independently of the version sample gate. Keep `council: no data`, `council: <roster> - not enough runs to assess (N of 5)` for the active major's most recent roster (even if an older major has an assessed pool; mention older assessed pools only as historical context), flag lines for the most recent assessed roster in the active major pool, and group-to-group comparison against an older assessed roster in the same major pool (never comparing an individual member across rosters).
  - **4. Menu**: Keep the exact 3-item numbered menu (`1. render report`, `2. open recommendation as ticket`, `3. drill into <slug>`) with `gauntlet: question` asks for target path and overwrite confirmation, and zero writes before item 1 is chosen. For menu item 3 (`drill into <slug>`), re-run the exact original digest command with `--json` added, preserving its invocation `cwd`, `--dir`, `--since`, and `--all-versions` flags so drill-in inspects the identical corpus.

### 7. Paid or external actions authorized by spec approval

The following model-backed skill eval commands are required to verify the behavioral change to `skills/gauntlet-performance/SKILL.md`:

- `node eval/run.mjs gauntlet-performance role-history-assessment`
  - Inputs: `skills/gauntlet-performance/SKILL.md`, new `eval/gauntlet-performance/samples/role-history-assessment/{case.md,expected.md}`, updated `eval/gauntlet-performance/intent.md`.
  - Must-hold facts: leads with concise role-first assessment covering prioritized roles (`spec-council-member`, `conformance-reviewer`, `wave-reviewer`, `plan-writer`, `loop-implementer`, parent phase drivers); names real deployable config keys (`piGauntlet.specCouncil.*`, `piGauntlet.closureReview.model`, `piGauntlet.escalationLoop.implModel`, `piGauntlet.phaseModels.{plan,implement,verify,ship}`, `subagents.agentOverrides.<agent>`); reports `phase:brainstorm` as session-startup model history without `piGauntlet.phaseModels.brainstorm`; exercises at least one frontmatter-pinned role (`conformance-reviewer` or council, labeling `:thinking` as call-site-only rather than preset `agentOverrides`) and one unpinned role (deployable via `agentOverrides.<agent>.thinking`); does not charge child-inclusive phase-wide spend to the parent phase driver; does not claim a non-council quality win from cost/proxy metrics; distinguishes weak/1-2 run evidence, zero recorded runs, and unmeasured leg roles (`pr-gatekeeper`, `delivery-checker`); assesses a 5-run cross-repo same-major council pool; keeps gate marker first and performs no unrequested file writes.
- `node eval/run.mjs gauntlet-performance gate-line-first`
  - Inputs: `skills/gauntlet-performance/SKILL.md`, `eval/gauntlet-performance/samples/gate-line-first/{case.md,expected.md}`.
  - Must-hold facts: starts with `gauntlet: gate=gauntlet-performance/reply-exactly-this-in-this-order`, preserves the 3-item menu without premature file writes, handles `n=1`/`shipped=1` small-sample notice and `council: no data`.

Approving this spec authorizes every named action above for the whole flow across seed, rows, repairs, and finish, without per-step permission prompts. In addition, rewrite the expected facts in `eval/gauntlet-performance/samples/isolated-skill-reads/expected.md` and `eval/gauntlet-performance/samples/recurring-skill-reads/expected.md` so they check the compact secondary recurring-hot-spot note without demanding a full per-run ranking dump (preserving their positive and negative evidence checks) and record each changed fact in `eval/gauntlet-performance/intent.md`. Keep model-backed eval execution sample-scoped to `role-history-assessment` and `gate-line-first` (no broad sweep); `eval/gauntlet-performance/report.md` records sample-scoped evidence and names partial coverage.

## Errors and edge cases

- **No push / no mutation**: `publish: false` never runs `git push`, never mutates remote refs, and never writes to any working tree (including zero transient `.pi/settings.json.lock` writes when reading checkout settings), even when local `refs/telemetry/records` is ahead of or diverged from `trackingRef(remote)` (`refs/telemetry/fetched/origin` or `refs/telemetry/fetched/telemetry`).
- **Fetch failure / offline / missing remote ref**: Failed fetch emits one warning per repository and falls back to existing `trackingRef(remote)`. Missing published history under the selected repository prefix (whether the tracking ref is absent or a populated central `refs/telemetry/fetched/telemetry` contains only other repositories) emits an explicit missing-history notice before merging local records or filtering versions (never silently counted as zero runs), and the skill relays all target/missing-history/stale-cache warnings before stopping on empty results. `piGauntlet.telemetry.enabled: false` (read lock-free from `<primary>/.pi/settings.json` overlaid on global settings) skips Git ref I/O for that repository and emits an explicit disabled notice.
- **Local-ahead and divergence**: When `trackingRef(remote)` exists, only paths added or changed by local-only commits (`rev-list` + `diff-tree`) are marked `localAhead: true`, so remote corrections to untouched ancestor records survive divergence. When `trackingRef(remote)` is absent, the full local tree under `prefix` is read as `localAhead: true`. Fetched and local-ahead candidates both pass through YAML parsing, and `localAhead` precedence applies only to duplicate `(repo, run_id)` or `legId` identities. Diverged refs (`left > 0 && right > 0`) emit a visible divergence warning while still merging cleanly.
- **Linked worktrees, subdirectories, siblings, literal commas, bad paths, bare fallback**: Linked worktrees and found siblings normalize through `co.via === "git"` and `resolvePrimaryCheckout(co.toplevel).path` (with `co.toplevel` fallback) for sibling anchoring and `<primary>/.pi/settings.json` / `gauntlet.md` reads. Duplicate targets resolving to the same canonical primary deduplicate before settings reads or fetching; distinct clones each load with their own settings and collapse on post-parse `(repo, run_id)` / `legId` deduplication. Explicit non-directory paths (such as regular files) warn and skip before checkout probing; ambiguous checkout-discovery failures warn and skip rather than falling back to bare YAML; bare YAML fallback runs only on confirmed non-Git directories and prunes nested checkouts. Unavailable declared siblings and missing explicit paths warn non-blockingly without aborting valid targets. A raw `--dir` value existing on disk is kept intact rather than split on commas. Pathless invocation outside Git prints a clean no-repository message and exits 0. Passing both `--since` and `--all-versions` prints usage and exits 1.
- **Default major floor, missing installed version, and unversioned records**: When the default installed-major floor filters out all records, the CLI explicitly reports the active default floor and the `--since` / `--all-versions` escape hatches. When `package.json` is unreadable or its `version` is invalid semver and neither `--since` nor `--all-versions` was supplied, the CLI prints an error instructing the operator to pass `--since <version>` or `--all-versions` and exits 1. Records missing `versions["pi-gauntlet"]` are excluded under any floor and grouped under `unknown` with `--all-versions`.
- **Inseparable multi-model personas, phase totals, and unmeasured legs**: Multi-model persona runs stay pooled at role level (`mixed`) without guessed per-model splits; single-model multi-dispatch runs without complete per-dispatch model evidence (`events_dropped > 0` or unnamed dispatches) stay `unrecorded`; bare `provider/model` entries show `thinking: unrecorded` while `:(off|minimal|low|medium|high|xhigh|max)` parses cleanly; phase tokens/cost stay labeled phase-wide (parent + subagents) with `parent_calls` kept separate and restarted/changed/model-less phases kept `mixed`/`unrecorded`; zero-run prioritized roles stay distinct from unmeasured leg roles (`pr-gatekeeper`, `delivery-checker`, `leg:shape-ticket`).

## Out of scope

- Pre-change replay snapshot capture, isolated candidate model/thinking replay, and LLM judging (`#222`).
- Automatic cloning of missing siblings, automatic edits to `settings.json`, or unrequested report file writes.
- Changing `gauntlet-spec-index` or `extensions/telemetry.ts` publishing sync behavior.
- Discovering or exposing central-remote repository prefixes not explicitly targeted or declared.

## Tests

- Non-publishing read never invokes `git push` or mutates remote/working tree, incurs zero transient `.pi/settings.json.lock` writes on an existing settings file, reuses `trackingRef(remote)` (`origin` and central URL remote `telemetry`) and `fetchBranch` for both central refresh and offline cache reuse, isolates local-only commit paths on divergence (testing an unrelated local addition alongside a remote correction to an ancestor record) with post-parse `(repo, run_id)` / `legId` precedence, reports missing published history explicitly including when a central `refs/telemetry/fetched/telemetry` is populated only for another repository, and skips Git ref I/O when `telemetry.enabled: false` - `extensions/lib/telemetry-branch.test.ts` and `src/bins/gauntlet-telemetry-readers.test.mjs`
- `parseCloneUrl`, `resolveDeclaredSiblings`, and `resolveRepoTargets` normalize subdirectories/monorepo folders, linked worktrees, and found siblings via `co.via === "git"` and `resolvePrimaryCheckout(co.toplevel).path` (including toplevel fallback), warn and skip explicit non-directory paths and ambiguous checkout-discovery failures, limit bare YAML fallback to confirmed non-Git directories while pruning nested checkouts, expand declared `gauntlet.md` siblings on pathless runs, suppress auto-siblings on explicit paths while retaining invocation cwd, parse comma-separated and repeatable paths (preserving literal-comma paths), warn non-blockingly on unavailable siblings or missing paths, deduplicate canonical primary targets before fetch (letting distinct clones load with their own settings), handle pathless outside-Git calls cleanly, and share `parseCloneUrl` with `phase-tracker` while preserving `phase-tracker`'s fail-closed leg selection order, raw-line-prefixed reason strings, and branch-worktree selection - `extensions/lib/checkout.test.ts` and `extensions/phase-tracker.test.ts`
- Existing CLI test migration and hermeticity: migrate `bin/gauntlet-performance.test.mjs` and `src/bins/gauntlet-performance-rollup.test.mjs` working-tree YAML fixtures to non-Git directories or seeded Git refs, align fixture versions with the installed major or pass `--all-versions` as appropriate, and spawn every CLI test with an explicit `cwd` outside real checkouts (or inside fixture repos backed by local bare remotes, never fetching real origins); verify additive cwd retention alongside explicit `--dir` paths, bare non-Git YAML fallback, post-parse `(repo, run_id)` and `legId` deduplication with `localAhead` precedence, default installed-major floor with explicit empty-floor hint, unreadable installed-version error with `--since`/`--all-versions` guidance, `--since <version>`, `--all-versions`, and `--since` + `--all-versions` mutual-exclusion error - `bin/gauntlet-performance.test.mjs` and `src/bins/gauntlet-performance-rollup.test.mjs`
- Major-release pooling across repositories in `by_version` preserving all existing metrics and `{ p50, max }` shapes plus `repos` and `cost_total` (computed over shipped non-truncated runs with missing cost distinct from `0`, keeping `8.x` and `9.x` separate and grouping unversioned under `unknown` with `--all-versions`), cross-repo 5-run `council` assessment within the same major (e.g. 2 + 3 runs across two repos) without cross-major leakage while preserving `chairs[]`, deterministic major-then-recency ordering, and `major:`/`repos:` text output, and `by_repo` per-repository breakdowns in text and `--json` - `bin/gauntlet-performance.test.mjs` and `src/bins/gauntlet-performance-rollup.test.mjs`
- Per-role `(model, thinking)` and parent phase-driver aggregation in text and `--json` (preserving top-level `since` alongside `floor`/`targets`/`warnings`/`roles` and keeping internal payloads out of `runs[]`): target role priority order, unambiguous single-model attribution including `:max` suffix parsing and persona cost from `tokens.cost`, incomplete-coverage protection (one named + one unnamed dispatch or `events_dropped > 0` staying `unrecorded`), `mixed` role-level pooling with preserved `derived.reviews` metrics (`spec-council-member`, escalated implementer), phase-wide labeling separate from `parent_calls` (testing child usage, restarted/changed phase staying `mixed`, and model-less phase with usage staying `unrecorded`), `phase:brainstorm` having no `piGauntlet.phaseModels` key, `runs`/`shipped`/`truncated` counts, per-repo run counts, zero-run roles (`no_runs`), leg-only major pools, and conditional `unmeasured_leg` separation for `pr-gatekeeper`, `delivery-checker`, and `leg:shape-ticket` - `bin/gauntlet-performance.test.mjs` and `src/bins/gauntlet-performance-rollup.test.mjs`
- Concise role-first skill reply, deployable settings keys (`phase:brainstorm` excluded from `phaseModels`), pinned vs unpinned thinking-knob labeling, non-council quality-claim restraint, phase-wide spend restraint, multi-major active-pool selection, `shipped < 2` small-sample notice, evidence-tier separation, gate marker, `disable-model-invocation: true`, menu-gated write contract, and corpus-preserving `--json` drill-in - `eval/gauntlet-performance/samples/role-history-assessment` and `eval/gauntlet-performance/samples/gate-line-first`, plus aligned expectations in `eval/gauntlet-performance/samples/{isolated-skill-reads,recurring-skill-reads}/expected.md` and `eval/gauntlet-performance/intent.md` (plus `npm run build:bins && npm test` verifying all three regenerated bundles and lint checks)

## Documentation impact

Governed by [`../../skills/gauntlet/documentation-impact.md`](../../skills/gauntlet/documentation-impact.md):

- Feature / user-facing docs introduced: none
- Materially amended existing docs: `README.md` (`## Performance digest` and skill summary - clears Operations / tunable parameters and Communication contracts for non-publishing multi-repo discovery, declared siblings, comma-separated `--dir`, installed-major default floor, `--all-versions`, major pooling, `by_repo`, `roles`, and role-first skill output), `doc/configuration.md` (`### telemetry` - clears Security, data-access & permissions and Operations / tunable parameters for read-only tracking-ref refresh, primary-rooted lock-free settings resolution, local-ahead merging, and cross-repo major pooling), `CHANGELOG.md - deferred: release`
- Derived / memory docs invalidated: `README.md` (`Project-specific overrides` `## siblings` reader list adds `gauntlet-performance` for pathless runs)
