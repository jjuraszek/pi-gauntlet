---
name: forge-skill
description: Use when creating or editing a SKILL.md, a skill's reference file or bundled script, an agent persona, a prompt template, a slash command, or a file the repo's AGENTS.md or CLAUDE.md routes here, in pi or Claude Code - including one-line edits - or when such a file exceeds 500 lines, gains if/else branching, or drifts from imperative voice; the authoring skill for repos that follow gauntlet's conventions.
---

# Forge Skill

## Overview

Use this skill for `SKILL.md`, a skill's reference files and bundled scripts, agent personas, prompt templates, and slash commands in pi and Claude Code. Every sentence below is a rule to apply or a fact to check.

## Conventions

Skills only; persona conventions are in ## Persona rules.

Sources: pi - `docs/skills` in `@earendil-works/pi-coding-agent`; Claude Code - `code.claude.com/docs/en/skills`.

| Item | pi | Claude Code |
|---|---|---|
| Frontmatter | `---` on line 1, `name` and `description`, closing `---` | Same; an unknown field is ignored silently; unparseable YAML loads the skill with no fields |
| `name` | Lowercase letters, digits, hyphens; no leading, trailing, or doubled hyphen; at most 64 chars; match the directory name (Agent Skills standard; pi does not enforce it) | Display label for a personal or project skill (the command is the directory name); the last command segment for a plugin skill |
| `description` | At most 1024 chars; a skill without one is not loaded | Recommended; `description` plus `when_to_use` is cut at 1536 chars in the listing |
| Harness-only fields | `license`, `compatibility`, `metadata`, `allowed-tools` (spec-listed, not enforced) | `when_to_use`, `argument-hint`, `arguments`, `user-invocable`, `allowed-tools` (enforced) |
| `disable-model-invocation: true` | Command-only skill | Same; also excluded from subagent preload |
| Invocation | `/skill:name [args]` | `/name [args]`, or `/plugin:name` for a plugin skill |
| Supporting files | Use `reference/<topic>.md` (pi docs show `references/`); read it at the step that names it. Put executable helpers in `scripts/`. Run them by skill-relative path instead of loading them as prose. Keep dispatch payloads beside `SKILL.md`. Under `skills/gauntlet/`, use [Gauntlet file placement](#gauntlet-file-placement) instead. | Any file linked by relative path; `references/`, `scripts/`, `assets/` by convention; `scripts/` files are executed, not loaded |
| Substitutions | None; the body is read as written | Argument tokens and `CLAUDE_*` variables in the dollar form expand before the model reads the body. In prose, prefix an argument token with one backslash (backslash, dollar, ARGUMENTS) and name a variable bare (`CLAUDE_SKILL_DIR`) |
| Locations | `.pi/skills/`, `~/.pi/agent/skills/`, `.agents/skills/`, `~/.agents/skills/`, a package's `skills/` dir | `.claude/skills/`, `~/.claude/skills/`, a plugin's `skills/` dir; `.agents/skills/` is not read |
| Reload after edit | `/reload` | Watched for `.claude/skills/` and `~/.claude/skills/`; a plugin skill needs a new session |

### Gauntlet file placement

Under `skills/gauntlet/`, put each step the tracker names in its phase or engine directory. Keep the brainstorm entry, `SKILL.md`, at the tree root and count it as a reader in `brainstorm/`.

Place anchored files at the directories below, relative to `skills/gauntlet/`:

| File | Directory | Owner |
|---|---|---|
| `worktrees.md` | `.` | Run setup |
| `receiving-review.md` | `.` | Integrated-wave and verify review |
| `tdd.md` | `implement/` | Regression tests in `receiving-review.md` |
| `implementer-prompt.md` | `implement/waves/` | `waves.md` |
| `wave-reviewer-prompt.md` | `implement/waves/` | `waves.md` |

For each remaining file, count the run files that reference it by path. Place it in the lowest directory containing all its phase readers, counting an anchored reader in its assigned directory. Put a file read by more than one phase beside the entry file; put a file read by both engines but no other phase in `implement/`.

Ignore readers already beside the entry file, except the entry itself. When those shared files are the only run readers, place the referenced file beside them. Report any unanchored file with no run reader as unplaced; give it an anchor naming its owner to keep it.

Link from skills outside the run to the file at its assigned location; external readers do not change placement. For example, those skills read [the menu layout](../gauntlet/menu-layout.md), [commit wording](../gauntlet/commit-message.md) and [return-file cleanup](../gauntlet/return-file.md) beside the entry file.

## Authoring rules

These rules bind the lines an edit adds or changes. Leave other lines alone.

- Imperative voice. Write instructions as commands. Never "should", "consider", "you may want to", "it is recommended".
- Low conditionality. One path per step: branch only on a runtime fact the model can observe - a tool result, a file's presence, a settings value - never on the reader's judgment. Two branches is the ceiling; a third goes into a table, or for a skill a reference/ file.
- Minimal diff. A rule change touches the sentence that owns the rule, not the section. Never restate a rule in a second place; link the owner.
- No history. An instruction file states current rules only: an added or changed line carries no date, no "previously"/"formerly"/"as of" clause, and no narration of a rule's past - that goes to the commit body, the ticket, or the spec; a one-clause operational reason stays, and a date that is itself a rule (a freeze window) stays. The one exception to Minimal diff and to "Leave other lines alone": an edit that changes a rule inside a changelog, a dated-entry list, or a "previously" section moves that section's surviving rules into the section that owns their topic and deletes the history section in the same edit; a history section the edit does not touch stays. Example: `2025-03-02: builds now use the release profile because debug ran out of memory` under `## History` becomes `Build with the release profile (debug runs out of memory)` under `## Deploy`, and `## History` is deleted.
- Skills only: Oversized file. A change touching a file over 500 lines extracts the concern it touches - or the largest self-contained `##` section - in the same change and leaves a one-line "read X now" pointer at the step that needs it. Use `reference/<topic>.md` for the extraction; under `skills/gauntlet/`, use [Gauntlet file placement](#gauntlet-file-placement) instead.
- Skills only: Bundled scripts. In each step you add or change, move repeatable deterministic mechanics into a tested bundled script: pagination and multi-call collection, joins, sorting, counting and ranking by fixed keys, environment and host detection, path resolution, structured parsing and reconciliation, fixed formatting and rendering, and bounded polling loops. Leave untouched steps alone. Keep judgment, synthesis, drafting, human approval gates and failure recovery in `SKILL.md` prose alongside essentials and pointers to references and scripts. Follow [Bundled scripts](#bundled-scripts) for the script contract.
- Recipe over prohibition. A shape or quality problem gets a statement of what the output is; a discipline problem gets one explicit rule. Never a list of things to avoid.
- No nuance clauses. "Unless it matters", "when appropriate", "if needed" reopen the decision; delete them or name the observable condition.
- Skills only: Description is a trigger. State when to load the skill (symptoms, file types, situations); never summarize its steps.
- One example. One concrete example per rule, never three.
- Skip what the model knows. No explanations of git, shell, or the harness.
- Skills only: Never force-load. Cross-reference a skill by its invocation name (pi `/skill:name`, Claude Code `/name` or `/plugin:name`); never with `@`.
- ASCII punctuation, compact `|---|` table separators, present tense.

## Bundled scripts

Skills only. Apply the layout, file size cap, CLI and approval contract, sibling tests and checks to new and edited scripts, including those shipped with pi-gauntlet. Apply the runtime default only to new helpers. Use the script size rule here in place of the oversized instruction file rule.

| Case | Rule |
|---|---|
| Project overrides | Replace the named defaults with plain text directly under `# forge-skill` in `gauntlet.md`: language, runner command, directory layout, test/lint/type commands or line cap. Use no subsection. |
| Existing CLI or module covers the step | Reuse an entrypoint directly only if it lives in the effective script directory (default `scripts/`) and meets the CLI contract below. Otherwise bundle a thin tested adapter there that invokes the CLI or imports the shared module. |
| Mutating path | Support `--dry-run` to print the exact planned targets and changes without modifying state. Omit `--dry-run` for read-only scripts. |
| File size | Check each script and test with `wc -l` (default cap: 500 lines inclusive). Keep files at or under the cap intact. Above it, split cohesive helpers into sibling modules in the same directory behind a thin CLI entrypoint. |

Default new helpers to Python 3.14 with PEP 723 inline metadata. Start the script with this header. Use the standard library unless the operation would duplicate library functionality; list required packages in `dependencies`. Omit `from __future__ import annotations` (Python 3.14 evaluates annotations lazily).

```python
# /// script
# requires-python = ">=3.14"
# dependencies = []
# ///
```

Write `uv run scripts/<name>.py` in `SKILL.md`. Resolve the path against the loaded skill directory before execution, not the repository root. Follow [Conventions](#conventions) for substitutions. List runtime prerequisites including `uv` and a recovery command in `SKILL.md`. On startup failure from a missing prerequisite, tell the user what is missing and give the command instead of installing it.

Read authoritative inputs directly. Expose `-h`/`--help`. Check required external tools, files, and environment variables before starting work. Emit compact JSON or labeled lines on stdout and diagnostics on stderr. Exit nonzero with an actionable stderr hint for missing binaries, environment variables or files, invalid input, or truncated or incomplete results. Never report partial data as success.

Treat script output as evidence only. Never delegate approval to the script. In `SKILL.md`, ask the human to approve the exact targets (resolved destination and item IDs) and changes (full payload) previewed by `--dry-run`. Pass that approved preview to the script. Before writing, compare the entire current plan with the preview and apply only the matching plan. On any mismatch, exit nonzero without writing; rerun `--dry-run` and obtain fresh approval in prose.

Put sibling unit tests in `scripts/test_<name>.py`. Test core logic, `--dry-run` without side effects on mutating paths, and nonzero exits for failures and truncation. Test that changing the destination alone, the IDs or the payload blocks the write. Run these checks on the resolved script directory, including tests. Replace `[--with-requirements <script>]` with one `--with-requirements <script>` per helper with nonempty `dependencies`; omit it for none.

```sh
uv run --no-project --python 3.14 --with pytest [--with-requirements <script>] pytest <scripts-dir>
uv run --no-project --python 3.14 --with pyright --with pytest [--with-requirements <script>] pyright --pythonversion 3.14 --warnings <scripts-dir>
uvx ruff format --isolated --check --target-version py314 --line-length 120 <scripts-dir>
uvx ruff check --isolated --target-version py314 --line-length 120 --select E,W,F,I,N,UP,B,C4,SIM,FURB,RUF,PERF,ARG001,ARG002,ERA,PIE,RET --ignore E501,B008,SIM105 --per-file-ignores 'test_*.py:ARG' <scripts-dir>
```

Run Pyright from a directory outside the project with no configuration to use its default `standard` mode with warnings treated as failures. Keep Ruff isolated from project settings. Inspect the imports for the annotations rule.

## Persona rules

A persona is an `agents/<name>.md` file dispatched by name (pi-cohort `subagent({ agent })`, Claude Code subagents); its body is the child's entire system prompt. Frontmatter fields: the "Agent frontmatter" table in pi-cohort's agents-and-chains doc; a project's pins: its personas doc ("Frontmatter knobs" in this repo's `doc/personas`). Every `## Authoring rules` bullet without a `Skills only:` marker binds here too.

- Whole prompt. pi-cohort assembles no base prompt, AGENTS.md, or skills catalog around the body unless `inheritProjectContext` or `inheritSkills` opts in; Claude Code replaces its default prompt with it. Open with the role and why it exists, state the output contract the caller parses before any method; when the caller parses a closing line, keep it last.
- Routing label. `description` is the one-sentence dispatch label the orchestrator's agent list shows: name when to dispatch, and write `Not for direct dispatch` when a skill owns the call. Never a summary of the body.
- Frontmatter pin. Leave every line the edit does not touch byte-identical, and leave frontmatter untouched unless the request names a knob - a pinned field removes the matching `agentOverrides` knob, so the request states the pin; a line the edit rewrites follows the ASCII rule like any other. Never pin `model`.
- Narrow tools. `tools` and `inherit*` list the operations the job performs and nothing else; a reviewer keeps `bash` when its caller injects a scoped command. A non-implementing persona with `bash` sets `completionGuard: false`; an implementing persona keeps the guard unless its caller owns an equivalent edit-less-completion check named in the project's personas doc. Document the exception there.
- Contract strings. A sentence a caller parses - closing line, mode discriminator, verdict word - changes only together with its caller; the project's validator pins them. Example: `lean: nothing to cut` stays verbatim.
- No skill machinery. No `/skill:` cross-reference and no `reference/` file: the body is read whole and nothing beside it is loaded (frontmatter `skills:` injects named skills; it is a knob, not a file split). A persona over 500 lines splits by job into a second persona.
- Reload. pi-cohort re-reads `agents/` on every dispatch, so an edit is live at the next call; Claude Code needs a new session.

## Edit procedure

1. Read the whole file.
2. Locate and edit the sentence that owns the rule you are changing (see Minimal diff; under No history, the history section it sits in).
3. Read the changed lines back against `## Authoring rules`.
4. Run `wc -l` on instruction files; over 500 lines, a skill extracts per the oversized-file rule, a persona splits by job. For edited scripts, follow [Bundled scripts](#bundled-scripts): check the effective layout, split files over the effective cap and run the effective tests, lint and type checks.
5. Skill, pi: run /reload. Persona, pi: nothing. Claude Code: start a new session.

## Test (optional)

Run after adding a rule or rewording a discipline rule.

1. Write one scenario prompt the rule governs.
2. In one turn dispatch two fresh workers: the loaded worker's task is the scenario plus the full `SKILL.md` body; the baseline worker's task is the scenario alone.
3. Compare the two outputs. Fold every excuse the baseline gives into the rule sentence it evades.

| Harness | Dispatch |
|---|---|
| pi | `subagent({ agent: "worker", context: "fresh", task })` twice, one task with the body appended |
| Claude Code | The harness's subagent dispatch tool, twice, same split |
| pi, persona | baseline: `subagent({ agent: "worker", context: "fresh", task })` with the pre-edit body appended; loaded: `subagent({ agent: "<name>", context: "fresh", task })` after the edit - pi-cohort re-reads `agents/` per dispatch, so capture the pre-edit body first |

## Project overrides

If `gauntlet.md` exists - checked in order: `.pi/gauntlet.md`, `<repo root>/gauntlet.md`, `<repo root>/doc/gauntlet.md`; first found wins - read it. Skip the read only when the file from the same repository at the same trusted revision is already in context. Apply, without a relevance judgment, these sections of `# shared`: `## issue-tracker`, `## worktrees`, `## verification`, `## cleanup`, `## siblings`, `## deployment`, `## spec-index`. Apply the whole `# forge-skill` block. Apply nothing else from the file: no other block, no text directly under `# shared`, no other section of `# shared`.

The recognized headings, their readers, and the rules an override cannot change are listed in the [configuration front door](../../README.md#project-specific-overrides); an override extends or replaces the step it names and never lifts this skill's HARD CONSTRAINT or MUST text.
