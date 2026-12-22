# Fix Telemetry Cost Attribution on Finished Runs and Workflow Legs

**Ticket:** #251
**Goal:** Fix verified telemetry cost-attribution bugs in finished-run ticket extraction, thinking-first leg settlement matching, same-session workflow-leg partitioning, and settlement row parsing without reorganizing telemetry storage or changing skill prose.
**Amend-grant:** every later spec amendment in this flow (corrected facts, paths, verification lines, and scope, acceptance-criteria, or public-contract edits alike) applies without asking; only a redraw (changed problem statement, component added, removed, or re-bounded) still stops for you, and the grant never stands in for a spec approval.
**Engine:** loop
**Predecessor:** doc/specs/2026-11-06-gh-124-telemetry-branch-leg-records.md, seal ticket evidence and leg settlement tests

## Problem

Telemetry cost attribution fails in three verified ways across consumer repositories, distorting per-ticket cost medians and dropping workflow-leg spend into `items: []` or missing records altogether.

### Checked claims and lookups

All claims from #251 and its reporter note were checked against primary source code in this repository, two anonymized consumer repositories (`repo-a`, `repo-b`), their cached `refs/telemetry/fetched/origin` YAML records, `bin/gauntlet-performance.mjs --all-versions --json`, and local Pi session JSONL transcripts:

- **Held - finished-run ticket over-matching:** Source: #251 Problem / Reporter note; `src/bins/gauntlet-telemetry-seal.mjs:217-221`, `extensions/lib/telemetry-branch.ts:10-15`. Lookup: inspected `refs/telemetry/fetched/origin` in `repo-a` (330 shipped runs) and `repo-b` (156 shipped runs), and ran `gauntlet-performance --all-versions --json`. Result: `runTickets` runs `git log --format=%B base..HEAD` through tracker-blind `trackerRefs` and does not read the spec's `**Ticket:**` header. `repo-a` has 57 runs with non-team tokens and 31 runs with >3 tickets, led by a 660-ticket run (1,978 commits in `base..HEAD`, `$149.50 / 660 = $0.23`, containing line ranges like `L13-36`, domain standards `MOD-025`/`PRC-019`, model names `GPT-6`, PR refs `#4485`, and cross-repo `org/repo#4063`), pulling the pooled two-repo median (`p50`) across 1,433 ticket rows to `$0.70`; `repo-b` has 44 runs with non-team tokens and 27 runs with >3 tickets (led by a 217-ticket run across 149 commits).
- **Held - `shape-ticket` settlement formatting drops:** Source: #251 Problem / Reporter note; `extensions/lib/telemetry-leg.ts:31-60`. Lookup: inspected empty `shape-ticket` YAML records (`repo-a` 32/109 = `$505.23`, including 6/26 in v9.5+; `repo-b` 1/13 = `$9.77`; combined `$515.00`) and matched 4 local session transcripts (`$7.07`, `$7.22`, `$27.52`, `$15.15`). Result: all four observed shapes fail `^(.+?): (${outcomes[skill]})$` (bulleted row with trailing parenthetical detail, outcome-before-ref Markdown table cell, ref-first Markdown table row with `repaired`, and `gauntlet: done written=1` with linked prose).
- **Held - `gatekeep-pr` empty-item counts and crossover sample:** Source: #251 Problem / Reporter note; `extensions/lib/telemetry-leg.ts:62-168`. Lookup: inspected empty `gatekeep-pr` YAML records (`repo-a` 43/173 = `$1,614.57`, including 23/71 in v9.5+; `repo-b` 16/123 = `$913.04`, including 8/33 in v9.5+) and matched 20 local session transcripts. Result: all five named December sessions (`$152.08`) show a merged PR settlement followed by `check-delivery` in the same session.
- **Corrected - primary root cause of `gatekeep-pr` failing to seal before follow-on `check-delivery` (and dropping sessions silently):** Source: #251 blamed `registerLegTelemetry` keeping `gatekeep-pr` active; `extensions/lib/telemetry-collect.ts:58`, `extensions/lib/telemetry-leg.ts:129-130`. Lookup: inspected assistant `message.content` block arrays and telemetry git commit timestamps on all 8 matched `gatekeep-pr` -> `check-delivery` local sessions, plus scanned recent local leg sessions for `repo-a` and `repo-b`. Result: `textOf()` maps non-text content blocks (`thinking`, `image`, `toolCall`) to `""` and joins with `"\n"`, prepending `"\n"` whenever a `thinking` block precedes `text`, causing `/^gauntlet: (?:done|stuck)\b/` to return `false`. In 4 of the 5 named December sessions (7 of 8 across both repos), `gatekeep-pr` emitted a valid `gauntlet: done merged` + `#N@<sha>: merged (ABC-101)` with `[thinking, text]`, failed to seal, stayed active as `gatekeep-pr`, and sealed later when `check-delivery` emitted a text-first terminal (`[text]` or `[text, thinking]`) yielding `items: []`. Across recent local sessions for both repos, 134 thinking-first sessions (115 `gatekeep-pr`, 17 `shape-ticket`, 2 `check-delivery`; `$2,051.62` parent-only cost excluding subagents) wrote zero YAML records, compared to 0 unrecorded out of 13 text-first sessions. Only 1 of the 5 named sessions (`$12.68`) was text-first on `gatekeep-pr` (so its `$72.21` record sealed properly), and then a plain user follow-up reopened a provisional `gatekeep-pr` leg via `lastSkill` which sealed against `check-delivery` output with `items: []`.
- **Corrected - `$4,180` unattributed `gatekeep-pr` total:** Source: #251 Problem; `src/bins/performance/costs.mjs:37-53`. Lookup: compared empty-item YAML sums against `gauntlet-performance --all-versions --json` `unattributed`. Result: empty-item `gatekeep-pr` records total `$1,614.57` in `repo-a` and `$913.04` in `repo-b` (`$2,527.61` combined); the `$4,180.13` total spans both repos and includes `$1,652.52` of valid non-empty PR legs without linked tickets.
- **Corrected - `(ref <ticket>)` annotation drop in `gatekeep-pr`:** Source: `extensions/lib/telemetry-leg.ts:46-50`. Lookup: inspected the remaining matched empty `gatekeep-pr` local sessions. Result: 3 local sessions (`$57.47`, `$51.81`, `$270.62` = `$379.90`) emitted `#N@<sha>: merged (ref ABC-101)`; `ticketRef("ref ABC-101")` returned `false`, leaving the parenthetical attached to `merged` and dropping the entire PR row (`items: []`).
- **Corrected - multi-team Linear prefixes vs domain standards:** Source: `.pi/gauntlet.md` in `repo-a` (root and 9 identical service subdirs) and `repo-b`; `**Ticket:**` lines across specs in both repos. Lookup: read `# shared` `## issue-tracker` sections and grepped `^\*\*Ticket:\*\*` across spec files. Result: overrides declare `tracker: linear` and one `default team` prefix, yet shipped specs bind tickets from two distinct Linear teams (primary team: 722 in `repo-a`, 399 in `repo-b`; second team: 14 in `repo-a`, 1 in `repo-b`). Filtering strictly to `default team` would drop real tickets, whereas allowing bare `[A-Z][A-Z0-9]*-\d+` in commit subjects matches domain standards (`MOD-025`, `PRC-019`, `GPT-6`). In Linear repos, `#N` and `org/repo#N` are PR numbers (238 in `repo-a`, 217 in `repo-b`), not tickets.
- **Not checked - empty leg records from other machines:** Lookup: scanned `~/.pi/agent/sessions/**/*.jsonl` (3,118 local files). Result: 32 of 43 `gatekeep-pr`, 28 of 32 `shape-ticket`, and 4 of 4 `check-delivery` empty records in `repo-a`, plus 7 of 16 `gatekeep-pr` and 1 of 1 `shape-ticket` in `repo-b`, have no local JSONL transcript on this machine. The design targets every failure mode verified in code and local transcripts without inventing speculative fallbacks.

