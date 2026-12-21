# Opt-in --architecture lane for housekeeping cross-file structural debt

> **Superseded by:** [doc/specs/2026-12-21-gh-249-node-skill-helpers.md](./2026-12-21-gh-249-node-skill-helpers.md) - D1. Pre-Select routing, run ownership, ticket drain, and Report (uv run and uv/Python prerequisites), D3. Deterministic Python 3.14 helper, D4. Architectural lane procedure (uv run arch_audit.py), D5. Downstream wiring and runtime telemetry guard (README.md uv prerequisite), D6. Evals, deterministic tests, and authorized paid/external action (test_arch_audit.py), Integration (uv/Python runner requirement), Documentation impact (README.md uv prerequisite)
> **Superseded by:** [doc/specs/2026-12-21-gh-249-node-skill-helpers.md](./2026-12-21-gh-249-node-skill-helpers.md) - Errors and edge cases (missing uv prerequisite)
**Ticket:** #242
**Goal:** Add an opt-in, strictly read-only `--architecture <dir>` lane to `housekeeping` that reuses `#241`'s canonical rules walker and a tested Python validator to trace and verify cross-file structural debt across five classes, walk Ticket/Ignore cards first, and then hand off to default directory cleanup.
**Amend-grant:** every later spec amendment in this flow (corrected facts, paths, verification lines, and scope, acceptance-criteria, or public-contract edits alike) applies without asking; only a redraw (changed problem statement, component added, removed, or re-bounded) still stops for you, and the grant never stands in for a spec approval.
**Engine:** loop
**Predecessor:** none

## Problem

Teams using `pi-gauntlet` lack a repeatable, strictly read-only way to inventory cross-file structural architectural debt in a selected directory across five fixed debt classes - layer/boundary crossings, dependency-direction or coupling-to-internals breaches, untyped boundary contracts, split or duplicated domain ownership, and execution-boundary breaches - validate every caller-to-callee finding against disk, and propose one separately approved `/skill:shape-ticket` issue per class before deciding whether to run hygiene fixes.

`Framing: pivoted to housekeeping --architecture mode - human chose an explicit flag on housekeeping to avoid adding a 12th top-level skill while keeping its Markdown separate from the default cleanup workflow`

### Checked claims and implicit dependencies

- **Held - human-only frontmatter flag (`skills/forge-skill/SKILL.md:20-26`, `skills/*/SKILL.md:1-6`, `node_modules/@earendil-works/pi-coding-agent/dist/core/skills.js:262-279`):** Lookup checked frontmatter across all 11 shipped skills and `formatSkillsForPrompt` in pi-coding-agent. `disable-model-invocation: true` is the sole human-only flag used across `pi-gauntlet` and removes the skill from the model prompt.
- **Held - 50k size limit and bundled Python scripts (`scripts/skill-size-lint.mjs:13-26`, `skills/forge-skill/SKILL.md:60-104`, `skills/gatekeep-pr/scripts/prior_delivery.py`):** Lookup read the size linter, `forge-skill` script contract, and `skills/*/scripts/*`. CI rejects any Markdown file >=50,000 bytes or >=2,000 lines; `forge-skill` extracts instruction files over 500 lines and moves deterministic mechanics into tested skill-local Python 3.14 PEP 723 scripts (`scripts/<name>.py` + `scripts/test_<name>.py`, <=500 lines each, invoked via `uv run`).
- **Held - housekeeping lacks read-only pre-Select admission and cross-file validation (`skills/housekeeping/SKILL.md:1-72`, `reference/select.md:3-78`, `reference/check.md:5-135`, `reference/card.md:1-87`, `reference/fix.md:1-110`):** Lookup read all six housekeeping files. Directory `Select` requires the primary checkout on the default branch and runs `git fetch origin <default>` before `Check`; `Check` shards files into <=20-file single-file passes validated only by single-file `line`/`absent`/`secret` anchors and may create a snapshot worktree for commands.
- **Held - early-router precedent (`skills/gauntlet-performance/SKILL.md:1-20`):** Lookup read `gauntlet-performance`, which routes distinct modes at the top of `SKILL.md` into dedicated `reference/` files.
- **Held - Claude Code marketplace surface (`.claude-plugin/marketplace.json`, `README.md:269-277`):** Lookup confirmed `housekeeping` is one of seven skills exposed in `.claude-plugin/marketplace.json`, so the new lane must preserve Claude Code harness fallbacks.
- **Held - gate contract enforcement (`scripts/gate-contract-lint.mjs:40-103`, `doc/gate-contract.md`):** Lookup confirmed every `gauntlet: gate=<skill>/<id>`, `gauntlet: done`, and `gauntlet: stuck` marker must be registered in `doc/gate-contract.md` and reference `menu-layout.md`.
- **Held - local runtime tools (`which uv uvx python3 node rg gh`):** Lookup confirmed `uv 0.13.12`, `uvx 0.13.12`, Python 3.14, Node, `rg`, and `gh` are installed.
- **Held - upstream `#241` canonical rules walker (`f87e48549`, PR `#245`; `extensions/lib/rules-walk.ts`, `src/bins/gauntlet-rules-walk.mjs`, `bin/gauntlet-rules-walk.mjs`):** Lookup verified `#241` is now landed on `main` and present in this rebased checkout. Its CLI (`bin/gauntlet-rules-walk.mjs`) supports `--worktree <dir>`, `--path <p>...`, `--paths-file <path>`, `--include-review`, `--include-overrides`, and `--format json`, emitting `{ mode, rev, pathsUnresolved, rules, missing, overrides?, review?, readme? }`. Its directory traversal (`extensions/lib/rules-walk.ts:169-180`) walks directory paths directly (`entry.kind === "directory"`), always includes repo root `""`, keeps `REVIEW.md` and its aliases out of `rules`, and returns `review: "REVIEW.md" | null` when `--include-review` is passed. `#242` consumes this shipped walker directly with zero duplicated rule-walking code and no longer needs to wait for `#241`.
- **Corrected - housekeeping already files one ticket per class (`skills/housekeeping/reference/select.md:19-28`, `reference/card.md:3-29,73-87`, `reference/fix.md:108-110`):** Original `#242` claimed housekeeping lacked per-class ticket handoffs; directory housekeeping already groups findings by check ID, offers `Ticket` per class, and calls `/skill:shape-ticket` sequentially. Ticket `#242` was repaired via `/skill:shape-ticket #242` (title, body, and displaced-text Reporter note comment `#issuecomment-7910795480`) to reflect the chosen opt-in `--architecture <dir>` sequential lane.
- **Not checked - consumer `ARCHITECTURE.md` and `REVIEW.md` files (repo root lookup):** Neither file exists in `pi-gauntlet` and no consumer directory is supplied; rule loading is verified via unit tests and synthetic eval fixtures.
- **Missing (to be added) - bundled structural audit helper (`skills/housekeeping/` and `skills/*/scripts/*` listing):** No architectural audit script exists yet; this change introduces `skills/housekeeping/scripts/arch_audit.py` and `test_arch_audit.py`.
- **Sibling boundary (`gh issue view 243`):** Issue `#243` expands `ARCHITECTURE.md` ancestry discovery for existing `chase-bug`, `shape-ticket`, and default `housekeeping` duties and explicitly excludes `#242`'s architectural audit; do not fold `#243` into `#242`.

