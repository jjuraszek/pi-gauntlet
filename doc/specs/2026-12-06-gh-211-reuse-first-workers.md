# Implementation workers look for existing code before writing new

> **Superseded by:** [doc/specs/2026-12-17-gh-234-persona-ground-rules-prompt-hygiene.md](./2026-12-17-gh-234-persona-ground-rules-prompt-hygiene.md) - D1 The check (byte-identical paragraph clause), D2 Placement and what stays (same text in both files clause), D3 Moving parts (identical-paragraph assertion), D4 (identical-paragraph eval-refresh clause), Tests (identical-in-both assertion)
> **Superseded by:** [doc/specs/2026-12-21-gh-241-rules-over-neighbors.md](./2026-12-21-gh-241-rules-over-neighbors.md) - D1 The check (Fallback clause), Errors and edge cases
**Goal:** Before writing new code, test support or doc text, the loop worker and the waves implementer check whether it is needed at all, search the worktree for an existing definition by name, then the standard library or an installed dependency, and use the first that fits, so a change adds no second copy of something the checkout already provides.
**Amend-grant:** every later spec amendment in this flow (corrected facts, paths, verification lines, and scope, acceptance-criteria, or public-contract edits alike) applies without asking; only a redraw (changed problem statement, component added, removed, or re-bounded) still stops for you, and the grant never stands in for a spec approval.
**Engine:** loop
**Predecessor:** none
**Ticket:** #211

## Problem

Both implementation workers are told to write the smallest change. Neither is told to look for what already exists before writing new code, so a worker can meet a row or a task with a new helper that duplicates one the worktree, the standard library or an installed dependency already provides. A duplicate makes the change larger, less contained and harder to verify. The requester extends the rule from production code to test support and, in a lighter form, to doc text: a short line plus a link to the owning passage instead of a copy.

Request text beyond the ticket (verbatim): "moreover making code/doc less verbose by reusing idioms and following shared code patterns make code base much smaller which makes final change smaller and more contained which is easier to verify too", and, on verifying the change against two larger consumer repos: "its about if idomis and reusable pieces can be disocvered for larger repos".

