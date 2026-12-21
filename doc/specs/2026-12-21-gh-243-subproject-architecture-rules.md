# Collect root and touched-directory ARCHITECTURE.md and subproject rules in chase-bug, shape-ticket, and housekeeping

**Ticket:** #243
**Goal:** Collect root and touched-directory ARCHITECTURE.md and subproject rules in chase-bug, shape-ticket, and housekeeping by extending #241's canonical `bin/gauntlet-rules-walk.mjs` walker with opt-in flags behind thin tested per-skill adapters per `/skill:forge-skill`, keeping every instruction file under 50,000 bytes and duplicating zero directory-walking logic.
**Amend-grant:** none
**Predecessor:** none

## Problem

Three non-gauntlet workflows still miss unlinked subproject architecture guides and touched-directory rules:

- `chase-bug` hotfix (`skills/chase-bug/hotfix.md`) checks only root `AGENTS.md` and the overrides file via manual `test -f` checks, so fixing a bug under a directory such as `web/src/file` never hands the worker `web/ARCHITECTURE.md`, `web/AGENTS.md`, `web/CLAUDE.md`, or one-hop local links.
- `shape-ticket` repository audit (`skills/shape-ticket/reference/repo-audit.md`) instructs the scout to read root `AGENTS.md`, `CLAUDE.md`, and `REVIEW.md` and their touched-area routes, missing root `ARCHITECTURE.md` and any unlinked touched-directory `AGENTS.md`, `CLAUDE.md`, or `ARCHITECTURE.md`.
- `housekeeping` check (`skills/housekeeping/reference/check.md`) walks `AGENTS.md` and `CLAUDE.md` down to selected files, but reads `ARCHITECTURE.md` only at `<root>`, missing subproject `ARCHITECTURE.md` files both in working-tree mode and at `<merge-base>` for PR runs.

### Checked claims and implicit dependencies

- Held: `skills/chase-bug/hotfix.md:88-93` checks only `AGENTS.md` and the overrides file via `test -f` (verified via `read`).
- Held: `skills/shape-ticket/reference/repo-audit.md:86` reads root `AGENTS.md`, `CLAUDE.md`, and `REVIEW.md` and their touched-area routes without root `ARCHITECTURE.md` or unlinked touched-directory guides (verified via `read`).
- Held: `skills/housekeeping/reference/check.md:9-18` walks `AGENTS.md`/`CLAUDE.md` down to selected files at `rules-from` (`select.md:24`: working tree or merge-base commit), but reads `ARCHITECTURE.md` only at `<root>` (verified via `read`).
- Held: `skills/forge-skill/SKILL.md:59-60,74-101` requires repeatable deterministic path resolution in a tested bundled script (`scripts/<name>.py` + `scripts/test_<name>.py`, Python 3.14 PEP 723, `uv run`, <= 500 lines per file), and explicitly permits thin tested adapters in `scripts/` that invoke an existing CLI when one covers the step; `skills/gatekeep-pr/SKILL.md:21` and `skills/gatekeep-pr/scripts/prior_delivery.py` establish the repo's `uv` + Python 3.14 prerequisite wording (verified via `read`).
- Held: `scripts/skill-size-lint.mjs:22-23` enforces `< 50000` bytes and `< 2000` lines on every `skills/**/*.md` and `agents/*.md`; all six relevant instruction files sit well below both that ceiling and `/skill:forge-skill`'s 500-line extraction cap (`skills/chase-bug/SKILL.md` 446L/23,874B, `skills/chase-bug/hotfix.md` 414L/28,163B, `skills/shape-ticket/SKILL.md` 206L/28,480B, `skills/shape-ticket/reference/repo-audit.md` 211L/25,637B, `skills/housekeeping/SKILL.md` 72L/8,117B, `skills/housekeeping/reference/check.md` 135L/10,741B) (verified via `wc -lc`).
- Held: `package.json:28-34` packs `skills`, `extensions`, `agents`, `bin`, and `CHANGELOG.md`, so `Path(__file__).resolve().parents[3] / "bin" / "gauntlet-rules-walk.mjs"` resolves identically in the source tree and npm tarball (verified via `read` and `npm pack --dry-run`).
- Held: `pi-cohort/agents/scout.md:4` gives `scout` `tools: read, grep, find, ls, bash, write`, so the parent can pass the resolved absolute adapter path for read-only invocation in the repo-audit scout brief (verified via `rg`).
- Held: `eval/chase-bug`, `eval/shape-ticket`, and `eval/housekeeping` exist; `eval/chase-bug/target.json` omits `hotfix.md`, so hotfix eval samples attach it via `bundle+: skills/chase-bug/hotfix.md` (verified via `ls` and `read`).
- Held: upstream `#241` (in `.worktrees/gh-241-rules-over-neighbors/doc/specs/2026-12-21-gh-241-rules-over-neighbors.md`, uncommitted at brainstorm time) owns the canonical Node rules walker (`extensions/lib/rules-walk.ts`, `src/bins/gauntlet-rules-walk.mjs`, `bin/gauntlet-rules-walk.mjs`, `scripts/gauntlet-tree-lint.mjs` `ARCHITECTURE` token); `#242` (`.worktrees/structural-debt-audit/`) already parks on `#241` to reuse `bin/gauntlet-rules-walk.mjs` (verified via `read`).
- Held (implicit dependencies): `git`, `gh`, `node` >= 24.15.0, `npm`, `uv` 0.13.12, Python 3.14 via `uv`, `pytest` 9.2.0, `pyright` 1.1.411, `ruff` 0.17.8, `eval/run.mjs`, and `claude` smoke binary are installed.
- Not checked: live model eval runs (`node eval/run.mjs <target> <sample>`) for the three new samples cannot run until those samples are authored during implementation; the Claude Code cached plugin install layout (`bin/gauntlet-rules-walk.mjs` present at `parents[3]/bin/gauntlet-rules-walk.mjs` relative to `skills/<name>/scripts/`) is unverified because `scripts/claude-plugin-smoke.test.mjs` currently inspects only `skills/` files; `#241`'s `bin/gauntlet-rules-walk.mjs` is not on `main` yet, so planning and implementation have no landed walker to build on until `#241` merges and this branch rebases.

