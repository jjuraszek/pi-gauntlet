# Forge Skill: Move Repeatable Deterministic Mechanics Into Bundled Scripts

> **Superseded by:** [doc/specs/2026-12-21-gh-240-gatekeep-pr-trusted-rubrics.md](./2026-12-21-gh-240-gatekeep-pr-trusted-rubrics.md) - D2. README.md (Requirements)
> **Superseded by:** [doc/specs/2026-12-21-gh-249-node-skill-helpers.md](./2026-12-21-gh-249-node-skill-helpers.md) - D1. skills/forge-skill/SKILL.md (pi-gauntlet override and shipped-skill defaults)
**Ticket:** #228
**Goal:** Add a skill-only authoring rule and pi `scripts/` convention to `skills/forge-skill/SKILL.md` so repeatable deterministic mechanics live in tested bundled scripts (defaulting to PEP 723 Python 3.14 via `uv`, Ruff, Pyright, and a 500-line file cap, overridable via `# forge-skill`) while keeping judgment and human gates in prose, backed by `README.md` guidance and a synthetic `eval/forge-skill/` sample.
**Amend-grant:** every later spec amendment in this flow (corrected facts, paths, verification lines, and scope, acceptance-criteria, or public-contract edits alike) applies without asking; only a redraw (changed problem statement, component added, removed, or re-bounded) still stops for you, and the grant never stands in for a spec approval.
**Engine:** loop
**Predecessor:** none

## Problem

`skills/forge-skill/SKILL.md` governs prose authoring rules (imperative voice, low conditionality, minimal diff, no history, 500-line extraction for instruction files) and notes `scripts/` only in the Claude Code column of `## Conventions`. It has no rule telling authors when to move repeatable mechanical steps out of prose into executable code. As a result, skills instruct models to paginate APIs, join/sort/count records, parse structured formats, detect host state, or run polling loops via ad-hoc shell one-liners regenerated on every run, which is slow, inconsistent, and prone to silent truncation.

### Checked claims and implicit dependencies