### Implicit dependencies checked

- `textOf` callers (`extensions/`): `telemetry-leg.ts:129`, `phase-tracker.ts:201,215`, `telemetry.ts:960,989,1173`, `active-worktree.ts:137,268`, `replay-snapshots.ts:216`; existing test `extensions/lib/telemetry-collect.test.ts:67-69` asserts `"a\n\nb"` for `[text("a"), image, text("b")]`. Both `textOf` and its test stay unchanged because leading-blank stripping is applied locally in `extensions/lib/telemetry-leg.ts`.
- Shared overrides reader (`extensions/lib/overrides.ts:8` `readSharedSection`) and repo identity helper (`extensions/lib/telemetry-branch.ts` `telemetryRepo`): already imported by `telemetry-branch.ts` and `telemetry-leg.ts`.
- Existing seal test (`src/bins/gauntlet-performance-rollup.test.mjs:258-302`): currently commits arbitrary body refs (`-m "Refs #3 ..."`) and expects 6 tickets; must be updated for explicit-slot extraction.
- Settlement contract guard (`extensions/telemetry-settlement-contract.test.ts:53,95`): forbids `gatekeep-pr` from mentioning telemetry and asserts `doc/configuration.md` retains `<ref>: <outcome>[ (<ticket ref>)]`.
- Bundle build (`scripts/build-bins.mjs` / `npm run build:bins`): rebuilds `bin/gauntlet-telemetry-seal.mjs` and `bin/gauntlet-performance.mjs` from `src/bins/` and `extensions/lib/`.
- Spec builds on `doc/specs/2026-12-21-gh-242-structural-debt-audit.md` (preserve nested `housekeeping --architecture` suppression) and amends `doc/specs/2026-11-06-gh-124-telemetry-branch-leg-records.md` (narrow seal ticket extraction and harden leg settlement parsing while retaining per-batch conservation, tracker identities, and final-settlement sealing).

### Framing and scope decision

Framing: kept - all three attribution failures in #251 are verified in consumer telemetry and primary code; fixing thinking-first terminal matching in `telemetry-leg.ts` and `(ref <ticket>)` alongside `runTickets`, `registerLegTelemetry`, and `settlementItems` fixes only what is clearly broken with no telemetry reorganization.
Questionary decision (Question 1, option A): extract finished-run tickets only from explicit binding slots (spec `**Ticket:**` header, spec filename, branch, and `(ref ...)` or trailer markers on first-parent non-merge commits), ignoring bare uppercase codes in free-form commit subjects.

