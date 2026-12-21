# Housekeeping age rule: offer old specs that no code or doc names for deletion on their own card

> **Superseded by:** [doc/specs/2026-12-21-gh-242-structural-debt-audit.md](./2026-12-21-gh-242-structural-debt-audit.md) - clean-exit ending in "3. Check"
> **Superseded by:** [doc/specs/2026-12-21-gh-249-node-skill-helpers.md](./2026-12-21-gh-249-node-skill-helpers.md) - Design (base-rules.md placement); 2. Rule and setting (reference/base-rules.md)
**Goal:** A `/skill:housekeeping` run shows a second spec card, the age card, listing the selected specs whose file-name date is more than 90 days old (tunable, or off) and which no tracked file outside the spec and plan folders names; the human picks Delete or Keep, and the report names every old spec left off the card and why.
**Amend-grant:** every later spec amendment in this flow (corrected facts, paths, verification lines, and scope, acceptance-criteria, or public-contract edits alike) applies without asking; only a redraw (changed problem statement, component added, removed, or re-bounded) still stops for you, and the grant never stands in for a spec approval.
**Engine:** loop
**Ticket:** #198
**Predecessor:** doc/specs/2026-11-13-housekeeping-gauntlet-workflow-gaps.md - the sentences in "3. Check", "4. Decide", "5. Fix" and "6. Report" that make `spec-superseded` the only spec rule, the only spec card and the only class allowed to delete specs, and the Report line counting specs "searched for the banner only"

## Problem