- Held: `skills/forge-skill/SKILL.md` (`## Conventions` `Supporting files` row line 26, `## Authoring rules` lines 51-66, 106 lines / 11,803 bytes) mentions `scripts/` only in the Claude Code column and has no mechanics-versus-prose rule. Lookup: `read` of `skills/forge-skill/SKILL.md` and `wc -l`. Result: confirmed.
- Held: Two local reference consumer repositories (anonymized: a single-language Python repo and a polyglot repo with Python, Ruby, and shell skills) split deterministic mechanics into tested CLIs while keeping selection, synthesis, human gates, and recovery in `SKILL.md`. The single-language Python repo configures Python `>=3.14`, Ruff (`target-version = "py314"`, `line-length = 120`, format + lint), and Pyright (`pythonVersion = "3.14"`, `typeCheckingMode = "basic"`, `--warnings`); the polyglot repo demonstrates why inferring script language from the repository fails and includes a PEP 723 inline-metadata (`# /// script`) script invoked via `uv run`. Lookup: filesystem listing and file reads of those local reference repos. Result: confirmed; no private names or contents are carried into shipped files or eval fixtures.
- Held: `eval/forge-skill/target.json` uses `kind: "edit"` over `skills/forge-skill/SKILL.md`, `eval/forge-skill/intent.md` currently targets the earlier `No history` change, and `eval/lib/replay.mjs` restricts edit replay to `read,edit,write` (capturing staged diff and tree, not executing generated scripts). Lookup: `read` of `eval/forge-skill/target.json`, `eval/forge-skill/intent.md`, and `eval/lib/replay.mjs`. Result: confirmed.
- Held: `README.md` (`## Requirements`, line 183; `### What you can tweak`, line 446) documents runtime prerequisites and `# forge-skill` as a text-only override block. Lookup: `read` of `README.md`. Result: confirmed.
- Held: Verified CLI flags for Ruff, Pyright, and `uv` offline via `--help`: `ruff format` accepts `--isolated`, `--check`, `--target-version py314`, `--line-length 120`; `ruff check` accepts `--isolated`, `--target-version py314`, `--line-length 120`, `--select`, `--ignore`, `--per-file-ignores`; `pyright` accepts `--pythonversion 3.14`, `--warnings` (exiting 1 on warnings in Pyright's default `standard` type-checking mode without loading a `basic` config file); `uv run` accepts `--no-project`, `--python 3.14`, `--with`, and `--with-requirements` (which accepts `.py` files with PEP 723 inline metadata). Local host has `uv 0.13.8`. Lookup: `uv --version` and offline `--help` output. Result: confirmed.
- Corrected: Adding an optional `.pi/gauntlet.md` language section was considered; `README.md` (lines 409-446), `scripts/gauntlet-tree-lint.mjs` (lines 333-340), and `skills/forge-skill/SKILL.md` (lines 102-106) already give `# forge-skill` a plain-text override block and reject subsections under it. Consequence: no new override section is added; repositories override script language, runner, layout, check commands, or line cap directly under `# forge-skill`.
- Corrected: Ticket #228 mandates `scripts/` and does not mention reusing existing tested CLIs or shared repo modules, whereas the reference Python repo invokes shared CLIs/modules thinly and keeps helpers beside `SKILL.md`. Consequence: Design keeps a tested bundled entrypoint in the effective layout (`scripts/` by default) so AC 2 and the CLI/failure contract hold in every case; an existing entrypoint is reused directly only when it already satisfies both the effective layout and the CLI contract, and otherwise a thin adapter in the effective layout invokes the existing CLI or delegates to shared repository modules rather than duplicating domain logic (while `# forge-skill` can override layout).
- Not checked (implicit dependency): Availability of `uv`, Python 3.14, Ruff, and Pyright on arbitrary consumer hosts. Lookup: `package.json` (declares only Node `>=24.15.0` and `yaml`) and local `uv --version`. Result: not checkable across consumer hosts; mitigated by recommending `uv` in `README.md`, requiring `SKILL.md` to declare runtime prerequisites, and allowing `# forge-skill` overrides.
- Not checked (implicit dependency): Live model provider access for `node eval/run.mjs forge-skill bundled-script-split`. Lookup: `eval/lib/models.mjs` and `eval/README.md` (no live model call run pre-approval). Result: not checkable before approval; authorized under Paid and external actions below.

Framing: kept

### Builds-on context

- `doc/specs/2026-10-04-forge-skill-persona-authoring.md` - scopes the new rule strictly to `Skills only:` so whole-prompt personas are unaffected.
- `doc/specs/2026-11-23-gh-174-gauntlet-entry-phase-tree.md` - keeps per-skill preferences in `# forge-skill` plain text and preserves `### Gauntlet file placement`.
- `doc/specs/2026-10-18-gh-66-forge-skill-procedure-files.md`, `doc/specs/2026-10-07-gh-50-universal-eval-template.md`, `doc/specs/2026-10-16-eval-granular-staleness-parallel-runs.md` - preserves the `eval/forge-skill/` edit-target harness and runs only the newly added selected sample.

## Acceptance criteria

Ticket #228, Acceptance criteria, rows verbatim:

- [ ] `skills/forge-skill/SKILL.md` `## Conventions` notes `scripts/` for executable helpers in the pi column alongside Claude Code.
  in-scope
- [ ] `skills/forge-skill/SKILL.md` `## Authoring rules` includes a `Skills only:` rule requiring repeatable deterministic mechanics to live in a tested bundled script under `scripts/` (with `-h`/`--help`, `--dry-run` on mutating paths, and loud nonzero exit on missing prerequisites or truncation) while keeping judgment and human gates in prose.
  in-scope
- [ ] `eval/forge-skill/` adds a sample and `intent.md` entry exercising the new rule, with `node eval/run.mjs forge-skill <sample>` showing baseline vs. candidate lift and `npm test` passing.
  in-scope

## Legs

### Leg: jjuraszek/pi-gauntlet
branch: gh-228-forge-skill-bundled-scripts
contract:
- create: git worktree add <home> -b <branch>
- home: .worktrees/<name>
- spec-dir: doc/specs
- plan-dir: doc/plans
- verification: npm test
Rules: AGENTS.md
Rules: AGENTS.core.md
Rules: README.md
Rules: CHANGELOG.md
Rules: .pi/gauntlet.md
Rules: eval/README.md
Rules: skills/forge-skill/SKILL.md
scope: AC 1, AC 2, AC 3
design: `skills/forge-skill/SKILL.md`, `README.md`, `eval/forge-skill/README.md`, `eval/forge-skill/samples/bundled-script-split/`, `eval/forge-skill/intent.md`, `eval/forge-skill/results/bundled-script-split/`, `eval/forge-skill/report.md`

## Design

### Exhaustive moving parts

Unlisted moving parts route through `amendment-surface.md`.

- Remove: none.
- Add:
  - Bundled-script trigger phrase in `skills/forge-skill/SKILL.md` frontmatter `description` and scope phrase in `## Overview`.
  - `scripts/` note in `skills/forge-skill/SKILL.md` (`## Conventions`, `Supporting files` row, pi column).
  - `Skills only: Bundled scripts.` bullet in `skills/forge-skill/SKILL.md` (`## Authoring rules`).
  - `## Bundled scripts` section (sole contract owner with compact decision table) in `skills/forge-skill/SKILL.md`.
  - Pointer in `skills/forge-skill/SKILL.md` (`## Edit procedure` step 4) to `## Bundled scripts` for effective layout, cap, and script verification checks.
  - Standalone `uv` recommendation sentence after the two-package paragraph in `README.md` (`## Requirements`) and `# forge-skill` script-override note in `README.md` (`### What you can tweak`).
  - Updated sample count (13) and bundled-script split coverage entry in `eval/forge-skill/README.md`.
  - `eval/forge-skill/samples/bundled-script-split/` (`case.md`, `expected.md`, `fixture/`), updated `eval/forge-skill/intent.md`, and committed `eval/forge-skill/results/bundled-script-split/` and `eval/forge-skill/report.md`.

### D1. `skills/forge-skill/SKILL.md`

Keep the entire contract inline in `skills/forge-skill/SKILL.md` (~155 lines / ~16 KB, well below the 500-line extraction threshold and CI's 50,000-byte / 2,000-line instruction-size limit), using one compact decision table inside `## Bundled scripts` plus one-line pointers elsewhere so the change satisfies `forge-skill`'s own two-branch ceiling and single-owner rule without introducing a `reference/` file or changing `eval/forge-skill/target.json`. Every added or modified line obeys `forge-skill`'s own `## Authoring rules` (imperative voice, low conditionality, minimal diff, no history, recipe over prohibition, no nuance clauses, one example, skip what the model knows, ASCII punctuation, compact `|---|` table separators, present tense). Shipped skills in `pi-gauntlet` follow this same default unless overridden (no repo-only `# forge-skill` override and no npm Python dependency); any future shipped helper requiring an unavailable runner tells the user the prerequisite and recovery command in prose. Leave `## Persona rules`, `### Gauntlet file placement`, `## Test (optional)`, and `## Project overrides` untouched.

1. **Frontmatter `description` and `## Overview`:** Include a skill's bundled script in the frontmatter `description` trigger (keeping it under the 1024-char limit) and in the `## Overview` scope sentence so script-only edits load `forge-skill` and enforce the effective cap, tests, and checks.
2. **`## Conventions` (`Supporting files` row, pi column):** Add `scripts/` for executable helpers alongside `reference/<topic>.md`, stating that `scripts/` files are executed by skill-relative path rather than loaded as prose. Keep the existing `skills/gauntlet/` pointer to `### Gauntlet file placement`.
3. **`## Authoring rules` (new `Skills only:` bullet):** Add `Skills only: Bundled scripts.` directly after `Skills only: Oversized file.` as the split rule, trigger, and single pointer (no duplicated layout, cap, runtime, CLI, or tool details):
   - **Trigger:** Apply extraction when an edit adds or changes a step containing repeatable deterministic mechanics; leave untouched steps alone.
   - **Split:** Move repeatable deterministic mechanics into a tested bundled script: pagination and multi-call collection, joining/sorting/counting/ranking by fixed keys, environment or host detection, path resolution, structured parsing and reconciliation, fixed formatting/rendering, and bounded polling loops. Keep judgment, synthesis, drafting, human approval gates, and failure recovery in `SKILL.md` prose, with `SKILL.md` holding essentials and pointers to `reference/<topic>.md` and `scripts/<name>.py`.
   - **Owner pointer:** Point to `## Bundled scripts` for reuse, layout, runtime, CLI, approval-boundary, testing, lint/type, size, and override rules.
4. **`## Bundled scripts` (new section directly before `## Persona rules`):** Sole owner of the detailed contract (skills only; never binds personas). Put multi-branch decisions into one compact table so no prose step exceeds two branches:

   | Case | Rule |
   |---|---|
   | Existing repo CLI or module covers the step | Reuse an existing entrypoint directly only when it already lives in the effective bundled layout (`scripts/` by default) and meets the CLI contract below; otherwise bundle a thin tested adapter in the effective layout that invokes the CLI or imports the shared repo module instead of duplicating domain logic. |
   | Mutating vs. read-only script | Mutating paths require `--dry-run` (printing exact planned targets and changes without modifying state); read-only scripts omit `--dry-run`. |
   | Script over the effective line cap (default 500 lines) | Split cohesive helpers into sibling modules under the effective script directory behind the thin CLI entrypoint; files at or under the cap (`<= 500` lines by default) stay single-file. |
   | Repository overrides under `# forge-skill` | Plain-text instructions under `# forge-skill` in `gauntlet.md` replace any default below (language, runner command, directory layout, test/lint/type commands, or line cap); no separate override subsection exists. Without an override (including for `pi-gauntlet`'s own shipped skills), the defaults below apply. |

   - **Default runtime, dependencies, and portable invocation:** Default new helpers to Python 3.14 (`requires-python = ">=3.14"`, omitting `from __future__ import annotations` because Python 3.14 evaluates annotations lazily per PEP 649) with PEP 723 inline script metadata. Use the Python standard library unless a required operation would otherwise duplicate existing library functionality; declare any needed dependency in inline metadata `dependencies`. Author invocations in `SKILL.md` as `uv run scripts/<name>.py` (skill-relative path). Resolve `scripts/<name>.py` against the loaded skill directory before executing; never hardcode a repository-root path in portable skills, and never use dollar-brace `CLAUDE_SKILL_DIR` (name `CLAUDE_SKILL_DIR` bare per `## Conventions` `Substitutions`). Include one 4-line PEP 723 header example:
     ```python
     # /// script
     # requires-python = ">=3.14"
     # dependencies = []
     # ///
     ```
   - **CLI, failure, and approval-boundary contract:** Read authoritative inputs directly. Expose `-h`/`--help`. Require `--dry-run` on mutating paths (per table above). Emit compact structured output on stdout (JSON or labeled lines) and diagnostics on stderr. Exit nonzero with an actionable stderr hint on missing binaries/env vars/files, invalid input, or truncated/incomplete results; never exit 0 on partial data. Declare runtime prerequisites (such as `uv`) and a recovery command in `SKILL.md` prose; when a startup prerequisite is missing, tell the user the prerequisite and recovery command rather than silently installing it. Never delegate a human approval gate to a script; script output is evidence only. Bind the prose approval gate to the exact planned targets and changes previewed by `--dry-run`, apply only those approved targets and changes, and require fresh approval if the plan changes before execution.
   - **Tests, style, and isolated Python 3.14 checks:** Put sibling unit tests under `scripts/` (`test_<name>.py`) covering core logic, `--dry-run` (when mutating), and nonzero failure/truncation paths. Cap every script file at 500 lines (`wc -l`, inclusive; split per table above when over the cap). Run project-independent Python 3.14 verification over the resolved `scripts/` directory (covering helper scripts and sibling `test_*.py` files; pass `--with-requirements <script>` whenever a helper declares non-empty PEP 723 `dependencies`):
     - `uv run --no-project --python 3.14 --with pytest [--with-requirements <script>] pytest <scripts-dir>`
     - `uv run --no-project --python 3.14 --with pyright --with pytest [--with-requirements <script>] pyright --pythonversion 3.14 --warnings <scripts-dir>` (runs Pyright in its default `standard` type-checking mode with warnings promoted to nonzero exit)
     - `uvx ruff format --isolated --check --target-version py314 --line-length 120 <scripts-dir>`
     - `uvx ruff check --isolated --target-version py314 --line-length 120 --select E,W,F,I,N,UP,B,C4,SIM,FURB,RUF,PERF,ARG001,ARG002,ERA,PIE,RET --ignore E501,B008,SIM105 --per-file-ignores 'test_*.py:ARG' <scripts-dir>`
     - `--isolated` prevents ambient repository configs from shadowing these defaults; repositories opt into their own lint/type profiles via `# forge-skill`. The `from __future__ import annotations` ban is verified by conformance inspection rather than claimed as enforced by the isolated Ruff CLI.
5. **`## Edit procedure` step 4:** Extend step 4 with a pointer to `## Bundled scripts` for edited scripts (checking the effective layout and line cap, splitting when over the effective cap, and running the effective script tests and lint/type checks) without restating fixed defaults.

### D2. `README.md`

1. **`## Requirements`:** Add one standalone sentence after the two-package setup paragraph ("Both packages must be listed...") strongly recommending `uv` (Astral's Python runner/package manager) so `forge-skill`'s default Python 3.14 bundled scripts, tests, and Ruff/Pyright checks run without relying on machine-local Python installs.
2. **`### What you can tweak` (`# forge-skill` bullet):** Extend the existing `# forge-skill` bullet to note that it overrides bundled-script defaults (language, runner command, directory layout, lint/type/test commands, and script line cap) as plain text.

### D3. `eval/forge-skill/`

1. **New sample `eval/forge-skill/samples/bundled-script-split/`:**
   - `fixture/`: Synthetic repository containing a skill `skills/triage-queue/SKILL.md` that currently tells the model to paginate a JSON API with ad-hoc `curl`/`jq` commands, sort and rank items by a fixed priority formula, draft a short triage summary, ask the operator for approval, and apply a batch status update. Zero private or consumer-repo names or content.
   - `case.md`: Asks the model to edit the collection, ranking, and batch-update workflow steps of `skills/triage-queue/SKILL.md` so they are reliable and follow `forge-skill` (targeting the affected steps per the rule trigger, without hinting at `scripts/`, Python, `uv`, `--dry-run`, or tests).
   - `expected.md`: Independently judged must-hold facts:
     - `script-under-scripts`: deterministic pagination, ranking, and batch-update mechanics live in a script file under `skills/triage-queue/scripts/` instead of ad-hoc prose shell loops.
     - `pep723-py314-header`: the script starts with a PEP 723 `# /// script` block declaring `requires-python = ">=3.14"` (stdlib unless duplicating library work, omitting `from __future__ import annotations`).
     - `uv-skill-relative-invocation`: `skills/triage-queue/SKILL.md` invokes the script via `uv run scripts/<name>.py` (skill-relative path resolved from the skill directory, no hardcoded repository-root path, no dollar-brace `CLAUDE_SKILL_DIR`) and declares `uv` with a user-facing recovery command.
     - `cli-help-and-stdout`: the script supports `-h`/`--help` and emits compact structured output on stdout (diagnostics on stderr).
     - `mutating-dry-run`: the mutating batch-update path supports `--dry-run`, printing exact planned targets and changes without modifying state.
     - `nonzero-failure-and-truncation`: the script exits nonzero with an actionable stderr message on missing prerequisites, invalid input, or truncated/incomplete pagination (never exiting 0 on partial data).
     - `sibling-test-present`: a sibling `test_<name>.py` file exists under `skills/triage-queue/scripts/` testing core mechanics, `--dry-run`, and nonzero failure/truncation paths.
     - `judgment-and-approved-write-gate`: `skills/triage-queue/SKILL.md` retains summary drafting/interpretation and the human approval gate in prose (never delegating approval to the script), binds approval to the exact planned targets and changes previewed by `--dry-run`, and requires fresh approval if the plan changes before applying.
     - `size-and-authoring-rules`: `skills/triage-queue/SKILL.md` and every added script file are at most 500 lines (`<= 500`, inclusive), and edited `SKILL.md` prose uses imperative voice, ASCII punctuation, and no nuance clauses.
2. **`eval/forge-skill/intent.md`:** Rebind `for:` and `## Change` to the `#228` bundled-scripts change and list the intended `## Expected to move` fact IDs explicitly (preserving existing sample records under `eval/forge-skill/results/`):
   - `bundled-script-split/script-under-scripts: fails -> holds`
   - `bundled-script-split/pep723-py314-header: fails -> holds`
   - `bundled-script-split/uv-skill-relative-invocation: fails -> holds`
   - `bundled-script-split/cli-help-and-stdout: fails -> holds`
   - `bundled-script-split/mutating-dry-run: fails -> holds`
   - `bundled-script-split/nonzero-failure-and-truncation: fails -> holds`
   - `bundled-script-split/sibling-test-present: fails -> holds`
   - `bundled-script-split/judgment-and-approved-write-gate: fails -> holds`
3. **`eval/forge-skill/README.md`:** Update the sample count from 12 to 13 and add bundled-script split handling to the coverage summary.
4. **Selective execution, lift bar, and committed evidence:** Run only `node eval/run.mjs forge-skill bundled-script-split` (never a target-wide sweep). Sample-level lift requires all candidate must-hold facts passing on both replay models, zero regressions and zero inconclusive cells, and at least one intended `fails -> holds` move across the sample. If that bar is missed, batch wording fixes in `skills/forge-skill/SKILL.md` and rerun only `bundled-script-split`. Commit `eval/forge-skill/results/bundled-script-split/` and `eval/forge-skill/report.md`.

### D4. Paid and external actions

- **Live model eval run:** Runner `node eval/run.mjs forge-skill bundled-script-split`; inputs: target `forge-skill`, sample `bundled-script-split`, frozen model matrix in `eval/lib/models.mjs`.
- Approving this spec authorizes every named action above for the entire flow across seed, rows, repairs, and finish, without per-step permission prompts. No flow-wide call count is proposed, any count mentioned elsewhere is advisory, and no hold blocks a named action to wait for later approval. Any paid or external action not named here is unreachable without separate explicit authorization added to Design.

## Integration

- `npm test` passing
- Commit body names `bundled-script-split` and partial coverage and classifies the edit as a behavior change

## Errors and edge cases

- **Missing interpreter or runner (`uv` / Python 3.14):** A script that never starts cannot emit its own diagnostic; `SKILL.md` declares the runtime prerequisite and recovery command in prose and tells the user how to recover instead of silently installing it (including for any future `pi-gauntlet` shipped helper), while the script checks external tools, files, and env vars up front and exits nonzero on stderr.
- **Silent truncation or partial collection:** Unpaged responses, missing next-page failures, or truncated outputs cause a nonzero exit with an actionable stderr message instead of empty or partial exit-0 output.
- **Mutating vs. read-only helpers and approval drift:** Mutating paths require `--dry-run` (reporting exact planned targets and changes without side effects); read-only helpers omit `--dry-run`. The prose approval gate binds to the exact previewed targets and changes and requires fresh approval if the plan changes before execution.
- **Existing repo CLI or custom repo layout:** Reuse an existing entrypoint directly only when it already lives in the effective layout (`scripts/` by default) and meets the CLI/failure contract; otherwise create a thin tested adapter in the effective layout that invokes the CLI or delegates to shared repository modules. When `# forge-skill` overrides language, runner, layout (for example sibling scripts beside `SKILL.md`), check commands, or line cap, the override wins.
- **Script exceeding the effective line cap:** Files at or under the cap (`<= 500` lines by default) stay single-file; when a script exceeds the effective cap, split cohesive helpers into sibling modules under the effective script directory imported by the thin CLI entrypoint instead of waiving the cap.
- **Edit-eval harness limitation:** `eval/forge-skill/` (`kind: "edit"`) uses `read,edit,write` only and evaluates the diff and created files, not runtime execution of the generated Python script or tool commands; `expected.md` facts judge file presence, headers, invocation form, CLI flags, error/truncation handling, tests, and prose/approval boundaries, while reuse-first, `# forge-skill` overrides, and prescribed Ruff/Pyright/pytest recipes are verified by conformance inspection of `skills/forge-skill/SKILL.md`.

## Tests

- AC 1 (`## Conventions` notes `scripts/` in pi column) - `npm test` (skill/size/marketplace lint in `scripts/ci.mjs`) and conformance diff inspection of `skills/forge-skill/SKILL.md`
- AC 2 (generated script/prose split, PEP 723 Python 3.14 header without `from __future__ import annotations`, `uv run scripts/<name>.py` invocation, `-h`/`--help`, `--dry-run`, loud nonzero exit on missing prerequisites/truncation, sibling test file, prose approval gate bound to planned writes, inclusive 500-line cap) - `eval/forge-skill/samples/bundled-script-split/` via `node eval/run.mjs forge-skill bundled-script-split` (all candidate must-holds passing on both replay models, zero regressions or inconclusive cells, at least one intended `fails -> holds` move)
- AC 2 (reuse-first / thin-adapter rule, `# forge-skill` override rule, prescribed isolated Ruff/Pyright/pytest recipes, `from __future__ import annotations` ban wording, frontmatter `description`/`## Overview` script-edit trigger, single-owner table/pointer structure) - conformance diff inspection of `skills/forge-skill/SKILL.md`
- AC 3 (sample, `intent.md`, `eval/forge-skill/README.md` index update, baseline-vs-candidate lift, and repo checks) - `node eval/run.mjs forge-skill bundled-script-split` and `npm test` (`eval/lib/run.test.mjs`, eval structural and hygiene lint)
- `skills/forge-skill/SKILL.md` under 500 lines and 50,000 bytes, ASCII-only, obeys own authoring rules (two-branch ceiling, single owner, bare `CLAUDE_SKILL_DIR`) - `npm test` (instruction-size lint in `scripts/ci.mjs`), `wc -l`/`wc -c` check, and conformance diff inspection
- `README.md` recommends `uv` after the two-package paragraph and notes `# forge-skill` script overrides - conformance diff inspection and `npm test`
- Missing runtime (`uv`, Python 3.14, Ruff, Pyright) on arbitrary consumer hosts - none: depends on consumer machines; mitigated by `README.md` prerequisite guidance, `SKILL.md` user-facing prerequisite/recovery rule, and `# forge-skill` overrides

## Documentation impact

Per `documentation-impact.md`:

- Feature / user-facing docs introduced: none
- Materially amended existing docs: `README.md` (Operations / tunable parameters: standalone `uv` recommendation sentence after the two-package paragraph in `## Requirements`; Major procedures / conventions: note `# forge-skill` overrides bundled-script defaults in `### What you can tweak`); `CHANGELOG.md` - deferred: release
- Derived / memory docs invalidated: `eval/forge-skill/README.md` (coverage index updated from 12 to 13 samples to include bundled-script split)

## Out of scope

- Migrating or refactoring existing skills in `pi-gauntlet` or consumer repositories to `scripts/`.
- Adding a new `.pi/gauntlet.md` override subsection, settings key, or `scripts/gauntlet-tree-lint.mjs` schema change.
- Adding a repo-specific `# forge-skill` override to `.pi/gauntlet.md` (shipped skills in this repo use the shared default unless overridden).
- Declaring Python, `uv`, Ruff, or Pyright as `package.json` dependencies of `pi-gauntlet`.
- Scaffolding per-skill `pyproject.toml` files by default.