## Acceptance criteria

Ticket #251, Acceptance Criteria, rows verbatim:

- [ ] Sealing a finished gauntlet run extracts ticket references only from the spec path/header, branch name, and first-parent non-merge commit subjects or trailers matching the repo's tracker ref pattern, rejecting line ranges (`L13-36`), non-tracker standards/models (`MOD-025`, `PRC-019`, `GPT-6`), cross-repo PR references (`org/repo#4063`), and incidental commit-body mentions; verified by unit tests.
  in-scope
- [ ] Sealing a finished gauntlet run whose `base..HEAD` range includes backmerges or unrelated base-branch history records only the run's own ticket(s) from the spec, branch, and first-parent non-merge commits rather than unrelated historical tickets; verified by unit tests.
  in-scope
- [ ] When a `gatekeep-pr` session runs `check-delivery` (or another tracked leg skill) in the same session, `gatekeep-pr` records its own PR and ticket items, the follow-on leg records under its own skill name and items, and the two records partition the session's tokens and cost once with zero overlap; verified by unit tests in `extensions/telemetry-leg-fields.test.ts` (or a sibling leg test).
  in-scope
- [ ] `settlementItems` extracts valid items (never `items: []`) for `shape-ticket` and `gatekeep-pr` across each observed settlement shape, verified by unit tests: bare `<ref>: <outcome>`, bulleted `- <ref>: <outcome>` (with optional parenthetical detail), bold/Markdown-linked refs, Markdown table rows with ref-first (`| ABC-201 | repaired ... |`) or outcome-before-ref (`| create | written: ABC-202 (...) |`), and a written-count marker (`gauntlet: done written=1`) followed by linked prose (`[ABC-201](...) is filed`).
  in-scope
- [ ] Committed `bin/` bundles match a fresh `npm run build:bins`.
  in-scope

## Legs

### Leg: jjuraszek/pi-gauntlet
branch: fix/telemetry-cost-attribution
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
scope: AC 1, AC 2, AC 3, AC 4, AC 5
design: Own all fixes in `extensions/lib/telemetry-branch.ts`, `extensions/lib/telemetry-leg.ts`, `src/bins/gauntlet-telemetry-seal.mjs`, regenerated `bin/*.mjs` bundles, and their unit tests (`extensions/lib/telemetry-branch.test.ts`, `extensions/telemetry-leg-fields.test.ts`, `extensions/telemetry-leg-rounds.test.ts`, `extensions/telemetry-leg-trackers.test.ts`, `src/bins/gauntlet-telemetry-seal.test.mjs`, `src/bins/gauntlet-performance-rollup.test.mjs`).

## Design

### Exhaustive moving parts

- Remove: full-body `%B` commit scan in `runTickets` (`src/bins/gauntlet-telemetry-seal.mjs`).
- Remove: commit-body ticket expectation (`-m "Refs #3 ..."`) in `src/bins/gauntlet-performance-rollup.test.mjs`.
- Add: leading-blank line stripping before terminal-marker matching in `message_end` and `settlementItems` (`extensions/lib/telemetry-leg.ts`), leaving shared `textOf` in `extensions/lib/telemetry-collect.ts` unchanged.
- Add: `parseTrackerValue`, `readTrackerPolicy`, and `extractRunTickets` in `extensions/lib/telemetry-branch.ts` (reusing `checkoutOfSync`, `readSharedSection`, and `telemetryRepo`), keeping existing `trackerRefs(text)` intact for settlement-key checks and sharing `parseTrackerValue` with `telemetry-leg.ts`'s `trackerless` check.
- Add: `gitRun`-based `HEAD:<spec>` blob read, live-branch fallback (`branch --show-current`), verified run-boundary resolution, and NUL-delimited subject/trailer log read (`git log --first-parent --no-merges --format=%s%x00%(trailers)%x00`) feeding `extractRunTickets` in `runTickets` (`src/bins/gauntlet-telemetry-seal.mjs`).
- Add: nested `check-delivery` terminal guard on open non-provisional `gatekeep-pr` legs and provisional-only marker-plus-keyed-row attribution in `registerLegTelemetry` (`extensions/lib/telemetry-leg.ts`), preserving `start()`'s provisional promotion and accumulator with no `input` reset.
- Add: PR-shaped key validation for non-trackerless `gatekeep-pr`, `(ref <ticket>)` parenthetical annotation handling, `repaired` outcome for `shape-ticket`, full-outcome-first detail stripping, Markdown wrapper/link normalization, whole-row table divider detection, table matchers, and write-phrase-bound count-matched prose fallback in `settlementItems` (`extensions/lib/telemetry-leg.ts`).
- Add: unit tests in `extensions/lib/telemetry-branch.test.ts`, `src/bins/gauntlet-telemetry-seal.test.mjs`, `src/bins/gauntlet-performance-rollup.test.mjs`, `extensions/telemetry-leg-fields.test.ts`, `extensions/telemetry-leg-rounds.test.ts`, and `extensions/telemetry-leg-trackers.test.ts`.
- Add: rebuilt `bin/gauntlet-telemetry-seal.mjs` and `bin/gauntlet-performance.mjs` generated by `npm run build:bins`.