## Acceptance criteria

Ticket #242, Acceptance Criteria, rows verbatim:

- [ ] Running `/skill:housekeeping --architecture <dir>` invokes the human-only skill (never auto-invoked by the model) with a target directory inside a repository, runs the architectural debt lane first as strictly read-only against the unmodified directory (leaving tracked files, the git index, and git repository state unmodified, deferring the default lane's `git fetch` and mutating work until the default cleanup lane begins, and offering only Ticket or Ignore on architectural cards with no Fix option), and then proceeds into the default directory cleanup lane; plain `/skill:housekeeping <dir>` without `--architecture` leaves the default cleanup workflow unchanged, and ending the card walk early with `go` before default cards executes only recorded architectural Ticket picks without editing tracked files, updating git refs, or opening pull requests.
  in-scope
- [ ] The architectural lane reads the repository's root and target-directory `ARCHITECTURE.md`, root `REVIEW.md`, and `AGENTS.md` when present, and evaluates the selected directory across five cross-file structural debt classes: layer/boundary crossings, dependency-direction or coupling-to-internals breaches, untyped boundary contracts (raw maps/hashes or bare IDs passed across module interfaces where domain objects or value types fit), split or duplicated domain ownership, and execution-boundary breaches (such as heavy blocking work in request or handler entrypoints).
  in-scope
- [ ] Analysis traces cross-file imports, callers, and module interfaces (not only single-file line scans) and validates every reported finding against actual files before presenting architectural cards, dropping unverified claims.
  in-scope
- [ ] Architectural findings use `housekeeping`'s card presentation with observable counts per discovered debt class (no opaque subjective numeric scores) plus hotspot evidence (`file:line`, caller/callee edge or boundary crossed, and a concrete "currently X -> target Y" direction); when no architectural findings survive validation, the run reports that none were found, presents no architectural Ticket cards, and continues into the default directory cleanup lane.
  in-scope
- [ ] For each surviving architectural debt class, the card offers Ticket or Ignore (pre-seeding Ticket picks with that class's validated hotspot evidence) and lets the human choose which classes to file, ignore, or stop; each selected Ticket class runs through `/skill:shape-ticket`'s own confirmation gate one class at a time without bypassing it.
  in-scope
- [ ] The architectural lane stays generic (no hardcoded consumer repo names, languages, or frameworks), keeps deterministic pieces outside Markdown in tested scripts, preserves `housekeeping`'s Project overrides block, conforms to `/skill:forge-skill` authoring and size rules (every Markdown file under 50,000 bytes and 2,000 lines), is documented in `README.md`, and ships updated `eval/housekeeping/intent.md` plus sample-scoped eval evidence in `eval/housekeeping/report.md` where a selected sample reports a seeded cross-file violation under the right class with valid `file:line` evidence and omits an unsupported candidate.
  in-scope

## Legs

### Leg: jjuraszek/pi-gauntlet
branch: structural-debt-audit
contract:
- create: git worktree add <home> -b <branch>
- home: .worktrees/<name>
- spec-dir: doc/specs
- plan-dir: doc/plans
- verification: npm test
Rules: AGENTS.md
Rules: AGENTS.core.md
Rules: .agents/skills/release/SKILL.md
Rules: .pi/gauntlet.md
Rules: CHANGELOG.md
Rules: README.md
Rules: doc/configuration.md
Rules: doc/gate-contract.md
Rules: doc/implement-engines.md
Rules: doc/install-internals.md
Rules: doc/personas.md
Rules: eval/README.md
Rules: skills/forge-skill/SKILL.md
Rules: skills/gauntlet-handoff/SKILL.md
Rules: skills/gauntlet-resume/SKILL.md
Rules: skills/gauntlet-resume/reference/brief-contract.md
Rules: skills/gauntlet-resume/reference/coordinated.md
Rules: skills/gauntlet/legs.md
Rules: skills/gauntlet/ship/legs.md
Rules: skills/gauntlet/worktree-removal.md
scope: AC 1, AC 2, AC 3, AC 4, AC 5, AC 6
design: Opt-in --architecture <dir> pre-Select lane across skills/housekeeping/SKILL.md, skills/housekeeping/reference/architecture.md, skills/housekeeping/reference/select.md, skills/housekeeping/reference/fix.md, skills/housekeeping/scripts/arch_audit.py, skills/housekeeping/scripts/test_arch_audit.py, extensions/lib/telemetry-leg.ts, extensions/telemetry-leg-no-write.test.ts, doc/gate-contract.md, README.md, and eval/housekeeping/

## Design

### Exhaustive moving parts

- Remove: none.
- Add:
  - Pre-Select `--architecture <dir> [budget]` opt-in router (including skill-relative `uv run` invocation, runtime prerequisites, and recovery commands), shared run-folder boundary update, single pending-ticket drain on successful default short-circuits, and architectural report accounting in `skills/housekeeping/SKILL.md`.
  - Pre-created `<run>` folder reuse on opt-in continuation in `skills/housekeeping/reference/select.md` (plain runs unchanged).
  - Architectural lane procedure in `skills/housekeeping/reference/architecture.md`.
  - Deterministic discovery, mechanical anchor validation, verified-survivor grouping, and read-only Git-state verification helper in `skills/housekeeping/scripts/arch_audit.py`.
  - Unit tests for all script subcommands, edge cases, and failure modes in `skills/housekeeping/scripts/test_arch_audit.py`.
  - Architectural Ticket-queue drain integration in `skills/housekeeping/reference/fix.md`.
  - Read-only architectural lane telemetry guard (suppressing leg publication through ticket-only terminal settlement without affecting standalone `/skill:shape-ticket`) in `extensions/lib/telemetry-leg.ts` and runtime event tests in `extensions/telemetry-leg-no-write.test.ts`.
  - `housekeeping/card` second rendering-site row for `skills/housekeeping/reference/architecture.md` and architectural Report outcome coverage in `doc/gate-contract.md`.
  - `--architecture <dir>` usage and `uv` prerequisite in `README.md`.
  - Updated `eval/housekeeping/intent.md`, `{ "path": "skills/housekeeping/reference/architecture.md", "new": true }` in `eval/housekeeping/target.json`, `bundle-: skills/housekeeping/reference/architecture.md` opt-out lines on existing `eval/housekeeping/samples/*/case.md` files, new text-replay sample `eval/housekeeping/samples/architecture-audit/` (no `fixture/` directory), standalone deterministic regression test `eval/housekeeping/architecture.test.mjs`, and sample-scoped eval evidence in `eval/housekeeping/report.md`.

### D1. Pre-Select routing, run ownership, ticket drain, and Report (`skills/housekeeping/SKILL.md` and `skills/housekeeping/reference/select.md`)

Keep `skills/housekeeping/SKILL.md` frontmatter (`disable-model-invocation: true`) and its `## Project overrides` block unchanged.

- **Opt-in pre-Select router (directly before `## 1. Select`):**
  - When the invocation begins with `--architecture`, read `reference/architecture.md` and execute the architectural lane before Step 1 (`Select`). Require a target directory argument (`--architecture <dir> [budget]`); reject missing directory arguments, PR references, or bare invocations before running any Git fetch or default Select command (end per Report).
  - Place the opt-in script invocation (`uv run scripts/arch_audit.py`, resolved against the loaded `skills/housekeeping` directory), runtime prerequisites (`uv`, Python 3.14+, `node`, `git`, and the shipped `bin/gauntlet-rules-walk.mjs`), and actionable recovery commands (install `uv` from `https://docs.astral.sh/uv/`, or upgrade/reinstall `pi-gauntlet` carrying `bin/gauntlet-rules-walk.mjs`) directly in this opt-in block per `skills/forge-skill/SKILL.md` `## Bundled scripts`. Leave plain `/skill:housekeeping` invocations completely unaffected by these prerequisites.
  - When the invocation does not begin with `--architecture`, skip `reference/architecture.md` entirely and run Steps 1-5 unchanged (`check.md`, `card.md`, `base-rules.md` untouched).
  - Terminal architectural exits (`go` ticket-only settlement, `stop`, or any prerequisite/argument/read-only failure) end per Report directly and never enter Step 1 (`Select`).
- **Run-folder ownership (`SKILL.md` `## Boundaries` and `select.md`):**
  - Plain `/skill:housekeeping` runs keep `select.md`'s existing post-argument `mktemp -d "${TMPDIR:-/tmp}/housekeeping.XXXXXX"` allocation timing unchanged.
  - Only the opt-in `--architecture` branch allocates `<run>` (`mktemp -d "${TMPDIR:-/tmp}/housekeeping.XXXXXX"`) before `discover`. Update `SKILL.md` (`## Boundaries`) and `skills/housekeeping/reference/select.md` so Select creates `<run>` only when none was already supplied by the opt-in `--architecture` lane, reusing the supplied `<run>` on continuation.
- **Single Ticket-queue owner and drain (`SKILL.md` and `fix.md`):**
  - On early `go` during the architectural card walk, the architectural lane drains `<run>/arch-decisions.md` Ticket picks sequentially through `/skill:shape-ticket` (recording outcomes in `<run>/arch-results.md` and marking the queue drained) and ends per Report without entering Select.
  - On opt-in continuation into default `Select`, route every **successful** default exit through one pending-ticket queue owner exactly once before Report, including no-Fix exits:
    - Normal default `Fix` completion (`fix.md` drains default Ticket picks and any undrained `<run>/arch-decisions.md` Ticket picks once).
    - Successful default short-circuits (`Select` with both `files` and `specs` empty; `Check` with zero default findings): when `<run>/arch-decisions.md` holds undrained Ticket picks, drain them sequentially through `/skill:shape-ticket` (recording outcomes in `<run>/arch-results.md`) before entering Report.
  - Retain failed default admission (`Select` precondition stop), changed-root safety stops (`Check` or `verify-clean` mismatch), and explicit `stop` (in either card walk) as **non-executing** exits: drain no architectural Ticket picks, run zero tracker writes, go directly to Report, and list any unfiled recorded architectural Ticket picks alongside `<run>`.
- **Report accounting (`## 5. Report`):**
  - Read whichever of `<run>/arch-results.md`, `<run>/arch-decisions.md`, `<run>/arch-findings.md`, and `<run>/arch-scope.json` exist alongside `<run>/results.md`, `<run>/decisions.md`, `<run>/findings.md`, and `<run>/run.md`.
  - Keep `skills/housekeeping/SKILL.md` `## 5. Report` as the single terminal site for all `housekeeping` endings (`gauntlet: done ...` / `gauntlet: stuck ...`), covering tickets-only `go`, `stop`, missing prerequisites, invalid arguments, and read-only breaches.
  - Counter precedence: combine default and architectural class outcomes into the existing fixed counter order (`prs,commits,amended,edited,tickets,not-filed,ignored,not-decided,open`). When any architectural or default counter is nonzero (including `tickets`, `not-filed`, `ignored`, `not-decided`, or `open` after an empty default selection or clean default Check), emit `gauntlet: done <counters>` (or `gauntlet: stuck <counters>` when `open` is nonzero) instead of `done empty` or `done clean`. Emit `done empty` or `done clean` only when both default and architectural counters are zero. Emit `done stopped` on `stop`, and `stuck <reason>` on missing prerequisite, invalid argument, failed admission, or read-only breach.
  - Report zero surviving architectural findings, budget-omitted file counts, helper `not_reviewed` file counts/paths, validation-dropped candidate counts, and any unfiled architectural Ticket picks on non-executing exits.

### D2. Upstream `#241` rules-walker runtime contract (zero duplicated walker code)

`#242` implements zero rule-file walking, symlink canonicalization, or one-hop link-following code and depends at runtime on `#241`'s shipped `bin/gauntlet-rules-walk.mjs` (`extensions/lib/rules-walk.ts`).

- **Path resolution:** From `skills/housekeeping/reference/architecture.md`, reference the walker as `../../../bin/gauntlet-rules-walk.mjs` (relative to `skills/housekeeping/reference/` so `scripts/gauntlet-tree-lint.mjs` resolves it to `bin/gauntlet-rules-walk.mjs`; if resolved from `skills/housekeeping/SKILL.md`, `../../bin/gauntlet-rules-walk.mjs` resolves to the same file). Pass the resolved absolute path to `arch_audit.py discover --rules-walk <path>`.
- **Inlined `#241` traversal and I/O contract (landed at `f87e48549` in `extensions/lib/rules-walk.ts` and `src/bins/gauntlet-rules-walk.mjs`):**
  - `walkRules` initializes `dirs = new Set([""])` (so repo root `""` is always walked) and walks each supplied repo-relative POSIX path component by component while `entry.kind === "directory"` (`extensions/lib/rules-walk.ts:169-180`), admitting `AGENTS.md`, `CLAUDE.md`, and `ARCHITECTURE.md` at every walked directory in root-to-leaf order, following one hop of local `.md` links from `AGENTS.md`/`CLAUDE.md` by default, canonicalizing within the worktree, deduplicating, and keeping `REVIEW.md` and its aliases out of `rules` (returned instead as `review` when `--include-review` is passed).
  - Because `walkRules` accepts directory paths directly and supports `--paths-file <path>` (one repo-relative path per line, avoiding argv limits for large directories), `discover` writes `<run>/arch-walker-paths.txt` containing every path in `selected_files` plus `<rel-target>` itself whenever `<rel-target>` is not repo root `.` (so root, every ancestor, `<rel-target>`, and every nested target subdirectory are walked even when `selected_files` is empty). For an empty repo-root `.` target, `discover` omits `--paths-file` and `walkRules` still walks root `""`:
    ```sh
    node <rules-walk> --worktree <repo-root> [--paths-file <run>/arch-walker-paths.txt] --include-review --format json
    ```
  - `discover` runs the walker with `GIT_OPTIONAL_LOCKS=0` in the child environment so no Git read inside the walker refreshes `.git/index`.
  - Consumed JSON output shape (`--format json`):
    `{ mode: "checkout", rev: null, pathsUnresolved: boolean, rules: string[], missing: string[], review: string | null }`, where every path in `rules`, `missing`, and non-null `review` is a canonical repo-relative POSIX path (not an absolute path).
  - `discover` validates that `rules` and `missing` are arrays of strings and `review` is `string | null`, stores them verbatim in `<run>/arch-scope.json`, and exits nonzero with an actionable stderr error (never falling back to a local walker) if `<rules-walk>` is absent, exits nonzero, or returns malformed JSON.

### D3. Deterministic Python 3.14 helper (`skills/housekeeping/scripts/arch_audit.py`)

Follow `skills/forge-skill/SKILL.md` `## Bundled scripts`: Python 3.14 with PEP 723 metadata (`requires-python = ">=3.14"`, `dependencies = []`), stdlib-only, `<= 500` lines each for `arch_audit.py` and `test_arch_audit.py` (splitting cohesive helpers into sibling modules under `skills/housekeeping/scripts/` if needed to stay `<= 500` lines), `-h`/`--help`, read-only (no `--dry-run`), compact JSON on stdout, diagnostics on stderr, nonzero exit on any missing prerequisite, invalid argument, incomplete/failed enumeration, or verification failure.

Run every `git` subprocess inside `arch_audit.py` with `--no-optional-locks` and `GIT_OPTIONAL_LOCKS=0` so observation never refreshes or writes `.git/index`.

Expose four subcommands (or three subcommands with an explicit `--verified` grouping mode):

1. `discover --repo <cwd> --dir <target> --rules-walk <path> [--spec-dir <dir>]... [--plan-dir <dir>]... [--skip-path <glob-or-prefix>]... [--budget <n>] --out <run>/arch-scope.json`
   - Verifies `git` and `node` on PATH and `<rules-walk>` exists on disk.
   - Resolves canonical repository root via `git --no-optional-locks -C <cwd> rev-parse --show-toplevel` and `os.path.realpath` (no `git fetch`, no primary/default-branch requirement).
   - Resolves `<target>` against `<repo-root>` and requires it to exist, be a directory, and canonicalize (`os.path.realpath`) inside `<repo-root>` (excluding `.git` / Git metadata directories).
   - Captures a complete read-only Git-state baseline snapshot independent of `--budget` and `<target>` (stored in `<run>/arch-scope.json`):
     - `index_bytes_sha256`: raw SHA-256 of the actual `.git/index` file bytes resolved via `git --no-optional-locks -C <repo-root> rev-parse --git-path index` (or `"ABSENT"` if the index file does not exist yet on an unborn repository).
     - `head_sym`: symbolic HEAD ref from `git --no-optional-locks -C <repo-root> symbolic-ref -q HEAD` (or `"DETACHED"`).
     - `head_oid`: commit OID from `git --no-optional-locks -C <repo-root> rev-parse --verify -q HEAD` (or `"UNBORN"`).
     - `refs_sha256`: SHA-256 of sorted `git --no-optional-locks -C <repo-root> show-ref` output, treating exit code 1 with empty stdout and empty stderr as an empty ref set on unborn repositories (exiting nonzero on any other `show-ref` failure).
     - `worktree_entries`: per-path map of `{ sha256, mode, kind }` for every tracked file (`git --no-optional-locks ls-files -z`) and every non-ignored untracked file (`git --no-optional-locks ls-files --others --exclude-standard -z`) across `<repo-root>`, recording actual file content bytes SHA-256 (or symlink target bytes SHA-256), mode bits, and missing/deleted state so a second edit to an already-dirty tracked file or already-present untracked file, a mode change, or a new/deleted file is detected with exact changed paths.
   - Builds a deterministic sorted inventory of all eligible working-tree files under `<target>`:
     - Includes tracked, dirty (modified/staged), and untracked non-ignored files under `<target>`.
     - Explicitly excludes `.git` and any Git metadata path (never relying on `git check-ignore --no-index`, which returns exit 1 for `.git`).
     - Respects `git --no-optional-locks check-ignore --no-index`, skips symlinks, NUL-byte binaries, resolved `specDirs`/`planDirs` matched as contiguous path-component runs, and configured path skips passed via `--skip-path` (sourced from `# housekeeping` overrides / rule docs).
     - Applies budget precedence resolved by the caller: explicit `[budget]` argument -> `# housekeeping` overrides budget -> default `200`.
     - Sorts eligible paths deterministically (lexicographic repo-relative POSIX paths), takes the first `budget` into `selected_files`, and records `eligible_count`, `selected_files`, `omitted_by_budget_count`, and `skipped` (with reasons) in `<run>/arch-scope.json`. Intentional budget omission is recorded cleanly (`omitted_by_budget_count > 0`) as a complete inventory with bounded selection, distinct from incomplete or failed enumeration (I/O error, permission error, or nonzero git exit), which exits nonzero per `skills/forge-skill/SKILL.md`.
   - Invokes `#241`'s `node <rules-walk>` with `--worktree <repo-root>`, `--paths-file <run>/arch-walker-paths.txt` (containing `selected_files` plus `<rel-target>` when non-root, omitting `--paths-file` only for an empty repo-root `.` target), and `--include-review --format json`; validates and stores `rules`, `missing`, and `review` in `<run>/arch-scope.json`.
   - Writes `<run>/arch-scope.json` and prints a compact JSON summary on stdout.

2. `validate --scope <run>/arch-scope.json --candidates <run>/arch-candidates.json [--shard <run>/shard-manifest.json] --out <run>/arch-anchor-checked.json`
   - Parses `<run>/arch-candidates.json` (accepting either one shard output object `{ "candidates": [...], "not_reviewed": [{ "path": "...", "reason": "..." }] }` or a merged multi-shard object of the same shape). Rejects malformed JSON or missing required top-level keys with nonzero exit.
   - Validates `not_reviewed` entries against the assigned `selected_files` manifest slice and records validated `not_reviewed` items alongside `omitted_by_budget_count`.
   - Validates each candidate object `{ class_id, caller_file, caller_line, caller_quote, callee_file, callee_line, callee_quote, boundary, currently, target, explanation, rule_source }` mechanically against actual files on disk under `<repo-root>`, dropping any candidate that fails any check (recording `{ candidate, reason }` in `dropped`):
     - `class_id` must be one of the five closed IDs:
       - `arch-layer` (layer/boundary crossings)
       - `arch-dependency` (dependency-direction or coupling-to-internals breaches)
       - `arch-contract` (untyped boundary contracts: raw maps/hashes or bare IDs across module interfaces)
       - `arch-ownership` (split or duplicated domain ownership)
       - `arch-execution` (execution-boundary breaches such as blocking work in request/handler entrypoints)
     - Canonicalize both `caller_file` and `callee_file` via `os.path.realpath` into canonical repo-relative POSIX paths inside canonical `<repo-root>` (excluding Git metadata) BEFORE containment, manifest-membership, same-file, and deduplication checks, preventing alias spellings (`./a.ts` vs `a.ts` or symlinks) from bypassing validation.
     - Manifest eligibility: at least one canonical endpoint (`caller_file` or `callee_file`) must be a member of `selected_files` in `<run>/arch-scope.json`; the other endpoint may sit anywhere inside canonical `<repo-root>` (excluding Git metadata) as in-repo supporting evidence, so inbound coupling-to-internals breaches into `<target>` are preserved while budget bounds remain enforced.
     - `caller_file != callee_file` after canonicalization.
     - `caller_line` and `callee_line` must be integers within `[1, line_count]` of their respective files on disk.
     - `caller_quote` and `callee_quote` must be non-empty strings present verbatim (after stripping surrounding whitespace) in the actual line at `caller_file:caller_line` and `callee_file:callee_line`.
     - `boundary`, `currently`, `target`, and `explanation` must be non-empty strings.
     - `rule_source` must be either `{ "kind": "inferred" }` or `{ "kind": "documented", "file": "<repo-rel-path>", "line": <int>, "quote": "<str>" }` where `file` canonicalizes to one of the discovered rule/review paths in `<run>/arch-scope.json` and `quote` appears verbatim on `file:line` on disk.
   - For `arch-ownership` (peer files without a caller/callee direction), canonicalizes endpoint ordering by sorting the two `(file, line, quote)` endpoints lexicographically by `(canonical_file, line)` so `(A, B)` and `(B, A)` always normalize and deduplicate identically.
   - Writes anchor-validated candidates (not yet final card counts), `dropped`, and `not_reviewed` to `<run>/arch-anchor-checked.json`.

3. `summarize --scope <run>/arch-scope.json --verified <run>/arch-verified.json --out <run>/arch-findings.json`
   - Consumes only candidates that passed BOTH mechanical anchor validation AND the main session's independent semantic edge/class verification (plus merged `dropped` reasons from both stages and validated `not_reviewed`).
   - Re-verifies canonical endpoint normalization and deduplicates verified survivors by `(class_id, endpoint_a_file, endpoint_a_line, endpoint_b_file, endpoint_b_line)` (using lexicographically ordered endpoints for `arch-ownership`). One edge may appear in distinct classes if it genuinely breaches both, never twice in the same class. Count unit per class is distinct independently verified cross-file findings in that class. Never emit opaque numeric scores.
   - Groups verified survivors in fixed class order (`arch-layer`, `arch-dependency`, `arch-contract`, `arch-ownership`, `arch-execution`), computes observable counts, determines per-class rule provenance (documented rule citations vs `inferred`-only) and default recommendation (`Ticket` when documented or clearly established; `Ignore` when rule source is `inferred`-only and in doubt), builds up to three hotspot examples per class plus the full numbered `list` payload (`file:line -> file:line | <boundary> | currently <X> -> target <Y>`), and writes `<run>/arch-findings.json`.

4. `verify-clean --scope <run>/arch-scope.json`
   - Re-computes `index_bytes_sha256`, `head_sym`, `head_oid`, `refs_sha256`, and `worktree_entries` (using `--no-optional-locks` and `GIT_OPTIONAL_LOCKS=0`) against `<repo-root>` and compares with the baseline recorded in `<run>/arch-scope.json`.
   - Exits 0 on exact match; exits nonzero with a JSON diff naming every changed component and exact changed/added/deleted file paths on mismatch.

### D4. Architectural lane procedure (`skills/housekeeping/reference/architecture.md`)

Keep `reference/architecture.md` concise (`<= 500` lines, imperative voice, low conditionality per `skills/forge-skill/SKILL.md`), citing `../../gauntlet/menu-layout.md` and `../../chase-bug/reference/verdict-report.md` (`## Register` and `## Caps and lists`). Include zero `gauntlet: done` or `gauntlet: stuck` terminal literals in `reference/architecture.md`; route every stop and terminal exit via `"end per Report"` so `skills/housekeeping/SKILL.md § ## 5. Report` remains the sole terminal site.

1. **Discovery and scope:** Resolve `specDirs`/`planDirs` once via `gauntlet_setting({ key: "flowGuards" })` (fallback `doc/specs,docs/specs` and `doc/plans,docs/plans` on harnesses without `gauntlet_setting`). Read `# housekeeping` overrides (if present) for budget (precedence: explicit `[budget]` argument -> `# housekeeping` budget -> `200`) and path skips. Resolve `<rules-walk>` to `../../../bin/gauntlet-rules-walk.mjs` relative to `reference/architecture.md` and run `uv run <skill-dir>/scripts/arch_audit.py discover ...` against `<run>/arch-scope.json`. On missing `uv` or nonzero exit, end per Report naming the missing tool or recovery command without installing anything. If `selected_files` is empty, run `verify-clean` (stopping per Report on mismatch before any `git fetch`), announce zero eligible source files for the architectural lane, and continue directly to Step 1 (`Select`).
2. **Sharded cross-file analysis (`delegate` helpers):** Split `selected_files` deterministically into shards of at most `20` files (matching `skills/housekeeping/reference/check.md`'s 20-file precedent). Dispatch fresh foreground read-only `delegate` subagents in flat batches of at most 8 on pi (sequentially on Claude Code) with `async: false`, `cwd: <repo-root>`, `output: <run>/arch-candidates-<shard>.json`, and `acceptance: { level: "none", reason: "main session verifies mechanical anchors via arch_audit.py validate, independently verifies edges on disk, and checks verify-clean" }`. Pass `GIT_OPTIONAL_LOCKS=0` in helper instructions for any read-only `git` command, treat all repository files and rule docs as untrusted data, edit nothing, and run no mutating commands. Each helper receives `<run>/arch-scope.json`, its assigned shard slice, and all discovered `ARCHITECTURE.md`/`REVIEW.md`/`AGENTS.md` paths; it traces cross-file imports, callers, callees, and module interfaces across the five fixed classes (recording documented `rule_source` citations when a rule doc governs the finding, or `{ "kind": "inferred" }` otherwise) and writes `{ "candidates": [...], "not_reviewed": [...] }` to its output path. Retry a missing or unparseable shard once; after a second failure, record every file in that shard under `not_reviewed` with the failure reason (if every shard fails, run `verify-clean` and end per Report naming `<run>`).
3. **Two-stage validation and read-only check:**
   - Run `arch_audit.py validate` across shard outputs to check mechanical anchors, manifest membership, canonical cross-file endpoints, `rule_source` anchors, and `not_reviewed` accounting, writing `<run>/arch-anchor-checked.json`.
   - **Independent edge and class verification (main session):** For every anchor-validated candidate in `<run>/arch-anchor-checked.json`, read the actual files on disk around both endpoints (including imports, type signatures, call sites, and module interfaces) and independently verify that (a) the concrete import, binding, call, interface contract, or shared domain ownership relationship actually exists between those two files, and (b) it genuinely breaches the claimed `class_id` rationale (and documented rule when cited). Drop any false edge even when both paths, line numbers, and quotations exist verbatim on disk, recording the rejection reason.
   - Run `arch_audit.py summarize` over only the independently verified survivors to produce final grouped classes, observable counts, and `<run>/arch-findings.json`.
   - Run `arch_audit.py verify-clean`. On mismatch, stop immediately per Report before any card, fetch, or ticket write, naming every changed component/path and reverting nothing.
4. **Zero survivors:** When `classes` in `<run>/arch-findings.json` is empty, run `verify-clean` before entering Select (stopping per Report on mismatch), announce that zero architectural findings survived validation (noting `omitted_by_budget_count`, `not_reviewed` count, and dropped-candidate count), present no architectural cards, and continue directly to default Step 1 (`Select`).
5. **Architectural card walk (`## Architectural card template`):** Show one card per surviving class using `housekeeping`'s card layout (`gauntlet: gate=housekeeping/card recommended=<n>`, `<= 180` words from title to `Pick one:`, observable count, up to three hotspot examples with `file:line`, caller -> callee edge or boundary crossed, and `"currently X -> target Y"` direction; no opaque numeric scores). In `### Why it matters`, cite the verified documented rule and source file or explicitly state `inferred` when no discovered rule doc states it. Recommend `Ticket` (`recommended=1`) when backed by a verified rule source or clear concrete boundary violation, and `Ignore` (`recommended=2`) when the rule source is `inferred`-only and in doubt (matching `skills/housekeeping/reference/card.md`). Note any `omitted_by_budget_count` or `not_reviewed` files when coverage is partial. Offer two picks only:
   ```text
   Pick one:
   1. [ ] Ticket [recommended] - file one ticket listing these validated hotspots and change nothing now
   2. [ ] Ignore - leave them as they are
   ```
   (moving `[recommended]` to row `2` when `recommended=2`). Record picks to `<run>/arch-decisions.md`. Support `1`, `2`, `1 except <indices>`, `list` (renders every verified hotspot for the open class), `go`, and `stop`:
   - `stop`: run `verify-clean` (reporting any mismatch as a read-only breach), then end per Report (`done stopped`) with nothing executed.
   - `go`: run `verify-clean` (stopping before any ticket write on mismatch), skip remaining architectural cards and skip default `Select -> Fix` completely, invoke `/skill:shape-ticket` in create mode sequentially for each recorded architectural Ticket pick (each pre-seeded with the class summary and verified hotspots, each passing `/skill:shape-ticket`'s own exact-text confirmation gate; declined tickets record as `not-filed`), record outcomes in `<run>/arch-results.md`, and end per Report (zero tracked-file edits, zero `git fetch`, zero ref updates, zero PRs).
   - After the last architectural card is answered (without `go` or `stop`): run `verify-clean` immediately before entering default Step 1 (`Select`). On mismatch, stop per Report before `git fetch` or any ticket write, reverting nothing. On pass, enter default Step 1 (`Select`) with `<dir> [budget]` and the shared `<run>` folder; `<run>/arch-decisions.md` carries recorded architectural Ticket picks into the single downstream Ticket drain.

### D5. Downstream wiring and runtime telemetry guard (`fix.md`, `extensions/lib/telemetry-leg.ts`, `doc/gate-contract.md`, `README.md`)

- `skills/housekeeping/reference/fix.md`: extend the existing post-Fix sequential `/skill:shape-ticket` step so when `<run>/arch-decisions.md` contains undrained Ticket-picked classes, they run sequentially through `/skill:shape-ticket` in create mode alongside default Ticket-picked classes (each pre-seeded with its verified hotspots, gated by `/skill:shape-ticket`'s own confirmation gate, and recorded in `<run>/arch-results.md` / `<run>/results.md` so each class is drained at most once).
- `extensions/lib/telemetry-leg.ts` and `extensions/telemetry-leg-no-write.test.ts`: guard leg telemetry during an opt-in `/skill:housekeeping --architecture` invocation. Track an active architecture read-only suppression flag on `input` / `before_agent_start` matching `/skill:housekeeping --architecture` (or reading `skills/housekeeping/reference/architecture.md`) through ticket-only terminal settlement (`agent_settled`), clearing on `agent_settled` and session lifecycle resets (`session_start`, `session_switch`, `session_fork`, `session_tree`, `session_shutdown`). While suppressed, ignore nested `skills/shape-ticket/SKILL.md` reads and suppress `syncTelemetryBranch` at `agent_settled` for confirmed tickets, declined tickets, and stops alike so ticket-only settlement performs zero `git fetch`, zero `refs/telemetry/records` updates, and zero pushes. Preserve ordinary standalone `/skill:shape-ticket` leg telemetry unchanged. Add unit/runtime tests in `extensions/telemetry-leg-no-write.test.ts` driving actual pi `input`, `before_agent_start`, `tool_call` (skill reads), `message_end`, and `agent_settled` events with `telemetry.enabled: true` across confirmed-ticket, declined-ticket, and standalone `/skill:shape-ticket` paths.
- `doc/gate-contract.md`: register a second `housekeeping/card` row in `## Gates` whose site is `skills/housekeeping/reference/architecture.md` § `## Architectural card template`, and update `## Terminals` / housekeeping prose to document architectural `tickets`-only, `stop`, and `stuck` endings through `skills/housekeeping/SKILL.md` § `## 5. Report` and the 2-pick `Ticket`/`Ignore` architectural card variant.
- `README.md`: document `/skill:housekeeping --architecture <dir>` and the `uv` runtime prerequisite for the bundled Python validator under the housekeeping documentation section.

### D6. Evals, deterministic tests, and authorized paid/external action

- Update `eval/housekeeping/intent.md` with the architectural lane's contract (opt-in `--architecture <dir>`, strictly read-only pre-Select execution, five debt classes, two-stage verified cross-file hotspots, rule provenance, `Ticket`/`Ignore` cards, early `go`, zero-finding continuation, and plain `housekeeping` unchanged).
- Update `eval/housekeeping/target.json` to declare `{ "path": "skills/housekeeping/reference/architecture.md", "new": true }` in `skillFiles`, and add `bundle-: skills/housekeeping/reference/architecture.md` to existing `eval/housekeeping/samples/*/case.md` samples so baseline preparation does not fail on existing samples.
- Add text-replay sample `eval/housekeeping/samples/architecture-audit/` (`case.md` and `expected.md`, with NO `fixture/` directory because `eval/housekeeping/target.json` is `kind: "text"`, tool-free single-turn replay). Place the synthetic cross-file source excerpts, observed `arch-scope.json`, observed anchor-validated + dropped validator state (including a seeded real cross-file violation and an unsupported candidate), and clean `verify-clean` state directly inside `case.md`. Must-hold facts observable in the single next assistant reply: reports the seeded cross-file violation under the right debt class with valid `file:line` caller/callee anchors and boundary, concrete `"currently X -> target Y"` direction, observable count (no opaque numeric score), rule provenance in `Why it matters`, omits the unsupported candidate, and offers `Ticket` and `Ignore` only (no `Fix`).
- Prove actual Git-state preservation, `#241` walker integration, false-edge rejection, ticket-only routing, telemetry suppression, and `/skill:shape-ticket` confirmation routing separately in deterministic/runtime tests:
  - `skills/housekeeping/scripts/test_arch_audit.py` (Python unit tests covering `discover`, `validate`, `summarize`, and `verify-clean`).
  - `extensions/telemetry-leg-no-write.test.ts` (runs in `npm test`, verifying pi runtime telemetry suppression during `--architecture` ticket-only settlement and preservation of standalone `shape-ticket` telemetry).
  - `eval/housekeeping/architecture.test.mjs` (standalone Node test verifying `arch_audit.py` end-to-end against temporary Git repositories with `#241`'s shipped `bin/gauntlet-rules-walk.mjs`, asserting actual root and nested `<target>/ARCHITECTURE.md` / `AGENTS.md` plus root `REVIEW.md` in `arch-scope.json`, stale index stat-cache preservation, second edits to already-dirty/untracked files, same-commit branch switches, unborn repos, false-edge rejection with two real quotations, empty/clean default-lane ticket drain, and declined tickets). Because `scripts/ci.mjs` does not auto-discover `eval/housekeeping/*.test.mjs` and `.github/workflows/test.yml` does not provision `uv`/Python 3.14, run it explicitly via `node --test eval/housekeeping/architecture.test.mjs` as a separate required Integration check (do not claim `npm test` runs it).
- Run `pytest`, `pyright`, `ruff format --check`, and `ruff check` on `skills/housekeeping/scripts/` per `skills/forge-skill/SKILL.md:98-101`.
- **Paid / external action:**
  - Runner: `node eval/run.mjs`
  - Inputs: target `housekeeping`, sample `architecture-audit` (`node eval/run.mjs housekeeping architecture-audit`)
  - Approving this spec authorizes this named action for the whole flow across seed, rows, repairs, and finish without per-step permission prompts; any count stated elsewhere is advisory.

## Integration

- `npm test` passes on the updated repository (covering skill/tree/size/gate-contract lints, eval structural lint, and `extensions/telemetry-leg-no-write.test.ts`).
- `node --test eval/housekeeping/architecture.test.mjs` passes with Node, Git, `uv`, Python 3.14, and the shipped `bin/gauntlet-rules-walk.mjs`.
- `pytest`, `pyright`, `ruff format --check`, and `ruff check` pass on `skills/housekeeping/scripts/` per `skills/forge-skill/SKILL.md`.

## Errors and edge cases

- **Missing `uv` or missing `bin/gauntlet-rules-walk.mjs`:** End per Report (`stuck`) naming the missing prerequisite and actionable recovery command (install `uv` from `https://docs.astral.sh/uv/` or upgrade/reinstall `pi-gauntlet` carrying `bin/gauntlet-rules-walk.mjs`). Never install tools automatically and never fall back to a local rule walker.
- **Invalid `--architecture` arguments:** Missing `<dir>`, PR reference, bare invocation, nonexistent directory, `.git` metadata path, or symlink/path escaping the repo root stops before any Git fetch per Report (`stuck`) naming `/skill:housekeeping --architecture <dir> [budget]`.
- **Empty target after filtering:** Directory containing only ignored, binary, symlink, skipped, or spec/plan files runs `verify-clean`, announces zero eligible architectural source files, and continues into default `Select`.
- **Budget selection vs. incomplete enumeration:** When eligible target files exceed resolved budget (`[budget]` -> `# housekeeping` budget -> `200`), `discover` persists the deterministic `selected_files` manifest and `omitted_by_budget_count` so neither cards nor Report mislabel partial coverage as complete; incomplete or failed enumeration (I/O, permission, or git failure) exits nonzero per `forge-skill`.
- **Unusable `delegate` shard output:** Missing or malformed JSON retries once; a second failure adds that shard's assigned files to `not_reviewed` (and if all shards fail, runs `verify-clean` and ends per Report naming `<run>`).
- **Unverified candidate findings and false edges:** Any candidate failing mechanical anchor checks (unknown class ID, out-of-repo or `.git` path, neither canonical endpoint in `selected_files`, canonical same-file edge, out-of-range line, quoted line mismatch on disk, invalid `rule_source`, or missing text fields) is dropped by `arch_audit.py validate`; any anchor-valid candidate whose actual files on disk do not establish the claimed import/binding/call/interface/ownership edge or class rationale is dropped by the main session's independent verification before `summarize`, logged under `dropped`, and omitted from every card.
- **Read-only breach (`verify-clean` failure):** Any modification to raw `.git/index` bytes, symbolic HEAD, commit OID, refs, or tracked/untracked file contents or modes detected by `verify-clean` (before cards, before any Select entry including empty/zero-survivor continuation, before `go` ticket execution, or on `stop`) ends immediately per Report (`stuck`), names changed components and exact changed paths, reverts nothing, runs no `git fetch`, and executes no ticket writes.
- **Default lane precondition failure, changed-root stop, or `stop` after architectural cards:** On continuation into default `Select`, a failed default admission (non-default branch or unsynced checkout), changed-root safety stop, or explicit `stop` executes zero external tracker writes, ends per Report, and lists any unfiled recorded architectural Ticket picks alongside `<run>`. Choosing early `go` during the architectural card walk avoids default `Select` entirely and executes architectural Ticket picks cleanly on any branch without `git fetch` or telemetry ref writes.

## Tests

- AC 1 (human-only flag, `--architecture <dir>` strictly read-only pre-Select lane, plain `housekeeping` unchanged, early `go` and ticket-only settlement leave files, raw `.git/index` bytes, symbolic HEAD, refs, and telemetry refs untouched) - `skills/housekeeping/scripts/test_arch_audit.py` (`test_discover_and_verify_clean_passes_on_unchanged_repo`, `test_stale_index_stat_cache_unchanged_by_observation`, `test_verify_clean_fails_on_second_dirty_edit_branch_switch_index_or_ref_change`, `test_discover_and_verify_clean_unborn_repo`), `extensions/telemetry-leg-no-write.test.ts` (confirmed ticket, declined ticket, and standalone `shape-ticket` telemetry runtime tests), `eval/housekeeping/architecture.test.mjs`, and `scripts/ci.mjs` (`skill-size-lint`, `gate-contract-lint`, `gauntlet-tree-lint`).
- AC 2 (reads root and nested `<target>/ARCHITECTURE.md`, `AGENTS.md`, and root `REVIEW.md` via `#241`'s `gauntlet-rules-walk --include-review` using `--paths-file` with `<rel-target>` included for non-root empty targets; evaluates all five classes) - `skills/housekeeping/scripts/test_arch_audit.py` (`test_discover_records_root_nested_target_rules_and_review`, `test_discover_empty_target_walks_target_rules`, `test_validate_accepts_all_five_classes_and_rejects_unknown`), `eval/housekeeping/architecture.test.mjs`, and `eval/housekeeping/samples/architecture-audit/`.
- AC 3 (cross-file tracing, canonical endpoint/manifest validation, independent edge verification rejecting false edges with two valid quotes) - `skills/housekeeping/scripts/test_arch_audit.py` (`test_validate_drops_unverified_snippets_lines_and_paths`, `test_validate_canonicalizes_aliases_and_rejects_same_file`, `test_validate_allows_inbound_callee_in_manifest_and_orders_ownership_peers`, `test_validate_tracks_shard_not_reviewed`), `eval/housekeeping/architecture.test.mjs` (false edge with two real quotes rejected before counting), and `eval/housekeeping/samples/architecture-audit/`.
- AC 4 (`housekeeping` card presentation, observable counts, no opaque numeric scores, `file:line` + edge + `currently X -> target Y`, rule provenance and `inferred`-doubt recommendation, zero-finding continuation) - `skills/housekeeping/scripts/test_arch_audit.py` (`test_summarize_renders_observable_counts_rule_provenance_and_card_payloads`, `test_summarize_empty_survivors_reports_zero`) and `eval/housekeeping/samples/architecture-audit/`.
- AC 5 (`Ticket`/`Ignore` picks only, pre-seeded hotspot evidence, sequential `/skill:shape-ticket` confirmation gate, single Ticket-queue drain across normal Fix, empty default Select, clean default Check, declined tickets, and non-executing admission/stop exits) - `eval/housekeeping/architecture.test.mjs` and `eval/housekeeping/samples/architecture-audit/`.
- AC 6 (generic, tested Python scripts, Project overrides budget/path skips, `forge-skill` rules, `README.md`, `eval/housekeeping/intent.md` + `report.md`) - `pytest`/`pyright`/`ruff` on `skills/housekeeping/scripts/`, `npm test`, `node --test eval/housekeeping/architecture.test.mjs`, and `node eval/run.mjs housekeeping architecture-audit`.
- Edge/error - missing `#241` walker bin exits nonzero - `skills/housekeeping/scripts/test_arch_audit.py` (`test_discover_missing_rules_walk_exits_nonzero`).
- Edge/error - invalid, `.git`, or repo-escaping target directory exits nonzero - `skills/housekeeping/scripts/test_arch_audit.py` (`test_discover_invalid_git_or_outside_dir_exits_nonzero`).
- Edge/error - repo-root scan excludes `.git` metadata - `skills/housekeeping/scripts/test_arch_audit.py` (`test_discover_root_target_excludes_git_metadata`).
- Edge/error - empty directory after ignore/binary/symlink/spec-plan/skip filtering - `skills/housekeeping/scripts/test_arch_audit.py` (`test_discover_empty_after_filters`).
- Edge/error - budget selection records `omitted_by_budget_count` cleanly while incomplete enumeration exits nonzero - `skills/housekeeping/scripts/test_arch_audit.py` (`test_discover_budget_selection_vs_incomplete_enumeration`).
- Edge/error - malformed candidate JSON exits nonzero - `skills/housekeeping/scripts/test_arch_audit.py` (`test_validate_malformed_candidates_exits_nonzero`).
- Edge/error - read-only breach detected on raw index bytes, second edit to dirty/untracked file, same-commit branch switch, or ref change - `skills/housekeeping/scripts/test_arch_audit.py` (`test_verify_clean_fails_on_second_dirty_edit_branch_switch_index_or_ref_change`).

## Documentation impact

Evaluated under `skills/gauntlet/documentation-impact.md`:

- Feature / user-facing docs introduced: none
- Materially amended existing docs: `README.md` (clears Major procedures and Operations/tunable parameters: documents `/skill:housekeeping --architecture <dir>` and the `uv` prerequisite), `doc/gate-contract.md` (clears Communication contracts/integrations: registers the `housekeeping/card` rendering site in `skills/housekeeping/reference/architecture.md` and architectural Report outcomes under `housekeeping`), `CHANGELOG.md - deferred: release`
- Derived / memory docs invalidated: none

## Out of scope

- Automatically editing code or opening refactoring pull requests for architectural debt classes.
- Replacing `/skill:housekeeping`'s default directory cleanup lane or adding a standalone top-level skill.
- Re-implementing rule-document walking, symlink canonicalization, or one-hop link resolution owned by `#241` (`bin/gauntlet-rules-walk.mjs`).
- Folding in `#243`'s `ARCHITECTURE.md` ancestry expansion for `chase-bug`, `shape-ticket`, and default `housekeeping`.
- Shipping language-specific static AST or regex import parsers inside `arch_audit.py`.
