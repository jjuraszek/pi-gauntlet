# Plan widget theme refresh

> **Superseded by:** [jjuraszek/pi-gauntlet#227](https://github.com/jjuraszek/pi-gauntlet/pull/227) - Widget lifecycle (private PlanWidget beside formatWidget)

**Ticket:** #219
**Goal:** Recolor the active task widget on the first render after a theme switch without a task update or repeated formatting on ordinary redraws.
**Amend-grant:** every later spec amendment in this flow (corrected facts, paths, verification lines, and scope, acceptance-criteria, or public-contract edits alike) applies without asking; only a redraw (changed problem statement, component added, removed, or re-bounded) still stops for you, and the grant never stands in for a spec approval.
**Engine:** loop
**Predecessor:** none

## Problem

Framing: kept (ticket #219). The reporter observed old task colors across dark/light switches on pi-gauntlet 9.5.3 and verified the defect on 9.6.0 with Pi 1.8.0. On a light background the old light heading and checkmarks are hard to read. The base is v9.6.0; `git diff v9.5.3 v9.6.0 -- extensions/plan-tracker.ts` is empty. The ticket has no comments. Findings below are from source, not an interactive reproduction.

- `package.json` loads `extensions/plan-tracker.ts`. The checkout, plan-snapshot and telemetry-paths imports exist; Pi's `dist/core/extensions/loader.js` supplies pi-tui and aliases `@sinclair/typebox`. The model-only tool accepts strings or `{name,status}` at init, with pending tasks last. `formatWidget` (327-346) already owns every color and label. `updateWidget` (365-374) gives `Text` the result of formatting once. Automatic reconciliation and storage (388-451), session start/switch/fork/tree (453-461) and successful refresh/init/add/update/clear (493-646) replace the array and update the widget. A task change thus masks the defect. The status and tool renderers (670-735) do not refresh the persistent widget.
- `command -v pi` found managed Pi 1.10.0; the repository pins 1.5.2. No interactive 1.8.0 installation was found. `npm cache ls` located both 1.8.0 packages; integrity-checked tarballs confirm the same lifecycle in all three versions. `interactive-mode.js` invokes `content(this.ui, theme)` at registration and invalidates and requests a render on a theme change (1.5.2:1998,824; 1.8.0:2065,906-909; 1.10.0:2066,899-902). In 1.8.0 `dist/core/extensions/types.d.ts:117-121` accepts a component factory; interactive mode retains the instance above the editor (2121-2137,2255). `theme/theme.js:507-521,553-564` swaps the theme behind the live proxy before notification; pi-tui `dist/tui.js:650,158` propagates invalidation to children. The ticket's example `/theme` is not built in (`dist/core/slash-commands.js` in 1.8.0 and 1.10.0); the actual route is `/settings` > Theme (`docs/themes.md:28`, bundled dark and light themes).
- Pi 1.8.0 `docs/tui.md:174` and pi-tui `dist/components/text.js:14-48,62-95` explain the gap: invalidation clears cached lines, not embedded ANSI. The constructor takes a string, not a builder. `setText` ignores identical strings; `render` caches by text and width. `text.d.ts` declares text private and returns readonly lines in 1.8.0 versus mutable lines in 1.5.2. `git grep` found no themed component in this extension package. Pi's internal `interactive/components/themed-text.js` coalesces invalidations, but package exports and `dist/index.d.ts` do not expose it in 1.5.2 or 1.8.0. Use public `Text` and lazy refresh rather than formatting on every invalidation.
- `scripts/ci.mjs:485-501` uses a constructor-only `Text` stub (`extensions/test-support/pi-stubs.mjs:22-26`). Neither it nor the immediate `.text` read in `extensions/plan-tracker.test.ts:38-69` exercises invalidation. The other tracker test also reads `.text` (line 90). `git grep pi-tui -- extensions` finds the two trackers and shared loader. `package.json` pins the dev dependency `@earendil-works/pi-coding-agent` to 1.5.2. That package's `package.json` pins `@earendil-works/pi-tui` to 1.5.2. These packages were installed in the primary checkout, not the fresh worktree. Node 26.13.1, npm 11.20.0 and Git 2.56.0 were available; existing tests generate temporary Git fixtures and the referenced `skills/gauntlet-resume/reference/restore-loop.md` exists.

## Acceptance criteria

Ticket #219, Acceptance Criteria, rows verbatim:

- [ ] Rendering the `plan_tracker` widget under one theme, switching the live theme and calling `invalidate()`, and rendering again produces lines styled exclusively with the new theme's colors (covering `muted`, `success`, `warning`, `error`, and `dim`) with no previous-theme styling remaining.
  in-scope
- [ ] Calling `render(width)` repeatedly without `invalidate()` reuses cached lines without rebuilding the widget string.
  in-scope
- [ ] `extensions/plan-tracker.test.ts` covers the theme-switch invalidation path and passes.
  in-scope

## Legs

### Leg: jjuraszek/pi-gauntlet
branch: fix/plan-widget-theme
contract:
- create: git worktree add <home> -b <branch>
- home: .worktrees/<name>
- spec-dir: doc/specs
- plan-dir: doc/plans
- verification: Run both tracker suites with the CI loader and `npm test` in the worktree as specified in Design. Default `verifyBeforeShip` test commands, no warning reference override.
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
scope: AC 1, AC 2, AC 3
design: Refresh task colors lazily in extensions/plan-tracker.ts, exercise real rendering in extensions/plan-tracker.test.ts through extensions/test-support/pi-stubs.mjs, and record the visible fix in CHANGELOG.md.

## Design

### Widget lifecycle

- Remove: Replace the one-shot `new Text(formatWidget(tasks, theme), 0, 0)` in `updateWidget` in `extensions/plan-tracker.ts`.
- Add: Define a non-exported `PlanWidget extends Text` beside `formatWidget`. Register it through the existing `plan_tracker` factory with zero padding. Capture that registration's task array and Pi's live `Theme` object, not the mutable outer `tasks` binding, a copied palette or a bound color function. Changes assign new arrays (362, 401, 493, 525, 549, 623, 645); no defensive copy is needed. Use only erasable TypeScript for Node's type stripping: declare the snapshot and theme fields separately and assign them in the constructor instead of using parameter properties.
- Add: Start with empty text and a `stale` flag set to true. Override `invalidate()` to call `super.invalidate()` and mark stale without formatting. On the first `render(width)` and only when stale thereafter, call `setText(formatWidget(snapshot, theme))`, then clear the flag. Return `super.render(width)` on every successful render, letting Pi handle wrapping and caching. Infer the return type from the installed base class.

Keep `formatWidget` as the only formatter: `muted` for `Tasks:` and the count, `success` for complete, `warning` for in progress, `error` for failed, `dim` for skipped and pending. Preserve glyphs, spacing and the plain current label or fallback name. Count complete and skipped as done; select the first in-progress task, otherwise the first pending task. Preserve existing registration triggers and guards. Theme changes use Pi's invalidation cycle alone.

### Test boundary and release note

- Remove: Delete only the `@earendil-works/pi-tui` entry in `extensions/test-support/pi-stubs.mjs`, leaving resolution to the real package and retaining AI, agent and schema stubs. Stop reading `.text` only for the plan widget. Keep the plan result renderer assertions and leave `extensions/phase-tracker.test.ts` unchanged: pi-tui 1.5.2 declares `text` private in TypeScript but exposes it as a plain field at runtime.
- Add: Retain the factory result in `extensions/plan-tracker.test.ts` and expose it for lifecycle checks. For existing assertions, including label suffixes at 1059, 1103 and 1129, have `widget()` return `undefined` when absent and otherwise `component.render(1000).map(line => line.trimEnd()).join("\n")`. Use the raw lines for lifecycle checks, including cache identity and styling. Let the harness accept `hasUI` (default `true`) so the headless case can set it to `false`.
- Add: Exercise the real renderer with a controlled live theme. Keep identity styling by default and switch `fg` in place on the same harness theme object captured by the widget. Give each of the five roles distinct ANSI foreground codes in disjoint palettes and count `fg` calls. Initialize complete, in_progress, failed, skipped and pending in that order. Render one instance at a fixed wide width, change the palette, invalidate and render again without tool calls or re-registration. Check both directions, including the initial colors, all styled positions, absence of old codes, `(2/5)` and the same plain active name. Check cache reuse by array identity and no new `fg` calls, not equal text alone. Cover the edge cases below.
- Add: Create `## Unreleased` above the v9.6.0 heading in `CHANGELOG.md`. Under it, record the next-render theme refresh without a task change, ending the bullet with `(#219)`.

### Verification and external actions

Run in the worktree. Install dependencies with `npm install --no-audit --no-fund` as in `.github/workflows/test.yml`. For that command, point `HOME`, `PI_CODING_AGENT_DIR` and `PI_GAUNTLET_AGENT_DIR` at isolated checkout-local Git scratch so postinstall's persona installation and legacy-link cleanup stay isolated. Run `node --experimental-loader ./extensions/test-support/pi-stubs.mjs --test extensions/plan-tracker.test.ts extensions/phase-tracker.test.ts`, then `npm test` (`scripts/ci.mjs`, including the existing Claude plugin and packed-install smoke checks on the checkout's package). No paid model eval or interactive theme smoke test is required. Spec approval authorizes the named actions throughout this flow, including seed, rows, repairs and finish, without per-step prompts. Any counts are advisory; adding an unnamed external or paid action requires separate explicit authorization.

## Errors and edge cases

- Coalesce invalidations, including before first render, into a single formatting pass using the latest palette.
- A width change alone rewraps the same styled string; same-width redraws reuse the cached lines until invalidated.
- Invalidate the base cache even when the resulting text is identical. A same-theme invalidation preserves visible content.
- Propagate formatting errors. Leave the component stale if rebuilding fails so the next render retries without another invalidation.
- On task replacement, a retained old component still shows its own snapshot. Remove the widget for an empty plan and skip UI registration entirely without a UI.

## Tests

The named cases below live in `extensions/plan-tracker.test.ts`.

- AC 1: The same widget switches all five roles in either direction without old colors or changed task content - `widget follows theme changes after invalidation`.
- AC 2: Same-width renders reuse one line array without more color calls, including after refresh - `widget reuses cached lines`.
- AC 3: The regression runs through the CI loader and passes with the plan suite - `extensions/plan-tracker.test.ts`.
- Multiple invalidations cause no eager work and one latest-theme build on render, including initial render - `widget coalesces invalidations`.
- A narrower width wraps the output without new color calls - `widget rewraps without recoloring`.
- Same-theme invalidation replaces the cached array with equal content - `widget invalidates unchanged colors`.
- A throwing foreground function surfaces the error and a subsequent render succeeds after the function recovers - `widget retries failed formatting`.
- A task change replaces the widget; invalidating and rendering the old instance preserves its previous tasks - `widget retains its registration snapshot`.
- Clearing removes the widget and headless updates never call `setWidget` - `widget respects empty and headless plans`.
- Existing glyphs, counts, labels, replay and phase behavior survive the shared loader change - `extensions/plan-tracker.test.ts` and `extensions/phase-tracker.test.ts`.

## Documentation impact
- Feature / user-facing docs introduced: none
- Materially amended existing docs: CHANGELOG.md
- Derived / memory docs invalidated: none

Under `documentation-impact.md`, the release note records the change to the user-visible Pi theme integration. The README architecture, `doc/configuration.md` plan tracker section and `doc/implement-engines.md` ledger projection describe unchanged responsibilities, configuration and task semantics.

## Out of scope

No phase tracker fix (`extensions/phase-tracker.ts:665-672` has the same pattern), tool-call or result renderer changes, shared themed component, new listener, polling, public API, settings, dependency or persistence changes.