### D1. Thinking-first terminal matching (`extensions/lib/telemetry-leg.ts`)

Retain shared `textOf(content)` in `extensions/lib/telemetry-collect.ts` and its existing `[text("a"), image, text("b")]` -> `"a\n\nb"` contract untouched so non-leg consumers keep their interior-separator behavior. In `extensions/lib/telemetry-leg.ts`, strip leading blank lines (`text.replace(/^(?:\r?\n)+/, "")`) before testing `/^gauntlet: (?:done|stuck)\b/` in `message_end` and before splitting `[marker, ...lines]` in `settlementItems`. Thinking-first assistant messages (`[thinking, text]`) then match terminal markers directly without mutating the shared text projection.

### D2. Finished-run ticket extraction (`extensions/lib/telemetry-branch.ts`, `src/bins/gauntlet-telemetry-seal.mjs`)

Keep `trackerRefs(text)` unchanged so `settlementItems` and `costs.mjs` retain their existing ref checks.

Add `parseTrackerValue(section)` and `readTrackerPolicy(root, fs?)` in `extensions/lib/telemetry-branch.ts`, reusing `checkoutOfSync`, `readSharedSection(top, "issue-tracker", fs)`, and `telemetryRepo(root)`:
- Resolve `top = checkoutOfSync(root)?.toplevel ?? root` before reading `# shared` `## issue-tracker` so subdirectory callers find root overrides.
- Parse `- tracker: <value>` (case-insensitive) via `parseTrackerValue(section)` into `"linear" | "github" | "none" | undefined`; treat absent or unknown values (such as `jira`) as `undefined` (unconfigured). Share `parseTrackerValue` with `telemetry-leg.ts`'s `trackerless` helper so seal and leg tracking use the same case rule.
- Resolve `repo` (lowercase `owner/name`) from `telemetryRepo(root)` when available (excluding `local/...` fallback for foreign-repo checks).

Add `extractRunTickets({ specText, specPath, branch, commits, tracker, repo })` in `extensions/lib/telemetry-branch.ts`, where `commits` is an array of `{ subject: string; trailers: string[] }` records parsed from Git's separated subject and trailer fields:
- When `tracker === "none"`, return `[]`.
- Extract candidate refs from four explicit binding slots in source order, deduplicating while preserving first-seen order:
  1. **Spec header (`specText`):** scan `^\*\*Ticket:\*\*\s*(.+)$` (case-insensitive key) using `trackerRefs`.
  2. **Spec filename (`specPath`):** inspect the basename for a date-prefixed slug `^\d{4}-\d{2}-\d{2}-([A-Za-z][A-Za-z0-9]*-\d+)(?:[-.]|$)`:
     - Retain explicit `gh-<n>` (case-insensitive), normalized to `#<n>`.
     - Exclude reserved `pr-<n>` (case-insensitive) unbound PR filenames.
     - For generic lowercase/mixed-case team-key slugs (`<prefix>-<n>`), uppercase to `<PREFIX>-<n>` and accept only when `<PREFIX>` is corroborated by an explicit `**Ticket:**` header or branch binding (rejecting uncorroborated topic, language, or model slugs such as `2026-12-22-python-3-upgrade.md`).
  3. **Branch name (`branch`):** match only the ticket-binding position - the leading segment after an optional `<prefix>/` (`^(?:[^/]+\/)?(gh-\d+|[A-Z][A-Z0-9]*-\d+)(?:[-/]|$)` with `gh-\d+` case-insensitive normalized to `#<n>` and team keys uppercase-only) - ignoring trailing suffixes (such as `fix/TEAM-12-GPT-6` or `fix/foo-MOD-025`) and lowercase words.
  4. **Verified first-parent non-merge commit subjects and trailers (`commits`):** scan subjects and trailers separately:
     - **Subject lines (`subject`):** match only parenthetical binding clauses with a complete binding keyword followed by whitespace or `:` and a single ref or comma/whitespace-delimited ref list (including tracker issue URLs): `/\(\s*(?:ref|refs|ticket|fix|fixes|fixed|close|closes|closed|resolve|resolves|resolved)(?:\s*:\s*|\s+)([^)]+)\)/gi`, requiring every comma/whitespace-delimited token inside the value to resolve through `trackerRefs` (rejecting partial-keyword matches such as `(refactor PRC-019)` and prose clauses). Never match bare `(#\d+)` squash-PR suffixes and never scan free-form subject URLs or bare uppercase codes outside explicit binding clauses.
     - **Actual Git trailer lines (`trailers`):** match `/^(?:ref|refs|ticket|issue|closes|fixes|resolves)\s*:\s*(.+)$/i` only on lines from Git's `%(trailers)` field (never on subject lines such as `Fixes: handle PRC-019 rounding`), requiring every comma/whitespace-delimited token in the value to resolve through `trackerRefs` (so trailing `[.,;]+` punctuation is stripped and uppercase Linear keys are preserved).