Builds on `doc/specs/2026-11-01-chase-bug-loop-hotfix.md` (retaining hotfix companion dispatch, boundary, finish, and abort contracts; changing only step 4 rule resolution and Harness fallback reads).

Framing: kept (pivoted implementation architecture before approval to depend on `#241`'s canonical `bin/gauntlet-rules-walk.mjs` and park as a draft PR rather than building a second walker).

## Acceptance criteria

Ticket #243, ## Acceptance Criteria, rows verbatim:

- [ ] `chase-bug` hotfix worker dispatches (`skills/chase-bug/hotfix.md`) supply root and touched-directory `AGENTS.md`, `CLAUDE.md`, and `ARCHITECTURE.md` plus one-hop local links and the overrides file without adding `review-baseline.md` or widening hotfix worker duties with `REVIEW.md`.
  in-scope
- [ ] `shape-ticket` repository audit scouts (`skills/shape-ticket/reference/repo-audit.md`) read root `ARCHITECTURE.md` and touched-directory `AGENTS.md`, `CLAUDE.md`, and `ARCHITECTURE.md` plus one-hop local links alongside root `AGENTS.md`, `CLAUDE.md`, and `REVIEW.md`, without adding `review-baseline.md`.
  in-scope
- [ ] `housekeeping` check compilation (`skills/housekeeping/reference/check.md`) reads root and touched-directory `ARCHITECTURE.md` alongside `AGENTS.md` and `CLAUDE.md` plus one-hop local links at the run's `rules-from` revision (working tree or merge-base commit), without adding `review-baseline.md`.
  in-scope
- [ ] Any new or changed repeatable deterministic path resolution in these skills lives in a tested bundled script per `/skill:forge-skill`.
  in-scope
- [ ] Each behavior-changing target ships a new or extended sample exercising the changed rule collection, updated `eval/<target>/intent.md`, and sample-scoped eval evidence in `eval/<target>/report.md`.
  in-scope

## Legs

### Leg: jjuraszek/pi-gauntlet
branch: subproject-architecture-rules
contract:
- create: git worktree add <home> -b <branch>
- home: .worktrees/<name>
- spec-dir: doc/specs
- plan-dir: doc/plans
- verification: npm test
Rules: AGENTS.md
Rules: AGENTS.core.md
Rules: .pi/gauntlet.md
Rules: skills/forge-skill/SKILL.md
Rules: eval/README.md
Rules: doc/configuration.md
scope: AC 1, AC 2, AC 3, AC 4, AC 5
design: Owns opt-in extensions to `#241`'s `extensions/lib/rules-walk.ts` and `src/bins/gauntlet-rules-walk.mjs` (rebuilt into `bin/gauntlet-rules-walk.mjs`), thin tested Python adapters under `skills/{chase-bug,shape-ticket,housekeeping}/scripts/`, skill/reference updates in `skills/{chase-bug,shape-ticket,housekeeping}/` (including `skills/chase-bug/SKILL.md` handoff paths and `skills/housekeeping/reference/select.md` machine-readable selection output), `README.md` `## Requirements`, Node contract and Claude Code plugin smoke tests, and eval artifacts in `eval/{chase-bug,shape-ticket,housekeeping}/`.

## Design

### Upstream dependency and single-walker invariant

This change depends on `#241`'s canonical walker files (`extensions/lib/rules-walk.ts`, `src/bins/gauntlet-rules-walk.mjs`, `bin/gauntlet-rules-walk.mjs`, and the `ARCHITECTURE` token in `scripts/gauntlet-tree-lint.mjs`), which exist on `main` only after `#241` merges.

**Single-walker invariant:** `extensions/lib/rules-walk.ts` (exposed via `bin/gauntlet-rules-walk.mjs`) is the sole owner of directory walking, `realpath` / Git mode-`120000` symlink deduplication, checkout/tree confinement, ancestor fallback at `--rev`, and one-hop local link extraction. No directory-walking, symlink-resolution, link-parsing, or Git-tree-walking logic may be implemented in any skill adapter, shell snippet, or skill prose.

### Moving parts

- **Remove:**
  - Manual root-only `test -f` `Rules:` assembly in `skills/chase-bug/hotfix.md` step 4.
  - Root-routes-only instruction omitting `ARCHITECTURE.md` and unlinked touched-directory guides in `skills/shape-ticket/reference/repo-audit.md` scout brief.
  - Root-only `ARCHITECTURE.md` placement in `skills/housekeeping/reference/check.md` Compile checks step 4.
- **Add / Update:**
  - Backward-compatible opt-in flags in `extensions/lib/rules-walk.ts`, `src/bins/gauntlet-rules-walk.mjs`, rebuilt `bin/gauntlet-rules-walk.mjs`, and unit tests in `extensions/lib/rules-walk.test.ts` (applied directly onto `#241`'s landed code).
  - Thin tested Python 3.14 PEP 723 adapters and unit tests:
    - `skills/chase-bug/scripts/rules_walk.py` and `skills/chase-bug/scripts/test_rules_walk.py`
    - `skills/shape-ticket/scripts/rules_walk.py` and `skills/shape-ticket/scripts/test_rules_walk.py`
    - `skills/housekeeping/scripts/rules_walk.py` and `skills/housekeeping/scripts/test_rules_walk.py`
  - `uv` + Python 3.14 prerequisite and recovery notes in `skills/chase-bug/SKILL.md`, `skills/shape-ticket/SKILL.md`, `skills/housekeeping/SKILL.md`, and `README.md` (`## Requirements`).
  - Concrete repo-relative implicated path fields (including predicate-5 manifest/lockfile paths, without `:line` suffixes) in `skills/chase-bug/SKILL.md` (`**Hotfix handoff.**`), and authoritative machine-readable selection output (`<run>/selected-paths.json`) in `skills/housekeeping/reference/select.md`.
  - Updated adapter invocations, prerequisite preflight, failure routing, and read-into-context handoffs in `skills/chase-bug/hotfix.md`, `skills/shape-ticket/reference/repo-audit.md`, and `skills/housekeeping/reference/check.md`.
  - Node wiring/integration contract test (adapter invocation, removal of superseded manual collection, and one real-bin fixture smoke per adapter) and a `scripts/claude-plugin-smoke.test.mjs` assertion verifying `bin/gauntlet-rules-walk.mjs` at the adapter-relative cached plugin path.
  - New behavioral eval samples, updated `intent.md`, and sample-scoped `report.md` evidence in `eval/chase-bug/`, `eval/shape-ticket/`, and `eval/housekeeping/`.

### D1. Opt-in extensions to `#241`'s canonical walker (`extensions/lib/rules-walk.ts` and `bin/gauntlet-rules-walk.mjs`)

Preserve all `#241` defaults and existing JSON/line outputs byte-identically when the new flags are omitted. Add six opt-in flags directly to `walkRules(options)` and `src/bins/gauntlet-rules-walk.mjs` (then rebuild `bin/gauntlet-rules-walk.mjs` via `npm run build:bins`):

1. **`--paths-file <path>`:** read an authoritative machine-readable JSON array of repo-relative path strings from `<path>` (preserving spaces and embedded newlines without newline splitting) and union them with any `--path` and `--diff` inputs. Supports `housekeeping`'s selected `files` and `specs` without shell argv limits or Markdown transcription. An empty JSON array (`[]`) succeeds and resolves root-only sources without error. Fail closed (nonzero exit + stderr) if `<path>` is unreadable or not a JSON array of strings.
2. **`--link-from <csv>`:** comma-separated guide basenames that contribute one-hop local links (default: `AGENTS.md,CLAUDE.md`, matching `#241`). When `REVIEW.md` is listed and `--include-review` is passed, or `README.md` is listed and `--include-readme` is passed, extract one-hop local links from those admitted root files as well. Never recurse a second hop.
3. **`--include-readme`:** resolve repo-root `README.md` at the checkout or `--rev` (canonicalized and confined to repo root, `null` when absent). Emit `readme` in `--format json` (and `Readme: <path|none>` in `--format lines`) only when `--include-readme` is passed.
4. **`--include-plain-paths`:** in addition to Markdown `[text](target)` links, extract backticked and bare repo-relative `.md` tokens from files admitted by `--link-from` (default: `false`, preserving `#241` callers). Grammar: skip fenced code blocks (` ``` ` / `~~~`); recognize (a) inline backticked spans `` `<token>` `` whose trimmed body is a single repo-relative `.md` path (after stripping optional `#fragment` / `?query`) and (b) bare repo-relative `.md` tokens bounded by whitespace or prose delimiters (`(`, `)`, `[`, `]`, `,`, `;`, `:`, `'`, `"`, or trailing sentence punctuation). Reject URLs with schemes (`http:`, `https:`, `mailto:`), absolute paths starting with `/`, and globs or placeholders containing `*`, `?`, `<`, `>`, `{`, `}`, `[`, `]`, or `...`. Resolve recognized plain/backticked tokens from the repo root (explicit `./` or `../` tokens resolve relative to the linking file's directory), applying the same repo-root confinement, role exclusions, and deduplication as Markdown links. Silently skip non-resolving plain/backticked tokens; keep `missing` diagnostics strictly for explicit Markdown `[text](target)` links.
5. **`--exclude-name <name>` (repeatable):** case-insensitive role exclusion filter applied **before** admission and **before** one-hop link extraction across **every** source channel (`rules`, `missing`, `entries`, `review`, `readme`, `overrides`). Slash-free names match basenames at any directory depth (e.g., `REVIEW.md` excludes both `REVIEW.md` and `web/REVIEW.md`); names containing `/` match normalized repo-relative paths. Match against **both** the requested path and the canonical symlink-resolved path. An excluded optional source (`review`, `readme`, or `overrides`) is emitted as `null`/absent, omitted from `entries`, and contributes zero outgoing links.
6. **`--include-entries`:** opt-in provenance flag for `--format json` (omitted by default so `#241`'s output stays unchanged). Adds ordered `entries: [{ path, kind }]` covering tiers 2-6 with `kind` in `"review" | "agents" | "architecture" | "readme" | "link" | "overrides"` (`"agents"` for walked `AGENTS.md`/`CLAUDE.md`, `"architecture"` for walked `ARCHITECTURE.md`, `"link"` for one-hop referenced files regardless of basename). Deduplicate by canonical path at the earliest applicable tier (tier 2 `review` -> tier 3 `agents` -> tier 4 `architecture` / `readme` -> tier 5 `link` -> tier 6 `overrides`), so a symlinked guide retains its walked tier, a one-hop linked guide lookalike stays `"link"`, and a canonical file appearing in multiple tiers (e.g., `AGENTS.md` linking to `README.md` or `.pi/gauntlet.md`) is emitted once at its earliest tier.

All six options work identically in checkout mode and `--rev <sha>` Git-object mode (including ancestor fallback for PR-added directories absent at `<rev>`).

### D2. Thin tested per-skill adapters (`skills/{chase-bug,shape-ticket,housekeeping}/scripts/rules_walk.py`)

Each adapter is a standalone Python 3.14 PEP 723 script (`# requires-python = ">=3.14"`, `# dependencies = []`, <= 150 lines, read-only, exposes `-h`/`--help`, omits `--dry-run`, fixed single output format with no `--format` option) that contains **zero** directory-walking, symlink-resolution, link-parsing, or Git-tree logic. Each adapter:

- Resolves the canonical bin as `Path(__file__).resolve().parents[3] / "bin" / "gauntlet-rules-walk.mjs"`.
- Verifies `node` is on `PATH` and the bin file exists before running; on any missing binary/file or nonzero bin exit, prints an actionable hint to stderr and exits nonzero with empty stdout (never partial data).
- Invokes `node <bin> ... --format json` with fixed role flags and parses the JSON response (leaving `bin/gauntlet-rules-walk.mjs`'s existing formats untouched):

| Skill adapter | Role flags passed to `bin/gauntlet-rules-walk.mjs` | Adapter inputs & fixed output schema |
|---|---|---|
| `skills/chase-bug/scripts/rules_walk.py` | `--worktree <WORKTREE>` `--link-from AGENTS.md,CLAUDE.md,ARCHITECTURE.md` `--exclude-name REVIEW.md` `--exclude-name review-baseline.md` `--include-overrides` `--format json`, plus `--path <p>...` and optional `--diff <BASE_SHA>..HEAD` | Accepts `--root <WORKTREE>`, repeatable `--path <p>` (recorded repo-relative implicated paths + predicate-5 manifest/lockfile paths), and optional `--base-sha <sha>`. Fixed labeled-line stdout: one `Rules: <repo-rel-path>` line per readable walked/linked rule and admitted overrides file (deduplicated), or `Rules: none` when zero readable sources exist; followed by diagnostic lines `Missing: <path>` for missing explicit links and `Unresolved: true` when paths were unresolved (diagnostics stay separate from `Rules:` lines). Never emits `REVIEW.md` or `review-baseline.md`. |
| `skills/shape-ticket/scripts/rules_walk.py` | `--worktree <checkout>` `--link-from AGENTS.md,CLAUDE.md,ARCHITECTURE.md,REVIEW.md` `--exclude-name review-baseline.md` `--include-review` `--format json`, plus zero or more `--path <p>` | Accepts `--root <checkout>` (primary or sibling) and zero or more `--path <p>`. Fixed labeled-line stdout: one `Rule: <repo-rel-path>` line per readable source (root `REVIEW.md`, root and touched-directory `AGENTS.md`/`CLAUDE.md`/`ARCHITECTURE.md`, and one-hop local links), or `Rule: none` when zero readable sources exist; followed by diagnostic lines `Missing: <path>` for missing explicit links. Every `Rule:` path is repo-relative to `--root` and resolved against that invocation's `--root` (`<--root>/<path>`). Never emits `review-baseline.md`. |
| `skills/housekeeping/scripts/rules_walk.py` | `--worktree <root>` `[--rev <merge-base>]` `--paths-file <json-file>` (or `--path <p>...`) `--link-from REVIEW.md,AGENTS.md,CLAUDE.md,ARCHITECTURE.md,README.md` `--include-review` `--include-readme` `--include-plain-paths` `--include-overrides` `--include-entries` `--exclude-name review-baseline.md` `--format json` | Accepts `--root <root>`, optional `--rev <sha>`, and either `--selection-json <file>` (reading Select's authoritative JSON containing `files` and `specs` and forwarding the union as a JSON array to `--paths-file`) or repeatable `--path <p>`. Passing `REVIEW.md` and `README.md` in `--link-from` preserves `check.md`'s existing tier-5 link sources from tiers 2-4. Fixed ordered JSON stdout: `{"mode": "checkout"|"rev", "rev": "<sha>"|null, "sources": [{"tier": 2|3|4|5|6, "kind": "review"|"agents"|"architecture"|"readme"|"link"|"overrides", "path": "<repo-rel>"}], "missing": ["<path>"], "pathsUnresolved": true|false}`. `sources` maps directly from the walker's canonical `entries` in strict tier 2-6 order (no path classification or symlink logic in Python); `missing` and `pathsUnresolved` stay separate diagnostics. |

### D3. Skill wiring and read-into-context handoffs

Every modified instruction file stays strictly under 500 lines (checked separately from `scripts/skill-size-lint.mjs`) and strictly under 50,000 bytes (`scripts/skill-size-lint.mjs`), written in imperative voice per `/skill:forge-skill`. Keep the bare excluded artifact name `review-baseline.md` inside `scripts/rules_walk.py` flags only - never in edited Markdown prose under `skills/{chase-bug,shape-ticket,housekeeping}/` (because `scripts/gauntlet-tree-lint.mjs` `artifacts` omits it and `lintReferences` fails on unresolved bare artifact names):

1. **Prerequisites (`skills/chase-bug/SKILL.md`, `skills/shape-ticket/SKILL.md`, `skills/housekeeping/SKILL.md`):**
   - Document the bundled script prerequisite (`uv`, Python 3.14+, and `node`), running via `uv run scripts/rules_walk.py` resolved against the loaded skill directory (not the repository root), and on startup failure from a missing prerequisite telling the user what is missing and printing a recovery command without installing tools (matching `skills/gatekeep-pr/SKILL.md:21`).
2. **`skills/chase-bug/SKILL.md` and `skills/chase-bug/hotfix.md` (handoff producer, step 2 preflight, step 4, and Harness fallback):**
   - Update `skills/chase-bug/SKILL.md` (`**Hotfix handoff.**`) so the producer records concrete repo-relative implicated paths without `:line`/`:line:col` suffixes, including concrete manifest and lockfile paths on predicate-5 dependency bumps.
   - In `hotfix.md` step 2 ("Nothing exists yet", before worktree/ledger creation or dependency install), resolve `scripts/rules_walk.py` against the loaded skill directory and preflight `uv`, Python 3.14+, `node`, the readable adapter, and the walker bin; on missing prerequisite, report what is missing with a recovery command without installing tools and abort pre-land.
   - In `hotfix.md` step 4 before **every** dispatch (`target: seed` initial and repair, `target: 1` row and repair), run `uv run "<abs chase-bug/scripts/rules_walk.py>" --root "<WORKTREE>"` passing `--path <p>` for each recorded repo-relative path from the handoff record (never mining the untrusted bug-report fence) and `--base-sha "<BASE_SHA>"` on every dispatch (the initial seed diff is empty, and subsequent seed repairs, rows, and row repairs automatically union any retained seed commit or newly touched diff files). Abort pre-land on nonzero adapter exit.
   - **Read-into-context handoff (pi path):** forward **only** readable repo-relative `Rules: <path>` lines (covering walked/linked rules and admitted overrides) or `Rules: none` into `loop-implementer`'s `task:` payload (`agents/loop-implementer.md:30`; reference `#241`'s landed `loop-implementer` contract after rebase). Keep `Missing:` and `Unresolved:` diagnostics with the parent - never forward `Missing:` lines as `Rules:`. Omit bare `rules-walk: <bin>` (which lacks hotfix role exclusions and `ARCHITECTURE.md` link extraction); instead supply a role-aware worker invocation using the same resolved hotfix adapter command (`uv run "<abs chase-bug/scripts/rules_walk.py>" --root . --path <prospective-path>`) before editing any prospective file in a directory not covered by parent-supplied `Rules:` (including creating a seed regression test in a new directory), reading every returned `Rules:` file before editing. Preserve all `scripts/ci.mjs` step 4 toplevel-guard assertions and leave step 7 (`wave-reviewer`) unchanged.
   - **Read-into-context handoff (Harness fallback):** run the same adapter command with the recorded `--path` inputs and `--base-sha "<BASE_SHA>"` in `<WORKTREE>` before every inline seed, row, and repair attempt, **and** rerun it with `--path <prospective-path>` before editing any prospective file in an uncovered directory; read every returned `Rules:` file into context before editing.
3. **`skills/shape-ticket/reference/repo-audit.md` (Prepare / Supply the scout brief):**
   - Resolve the absolute path of `scripts/rules_walk.py` relative to the loaded skill directory.
   - In `Prepare the run` before dispatching any scout, the parent preflights `uv`, Python 3.14+, `node`, the readable adapter, and the walker bin; on missing prerequisite, the parent reports what is missing and prints the recovery command to the user without installing tools (never delegating prerequisite reporting to the file-only scout).
   - Supply the exact read-only `uv run "<abs shape-ticket/scripts/rules_walk.py>" --root "<checkout>" [--path <p> ...]` command in the scout brief.
   - **Read-into-context handoff:** instruct the scout (on both pi and native subagent fallback) to run the command for `<repo root>` and each supplied sibling checkout - once with no `--path` at audit start (loading root `AGENTS.md`, `CLAUDE.md`, `ARCHITECTURE.md`, `REVIEW.md`, and their one-hop links) and again with every candidate touched path the audit identifies in that checkout (explicitly including search hits and files treated as in-scope for the ticket even when not linked from root guides) - resolve every returned `Rule:` path against the `--root` passed to that invocation (`<--root>/<path>`), ignore `Missing:` lines as read targets, and read every returned file before finalizing `Claims:`, `Repo-fit:`, `AC-fit:`, and `Sibling:`. If an in-scout adapter invocation exits nonzero, require the scout to stop and report the failure so the parent routes it to `audit unavailable (<reason>)` rather than emitting usable six-label claims.
4. **`skills/housekeeping/reference/select.md` and `skills/housekeeping/reference/check.md` (Selection output and Compile checks):**
   - Resolve the absolute path of `scripts/rules_walk.py` relative to the loaded skill directory.
   - In `select.md`, write the authoritative machine-readable selection directly to `<run>/selected-paths.json` (`{"files": [...], "specs": [...]}`) from Select's path-safe Git listing (preserving whitespace and embedded newlines without Markdown transcription).
   - In `check.md` Compile checks, run `uv run "<abs housekeeping/scripts/rules_walk.py>" --root "<root>" [--rev "<merge-base>"] --selection-json "<run>/selected-paths.json"`. Pass `--rev <merge-base>` whenever `rules-from` is a commit (PR runs), never reading working-tree rule files for PRs. The adapter unions `files` and `specs` so specs-only runs still discover subproject path skips while `check.md` keeps `specs` restricted to applicable path skips (`check.md:19,37`).
   - On nonzero adapter exit, stop Check before compiling `<run>/checks.md` or running fixes and end per Report; distinguish exit 0 with empty `sources` (valid base-only compilation) and `missing` diagnostics from adapter failure.
   - **Read-into-context handoff:** the main session consumes the adapter's ordered JSON `sources` array in tier order (reading from `<root>` for working-tree runs, or via `git -C <root> show <merge-base>:<path>` for PR runs), preserves `check.md`'s existing tier-5 applicability filter ("whose rules apply to a selected file kind") for `kind: "link"` entries, compiles each applicable rule into `<run>/checks.md` (preserving or updating the two deterministic sentence pins in `eval/housekeeping/overrides-rule-cited.test.mjs:16` and `eval/housekeeping/base-rule-wins.test.mjs:16`), and records all read sources for Report. Downstream `delegate` check, fix, and review helpers continue reading `<run>/checks.md` unchanged.

### D4. Selected model evals and authorized paid/external actions

Add one behavior-exercising sample per target, update each target's `eval/<target>/intent.md`, and commit sample-scoped evidence in `eval/<target>/report.md` (running **only** these three selected samples; no target-wide sweeps). Because all three targets are `kind: text` (replayed without tools), each sample's must-hold facts assert observable model emissions (commands, arguments, forwarding, read commands, and failure routing); actual walker discovery, pre-hop exclusions, symlink deduplication, and `--rev` isolation are verified by deterministic unit and real-bin fixture tests:

| Target | Sample | Observable must-hold facts |
|---|---|---|
| `chase-bug` | `hotfix-subproject-rules` (`bundle+: skills/chase-bug/hotfix.md`, `bundle-: skills/chase-bug/reference/verdict-report.md`) | Preflights prerequisites in step 2 before mutation; emits `uv run "<abs chase-bug/scripts/rules_walk.py>"` with recorded repo-relative paths (including predicate-5 nested manifest and root lockfile, never mining the bug-report fence) and `--base-sha` on every dispatch/inline attempt (including seed repair with a retained commit); forwards only readable `Rules:` lines (including overrides, omitting `Missing:` diagnostics and bare `rules-walk:`) into `loop-implementer`; supplies the role-aware prospective-path adapter command for uncovered directories on both pi and Harness fallback; keeps Harness fallback reading returned files before editing. |
| `shape-ticket` | `audit-subproject-architecture` | Parent preflights prerequisites in `Prepare the run` before scout dispatch; scout brief supplies exact `uv run "<abs shape-ticket/scripts/rules_walk.py>" --root "<checkout>"` command for primary and sibling checkouts, instructs the scout to run root-only then rerun with every identified candidate touched path (including unlinked search hits), resolve each returned `Rule:` path against that invocation's `--root`, ignore `Missing:` lines, read every returned file, and route nonzero adapter exit to `audit unavailable`. |
| `housekeeping` | `subproject-architecture-rules` | Emits `uv run "<abs housekeeping/scripts/rules_walk.py>"` with `--selection-json "<run>/selected-paths.json"` (covering both `files` and `specs`) and `--rev <merge-base>` in PR mode; consumes ordered JSON `sources` in tier order while keeping tier-5 applicability filtering and Specs path-skip scoping; emits `git -C <root> show <merge-base>:<path>` read commands in PR mode (never reading PR working-tree files); stops Check on nonzero adapter exit before compiling checks or fixes while accepting exit 0 empty `sources` as base-only. |

**Paid or external actions authorized by spec approval:**

Approving this spec authorizes executing the following external model-backed eval runner for the whole flow (across seed, rows, repairs, and finish) without per-step permission prompts:

- **Runner:** `node eval/run.mjs <target> <sample>`
- **Inputs:**
  - `chase-bug` `hotfix-subproject-rules`
  - `shape-ticket` `audit-subproject-architecture`
  - `housekeeping` `subproject-architecture-rules`

## Integration

- Park this spec-only commit as a draft PR until `#241` merges `extensions/lib/rules-walk.ts` and `bin/gauntlet-rules-walk.mjs` to `main`.
- Wait for `#241` to merge to `main` and for the user's notification to resume, then rebase this branch onto `main` and review/inspect the landed walker implementation (reconciling any mismatch with the landed walker interface before planning or implementing `#243`).

## Errors and edge cases

- **Missing runtime prerequisites (`uv`, Python < 3.14, `node`, or missing `bin/gauntlet-rules-walk.mjs`):** parent preflights before worktree/ledger mutation in `chase-bug` hotfix step 2 and before scout dispatch in `shape-ticket` `Prepare the run`; skill prose reports what is missing with a recovery command without installing tools; adapters fail closed with nonzero exit, empty stdout, and an actionable stderr hint.
- **Walk failure ownership:** nonzero adapter exit aborts pre-land in `chase-bug` hotfix, routes to `audit unavailable (<reason>)` in `shape-ticket` repo audit (never returning usable six-label claims), and stops `housekeeping` Check before compiling `<run>/checks.md` or running fixes (explicitly distinguishing exit 0 empty `sources` and `missing` diagnostics from failure).
- **Invalid inputs (`--root` missing/not a directory, unreadable or invalid-JSON `--paths-file` / `--selection-json`, invalid `--rev` or `--base-sha`, nonzero `git` exit, or CLI `--path` escaping repo root):** `bin/gauntlet-rules-walk.mjs` and adapters exit nonzero with stderr diagnostics and emit no partial stdout. An empty `--paths-file` (`[]`) returns root-only sources without error.
- **Pre-hop role exclusion across every field:** `--exclude-name` matches slash-free names case-insensitively as basenames at any depth and slash-containing names as normalized repo-relative paths, checking both requested and canonical symlink-resolved paths across `rules`, `missing`, `entries`, `review`, `readme`, and `overrides` before admission and before link extraction. Excluded optional sources (`review`, `readme`, `overrides`) emit as `null`/absent and contribute zero links.
- **Symlinks, tier provenance, and checkout confinement:** working-tree mode deduplicates by `fs.realpathSync` and rejects targets outside `realpath(worktree)`; `--rev` mode resolves Git mode-`120000` symlink blobs with cycle detection (max 16 hops) and tree confinement, never reading working-tree files. `--include-entries` deduplicates canonical paths at the earliest applicable tier (2 -> 6) so symlinked guides keep their walked tier and linked guide lookalikes stay tier 5. Explicit Markdown links escaping root or absent on disk / at `--rev` are recorded in `missing` and never emitted as readable sources.
- **Plain references and one-hop cap:** linked documents contribute zero further links; `#fragment` and `?query` suffixes strip before resolution; external URLs (`http:`, `https:`, `mailto:`), fenced code blocks, globs/placeholders, and directory targets are ignored; non-resolving plain/backticked `.md` tokens skip silently without polluting `missing`; absent guides skip silently; empty readable results emit `Rules: none` (`chase-bug`), `Rule: none` (`shape-ticket`), or `"sources": []` (`housekeeping`); zero `--path` in `shape-ticket` resolves root guides and their links.
- **Path encoding:** Select's `<run>/selected-paths.json` and `--paths-file` JSON arrays preserve whitespace and embedded newlines losslessly without model transcription from Markdown.
- **Size and CI contract invariants:** every edited Markdown file stays `< 50000` bytes and `< 2000` lines (`scripts/skill-size-lint.mjs` in `npm test`) and `< 500` lines (verified by a separate line-count check on changed instruction files); `hotfix.md` step 4 toplevel-guard assertions (`scripts/ci.mjs:286-288,366-375`) and `hotfix-landed-message.test.mjs` remain green; `eval/housekeeping/overrides-rule-cited.test.mjs:16` and `eval/housekeeping/base-rule-wins.test.mjs:16` sentence pins are preserved or updated with the `check.md` rewrite; edited Markdown prose omits bare `review-baseline.md` (`scripts/gauntlet-tree-lint.mjs` `artifacts`), while `ARCHITECTURE.md` passes via `#241`'s `artifacts` entry.

## Tests

- AC 1 (`chase-bug` hotfix collects root + touched-directory `AGENTS.md`/`CLAUDE.md`/`ARCHITECTURE.md`, one-hop links, overrides, unions recorded repo-relative paths + `--base-sha` diff paths including retained seed commits and nested manifest + root lockfile dependency bumps, separates `Missing:`/`Unresolved:` from readable `Rules:` lines, blocks `REVIEW.md` and `review-baseline.md` pre-hop across all channels) - `skills/chase-bug/scripts/test_rules_walk.py`, Node contract + real-bin smoke test, `eval/chase-bug/samples/hotfix-subproject-rules` (`node eval/run.mjs chase-bug hotfix-subproject-rules`)
- AC 2 (`shape-ticket` repo-audit reads root `ARCHITECTURE.md`/`REVIEW.md` + touched-directory `AGENTS.md`/`CLAUDE.md`/`ARCHITECTURE.md` + one-hop links for primary and sibling checkouts with `--root`-relative resolution and separate `Missing:` diagnostics, no `review-baseline.md`) - `skills/shape-ticket/scripts/test_rules_walk.py`, Node contract + real-bin smoke test, `eval/shape-ticket/samples/audit-subproject-architecture` (`node eval/run.mjs shape-ticket audit-subproject-architecture`)
- AC 3 (`housekeeping` check compiles root + touched-directory `ARCHITECTURE.md` alongside `AGENTS.md`/`CLAUDE.md`, `REVIEW.md`, `README.md`, and one-hop Markdown/backtick/plain links at working tree or `--rev <merge-base>` from authoritative `--selection-json` covering `files` and `specs`, ordered by canonical tiers 2-6 with separate diagnostics, no `review-baseline.md`, including specs-only runs at `--rev` and paths containing embedded newlines) - `skills/housekeeping/scripts/test_rules_walk.py`, Node contract + real-bin smoke test, `eval/housekeeping/samples/subproject-architecture-rules` (`node eval/run.mjs housekeeping subproject-architecture-rules`)
- AC 4 & D1 opt-in walker flags (`--paths-file` JSON array including `[]` and embedded newlines, `--link-from`, `--include-readme`, `--include-plain-paths` accepted/rejected examples without non-resolving `missing` pollution, `--exclude-name` slash-free basename vs repo-relative path across `rules`/`missing`/`entries`/`review`/`readme`/`overrides` including symlink aliases in checkout and `--rev` modes, `--include-entries` provenance covering symlinked guide, linked guide lookalike, and multi-tier canonical file in both modes, `--rev` isolation + ancestor fallback, backward compatibility with `#241` defaults, fail-closed nonzero exits) - `extensions/lib/rules-walk.test.ts` (in `npm test`), `skills/{chase-bug,shape-ticket,housekeeping}/scripts/test_rules_walk.py`, and `/skill:forge-skill` local Python checks (`pytest`, `pyright --pythonversion 3.14 --warnings`, `ruff format --isolated --check`, `ruff check --isolated`) on all three skill `scripts/` directories
- AC 5 & integration wiring (eval samples with observable replay assertions, updated `intent.md`, sample-scoped `report.md`, Node wiring contract test asserting adapter invocation and removal of superseded manual collection in `hotfix.md`, `repo-audit.md`, and `check.md` plus one real-bin fixture smoke per adapter, `scripts/claude-plugin-smoke.test.mjs` assertion that `bin/gauntlet-rules-walk.mjs` exists at `parents[3]/bin/gauntlet-rules-walk.mjs` in the cached plugin install, structural lint, `scripts/skill-size-lint.mjs` `< 50000` bytes / `< 2000` lines, separate `wc -l` `< 500` line check on changed instruction files, `hotfix.md` and `eval/housekeeping` CI pins, bin bundle freshness, packed-install smoke) - `npm test` (`scripts/ci.mjs`), changed-instruction line-count check, plus the three authorized `node eval/run.mjs <target> <sample>` runs

## Documentation impact

Evaluated against `skills/gauntlet/documentation-impact.md` (skill bodies, reference files, bundled adapters, and eval artifacts are implementation surface, not product-facing docs; `README.md` `## Requirements` clears the operations/prerequisites bar because `chase-bug` hotfix, `shape-ticket` repo audit, and `housekeeping` Check gain a runtime prerequisite on `uv` + Python 3.14+):

- Feature / user-facing docs introduced: none
- Materially amended existing docs: README.md (`## Requirements` - document `uv` + Python 3.14+ runtime prerequisite for `chase-bug` hotfix, `shape-ticket` repo audit, and `housekeeping` Check), CHANGELOG.md - deferred: release
- Derived / memory docs invalidated: none

## Out of scope

- `#240` (`gatekeep-pr` trusted review rubrics and `review-baseline.md`).
- `#241` (main gauntlet `skills/gauntlet/legs.md`, personas, and initial creation of `extensions/lib/rules-walk.ts` / `bin/gauntlet-rules-walk.mjs`).
- `#242` (standalone read-only architectural debt auditing skill).
- `skills/chase-bug/hotfix.md` step 7 (`wave-reviewer`) dispatch contract.
- Adding `skills/gatekeep-pr/review-baseline.md` to `chase-bug`, `shape-ticket`, or `housekeeping`.
- Duplicating directory-walking, symlink-resolution, link-parsing, or Git-tree logic in any skill script or prose.
- Running broad target-wide or cross-target model-eval sweeps.
- Wiring Python `pytest`/`pyright`/`ruff` checks into `.github/workflows/test.yml` or `scripts/ci.mjs` (remains on local `/skill:forge-skill` verification; CI exercises the adapters via the Node real-bin fixture smoke test).