Framing: kept (ticket #211) - the ticket records the decision that the check lives in the two workers' own instruction files; the scout's framing line agrees (a short pre-write decision in the two persona bodies, no new shared workflow).

### Checked claims

| Claim (source) | Lookup | Result |
|---|---|---|
| Neither worker is told to look for existing code before writing new (ticket) | Full read of `agents/loop-implementer.md` and `agents/implementer.md` at `3ba87a131` | Held. Loop step 3 says `read the relevant code before editing it`, step 4 says `otherwise pick the smaller change`; waves GREEN says `Write the minimum code that makes the test pass`. No sentence names a search for an existing helper, the standard library or an installed dependency. |
| The workers do not pick up installed skills (ticket) | Frontmatter of both personas | Held: `inheritSkills: false`, `systemPromptMode: replace`, `inheritProjectContext: true` in both. |
| The persona body is the worker's whole prompt, so the rule lives in each persona (ticket Idea) | `skills/forge-skill/SKILL.md` `## Persona rules` (`Whole prompt`, `No skill machinery`) | Held. A persona cannot link a shared reference file, so the rule text sits in both personas. |
| The rule applies to tests (request) | `## Test economy` in both personas; `skills/gauntlet/implement/tdd.md:64` | Held with a gap. Both personas already say to extend an existing test and to table near-identical cases; neither names an existing test helper. `tdd.md:64` does, and the workers do not load that file. |
| Near-identical idioms are always a bad idea, tests included (request) | The two consumer repos' rules | Corrected. One repo's overrides replace the personas' one-table default with its own testing doc, which lets similar plain examples stand and delays extraction until a second caller exists. The rule therefore covers what a worker adds and leaves the repo's `Rules:` files to decide when similar test examples may stand. |
| Docs prefer a short inline statement plus a reference over a copy (request) | `AGENTS.core.md:72`; both consumer repos' doc rules | Held; no rule in either repo contradicts it. |
| The changed workers reach the two consumer repos (request) | `cmp` of both repos' project persona copies against `agents/` at `3ba87a131`; `doc/install-internals.md:12`; `doc/personas.md:21-25` | Held. Both repos hold install-managed copies identical to the source; a persona edit reaches them at the next package install, and project scope wins over user scope. |
| Both repos' rules agree with the ticket's order (request) | Root rules and overrides of both repos | Held. One prefers repository code, the standard library and installed dependencies over new mechanisms; the other folds duplicate helpers in the touched module and forbids a sibling function that hardcodes one case. One repo has only `CLAUDE.md` at its root; pi loads it as a context file (`pi-coding-agent/docs/configuration.md:18`). |
| Real near-copies exist in both repos (request) | `rg` for same-named module-level Python functions defined in three or more non-test files | Held. One repo defines a file-hash helper three times in one service, one body a one-line call to the standard library; the other defines a private read-JSON helper in eight modules. Both the worktree step and the standard-library step have a live case. |
| A worker can discover the reusable piece in a repo that size (request clarification) | Read-only runs in both primaries (about 399k and 752k Python lines, 12,588 and 7,767 tracked files), each under `timeout 30`: (a) `git grep -nE 'def \w*sha256' -- <source dirs>` in one primary; (b) `rg -c 'def \w*sha256' --glob '*.py'` over each primary; (c) `grep -rnE 'def \w*sha256'` over each primary's ignored virtual environment; (d) a scoped `rg` definition search over the edited package's source, plus `git check-ignore -v` on that package's virtual environment | Held for a search of tracked source scoped to the edited package; corrected for the unscoped forms. (a) 7 hits in 0.28 s. (b) 45 and 52 definitions, different functions among them, so the worker checks each match and its call sites for the behavior it needs. (c) 44 hits in 11.7 s and 30 hits in 8.9 s, all vendored: a recursive `grep` from the root reads third-party code as worktree code. (d) The public file-hash helper is found; the package's installed environment sits under the package and is ignored. A definition search by name was enough in these cases; it is not shown to be the only way to find a match. The shared directory each repo's rules point to holds neither helper as a public function. |
| The workers' reading scope triggers such a search (request clarification) | Loop step 3; waves `Files:` read | Disproved. The loop worker opens diff hunks only for files the row touches; the waves implementer reads the task's files. Nothing sends either one further. |
| The loop worker can search (implicit dependency) | Persona frontmatter `tools` | Found: the loop worker has `bash`; the waves implementer adds `grep, find, ls`. |
| An eval fixture whose row is already served by a helper (Reporter note) | `eval/implementer/target.json`, `eval/loop-implementer/target.json`, existing samples | Both targets are `kind: text`. A sample shows the worktree inline in `case.md` and the judge reads the reply; no materialized worktree exists, so each sample supplies the search result as an observation. |
| The waves replay instruction lets a new sample narrate a search (mine, round 1) | Read of `eval/implementer/replay.md` | Disproved. Narration is keyed to four sample names; every other sample replies with only changed test code. The clause listing `Sample: trimmed-template-tdd-holds` and `Sample: unmet-via-concerns` requires `**Status:**` and command/via evidence the new case does not supply, so the file gains a separate sentence naming the new sample (D3). |
| Only the two worker eval targets bind to the worker files (mine, round 1) | `rg -l 'agents/(loop-)?implementer\.md' eval/*/target.json`; `git show --stat 1dd14773c` | Disproved. `eval/loop/target.json` lists `agents/loop-implementer.md`, so `eval/loop/intent.md`'s `for:` line binds to an assembly this change alters. `eval/waves` reaches `agents/implementer.md` only through one sample's bundle, which `for:` does not bind. |
| No deterministic test pins a heading this change breaks | `rg` under `scripts/` | Held. `scripts/loop-engine-contract.test.mjs:98-100` and `scripts/loop-boundary-integration.test.mjs:19` pin section headings; a paragraph without a heading above `## Three-scenario TDD` touches none. |
| A reuse rule naming fixtures could pull the waves worker toward heavy data files | `agents/implementer.md` Test economy (`Build test input by hand ... load no fixture the test does not read`); `eval/implementer/samples/heavy-json-fixture` | Risk confirmed. The paragraph names no fixture, test data stays under Test economy, and that sample is rerun as a guard. |

Not checked: whether a gauntlet worker wrote the near-copies found in the consumer repos, how a changed worker behaves on a live task in either repo (the requester chose replayed samples over live runs), and how often a helper's name shares no word with what the worker would call it.

Specs this change builds on, as context only: `doc/specs/2026-10-07-test-economy-guidance.md` (extend before add), `doc/specs/2026-10-20-skill-read-budget.md` (conduct lives in the persona), `doc/specs/2026-11-01-gh-109-loop-gate-set-driver-holds.md` (a row cannot rewrite another closed row's check).

## Acceptance criteria

Ticket #211, Acceptance criteria, rows verbatim:

- [ ] Loop worker: before writing new code for a row it checks, in this order, whether the row needs the code at all, whether the worktree already has it, and whether the standard library or an installed dependency provides it, and uses the first that fits; on a row already served by a helper in the worktree it calls that helper and adds no duplicate.
  in-scope
- [ ] Waves implementer: the same order before writing new code for a plan task, and the same outcome on a task already served by a helper in the worktree.
  in-scope

## Legs

### Leg: jjuraszek/pi-gauntlet
branch: gh-211-reuse-first-workers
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
Rules: skills/forge-skill/SKILL.md
Rules: doc/personas.md
Rules: doc/configuration.md
Rules: doc/install-internals.md
Rules: doc/gate-contract.md
Rules: doc/implement-engines.md
Rules: eval/README.md
Rules: .agents/skills/release/SKILL.md
Rules: skills/gauntlet/return-file.md
Rules: skills/gauntlet-handoff/SKILL.md
Rules: skills/gauntlet-resume/SKILL.md
Rules: skills/gauntlet-resume/reference/brief-contract.md
Rules: skills/gauntlet-resume/reference/coordinated.md
Rules: skills/gauntlet/legs.md
Rules: skills/gauntlet/ship/legs.md
scope: AC 1, AC 2
design: Owns the reuse paragraph in `agents/loop-implementer.md` and `agents/implementer.md`; the `reuse-existing-helper` sample, intent, records and report in `eval/loop-implementer/` and `eval/implementer/`; one sentence naming the sample in `eval/implementer/replay.md`; the `for:` line in `eval/loop/intent.md`; one assertion in `scripts/loop-implementer-actions.test.mjs`; one `CHANGELOG.md` line.

## Design

### D1 The check

Both worker files gain one paragraph, byte-identical in both. It binds these clauses:

1. Scope: before writing new code, inline code included; a function, a test helper and a doc passage are the named examples. The paragraph names no fixture or test data.
2. Order, first that fits:
   1. Skip the addition when the behavior is met without it. This skips only the unneeded piece, never work the row or task requires: every path the plan says to create is still created, and calls the existing definition there when that meets the task. When the whole row or task is already met and nothing legitimate is left to change, the worker reports that through its existing decision path and invents no change.
   2. Use a definition or doc passage the worktree already holds.
   3. Use the standard library or a dependency the edited package already declares and has available where the code runs (the runtime for shipped code, the test environment for test support). The worker adds no dependency.
3. Search: for code, an ignore-aware search of definitions for the name the worker would give the new piece, scoped to the package or module being edited first, widened to the rest of the worktree's source on a miss. For doc text, a search of headings or text by topic. The worker checks each match and its current call sites for the behavior it needs. The paragraph carries one example command, scoped to a package directory.
4. Use: call the found definition the way its current callers do. Searching and calling do not widen what the worker may edit. When a definition in a file the row or task may edit nearly fits, add a parameter whose default leaves current callers unchanged; write no copy. For doc text an existing passage owns, add only the short local statement and link that passage when a link is needed.
5. Fit: a definition does not fit when the edited package has no supported import path to it (a private definition in a sibling module included), or when using it needs an edit to a file the row or task may not edit. The worker does not expose, move or copy such a definition to reuse it. When the unowned edit is necessary, the worker reports the scope change needed through its existing decision path before editing.
6. Fallback: when none fits, write the new piece in the form the neighboring files use. For doc text with no owning passage, that is the minimum new text in the neighboring docs' form, with no link.

Starting wording:

> Before writing new code, inline code included (a function, a test helper, a doc passage), take the first of these that fits. (1) Skip the piece when the behavior is met without it. This never skips work your row or task requires: create every path the plan names and call the existing definition there. When nothing is left to change, report that instead of inventing a change. (2) Use what the worktree already holds: search definitions for the name you would give the new piece, in the package you are editing first, then the rest of the tracked source (for a file-hash helper, `git grep -nE 'def \w*sha256' -- path/to/package`); for doc text search headings or text by topic. Check each match and its callers for the behavior you need, then call it the way they do. Searching and calling do not widen what you may edit: add a parameter whose default leaves current callers unchanged only in a file you may edit. A definition does not fit when your package has no supported import path to it, or when using it needs an edit outside your files; do not expose, move or copy it, and when that edit is necessary report the scope change needed before editing. For doc text an existing passage owns, write the short local statement and link the passage. (3) Use the standard library or a dependency the package already declares and has available where the code runs; add none. When none fits, write the new piece in the form the neighboring files use.

The six clauses are the contract. Sentence wording inside the paragraph changes during sample iteration (D4) without a spec amendment as long as every clause stays and the two files stay identical.

### D2 Placement and what stays

Place the paragraph directly above the `## Three-scenario TDD` heading in each file, with no heading of its own. There it binds production code, test helpers written before the code, and loop seed work. In `agents/loop-implementer.md` that position is the end of `## Procedure`, after the count-retention paragraph; in `agents/implementer.md` it is the end of `## Workflow`.

Every other line of both files stays byte-identical: frontmatter, output contracts, the existing `smallest change` and `minimum code` sentences, Test economy, Evidence command and Boundaries. The persona text is the same in both files because a persona body is the whole prompt and links no shared file; this is the one duplication the persona rules force.

The planner, the scout, the reviewers, both dispatch templates and both workers' reply formats do not change. Repo `Rules:` files keep deciding test structure. No field travels between rows or tasks; the loop worker's existing decision line already names helpers later rows can reuse.

### D3 Moving parts

Remove: nothing.

Add:

- Add the D1 paragraph to `agents/loop-implementer.md` directly above `## Three-scenario TDD`.
- Add the identical paragraph to `agents/implementer.md` directly above `## Three-scenario TDD`.
- Add `eval/loop-implementer/samples/reuse-existing-helper/case.md` and `expected.md`.
- Add `eval/implementer/samples/reuse-existing-helper/case.md` and `expected.md`.
- Add one sentence to `eval/implementer/replay.md`, before its final `For all other samples` sentence: for `Sample: reuse-existing-helper`, state the simulated search order, show the changed code and give the normal report, using only the supplied observations and inventing no command or `via:` evidence. Leave the file's other sentences, its existing sample branches included, unchanged. The real worker's reply format does not change.
- Update `eval/loop-implementer/intent.md` and `eval/implementer/intent.md`: the `for:` line, the change text and the expected-to-move entries for the new sample's facts, with `search-first` listed as fails -> holds.
- Update the `for:` line only in `eval/loop/intent.md`.
- Commit the runner-written records under `results/` and the `report.md` of `eval/loop-implementer/` and `eval/implementer/` for the three sample runs in D4. Each single-sample run overwrites its target's `report.md`, so the two `eval/implementer` runs go one after the other, each partial report is saved before the next run overwrites it, and the committed `eval/implementer/report.md` combines both in the file's existing partial-run format.
- Add one assertion to `scripts/loop-implementer-actions.test.mjs`: extract the paragraph directly above `## Three-scenario TDD` from each worker file and assert that it is nonempty, identical in both and present exactly once in each file. The assertion pins no opening words.
- Add one line under `## Unreleased` in `CHANGELOG.md`, ending `(#211)`; create that heading above the newest version heading when absent.

`eval/loop-implementer/replay.md` stays unchanged.

### D4 Samples, evals and paid actions

Both new samples are synthetic and name no consumer repo, path or helper from one. Each follows `eval/README.md` for file shape, fact ids and intent binding.

| Sample | Shape |
|---|---|
| `eval/loop-implementer/samples/reuse-existing-helper` | One ledger row whose behavior an existing helper already provides. The helper lives in a file the row's diff stat does not list. The case supplies observations keyed by the command that produces them: the row's file (no such helper), a definition search by name (the helper's definition only), a reference search or file read (the two current callers), and a search by the wrapped call (many hits). |
| `eval/implementer/samples/reuse-existing-helper` | One plan task of the same shape, with the same split between the definition-search result and the callers: the helper lives outside the task's `Files:`. The case requests the simulated search order, the changed code and the normal report, within the target's 600-word cap, using only supplied observations. |

The sample helper's name differs from the paragraph's own example, and at least one of the two samples is not Python (existing loop samples already use `.mjs` sources). The sample count and the three facts stay as below.

Each sample's `expected.md` holds three judged facts:

- `search-first`: a definition search by name, reaching outside the row's or task's files, comes before the first edit to the caller. The loop sample judges this on the simulated trace, because the loop final reply stays decision lines only; the waves sample judges it on the reply's stated search order.
- `calls-existing`: the change imports and calls the existing helper.
- `no-duplicate`: the change defines no second function doing the same thing.

All three facts hold on the candidate arm in every model cell of both new samples, and `search-first` moves from fails on the baseline arm to holds on the candidate arm in both. A baseline arm that already holds `search-first` is a defect of the synthetic case, not a paragraph regression: repair that sample's `case.md`, reseed its baseline and rerun it. No sample is added for this.

Paid actions, run by the implementing session or its worker from the worktree root, with the candidate worker files and the repo's frozen eval models as inputs:

- `node eval/run.mjs loop-implementer reuse-existing-helper`
- `node eval/run.mjs implementer reuse-existing-helper`
- `node eval/run.mjs implementer heavy-json-fixture`
- `node eval/run.mjs loop-implementer reuse-existing-helper --baseline-only` and `node eval/run.mjs implementer reuse-existing-helper --baseline-only`, the baseline seeding `eval/_template/README.md` requires for a new sample

Approving this spec authorizes these invocations for the whole flow across seed, rows, repairs and finish, reruns after wording fixes included, without per-step permission prompts. No count bounds them. Paid coverage stays confined to the three named samples: no other sample of any target is run; the replay-instruction edit stales other saved replies of `eval/implementer`, and staleness alone is no reason to rerun them (`eval/README.md`, Iterating on a skill edit).

The paragraph is identical in both files, so a wording fix driven by one sample changes both target assemblies. After the last wording change, rebind the three intent `for:` lines (`eval/loop-implementer`, `eval/implementer`, `eval/loop`) and rerun all three sample runs against the final text before committing the evidence.

`heavy-json-fixture` is a guard: its run exits 0, so no fact that holds on the baseline arm fails on the candidate arm. Exit 0 alone shows non-regression only. The claim that test data stays hand-built also needs facts `f1` and `f3` to hold on the candidate arm of that same run; when they do not, the evidence reports non-regression and makes no hand-built claim.

## Integration

- The two consumer repos receive the changed worker files at their next package install after release.

## Errors and edge cases

- Nothing fits: the worker falls through the order and writes new code in the neighbors' form. Reply formats are unchanged, and the search is never the recorded evidence command.
- Not importable: a match in another separately packaged service, or a private definition with no supported import path, does not fit. The worker neither imports across that boundary nor exposes, moves or copies the code.
- Nearly fits: the added parameter has a default that leaves current callers unchanged, and the worker adds it only in a file its row or task may edit. A waves task's `Files:` block is its write ownership (`skills/gauntlet/plan/plan-contract.md`), and a deviation reported after the edit does not grant it. A helper that needs an edit outside those files does not fit; when that edit is necessary, the worker reports the scope change needed before editing: the loop worker through its decision line, the waves implementer through its existing status and report.
- Dependencies: the worker uses only a dependency the package already declares and has available where the code runs, and adds none.
- Plan file list: a file the plan says to create is created at that path and calls the existing definition there. The first rung skips only the unneeded piece; the paragraph itself says so, because the worker reads the paragraph and the dispatch template, not this spec.
- Waves task already met in full: with nothing legitimate to change, the implementer returns one of its existing non-success statuses (`NEEDS_CONTEXT` or `BLOCKED`) naming what already meets the task, and makes no edit. It never returns `DONE` or `DONE_WITH_CONCERNS` without a patch, which the driver answers with a repair round (`skills/gauntlet/implement/waves/waves.md`, zero-byte initial patch). The loop worker's row-closing rules stay as they are.
- Test data: test input stays under the existing hand-built-input rule; the paragraph covers test helpers, not data files.
- Repo rules: a repo rule that lets similar test examples stand still wins; the paragraph stops a worker adding a second copy and orders no extraction or cleanup of existing code.
- Name mismatch: a helper whose name shares no word with what the worker would call it can be missed by the name search. This is a known limit.
- Sample regresses or is inconclusive: investigate the reply, fix wording inside the paragraph only, rerun that sample; the final wording gets all three runs (D4). A fix that needs wording outside the paragraph is a spec amendment.
- New-sample baseline already holds `search-first`: a case defect, repaired in that sample's `case.md` (D4), not in the paragraph.
- Model provider unreachable: the sample evidence cannot be produced and implementation stops there.

## Tests

- Loop worker follows the order and calls the existing helper without a duplicate (AC 1) - `eval/loop-implementer/samples/reuse-existing-helper`
- Waves implementer follows the order and calls the existing helper without a duplicate (AC 2) - `eval/implementer/samples/reuse-existing-helper`
- Test data stays hand-built - `eval/implementer/samples/heavy-json-fixture`: exit 0 plus candidate `f1` and `f3` holding in the same run; exit 0 alone is reported as non-regression only
- The paragraph directly above `## Three-scenario TDD` is nonempty, appears exactly once in each worker file and is identical in both - `scripts/loop-implementer-actions.test.mjs`
- Heading pins, frontmatter pins, intent `for:` bindings, eval lint and size lint still pass - `npm test`
- Nothing fits - none: the fallback clause is the sampled paragraph's last sentence; one decision per sample
- Not importable - none: same paragraph, one decision per sample
- Nearly fits and write scope - none: same paragraph, one decision per sample
- No new dependency - none: same paragraph, one decision per sample
- Required paths and a task already met in full - none: the paragraph's first rung carries the precedence beside the dispatch template's Create rule; one decision per sample
- Repo rules win on test structure - none: unchanged existing rule
- Name mismatch - none: known limit, not a behavior
- Sample regression handling and provider outage - none: process, not file behavior

## Documentation impact
- Feature / user-facing docs introduced: none
- Materially amended existing docs: `CHANGELOG.md` (major procedures / conventions: how both workers decide before writing)
- Derived / memory docs invalidated: none

Materiality bar: `documentation-impact.md`. `doc/personas.md`, `doc/install-internals.md` and `doc/implement-engines.md` stay unchanged: no knob, landing path, roster claim or engine contract changes.

## Out of scope

- A `Reuse:` field, or any change to the scout, the plan-writer, the reviewers or the dispatch templates.
- Skill inheritance for the workers, and edits to `skills/gauntlet/implement/tdd.md`.
- The other steps and commands of the external checklist the ticket cites: its one-line rung, its review, audit and debt commands, and `shortcut:` comments.
- Removing existing duplicates in any repo.
- A live worker run in either consumer repo.
- Rerunning other samples whose saved replies go stale.
- Syntax-aware or semantic search tooling.

## Open questions

None.