- Apply universal and tracker-policy filtering to every candidate from all four slots (including explicit commit markers and trailers):
  - Always reject line-range tokens (`/^L\d+-\d+$/`), GitHub `/pull/\d+` URLs, and known non-tracker standard/model codes (`MOD-\d+`, `PRC-\d+`, `GPT-\d+`, case-insensitive) in every slot.
  - Under `tracker === "linear"`: keep `[A-Z][A-Z0-9]*-\d+` (preserving multiple teams such as primary `TEAM-*` and secondary `OPS-*` without a `default team` allowlist) and Linear issue URLs normalized via `trackerRefs`; reject `#\d+`, `owner/repo#\d+`, `gh-\d+`, and GitHub URLs.
  - Under `tracker === "github"`: keep `#\d+` (including `gh-\d+` normalized to `#\d+`), same-repo `owner/repo#\d+` (case-insensitive match against `repo` when known), and same-repo GitHub `/issues/\d+` URLs; reject `[A-Z][A-Z0-9]*-\d+`, Linear URLs, foreign `other/repo#\d+`, and foreign GitHub issue URLs.
  - Under `tracker === undefined` (absent or unknown `tracker:` value): keep explicit-slot refs of either tracker while still rejecting line ranges (`L\d+-\d+`), non-tracker standard/model codes (`MOD-\d+`, `PRC-\d+`, `GPT-\d+`), `/pull/\d+` URLs, and foreign `other/repo#\d+` / foreign GitHub issue URLs when `repo` is known.

In `src/bins/gauntlet-telemetry-seal.mjs`, update `runTickets(vcs, record, base)`:
- Use the seal's existing `gitRun` helper (not a nonexistent `vcs.git` method) and consume `result.stdout` only when `result.ok` is true.
- Read `specText` via `gitRun(["cat-file", "blob", `HEAD:${record.spec}`], vcs.root, undefined, { raw: true })` when `record.spec` is set (`""` on failure).
- Preserve the live-branch fallback when `record.branch` is absent: fall back to `gitRun(["branch", "--show-current"], vcs.root)` (using `stdout` only when `ok`, else `""`).
- Limit commit evidence to a verified run boundary:
  - Build `excludedBases` from `[base]`, appending `<base>@{upstream}` when `gitRun(["rev-parse", "--verify", "--quiet", `${base}@{upstream}`], vcs.root).ok` and `refs/remotes/origin/${base}` when `base` is a bare branch name and that ref resolves.
  - When `record.spec` is set, locate the first commit introducing `record.spec` on `HEAD`'s first-parent chain within `HEAD --not ...excludedBases` via `gitRun(["log", "--first-parent", "--reverse", "--diff-filter=A", "--format=%H", "HEAD", "--not", ...excludedBases, "--", record.spec], vcs.root)` (first line).
  - If that boundary commit `specIntro` resolves: check `gitRun(["rev-parse", "--verify", "--quiet", `${specIntro}^`], vcs.root).ok` and scan only first-parent non-merge commits from `specIntro` through `HEAD` via `gitRun(["log", "--first-parent", "--no-merges", "--format=%s%x00%(trailers)%x00", "HEAD", "--not", ...excludedBases, ...(hasParent ? [`${specIntro}^`] : [])], vcs.root, undefined, { raw: true })`, splitting the NUL-delimited pairs into `{ subject, trailers }` records.
  - If `record.spec` is absent or no boundary commit resolves in `HEAD --not ...excludedBases`: pass `commits: []` and rely only on spec and branch evidence rather than scanning uncertain history.
- Resolve `{ tracker, repo } = readTrackerPolicy(vcs.root)` and return `extractRunTickets({ specText, specPath: record.spec ?? "", branch, commits, tracker, repo })`.

### D3. Same-session leg partitioning (`extensions/lib/telemetry-leg.ts`)