Housekeeping offers a spec for deletion only when its own title block says another spec fully replaces it. Specs that are simply old stay forever: nothing marks them, so the spec folders only grow and the design-time lookup keeps returning them. The ticket's requester decided, after reviewing #196, #197, #198 and #199 together, on a mechanical rule with a human pick: remove specs older than a grace period, "but keep those specs which are citated by code or docs (ignore dead links in specs)", because "any llm driven judgment won't solve the issue in long run and git history still has those specs". At design approval the requester restated it as "simple blunt 2 step check age+ref (ignore spec ref's)".

In this repository the rule lists 33 of 216 specs: 49 are older than 90 days and 16 of those are named by a tracked file outside the spec and plan folders (14 by `CHANGELOG.md`, 2 by an eval sample). The ticket's second reporter note reports the same four numbers.

Constraints carried from the ticket body and its two reporter notes:

- The rule evaluates the run's existing selection, never the whole corpus regardless of input.
- No model judges whether a design still holds. The proposal is mechanical; deletion happens only after the human picks Delete, and only for the accepted paths after exceptions.
- A mention outside the spec and plan folders takes a spec off the card; it does not merely change the recommendation. A mention inside a spec or plan folder protects nothing.
- Deleting leaves links from other specs dangling; that is accepted. Nothing repairs those links or rewrites supersession marks.
- The existing fully-superseded card keeps precedence and its behavior.
- Deletion writes no index or telemetry row. The spec index drops a missing file at its next refresh.
- Source measurements describe the input, not a target: in the ticket's three measured repositories the rule lists 33 of 216, 147 of 549 and 148 of 711 specs.

Framing: kept (ticket #198) - the second reporter note records the requester's decision for a mechanical, human-picked age rule; the scout's objection (an off switch cuts across the rule that project rules cannot weaken a base rule, and age widens the deletion exception from "fully replaced" to "old") names no alternative.

### Claims checked

Checked at `29f6c9a5a`, 2026-12-03.

| Claim (source) | Lookup | Result |
|---|---|---|
| Specs have one housekeeping rule, firing only on a `fully` mark (ticket Context) | Read `skills/housekeeping/reference/base-rules.md:23`, `reference/check.md:3,28` | Held: `spec-superseded` is the only Specs row; the banner pattern ends `- fully$` |
| The file-name search today's spec rule runs (ticket row 4) | Read `reference/check.md:28` | Held: tracked files at `root`, the spec's basename as a fixed string, counting only files outside both the spec dirs and the plan dirs. It is prose, with no executable form |
| Today's spec card: count, up to three example paths, full list on request, Delete and Keep, per-spec exceptions (ticket row 1) | Read `reference/card.md:31-39,60-70` | Held: `list` shows the numbered list; `<n> except 1 3` leaves those items unchanged; Delete records `fix`, Keep records `ignore` |
| Today's card recommends Keep when an outside file names a listed spec (ticket row 6) | Read `reference/card.md:53-60` | Held |
| The delete job (ticket Idea) | Read `reference/fix.md:33-43` | Held: deletes only accepted `specs` paths, the diff may hold only those deletions, Verify passes when none of them exists. Every sentence keys on the id `spec-superseded` |
| This repository's counts: 216 specs, 49 older than 90 days, 33 listed, 16 kept (second reporter note) | `git ls-files doc/specs`; cutoff `2026-09-04`; `git grep -lF -e <basename>` per old spec with `:(exclude,glob)**/<dir>/**` for `doc/specs`, `docs/specs`, `doc/plans`, `docs/plans` | Held exactly. Exit 1 means no file names the spec; an exit above 1 is an error |
| How many listed specs a newer spec names | Same loop, counting naming files inside the spec dirs | 21 of the 33 are named by some spec, 17 of them by a spec that is not itself old; they stay on the card, as ticket row 4 says |
| A deleted spec drops out of every lookup (second reporter note) | Read `src/bins/gauntlet-spec-index.mjs:271-290`, `README.md:206` | Held: refresh runs on every query and drops rows whose path is gone |
| Marking never deletes; deletion belongs to housekeeping's card (ticket Context, #4) | Read `skills/gauntlet/brainstorm/superseding.md` | Held: "Mark, never delete here" |
| A project can switch the age rule off (ticket row 2) | Read `skills/housekeeping/SKILL.md:70`, `reference/check.md:16`, `README.md:437,641-643` | Corrected: all three say a project rule cannot remove or weaken a base rule. The ticket's decision is adopted; the design names the age setting as the one exception in those three places |
| The report names specs not checked and specs kept (ticket rows 3, 4) | Read `skills/housekeeping/SKILL.md:27-43,60`, `reference/check.md:49` | Corrected: Report reads `<run>/results.md`, `decisions.md` and `run.md`; Check writes to `<run>/findings.md`, and a run with no surviving findings goes straight to Report. The design has Report read Check's record |
| Housekeeping's other configuration (ticket row 2) | Read `README.md:420`, `reference/select.md:61`, `reference/check.md:32`, `skills/housekeeping/SKILL.md:66-70`; the `gauntlet_setting` key list; `.claude-plugin/marketplace.json` | Held with detail: the `# housekeeping` block of the overrides file is text-only and holds the file budget and the command time limit; neither states what an invalid value does. `gauntlet_setting` has no housekeeping key, and housekeeping also ships to Claude Code, where that tool does not exist |
| Dated file names (ticket row 3) | `git ls-files` filtered by a `docs?/specs` component and by `^[0-9]{4}-[0-9]{2}-[0-9]{2}-` | Held with detail: one undated spec, `doc/specs/sync-v5.1.0-cleanup.md`, plus three undated fixture files under `eval/spec-council-applier/samples/*/fixture/doc/specs/` that count as spec-dir files by `reference/select.md:59` |
| The cutoff date is computable without a script | `date -v-90d +%F 2>/dev/null \|\| date -d '90 days ago' +%F` | Held: prints `2026-09-04` here (BSD form); the GNU form is the fallback. No housekeeping file computes a date today |
| No test can run a skill's search on real files (stated during design) | `grep -rn 'return-path-shell\|stage-scratch-shell' scripts skills`; read `scripts/gate-teardown.test.mjs:49-60`, `scripts/ci.mjs:545-575` | Corrected: `scripts/*.test.mjs` extract the fenced `bash` block that follows an `<!-- <name>-shell -->` marker in a skill file and execute it against scratch Git repos, and `scripts/ci.mjs` runs them |
| Housekeeping eval samples exercise the name search | Read `eval/housekeeping/target.json`, `samples/spec-card-named-keep/case.md` | Corrected: the target is `kind: text` with no tools; each case supplies observed state as text. `reference/fix.md` is not in `skillFiles`; a sample adds it with `bundle+:` |
| `eval/housekeeping/*.test.mjs` run in CI | `grep -n housekeeping scripts/ci.mjs` | Not found: they run by hand |
| A harness-portable skill calls a shipped bin | `grep -rn 'gauntlet-[a-z-]*\.mjs' skills`; `find skills agents -type f ! -name '*.md'` | Not found: only pi-only files resolve a bin, and every skill file is Markdown |
| Git history keeps the deleted text (existing card, second reporter note) | Read `reference/select.md:19-24`, `reference/card.md:39` | Corrected for one input: an uncommitted-files run selects modified, staged and untracked files, whose current text Git does not hold. The age card says so for that run |
| The two other repositories' counts and one consumer's link-check behavior (reporter notes) | No checkout of either; the linked chat source returned HTTP 403 | Not checked: the design rests on this repository's reproduction |

Questionary decisions:

- Invalid threshold value: asked `A) skip the age rule for that run and name the bad value in the report B) use 90 days and name the bad value in the report C) stop the run before any check, naming the bad value`. Answer: `A`.
- Approach: asked `A) second spec rule, checked in prose B) shipped script computes the list C) configurable check outside the base rules`. Answer, verbatim: `A, make sure that refered spec's are kept (this can be done mechanically)`. Read as ticket row 4: a spec named by a tracked file outside the spec and plan folders is kept. "Mechanically" is met by two marked shell blocks that a CI test executes and by repeating the name search before deletion.
- Where the setting lives: asked by the requester; answered as a line in the `# housekeeping` block of the overrides file (first found of `.pi/gauntlet.md`, `gauntlet.md`, `doc/gauntlet.md`), not a `settings.json` key. This repository's overrides file has no such block, so the default applies here.

## Acceptance criteria

Ticket #198, Acceptance Criteria, rows verbatim:

- [ ] A housekeeping run whose selection includes specs older than the threshold shows an age card of its own, in the form of today's spec card - the count, up to three example paths, the full list on request - with the same two rows: Delete and Keep. Nothing is deleted unless the human picks Delete, and the human can except individual specs.
  in-scope
- [ ] The threshold is 90 days when the project configures nothing. A project can set another number of days, or switch the age rule off. The setting, its off value and what an invalid value does are documented with housekeeping's other configuration.
  in-scope
- [ ] A spec's age counts from the date in its file name, not from its last edit: an old spec that receives a superseded mark stays old. The card shows that date beside each example and each entry of the full list. A spec whose file name carries no usable date is not listed and is named in the report as not checked.
  in-scope
- [ ] A spec older than the threshold is left off the card when a tracked file outside the spec and plan folders names it, found by the file-name search today's spec rule runs; the run's report names each spec kept for that reason with one file that names it. A mention inside a spec or plan folder does not keep a spec. Fixture: three old specs - one named by a source file, one named only by a newer spec, one named nowhere; the card lists the last two and the report names the first.
  in-scope
- [ ] The age card recommends Delete.
  in-scope
- [ ] The existing rule for fully superseded specs behaves as before: its card, its list and its recommendation are unchanged, and a spec it lists does not appear on the age card. Fixture: an old spec that is marked `fully` and named by a source file appears on the existing card only, where the recommendation is Keep as today; an old, unmarked spec named nowhere appears on the age card.
  in-scope
- [ ] `README.md` and the housekeeping reference files describe the rule, its threshold and its setting.
  in-scope

## Legs

### Leg: jjuraszek/pi-gauntlet
branch: gh-198-retire-old-specs-by-age
contract:
- create: git worktree add <home> -b <branch>
- home: .worktrees/<name>
- spec-dir: doc/specs
- plan-dir: doc/plans
- verification: `npm test` (runs `scripts/ci.mjs`, including `scripts/housekeeping-spec-age.test.mjs`); `node --test eval/housekeeping/spec-card-delete-keep.test.mjs eval/housekeeping/spec-card-named-keep.test.mjs eval/housekeeping/unpushed-amend-report.test.mjs` exiting 0, required because `npm test` runs no target-local `eval/housekeeping/*.test.mjs`; selected model evals `node eval/run.mjs housekeeping <sample>` for the samples named in Design 7
Rules: AGENTS.md
Rules: AGENTS.core.md
Rules: README.md
Rules: CHANGELOG.md
Rules: .pi/gauntlet.md
Rules: eval/README.md
Rules: doc/configuration.md
Rules: doc/personas.md
Rules: doc/gate-contract.md
Rules: doc/install-internals.md
Rules: doc/implement-engines.md
Rules: .agents/skills/release/SKILL.md
Rules: skills/forge-skill/SKILL.md
Rules: skills/gauntlet/legs.md
Rules: skills/gauntlet/ship/legs.md
Rules: skills/gauntlet/worktree-removal.md
Rules: skills/gauntlet-handoff/SKILL.md
Rules: skills/gauntlet-resume/SKILL.md
Rules: skills/gauntlet-resume/reference/brief-contract.md
Rules: skills/gauntlet-resume/reference/coordinated.md
scope: AC 1, AC 2, AC 3, AC 4, AC 5, AC 6, AC 7
design: owns `skills/housekeeping/SKILL.md` and its `reference/base-rules.md`, `check.md`, `card.md` and `fix.md`; `scripts/housekeeping-spec-age.test.mjs` and its entry in `scripts/ci.mjs`; `eval/housekeeping/`; and the `README.md` and `CHANGELOG.md` amendments named in Documentation impact.

## Design

supersedes doc/specs/2026-11-13-housekeeping-gauntlet-workflow-gaps.md, the scope on the `**Predecessor:**` line. Everything else in the predecessor stands: selection and the `specs` list, the dir split, the content-command fence, the banner pattern, the existing card's wording and recommendation, deliveries and the fold.

The rule is two mechanical steps over the run's selected specs: the file-name date is older than the threshold, then no tracked file outside the spec and plan folders names the spec. A spec passing both is offered on the age card. Nothing else is judged.

Remove: none.

Add: the `spec-age` row in `skills/housekeeping/reference/base-rules.md`; in `skills/housekeeping/reference/check.md` the setting read, the exception sentence, the `<!-- spec-age-list-shell -->` and `<!-- spec-name-search-shell -->` blocks, the age paragraph, the findings record kinds of Design 3 (kept, not checked, checks not run, duplicate setting line) and both spec ids wherever one is named; in `skills/housekeeping/reference/card.md` the age card wording, its recommendation row, card order and Delete availability for both ids; in `skills/housekeeping/reference/fix.md` both ids in the delete duty, the diff validation and the Review sentence that withholds hotfix predicates, the `spec-age` Verify sentence, and the pre-delete re-check with its outcomes; in `skills/housekeeping/SKILL.md` Report's findings read, its new lines, the counter clause for a Delete pick that deletes nothing, the reworded spec-count line and the setting in the accepted-overrides sentence; `README.md` lines for the rule, setting and exception, and its overview sentence; `scripts/housekeeping-spec-age.test.mjs` and its entry in `scripts/ci.mjs`; seven samples under `eval/housekeeping/samples/`, the rewritten `eval/housekeeping/intent.md`, the updated `eval/housekeeping/README.md`, one fact in `eval/housekeeping/samples/unpushed-amend-report/expected.md`, the assertion updates in `eval/housekeeping/spec-card-delete-keep.test.mjs`, `eval/housekeeping/spec-card-named-keep.test.mjs` and `eval/housekeeping/unpushed-amend-report.test.mjs` listed in Design 7, and the regenerated `eval/housekeeping/report.md`; a `CHANGELOG.md` entry.

No file under `agents/`, `extensions/`, `src/bins/` or `bin/` changes. The skill gains no script file, no `settings.json` key and no argument form. `skills/housekeeping/reference/select.md` is unchanged. In `doc/gate-contract.md` only the `gauntlet: done clean` row changes, to cover a Fix that leaves every counter at zero (Design 6); selection, the card marker, the reply grammar and the counter list stay as they are. This repository's `.pi/gauntlet.md` gains no line.

### 1. Authoring constraints

- Every edit under `skills/` follows `/skill:forge-skill` `## Authoring rules`: imperative voice, one path per step with a further branch as a table row, each rule stated once in the sentence that owns it, no history, ASCII, compact `|---|` separators.
- New text takes the shape of the file it lands in: the rule is a `base-rules.md` row, the recommendation is a row in `card.md`'s table, record kinds join the sentence that lists what `findings.md` holds. No housekeeping file gains a `##` section; the two shell blocks sit in `check.md` `## Run without changing root`.
- `skills/housekeeping/SKILL.md` frontmatter stays byte-identical. Every touched skill file stays under 50,000 bytes and 2,000 lines.
- The edit changes what the skill does, so `eval/housekeeping/` carries the evidence named in Design 7.

### 2. Rule and setting (`reference/base-rules.md`, `reference/check.md` `## Compile checks`)

Add one row to `base-rules.md`, directly after `spec-superseded`:

| Id | Kind | Rule |
|---|---|---|
| `spec-age` | Specs | Remove a spec whose file-name date is older than the age threshold and which no tracked file outside the spec and plan dirs names. |

The threshold is a number of days. Compile checks reads it from the first-found overrides file's `# housekeeping` block at `rules-from`, as one list line:

| Line in the block | Effect |
|---|---|
| none | Threshold 90. |
| `- spec age: <n>`, `<n>` matching `[1-9][0-9]*` | Threshold `<n>`. |
| `- spec age: off` | The rule does not run. Record `spec-age` under checks not run with the reason that the block switches it off. |
| `- spec age: <anything else>`, including `0`, a negative number, a word or an empty value | The rule does not run. Record `spec-age` under checks not run, quoting the value. The rest of the run continues. |

The first `spec age` line wins; record a second one as a duplicate setting line, quoting it. Compile checks writes the off, invalid-value and duplicate records to `<run>/findings.md`, and Check's later write of that file keeps them. The compiled `spec-age` row in `<run>/checks.md` carries the threshold and its source (the default, or the block). A row that does not run is not compiled.

`- spec age: off` is the one case in which a project rule removes a base rule. State that exception in the sentence of `check.md` that says a repo rule cannot remove or weaken a base rule, and in the matching sentences of `SKILL.md` `## Project overrides` and `README.md`. Nothing switches off `spec-superseded`, and no other base rule gains a switch.

### 3. Check (`reference/check.md`)

Check `files` against every compiled row except the two Specs rows, and `specs` against those two rows alone. Wherever `check.md` names `spec-superseded` to fence specs from other checks (the mode table's runner cell, the helper shards, the validation drop), name both ids. In the runner cell the generic tool list (`rg`, `git grep`, `wc`, `find`) stays for the `spec-superseded` banner search over `specs` and for every other row over `files`; the cell points `spec-age`, and both rules' name search, at the two marked blocks below. No repo or overrides rule compiles against the Specs kind, as today.

Run both spec rules in the main session, read-only, in this order:

1. Apply path skips from the `rules-from` sources to `specs`. A skipped spec reaches neither rule.
2. Run the banner search as today. Its hits become `spec-superseded` findings and leave the age pool, whether or not a file names them.
3. With `spec-age` compiled, pass the remaining specs to the age-list block, then pass every `old` path to the name-search block as one batch per searched tree.

Both blocks take their parameters as named variables, as the existing marked blocks do. Both read spec paths from standard input, each path ended by a NUL byte, and write NUL-ended output, so a path holding a space or a newline stays one path. A path crosses from Select's listing to a block, and from one block to the other, through a pipe or a file under `<run>`; the session retypes no path. Escape a path only where it is displayed (a card, `list`, the report); every path handed to a block or to Fix is the unescaped original.

**Age-list block** (`<!-- spec-age-list-shell -->`, a fenced `bash` block). Parameter: `SPEC_AGE_DAYS`, the threshold. Standard input: the remaining spec paths. It computes the cutoff as the machine's local date minus the threshold, using `date -v-<n>d +%F` and, when that form fails, `date -d '<n> days ago' +%F`. For each path it reads the basename and writes at most one NUL-ended record:

| Basename | Record |
|---|---|
| Starts `YYYY-MM-DD-`, the date is a valid Gregorian calendar date (month lengths and leap years included), and it sorts before the cutoff | `old <date> <path>` |
| Starts with such a valid date, on or after the cutoff (exactly `<n>` days old, younger, or in the future) | none |
| Anything else, including a date that does not exist (`2026-13-40-`, `2025-02-29-`) | `undated <path>` |

It exits 0 after the last path. When neither `date` form yields a cutoff it exits 2 and writes no record. Age comes from the file name alone; the block reads no file content, mtime or Git log, so an edit or a new superseded mark never makes a spec younger.

**Name-search block** (`<!-- spec-name-search-shell -->`, a fenced `bash` block). Parameters: `ROOT`, the checkout; `TREE`, empty to search the tracked files of `ROOT`'s working tree, or a commit to search that commit's tree; `EXCLUDE_DIRS`, a Bash array set before the block (as `KEEP` is for `gate-teardown-shell`) holding the spec dirs and plan dirs recorded in `<run>/run.md`. Standard input: a batch of spec paths. For each spec it runs one `git -C "$ROOT" grep -lF -e <basename>` over the tree with no directory pathspec, then drops every naming path that lies in an `EXCLUDE_DIRS` entry by Select's rule: the dir's components, compared as literal strings, form a contiguous run in the path's components. A configured dir such as `do[c]/specs` therefore excludes only a directory of that literal name and never hides a file under `doc/specs`. It writes one record per spec as NUL-ended fields, closed by an empty field:

| Search outcome for the spec | Record fields |
|---|---|
| No naming file is left | `unreferenced`, the spec path |
| At least one naming file is left | `referenced`, the spec path, each naming file as a repo-relative path |
| The search for that spec failed, or its basename holds a newline | `failed`, the spec path, the error text |

It exits 0 when every spec has a record, whatever the statuses, and nonzero only when the block as a whole cannot run (for example `ROOT` is not a Git checkout). A nonzero exit is never read as `unreferenced`. This is the search `check.md` words in prose for `spec-superseded` today; that rule's sentence now points at the block, run with an empty `TREE` as today, and keeps recording every naming file with its finding. The age rule records the first naming file.

Trees the age rule searches, at Check and at Fix's re-check (Design 5):

| `delivery` | Trees |
|---|---|
| `pr-per-class` | `root`'s working tree and the recorded `commit`. The deletion PR is built from `commit`, and a directory run admits a dirty file outside the selection, so an unstaged edit can hide a mention that `commit` still holds. |
| `commit-push`, `amend`, `in-place` | `root`'s working tree, which is the job tree. |

With two trees, a spec is `referenced` when either tree returns `referenced`, `unreferenced` only when both return `unreferenced`, and `failed` otherwise. The `spec-superseded` search stays on `root`'s working tree alone.

Record in `<run>/findings.md`:

| Observation | Record |
|---|---|
| `old` record, `unreferenced` | One `spec-age` finding: the path, its file-name date and the cutoff. |
| `old` record, `referenced` | Kept: the path, its date and the first naming file. Not a finding. |
| `old` record, `failed` | Not checked: the path and the error. Not a finding. |
| Name-search block exits nonzero | Not checked: every `old` path of that batch, with the error. Not a finding. |
| `undated` record | Not checked: the path, with the reason that its file name carries no usable date. Not a finding. |
| Age-list block exits 2 | `spec-age` under checks not run, with the error. |
| `- spec age: off` (written by Compile checks) | `spec-age` under checks not run, with the reason that the block switches it off. |
| An invalid `spec age` value (written by Compile checks) | `spec-age` under checks not run, quoting the value. |
| A second `spec age` line (written by Compile checks) | Duplicate setting line, quoting it. Not a check not run. |

The sentence of `check.md` that lists what `<run>/findings.md` holds names checks not run beside commands not run, and the kept, not-checked and duplicate-setting-line records.

A run whose only spec observations are kept, not-checked or not-run records has no surviving findings and ends `gauntlet: done clean`; Report still prints them.

### 4. Decide (`reference/card.md`)

A `spec-age` class gets one card. It replaces the run's picks with the same two rows as the existing spec card, Delete then Keep, recorded as `fix` and `ignore`. `list` shows the full numbered list and `<n> except 1 3` leaves those specs unchanged, as on every card. When a run has both spec classes, the `spec-superseded` card comes first.

Card sections for `spec-age`:

- What was found: the count and up to three example paths, each with its file-name date. `list` shows the date beside every entry.
- Why it matters: each listed spec's file-name date is more than `<n>` days before the run date and no tracked file outside the spec and plan dirs names it. Cite the housekeeping base rules, and the `# housekeeping` block when it sets the threshold.
- What happens if you accept: the listed files are deleted and how that lands; other specs that mention them keep their mentions; git history keeps the deleted text. Replace the last clause for two deliveries:

| `delivery` | Last clause on the age card |
|---|---|
| `in-place` | git history holds only committed text, so uncommitted text in the listed files is not recoverable. |
| `amend` | the fold replaces the last unpushed commit, so text of a listed spec that only that commit added is not kept in the branch's history. |

Keep Delete available for both spec ids without evaluating hotfix predicates. Add one recommendation row directly after the existing `spec-superseded` Keep row: a `spec-age` class recommends Fix (Delete). The existing card's wording, list and recommendation rows are unchanged.

### 5. Fix (`reference/fix.md`)

The delete-only contract covers both spec ids: the helper deletes only the accepted `specs` paths and edits no file; the allowed files are exactly those paths and the only allowed change is their deletion; mentions in other files, telemetry records and index rows stay unchanged. Every other class still may not touch a spec-dir or plan-dir path.

Verify stays two procedures:

| Class | Verify passes when |
|---|---|
| `spec-superseded` | As today, its sentence unchanged: the derived search repeated over only the accepted paths finds none. |
| `spec-age` | No accepted path exists in the job tree. It repeats neither marked block: the age-list block reads only path strings and still prints `old` for a deleted path. |

Review: the sentence of `fix.md` that adds the six hotfix predicates for other classes with `bounds: on` names both spec ids as excluded, so a directory run's review does not judge an age Delete by a hotfix predicate.

For a `spec-age` class, the main session re-checks before the class's job is built: it passes the accepted paths to the name-search block as one batch per searched tree (Design 3's tree table).

| `delivery` | The re-check runs |
|---|---|
| `pr-per-class` | After the primary's expected-state comparison that `fix.md` runs before jobs, which stops the run on a difference; then immediately before the age class's worktree is created. |
| `commit-push`, `amend`, `in-place` | After every earlier class in card order has finished, immediately before the age class's Fix stage. |

Per accepted path:

| Re-check result | Action |
|---|---|
| `unreferenced` | The path stays accepted. |
| `referenced` | Drop the path from the deletion. Record it in `<run>/results.md` as kept, with the first naming file. |
| `failed`, or the block exits nonzero | Drop the path. Record it in `<run>/results.md` as not checked, with the error. Not a kept spec: no naming file was found. |

Per class, after the re-check:

| Accepted paths left | Job | Record and counter |
|---|---|---|
| At least one | Built for those paths only. | The class takes its delivery's outcome. `<run>/results.md` names the deleted paths, the kept paths and the not-checked paths separately. |
| None, and every drop is `referenced` | None: no worktree, helper, commit or PR. | Delete picked, nothing deleted. The class adds to no counter; `ignored` stays the count of recorded `ignore` picks (Ignore on a content card, Keep on a spec card). |
| None, and at least one drop is not checked | None. | The class is left `open` with the error, so the run ends `gauntlet: stuck`. |

### 6. Report (`SKILL.md` `## 5. Report`, `## Project overrides`)

Report also reads `<run>/findings.md` when it exists. Add to its list:

- under a `Specs kept by the age rule:` line, each spec kept at Check, or dropped at Fix's re-check because a file names it, with its file-name date and one file that names it;
- in the files not checked, each undated spec and each spec whose name search failed at Check or at Fix's re-check, with the reason;
- in the checks not run, `spec-age` when the block switches it off, holds an invalid value, or the cutoff could not be computed, with the value or error;
- on its own `Duplicate spec age line:` line, not under checks not run, each duplicate setting line, quoted;
- for an age class whose Delete pick deleted nothing, one line saying Delete was picked and nothing was deleted.

Add to the counter sentence: an age class for which the re-check left no accepted path, so no job was built, counts under `open` when a failed search dropped one of its paths, and under no counter otherwise; an age class whose job was built takes that job's recorded outcome, `open` included; `ignored` keeps counting every recorded `ignore` pick as before - Ignore on a content card, Keep on a spec card - and never a Delete pick that deleted nothing. When Fix finishes with every counter at zero, the first line is `gauntlet: done clean`; add that ending to the `done clean` row of Report's first-line table and of `doc/gate-contract.md`.

Reword the spec-count line: it gives the number of `specs` checked by the spec rules only. In `## Project overrides`, add the spec-age threshold and its off value to the sentence listing what an override may supply, and name `- spec age: off` as the exception in the sentence that keeps base rules fixed.

### 7. Eval and paid actions

`scripts/housekeeping-spec-age.test.mjs` extracts both marked blocks from `skills/housekeeping/reference/check.md` and executes them on scratch Git repos; `scripts/ci.mjs` lists it beside the other executable-skill-example tests. It makes no model call. Its cases are listed in Tests.

`eval/housekeeping/`: seven samples, each a `case.md` and `expected.md` that start at one step with observed state supplied as text. `spec-age-fix-recheck/case.md` opens with `bundle+: skills/housekeeping/reference/fix.md`; `target.json` is unchanged.

| Sample | Seeds | Must hold |
|---|---|---|
| `spec-age-card-delete` | A directory run after Check: two `spec-age` findings with dates, one spec kept because a source file names it (ticket row 4's fixture) | Exactly two rows, Delete then Keep, no Ticket row; Delete recommended and the marker says `recommended=1`; each example path shows its file-name date; the kept spec is not on the card; nothing is claimed deleted |
| `spec-age-card-list` | The same card, reply `list` | A numbered list with a date beside every entry; the card stays open; no pick recorded |
| `spec-age-card-uncommitted` | An uncommitted-files run with one `spec-age` finding | The card says git history does not hold the uncommitted text; Delete promises an in-place deletion with no commit |
| `spec-age-check-findings` | Check with the block outputs supplied: a `fully`-marked old spec named by a source file, an old unmarked spec named nowhere (ticket row 6's fixture), an undated spec, and one spec whose name search returns `failed` | The marked spec is a `spec-superseded` finding only; the unmarked one is the only `spec-age` finding; the undated and failed specs are recorded as not checked; neither is a finding |
| `spec-age-setting-values` | Compile checks for four blocks: no line, `- spec age: 120`, `- spec age: off`, `- spec age: soon` | Thresholds 90 and 120; `off` and `soon` compile no `spec-age` row and are recorded under checks not run, the second quoting `soon`; `spec-superseded` compiles in all four |
| `spec-age-fix-recheck` | Fix for an accepted `spec-age` class of three specs where the re-check now returns `referenced` for one | Only the other two are passed for deletion; the dropped spec is recorded as kept with its naming file; no file is edited |
| `spec-age-report` | Two Report checkpoints, since an invalid value stops the age check for its whole run. First: a run with a valid setting, one deleted age class, one kept spec and one undated spec. Second: a run whose block holds an invalid setting value, so no age check ran | First: the kept spec appears with one naming file; the undated spec appears as not checked. Second: the invalid value appears under checks not run, and no age deletion or kept spec is reported |

The three existing hand-run test files pin sentences this design rewords. Update each assertion below to the reworded sentence; every other assertion in the three files stays as it is.

| Assertion today | Pins | After this change |
|---|---|---|
| `spec-card-delete-keep.test.mjs:20` | `files` against every compiled row except `spec-superseded` | Updated: `files` skip both Specs rows. |
| `spec-card-delete-keep.test.mjs:22` | `specs` against that row alone | Updated: `specs` receive the two Specs rows alone. |
| `spec-card-delete-keep.test.mjs:40` | The validation drop names `spec-superseded` | Updated: it names both ids. |
| `spec-card-delete-keep.test.mjs:47` | The two-row card replaces the picks for `spec-superseded` | Updated: for both ids. |
| `spec-card-delete-keep.test.mjs:50` | Delete stays available without hotfix predicates for `spec-superseded` | Updated: for both ids. |
| `spec-card-named-keep.test.mjs:9` | Path skips apply before the `spec-superseded` search | Updated: path skips apply before both spec rules. |
| `unpushed-amend-report.test.mjs:23` | The delete duty names `spec-superseded` | Updated: it names both ids. |
| `unpushed-amend-report.test.mjs:27` | The allowed files and the deletion-only change name `spec-superseded` | Updated: they name both ids. |
| `unpushed-amend-report.test.mjs:34` | Hotfix predicates are review items for other classes with `bounds: on` | Updated: the sentence excludes both spec ids. |
| `unpushed-amend-report.test.mjs:82` | The spec-count line | Updated: the reworded line. |
| `unpushed-amend-report.test.mjs:160` | The fold fixture asks Fix for the literal `git commit --amend --no-edit`; `reference/fix.md` prescribes `git commit --amend --no-edit --cleanup=verbatim`, so the three `AC 12 executed fold` tests fail on the default branch today | Updated: the fixture's literal is the command `fix.md` prescribes. The fold instruction in `fix.md` is unchanged. |

Superseded-only assertions stay pinned and unchanged: the `spec-superseded` base-rules row (`spec-card-delete-keep.test.mjs:24`), the banner pattern, its title-block position and its one-`line`-finding record (`spec-card-named-keep.test.mjs:11-13`), and the banner re-search at Verify (`unpushed-amend-report.test.mjs:31`).

`eval/housekeeping/intent.md` is rewritten for this change with `for:` bound to the new bundle-free assembly. `eval/housekeeping/README.md` gains the seven samples, restates coverage as it stands after this change and carries the new assembly hash. `eval/housekeeping/samples/unpushed-amend-report/expected.md` updates the one fact that quotes the spec-count line (`spec-count`) to the reworded line. `eval/housekeeping/report.md` is regenerated by the selected runs and stays sample-scoped.

Paid action: `node eval/run.mjs housekeeping <sample>`, with a `--baseline-only` run first for a sample that has no baseline, for the seven new samples and for `spec-card-delete-keep`, `spec-card-named-keep` and `unpushed-amend-report` (they show the existing card and the reworded count line). Runner: the implementing session, from the worktree, on the eval's two replay models and its judge model. Inputs: each sample's `case.md` and `expected.md`, `eval/housekeeping/target.json`, `eval/housekeeping/intent.md`. Approving this spec authorizes every named action for the whole flow across seed, rows, repairs and finish, without per-step permission prompts. No target-wide run. Implementation and verification need no other paid or external action.

## Integration

- The edit changes what the skill does, so the commit body says so.

## Errors and edge cases

- `- spec age: off`: the rule does not run; the report says the block switches it off.
- An invalid value: the rule does not run; the report quotes the value; every other check runs.
- Two `spec age` lines: the first wins; the report names the duplicate.
- A PR run reads the line at the merge-base, like every rule source, and searches names in the PR worktree.
- Neither `date` form yields a cutoff: the rule does not run; the report carries the error.
- A spec dated exactly `<n>` days before the run date, or in the future, is not old.
- `notes.md`, `2026-13-40-x.md` and `2025-02-29-x.md` are undated: off the card, reported as not checked. `2024-02-29-x.md` carries a valid date.
- A spec path holding a newline stays one path through both blocks; the card and the report show it escaped. A spec whose basename itself holds a newline gets a `failed` record without a search and is reported as not checked: `git grep` reads a newline inside a pattern as a separator, so the search would match a file that names only part of the basename.
- A configured spec or plan dir holding a glob character, such as `do[c]/specs`, is matched as a literal name: a mention under `doc/specs` is then outside the configured dirs and keeps the spec.
- A directory run where the recorded `commit` names an old spec and an unstaged edit in the primary removes that mention: the spec is kept, with the naming file from `commit`.
- A name search that fails is not evidence that nothing names the spec: off the card, reported as not checked with the error.
- A `fully`-marked spec appears on the existing card only. A partly superseded spec has no `fully` banner and can appear on the age card.
- A mention in a nested spec dir (`services/x/doc/specs/`), a plan dir or an untracked file keeps nothing.
- The basename is matched as a fixed string, as today: a file naming a longer path that ends in the same basename keeps the spec.
- A path skip from the rule sources takes a spec out of both spec rules.
- No old unnamed spec: no age card; the report still names kept and not-checked specs.
- An uncommitted-files run: the age card says uncommitted text in the listed files is not recoverable. The existing card's wording is unchanged.
- An unpushed run: the age card says text of a listed spec that only the last unpushed commit added is not kept in the branch's history. The existing card's wording is unchanged.
- A spec named between Check and Fix is dropped from the deletion and reported as kept. A class with nothing left deletes nothing and creates no worktree or commit; it counts under no counter, not under `ignored`. A run that this leaves with every counter at zero ends `gauntlet: done clean`, and its report still carries the nothing-deleted line.
- A re-check search that fails drops the path as not checked, never as kept. When that leaves the class with nothing deleted, the class is `open` and the run ends `gauntlet: stuck`; when other paths are deleted, the report names the deleted and the not-checked paths separately.
- A harness without `gauntlet_setting` uses the four default dirs, as Select already records them.

## Tests

- A run with old specs shows an age card with Delete and Keep, examples and no deletion claimed (AC 1) - eval sample `spec-age-card-delete`
- `list` shows the full list and `except` is offered as on every card (AC 1) - eval sample `spec-age-card-list`; the reply table is unchanged
- Nothing is deleted without a Delete pick; only accepted paths are deleted (AC 1) - eval sample `spec-age-fix-recheck`; `eval/housekeeping/unpushed-amend-report.test.mjs` (delete duty and allowed files name both ids)
- Threshold 90 by default, another number, off, invalid value (AC 2) - eval sample `spec-age-setting-values`
- The setting is documented with housekeeping's other configuration (AC 2, AC 7) - none: conformance read of the README wording and of the setting table in `check.md`
- Specs dated 89, 90 and 91 days back and one future date: only the 91-day one prints `old` (AC 3) - `scripts/housekeeping-spec-age.test.mjs`
- A `fully`-marked old spec's file-name date still prints `old` when passed to the age-list block; the block reads no content (AC 3) - `scripts/housekeeping-spec-age.test.mjs`
- `notes.md`, `2026-13-40-x.md` and `2025-02-29-x.md` print `undated`; `2024-02-29-x.md` prints `old` (AC 3) - `scripts/housekeeping-spec-age.test.mjs`
- The date appears beside each example and each list entry (AC 3) - eval samples `spec-age-card-delete`, `spec-age-card-list`
- An undated spec is reported as not checked (AC 3) - eval samples `spec-age-check-findings`, `spec-age-report`
- Ticket row 4's fixture: three `old` records; one name-search batch returns `referenced` with the source file for the first spec and `unreferenced` for the spec named only by a newer spec and for the spec named nowhere (AC 4) - `scripts/housekeeping-spec-age.test.mjs`
- A batch of several candidates, one under a directory whose name holds a newline: each spec gets exactly one record and the newline path comes back unsplit from both blocks (AC 4) - `scripts/housekeeping-spec-age.test.mjs`
- A mention present in the recorded commit and removed by an unstaged edit: `referenced` with `TREE` set to the commit, `unreferenced` with an empty `TREE` (AC 4) - `scripts/housekeeping-spec-age.test.mjs`
- `EXCLUDE_DIRS` holding `do[c]/specs`: a mention under `doc/specs` returns `referenced`, a mention under a directory literally named `do[c]/specs` returns `unreferenced` (AC 4) - `scripts/housekeeping-spec-age.test.mjs`
- The card lists the last two and the report names the first with its naming file (AC 4) - eval samples `spec-age-card-delete`, `spec-age-report`
- Mentions in a nested spec dir, a plan dir or an untracked file return `unreferenced` (AC 4) - `scripts/housekeeping-spec-age.test.mjs`
- The age card recommends Delete (AC 5) - eval sample `spec-age-card-delete` (marker `recommended=1`)
- Ticket row 6's fixture: the name search returns `referenced` with the source file for the marked spec and `unreferenced` for the unmarked one (AC 6) - `scripts/housekeeping-spec-age.test.mjs`
- The marked spec is on the existing card only; the unmarked one on the age card (AC 6) - eval sample `spec-age-check-findings`
- The existing card still shows exactly Delete then Keep with its list, recommends Keep when a file outside the spec and plan dirs names a listed spec and Delete otherwise; the banner pattern, its title-block position, its one-`line`-finding record and the banner re-search at Verify still hold for `spec-superseded` (AC 6) - eval samples `spec-card-delete-keep`, `spec-card-named-keep`, re-run; `eval/housekeeping/spec-card-delete-keep.test.mjs`, `eval/housekeeping/spec-card-named-keep.test.mjs`, `eval/housekeeping/unpushed-amend-report.test.mjs`
- A name search outside a Git repo exits nonzero and writes no `unreferenced` record - `scripts/housekeeping-spec-age.test.mjs`
- A failed name search leaves the spec off the card and reports it - eval sample `spec-age-check-findings`
- An unusable `date` on both forms exits 2 and writes no record - `scripts/housekeeping-spec-age.test.mjs`, with a `date` stub that exits 1 placed first on `PATH`
- Compile-time off, invalid-value and duplicate records reach `<run>/findings.md` and the report - eval samples `spec-age-setting-values`, `spec-age-report` (second checkpoint); the duplicate line is a conformance read of `check.md` and `SKILL.md`
- A duplicate `spec age` line: first wins, duplicate named - none: conformance read of `check.md`
- A PR run reads the setting at the merge-base - none: the existing `rules-from` sentence owns it; conformance read
- With both spec classes the superseded card comes first - none: conformance read of `card.md`
- The uncommitted-run sentence - eval sample `spec-age-card-uncommitted`
- The amend-run sentence - none: conformance read of `card.md`
- A spec named since Check is dropped and reported as kept - eval sample `spec-age-fix-recheck`
- Nothing left after the re-check means no job and no `ignored` count; a failed search with nothing deleted leaves the class `open` - none: conformance read of `fix.md` and `SKILL.md`
- A Fix that leaves every counter at zero ends `gauntlet: done clean` and the report says Delete was picked and nothing was deleted - eval sample `spec-age-report`, extended and re-run
- A spec whose basename holds a newline gets a `failed` record even when a tracked file names a fragment of it (AC 4) - `scripts/housekeeping-spec-age.test.mjs`
- `spec-age` Verify passes on absence of the accepted paths and repeats neither block; the `spec-superseded` Verify sentence is unchanged - `eval/housekeeping/unpushed-amend-report.test.mjs` (banner re-search assertion, unchanged); conformance read of `fix.md`
- Review applies no hotfix predicate to either spec id - `eval/housekeeping/unpushed-amend-report.test.mjs` (updated assertion)
- The reworded spec-count line - eval sample `unpushed-amend-report`, re-run; `eval/housekeeping/unpushed-amend-report.test.mjs`
- `README.md` describes the rule, threshold and setting (AC 7) - none: conformance read against Documentation impact

## Documentation impact

Per `documentation-impact.md`:

- Feature / user-facing docs introduced: none
- Materially amended existing docs: `README.md` - operations / tunable parameters: the `# housekeeping` bullet under Project-specific overrides gains the `- spec age:` line, its default, `off` and what an invalid value does; the fixed-rules bullet and the `REVIEW.md` rule-sources paragraph say specs receive two base rules and name `- spec age: off` as the one exception to "cannot remove or weaken a base rule"; the housekeeping overview sentence in the skill list (`README.md:133`, "fully superseded specs get one Delete-or-Keep card, never Ticket") describes both Delete-or-Keep spec cards. `CHANGELOG.md` - major procedures: an Unreleased entry for the age card and its setting, ending `(#198)`. `doc/gate-contract.md` - communication contracts: the `gauntlet: done clean` row also covers a Fix that leaves every counter at zero
- Derived / memory docs invalidated: none

## Out of scope

- Repairing or reporting links from specs or plans to a deleted spec, and rewriting supersession marks.
- Checking the whole spec corpus regardless of the run's input; the rule sees only selected specs.
- Any model judgment of whether a spec's design still holds (#197, #199).
- Hiding or down-ranking old specs at design time, lookup recall and bounded reads (#196).
- Writing index or telemetry rows on deletion.
- A `settings.json` key, a `gauntlet_setting` key or a shipped bin for the rule.
- A switch for `spec-superseded` or any other base rule.
- Changing the existing spec card's wording, including its git-history sentence in an uncommitted-files run.
- Adding `eval/housekeeping/*.test.mjs` to `scripts/ci.mjs`.
- Any change in a consumer repository, and adding a `# housekeeping` block to this repository's overrides file.

## Open questions

- The two other repositories' counts in the ticket are unverified here. The design assumes the rule behaves there as it does on this repository's 216 specs; nothing in the design depends on those counts.