Keep the single-active-leg accumulator model with no explicit `input` reset so token and cost conservation stays exact with zero overlap:
- Retain `start()`'s provisional promotion (`if (active.provisional && !provisional)` retargets `active.skill`, clears `active.provisional`, updates `lastSkill`, and keeps `active.acc`). Never replace or zero a non-provisional `active` leg on `input` or `before_agent_start`, because queued input can fire while the prior leg is still streaming; start a separate zeroed leg only after actual prior-leg settlement clears `active = undefined`.
- With D1 fixed, thinking-first `gatekeep-pr` seals and clears `active = undefined` at its own `agent_settled`, so any subsequent independent `check-delivery` turn starts a new leg with zeroed accumulators.
- Keep nested `check-delivery` work inside an open non-provisional `gatekeep-pr` leg: nested `tool_call` reads and nested `/skill:check-delivery` stay on the open `gatekeep-pr` leg, and if `agent_settled` fires on a nested `check-delivery` terminal before `gatekeep-pr` settles (`!run.provisional && run.skill === "gatekeep-pr"` with `settlementItems("gatekeep-pr", ...)` returning `[]` while `check-delivery` matches via keyed items or a `check-delivery` terminal marker), return without reassigning or resetting `active` so the open `gatekeep-pr` leg continues accumulating until its own terminal arrives.
- Limit inferred skill reassignment strictly to **provisional** follow-ups (`run.provisional === true`). At `agent_settled` for a provisional leg, evaluate terminal-marker and keyed-row evidence across all `skills` together before accepting the inherited `run.skill`:
  - Collect every skill in `skills` whose `settlementItems(skill, text, isTrackerless)` yields at least one **keyed** item (`item.key !== undefined`).
  - If exactly one skill matches with keyed items, set `settledSkill = candidate`, `items = candidateItems`, and `lastSkill = settledSkill`.
  - If multiple skills match with keyed items (for example, `declined` matching `shape-ticket` and `check-delivery`, or trackerless `final` matching `gatekeep-pr` and `check-delivery`), narrow using skill-specific terminal marker tokens (`check-delivery`: `delivered`, `already-recorded`, `manual`, `write declined`, `delivered=`/`final=`/`already-recorded=`/`manual=`/`skipped=`/`failed=`; `shape-ticket`: `written=`/`closed=`/`declined=`/`dropped=`/`no-op=`/`stopped=`/`unfetched=`/`close-failed=`/`close-by-hand=`/`written`/`created`/`closed`/`dropped`; `gatekeep-pr`: `merged`, `approved`, `closed-pr`, `rejected`, `merge-queued`); if marker evidence narrows to **exactly one** skill, attribute to that skill and update `lastSkill`.
  - Otherwise (zero keyed matches, keyless-only draft settlements on a provisional leg, or genuinely ambiguous multi-skill matches), preserve `run.skill` and its own `settlementItems(run.skill, text, isTrackerless)` result (preserving keyless draft items when `run.skill === "shape-ticket"` and keeping `items: []` when `run.skill` yields no items).
- Stamp `skill: settledSkill` and write to `${repo}/${settledSkill}/${stamp}-${run.session}.yaml`.
- Replace `trackerless`'s inline regex with `parseTrackerValue(readSharedSection(root, "issue-tracker", deps.fs)) === "none"` from `extensions/lib/telemetry-branch.ts`.
- Preserve existing `housekeeping --architecture` suppression, `runBound()` suppression, aborted-turn suppression, and empty-items sealing when a non-nested terminal matches no skill.

### D4. Settlement row parsing (`extensions/lib/telemetry-leg.ts`)

Keep canonical emitted output unchanged and extend `settlementItems(skill, text, trackerless)` in place with flat line normalization (no Markdown AST or new files):
- Strip leading blank lines (`text.replace(/^(?:\r?\n)+/, "")`) before splitting `[marker, ...lines]` (per D1).
- Add `repaired` to `outcomes["shape-ticket"]`.
- **Non-trackerless `gatekeep-pr` row key validation:** require PR-shaped keys (`^#\d+(?:@[a-f\d]+)?$`, `^[\w.-]+\/[\w.-]+#\d+(?:@[a-f\d]+)?$`, or `^https?:\/\/\S+\/pull\/\d+(?:@[a-f\d]+)?$`, case-insensitive) whenever `!trackerless`, rejecting bare ticket keys (`ABC-101`) and `/issues/N` URLs so `check-delivery` `final` rows never yield bogus `gatekeep-pr` items.
- **Markdown wrapper and link normalization:** strip leading bullet markers (`- `, `* `) on lines and emphasis wrappers (`**...**`, `__...__`) both outside and inside Markdown links (`**[label](url)**`, `[**label**](url)`). When unwrapping `[label](url)`, strip emphasis from `label`; use `label` as `key` if it is a valid ref for the skill (PR-shaped for non-trackerless `gatekeep-pr`, `ticketRef(label)` for `shape-ticket`/`check-delivery`, or non-empty when `trackerless`); otherwise fall back to the validated, normalized tracker URL from `trackerRefs(url)[0]` (requiring a `/pull/` URL for non-trackerless `gatekeep-pr`), never emitting a prose label (such as `PR #42` or `ABC-201: title`) as `key`.
- **Outcome matching and detail stripping:** always match the full `outcomes[skill]` pattern first before stripping any optional detail, preserving multi-word outcomes (`close by hand`, `already recorded`) and required failure reasons (`close failed (comment: permission denied)`, `stuck - ...`, `failed - ...`):
  - **`gatekeep-pr`:** keep PR ticket annotation stripping gatekeep-only via `/ \((?:ref\s+)?([^()]+)\)$/`, extracting `ticket` and stripping the trailing annotation only after removing optional `ref ` and verifying `trackerless || ticketRef(inner)` (leaving non-ticket prose parentheticals untouched and unaccepted). Parse bulleted, bold, or Markdown-linked PR refs through the same row matcher.
  - **`shape-ticket`:**
    - Accept bare `<ref>: <outcome>` and bulleted `- <ref>: <outcome>` / `* <ref>: <outcome>`. When the full outcome pattern does not match the entire trailing text, match an anchored leading `outcomes["shape-ticket"]` token followed by optional trailing detail (`\s+\([^)]*\)\s*$` or `\s*[;,].*$`) and capture only the matched outcome token as `item.outcome` (so `close failed (comment: permission denied)` stays intact via the full-outcome-first match while `written (body + comment)` yields `outcome: "written"`).
    - Accept Markdown table rows, recognizing table divider rows only when the entire trimmed row is a pipe-delimited separator containing at least one `-` (every cell matching `/^\s*:?-{1,}:?\s*$/`), so real data rows whose first cell is `-` are never discarded; skip header rows whose cells match no outcome:
      - Ref-first (`| <ref> | <outcome>... |`, e.g. `| ABC-201 | repaired, Unstarted | ... |`): normalize `<ref>` from column 1 (unwrapping bold/link) and match an anchored leading `outcomes["shape-ticket"]` token from column 2.
      - Outcome-before-ref (`| <col> | <outcome>: <ref> (...) |`, e.g. `| create | written: ABC-202 (body, 2 attachments, 1 comment) |` or `| - | written: ABC-202 (...) |`): scan cells for `<outcome>:\s*<ref>` (matching the full leading outcome token before `:`, normalizing `<ref>`, and discarding optional trailing detail).
    - Written-count linked-prose fallback: run only when structured row and table parsing returns `[]` AND the marker line matches `/^gauntlet: done\b.*\bwritten=([1-9]\d*)\b/` (capturing `N`). On non-heading lines after the marker, extract only Markdown-linked tracker refs `[label](url)` directly bound to a write verb phrase (`[label](url)` followed by `(?:is|was|has been)?\s+(?:filed|created|written|updated|repaired)\b`, or `(?:filed|created|written|updated|repaired)\b(?:\s+(?:ticket|issue))?\s+[label](url)`, case-insensitive, without crossing clause separators `;`/`,`/`.`), resolve each key with the link-unwrapping rule, deduplicate by key, and emit `{ kind: "ticket", key, outcome: "written" }` items only if the deduplicated count equals `N` (emitting `[]` on count mismatch).
- Ignore headings (`# ...`), whole-row table dividers, and non-ticket/non-PR cleanup lines (`worktree: done`). Preserve keyless `shape-ticket` `<drafted title>: dropped|declined` items and existing `check-delivery` `second pass:` handling.

### D5. Bundled CLIs and paid/external actions

- Run `npm run build:bins` to regenerate `bin/gauntlet-telemetry-seal.mjs` and `bin/gauntlet-performance.mjs` from `src/bins/` and `extensions/lib/`.
- Paid or external actions needed for implementation or verification: **none**. All builds and tests run locally offline.

## Integration

- `npm test` (`scripts/ci.mjs`) passes on the final commit.

## Errors and edge cases

- Shared `textOf(content)` retains its existing contract; leading blank lines from non-text blocks (`thinking`, `image`, `toolCall`) are stripped only in `telemetry-leg.ts` `message_end` and `settlementItems`.
- Unreadable `HEAD:<spec>`, missing `record.branch` (recovered via `branch --show-current`), or failed `git log` in `runTickets` degrades cleanly to the remaining explicit sources without throwing or failing the seal.
- Backmerges and merge commits are excluded by `--first-parent --no-merges`, and unrelated base-branch history from a stale base is excluded by bounding commits to the verified run boundary (`specIntro` through `HEAD`, excluding `base`, `<base>@{upstream}`, and `origin/<base>`); when no boundary can be established, `runTickets` uses only spec and branch evidence.
- Non-tracker standard/model codes (`MOD-025`, `PRC-019`, `GPT-6`), line ranges (`L13-36`), cross-repo PRs (`org/repo#4063`), `/pull/N` URLs, bare squash-PR suffixes (`(#247)`), partial-keyword clauses (`(refactor PRC-019)`), unmarked subject URLs, trailer-like subjects (`Fixes: handle PRC-019 rounding`), reserved `pr-N` filenames, uncorroborated lowercase topic filenames (`2026-12-22-python-3-upgrade.md`), non-leading branch suffixes (`fix/TEAM-12-GPT-6`), and commit bodies never enter `record.tickets`, including when placed inside explicit markers.
- Under `tracker: none` (matched case-insensitively across both seal and leg tracking), `runTickets` returns `[]` even when commit messages or spec filenames contain ticket-like tokens; unknown `tracker:` values (such as `jira`) behave as unconfigured (`undefined`).
- Under `tracker: linear`, multi-team tickets (e.g., `TEAM-101` and `OPS-202`) from explicit binding slots are preserved without a `default team` allowlist while GitHub PR numbers (`#4485`, `org/repo#4063`) are dropped; Linear URLs pass through `trackerRefs` normalization.
- Under `tracker: github`, `gh-251` normalizes to `#251`, same-repo `owner/repo#251` and `/issues/251` URLs are preserved, and foreign `other/repo#4063` or Linear-shaped codes (`MOD-025`) are dropped.
- In `registerLegTelemetry`, queued `input` while a prior leg is streaming never resets `active` or discards spend; provisional promotion preserves `active.acc`; a nested `check-delivery` terminal inside an open non-provisional `gatekeep-pr` leg neither reassigns nor closes the PR leg.
- At `agent_settled`, provisional attribution runs only for `run.provisional === true`, disambiguates canonical `final` / `declined` collisions using PR-shaped key validation and skill-specific terminal markers, requires a unique keyed match to reassign, preserves keyless draft rows on `shape-ticket`, and preserves the inherited `run.skill` and `items: []` for genuinely ambiguous or unmatched provisional settlements.
- In `settlementItems`, full outcome tokens (`close failed (comment: permission denied)`, `close by hand`) match before optional detail stripping; non-ticket parentheticals on `gatekeep-pr` (e.g., `(merged by reviewer)`) are not accepted as tickets; prose link labels fall back to validated normalized tracker URLs rather than emitting prose keys; whole-row table dividers are skipped while data rows starting with `-` survive; headings (`# ...`) and cleanup lines (`worktree: done`) produce no items; written-count linked-prose fallback binds each link to a write phrase, requires the deduplicated count to equal `written=N`, and never runs when structured rows already produced items.

## Tests

- Thinking-first (`[thinking, text]`) leg messages match terminal markers and parse items in `telemetry-leg.ts` while shared `textOf` remains unchanged - `extensions/telemetry-leg-fields.test.ts` and `extensions/telemetry-leg-rounds.test.ts`
- `readTrackerPolicy` and `extractRunTickets` resolve overrides from subdirectories, handle case-insensitive `tracker: None` and unknown `tracker: jira`, extract only explicit binding slots matching repo tracker policy (`linear` multi-team without default-team allowlist, `github` same-repo, `none`, unconfigured), normalize bound Linear URLs via `trackerRefs`, and reject `MOD-025`/`PRC-019`/`GPT-6` in every slot (including explicit markers), `L13-36`, foreign `org/repo#4063`, `/pull/N` URLs, bare squash PRs `(ref #242) (#247)`, partial keywords `(refactor PRC-019)`, unmarked subject URLs, trailer-like subjects vs actual trailers, reserved `pr-247` and uncorroborated lowercase topic filenames (`2026-12-22-python-3-upgrade.md`), non-leading branch suffixes (`fix/TEAM-12-GPT-6`), and commit bodies - `extensions/lib/telemetry-branch.test.ts` and `extensions/telemetry-leg-trackers.test.ts`
- Finished-run seal uses `gitRun`, preserves live `branch --show-current` fallback in a branch-only seal without saved `record.branch`, excludes both backmerges and stale-base first-parent unrelated squash commits carrying explicit ticket markers, falls back to spec/branch when no run boundary resolves, and degrades cleanly when `HEAD:<spec>` or `git log` is absent - `src/bins/gauntlet-telemetry-seal.test.mjs` and `src/bins/gauntlet-performance-rollup.test.mjs`
- Thinking-first `gatekeep-pr` seals its own PR/ticket items and a follow-on `check-delivery` seals under `check-delivery` with conserved summed tokens and cost and zero overlap; queued input while streaming preserves prior spend; nested `check-delivery` terminal before parent `gatekeep-pr` settlement neither reassigns nor closes the PR leg; provisional follow-ups disambiguate canonical `final` (`ABC-52: final`) and `declined` (`gauntlet: stuck write declined\n#17: declined`), preserve keyless draft items on `shape-ticket` without reassigning from `gatekeep-pr`, and keep inherited skill + `items: []` on genuinely ambiguous settlements - `extensions/telemetry-leg-rounds.test.ts`
- `settlementItems` extracts valid items across bare `<ref>: <outcome>`, bulleted `- <ref>: <outcome>` with parenthetical detail, preserved `close failed (comment: permission denied)`, annotated PRs (`#42@abcd: merged (ref ABC-101)`, `#42@abcd: stuck - check: failed (ENG-17)`), bold/Markdown-linked refs including prose labels (`[ABC-201: title](url)` / `[PR #42](url)`) resolving to normalized tracker URLs, ref-first (`| ABC-201 | repaired ... |`) and outcome-before-ref (`| create | written: ABC-202 (...) |`, `| - | written: ABC-202 (...) |`) Markdown tables, and `gauntlet: done written=1` linked prose with a contextual second link (`[ABC-201](...) is filed; see [ABC-100](...) for context`) plus count-mismatch rejection, while ignoring headings, whole-row dividers, cleanup lines, and non-ticket parentheticals and never double-counting prose after canonical rows - `extensions/telemetry-leg-fields.test.ts`
- Committed `bin/` bundles match fresh `npm run build:bins` and existing settlement/CI contracts pass - `scripts/ci.mjs` (`npm test`) and `extensions/telemetry-settlement-contract.test.ts`

## Documentation impact

Evaluated against `documentation-impact.md` (`Docs touched:` candidates `doc/configuration.md`, `README.md`, and `doc/gate-contract.md` all dropped because skills still emit the unchanged canonical settlement contract and no CLI flags, rollup tables, settings keys, or terminal markers change):

- Feature / user-facing docs introduced: none
- Materially amended existing docs: CHANGELOG.md - deferred: release
- Derived / memory docs invalidated: none

## Out of scope

- Rewriting historical YAML records in `refs/telemetry/records` or reconciling billing invoices.
- Modifying skill prose (`skills/shape-ticket/`, `skills/gatekeep-pr/`, `skills/check-delivery/`) or adding new settings keys or telemetry YAML fields.
- Changing `src/bins/performance/costs.mjs` equal-split cost allocation or reclassifying valid unlinked PR records.
- Speculative fixes for empty `check-delivery` records whose sessions are absent from local transcripts.
