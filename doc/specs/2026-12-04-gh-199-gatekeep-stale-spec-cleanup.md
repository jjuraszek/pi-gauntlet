# Stale-spec check in the PR gate: the gate finds the earlier specs a pull request makes false and its fix marks or deletes them

> **Superseded by:** [doc/specs/2026-12-05-gatekeep-deliver-holds-course.md](./2026-12-05-gatekeep-deliver-holds-course.md) - "The gate step" Reassessment clause that an active delivery course stops at Exit check for a changed or new change; the "Add" table's Exit check row routing the two stale-spec cases as stops
> **Superseded by:** [doc/specs/2026-12-05-gatekeep-deliver-holds-course.md](./2026-12-05-gatekeep-deliver-holds-course.md) - "The gate step" clause that Exit check renders a blocker without a drafted change as an obstacle
**Goal:** Gating a pull request reports every earlier spec its diff makes false, and every spec it marks wholly replaced but leaves in the tree, as a finding that shows the exact mark or deletion; picking the gate's fix applies that change on the pull request's branch, deleting a wholly replaced spec unless the repository's review rules say to keep it.
**Amend-grant:** every later spec amendment in this flow (corrected facts, paths, verification lines, and scope, acceptance-criteria, or public-contract edits alike) applies without asking; only a redraw (changed problem statement, component added, removed, or re-bounded) still stops for you, and the grant never stands in for a spec approval.
**Engine:** loop
**Ticket:** #199
**Predecessor:** doc/specs/2026-12-03-gh-197-mark-stale-specs-in-verify.md, shared body-phrase search and stale-spec judge protocol; verify-only marking is extended, not displaced (lines 12-18)

## Problem

Only a gauntlet run looks for earlier specs a change makes false: verify's stale-spec check (`skills/gauntlet/stale-specs.md`) dispatches the read-only `stale-spec-judge`, and the run marks what the judge calls stale. The PR gate (`skills/gatekeep-pr`) does not look. Its Review helper treats documentation that no longer matches the code as a blocker, but nothing makes it search the spec folders, and the rubric names no remedy for a spec. Nothing except housekeeping's manual card deletes a spec. A pull request written without a run therefore merges with the specs it contradicts unmarked, and a pull request from a run merges with the specs it marked `fully` still in the tree.

The ticket reports the cost from one consumer repository: among 552 pull requests merged in one month, review bots raised a spec-bookkeeping problem on 23 (10 of the 132 that added a spec, 13 of the 420 that did not); one feature removal had to mark 68 specs and delete 10 over several review rounds. Two consumer repositories added their own review rules for this because the package gate has none.

The request (2026-12-04, consumer checkout names replaced by labels): "199 this ticket should allow actual deleting oudated spec. this should be ongoing maintanance on spec during PR check. for changes without ticket and spec PR body is something to be compared with stored specs which might be candidates for deletition. this ticket should define subagent for both operations - check if there are already spec marked as superseeded by this change (gauntlet may define it) and search for specs in particular repo/dir which should be deleted. based this change on spec problem we have (too many specs without any reason to keep) from [consumer A] and [consumer B]. this should be straight forward addition and spec search procedure has been already developed in 197, right?"

Requirements carried from the ticket's Reporter notes: the rule is separate from the Review helper and runs in its own helper (subagent); one helper gets the contract (the spec, or the ticket plus PR body) and the diff, picks the names the change removes or alters from the diff using the contract to choose which matter, runs a phrase search over spec bodies in the index, reads each hit against the contract and the diff and returns one verdict per spec; a mark links the pull request's spec, or the pull request itself when it carries none; the gate hands the search the spec folders it trusts; the candidates are capped as in #197. Source measurement, describing the input and not a target: on one feature removal with 78 stale specs among 557, identifiers from the ticket and PR body found 37 of the 78 among 73 nominated, and six class and table names the diff removed found 67 among 79 nominated.

Decisions from the design discussion:

- Row 7 stays in scope with a second finding beside it (answer: "A, make sure it not overuse, keeping spec has its own cost"). The row governs the unmarked-design finding; a spec the pull request's own diff marks `fully` and leaves in the tree gets a separate left-in-place finding.
- The shipped review rules delete a wholly replaced spec; a repository's `REVIEW.md` can switch that to keep-and-mark (answer: "A, don't keep like squirell - delete if possible"). This replaces the "marks by default" line of the ticket's Reporter-note sketch, which is a sketch and not an acceptance row. A partly replaced spec is marked, never deleted.
- Approach: share verify's judge and search; the gate's fix step writes marks and deletions in one worker row (answer: "A"). A `fully` mark the pull request itself adds is taken at its word: the gate drafts the deletion without re-judging that spec, and the report shows the deletion before any fix is picked.
- Placement (answer: "A, just make sure that this concern is treated as separate md referenced from skill so we won't inflate SKILL.md"): every gate-side rule of this check lives in `skills/gatekeep-pr/reference/stale-specs.md`; `skills/gatekeep-pr/SKILL.md` gains one step-table row, and an existing gate file changes only where a rule must route to that file or would otherwise contradict it.

Corrected premises:

- The request treats the #197 search as ready to plug in. It is not: `gauntlet-spec-index --prepare` reads its spec folders from the settings file of the tree it searches, which at the gate is the pull request's head; phrase mode skips specs already marked `fully`; the mark writer (`gauntlet-spec-marks`) cannot delete and requires a repo path as successor; the judge has no form for a change with no contract. Council review added three more: the index reads working files, not the commit under review; it keeps its cache inside the checkout and, on first creation, appends to Git's shared `info/exclude`; a set's child run resolves settings with the PR checkout as cwd.
- The request compares the PR body with stored specs. The ticket nominates candidates only from names the diff removes or changes and uses the body to judge them (ticket rows 5 and 6); the design follows the ticket.
- The request rests on the two consumers' oversized spec folders. Of their 349 marked specs 2 are marked `fully`, so this rule removes specs as changes land; the existing backlog stays with housekeeping's age card (#198).

Framing: kept

### Checked claims

| # | Claim (source) | Lookup | Result |
|---|---|---|---|
| 1 | The spec search procedure already exists from #197 (request) | `skills/gauntlet/stale-specs.md:1-56`, `agents/stale-spec-judge.md`, `src/bins/gauntlet-spec-index.mjs:376-424` | Held: phrase search over indexed bodies, a read-only judge persona and parent-side roster validation ship in verify. |
| 2 | Reusing it in the gate is a straightforward addition (request) | `src/bins/gauntlet-spec-index.mjs:95-105,132-134` (`settingsFor(root)` reads the searched tree's `.pi/settings.json`; no spec-dir argument in `parseArgs`, `:50-76`); `:391-393` (phrase mode admits only `state === "live"` rows); `src/bins/gauntlet-spec-marks.mjs:11,57,70,74-78` (requires `--successor <path>`, never deletes); `skills/gauntlet/stale-specs.md:3-5` (requires a run spec, run branch, last audit HEAD) | Corrected: the four gaps listed under "Corrected premises". |
| 3 | A gauntlet run may already mark specs superseded by the change (request) | `skills/gauntlet/stale-specs.md` step 5 (verify commits the marks on the run branch); `skills/gatekeep-pr/reference/assessment.md:96` | Held: such a pull request carries added mark lines in its diff, readable from the diff without a search. |
| 4 | With no ticket and no spec the PR body is compared with stored specs (request) | Ticket rows 5 and 6; Reporter note of 2026-12-03 | Corrected, ticket decision adopted: the body is the judging contract; candidates come from names in the diff. |
| 5 | One subagent serves both operations (request) | Reporter notes ("One helper gets the contract ... and the diff"); `agents/stale-spec-judge.md` | Held: the shipped persona serves both rosters. |
| 6 | Both consumers hold too many specs (request) | Read-only counts on the consumers' default branches, 2026-12-04: 560 spec files with 187 marked and 0 `fully`; 714 spec files with 162 marked and 2 `fully` | Held on size; corrected on reach (see "Corrected premises"). |
| 7 | Consumer review rules call for deleting wholly replaced specs (ticket note M4) | Both consumers' `REVIEW.md` and doc conventions at their default branches | Held, with two restrictions: one consumer requires repairing links to a deleted spec; the other maps a stale spec the pull request does not supersede to a nit with the words "flag, never fix". |
| 8 | The gate has no stale-spec rule today (ticket) | `skills/gatekeep-pr/review-baseline.md:1-20`, `skills/gatekeep-pr/verification-brief.md:380-393`, `rg staleSpecLimit skills/gatekeep-pr` (no match) | Held. |
| 9 | A `fully` mark pointing at a pull request is read like one pointing at a spec (ticket row 11) | `src/bins/gauntlet-spec-index.mjs:21`, `skills/housekeeping/reference/check.md:37` (both match any Markdown link before ` - fully`) | Held for readers; `skills/gauntlet/brainstorm/superseding.md` still requires a repo-relative successor path. |
| 10 | The gate's fix step can apply a deletion plus reference repairs (ticket row 10) | `skills/gatekeep-pr/reference/findings.md` `## Drafted payloads`, `reference/fix-wave.md` `## Wave` | Held in shape: a `target: file` payload may span files; no existing payload deletes a file. |
| 11 | Judge accuracy on the two consumer repos | `eval/stale-spec-judge/replay/README.md:1-13` | Not checked: the replay needs private cases and paid runs and is not named as an action here (Open questions). |
| 12 | Slack source behind the ticket's review-round trigger | context fetch returned HTTP 403 | Not checked; not load-bearing. |
| 13 | The judge accepts the gate's contract forms | `agents/stale-spec-judge.md` step 1 and the formatter's `CONTRACTS` split | Held for one or several contract files; missing for the diff-only case. |
| 14 | The judge can take the pull request's own partly marked specs first | `agents/stale-spec-judge.md` steps 4-6 (`named` rows are admitted before ranked rows unless `superseded`; covering marks give `already marked`; a mark for another section leaves the rest `stale`) | Held: the `Design-named:` slot serves that roster. The gate changes the admission order (Design, reading of row 12). |
| 15 | The limit and spec folders are available to the gate | `extensions/lib/gauntlet-settings.ts:85-96`; `skills/gatekeep-pr/reference/fix-wave.md` `## Wave` (resolves `closureReview`); `skills/gatekeep-pr/reference/assessment.md` `## Select the scope contract` (resolves `flowGuards.specDirs`, `doc/specs` and `docs/specs` without the tool) | Held for the keys: no new settings key. Corrected for the route (council probe: `extensions/phase-tracker.ts` `loadGauntletSettings(ctx.cwd)`, `skills/gatekeep-pr/reference/batch.md`): a set's child run has the PR worktree as cwd, so `gauntlet_setting` there reads the head's `.pi/settings.json`; Design resolves both values from trusted layers. |
| 16 | The fix step can apply many spec edits cheaply | `skills/gatekeep-pr/reference/fix-wave.md` `### Finding artifacts` (one row per file blocker; every selected nit shares one batch row) | Held in shape: one shared row follows the nit-batch form. |
| 17 | The helper is reachable on Claude Code | `.claude-plugin/marketplace.json` (gatekeep-pr is exposed; the plugin source is the package root, so `agents/` and `bin/` are on disk); `skills/gatekeep-pr/SKILL.md` `## Harness notes` | Held: the persona body is the duty text; the index bin needs Node >=24.15.0. |
| 18 | Preparing the index is safe in the PR worktree | `src/bins/gauntlet-spec-index.mjs:24,215-245` | Corrected (council probe: `ensureExclude`, `openDb`): an exclude entry does not untrack a file a repository tracks at that path, the rebuild path removes and recreates the file with no tracked-path check, and first creation appends to the shared `info/exclude`; Design keeps the gate's cache in `RUN_DIR`. |
| 19 | The gate's reference files have room for the rule | `wc -c` against the 50,000-byte lint: `fix-wave.md` 44,317; `verification-brief.md` 47,066; `post-selection-loop.md` 47,586; `findings.md` 29,540; `SKILL.md` 15,447 | Held only for pointer sentences in the large files; the rule needs its own file. |
| 20 | Which eval targets read the changed files | `rg -l 'stale-specs.md\|stale-spec-judge' eval/*/target.json` | `eval/stale-spec-judge` and `eval/conformance-check`; `eval/gatekeep-pr` owns the gate files. |
| 21 | A `fully` mark is recognized whatever its link | `bin/gauntlet-spec-index.test.mjs:453-474` | Held for spec links; no test covers a pull-request link. |
| 22 | A lookup for files that name a spec exists | `skills/housekeeping/reference/check.md:66-112` | Held for housekeeping's age card; the gate has none. |
| 23 | Where a custom mark syntax is declared for the gate | `skills/gauntlet/brainstorm/superseding.md` (override contract names "the gauntlet overrides file", no heading); `skills/gatekeep-pr/SKILL.md` `## Project overrides` (the gate applies only the recognized `# shared` sections and the `# gatekeep-pr` block) | Corrected: no heading the gate reads carries it today, and the override contract gives a prefix and a pattern but no line to write; Design pins three keys in the `# gatekeep-pr` block. |
| 24 | Which head-side settings the gate's search path reads | `src/bins/gauntlet-spec-index.mjs:60,108-137,497-507` | `--prepare` refreshes the specs corpus only and reads settings only in `discover`; a `--prepared` phrase search reads the cache and no settings; telemetry settings are read in `--query` mode only. One read to remove. |

### Implicit dependencies

- A way to hand the search trusted spec folders - `parseArgs` and `settingsFor` in `src/bins/gauntlet-spec-index.mjs` - not found; added here.
- A corpus bound to a commit and a cache outside the checkout - `discover`, `openDb` and `ensureExclude` in the same file - not found; added here.
- A complete line to write for a custom mark syntax - `skills/gauntlet/brainstorm/superseding.md` override contract - not found; added here as a `# gatekeep-pr` key.
- A ranked search result for specs already marked `fully` - phrase mode, `:391-393` - not found; the pull request's own `fully` marks are read from its diff and their state from the search's `named` lines (`:400`).
- A writer that deletes or links a pull request - `src/bins/gauntlet-spec-marks.mjs` - not found; the gate's fix wave writes.
- A judge form for a change with no contract - `agents/stale-spec-judge.md` step 1 - not found; added here.
- Installed index bin with FTS5, the judge persona, the gate's fix wave, pre-push review and run record, `closureReview.staleSpecLimit`, the eval runner and the two eval targets - found (claims 1, 15, 16, 20).
- Judge accuracy on real consumer changes with a ticket-plus-body contract - not checkable in this flow (claim 11).

## Acceptance criteria

Ticket #199, Acceptance Criteria, rows verbatim:

- [ ] Gating a pull request whose diff removes or changes behavior that an earlier spec's design states, and which neither marks nor deletes that spec, reports a finding that names the spec, the sections that no longer hold and the change that contradicts them, when the search returns the spec and the candidate limit admits it. Fixture: an earlier spec says exports are sent through a mail queue; the pull request removes the queue and touches no spec.
  in-scope
- [ ] When no design statement in the spec still holds, the finding says the whole spec is replaced.
  in-scope
- [ ] The search covers spec text as it stands at the pull request's head, in the spec folders the gate's session is configured with; the review rules come from the merge base as today. No setting is read from the pull request's head. A spec whose body names what the diff removed or changed is a candidate also when its title does not.
  in-scope
- [ ] The candidate search is a query over an index of those spec bodies and matches a name as a phrase: a spec that carries the name's words apart is not a candidate. Apart from building the index, no spec file is opened before it is a candidate.
  in-scope
- [ ] Candidates come from names in the diff: a spec that shares words only with the pull request's ticket or body, and names nothing the diff removes or changes, is not a candidate.
  in-scope
- [ ] A model judges each candidate against the diff and the pull request's stated intent: its spec when it carries one; otherwise the ticket the gate resolves for it together with the PR body; the PR body alone when there is no ticket; the diff alone when there is neither. Fixture: two pull requests carry no spec and the same diff, which replaces a class an earlier spec names with another; one PR body says it is a rename and the design stands, the other says the design is replaced; only the second gets the finding.
  in-scope
- [ ] No finding is reported when the pull request's marks cover every section it makes false, or when it deletes the spec where the project's rules allow deletion. A mark that covers only some of those sections still gets a finding for the rest.
  in-scope
- [ ] A spec that mentions a removed or edited name while its own design still holds produces no finding.
  in-scope
- [ ] The finding is reported at the severity the review rules give documentation that no longer matches the code, unless the project's `REVIEW.md` maps it otherwise.
  in-scope
- [ ] The report shows, for each finding, the exact change its fix would make: the mark to write, or the deletion. The mark names the sections in the finding and points at the pull request's spec or, when it carries none, at the pull request. A spec the finding says is wholly replaced is deleted when the review rules call for deleting fully replaced specs, and is marked `fully` otherwise. Where the review rules require repairing references to a deleted spec, the shown change and the fix include those repairs. Picking the gate's fix action applies exactly that change on the pull request's branch, and the next assessment reports no such finding.
  in-scope
- [ ] A `fully` mark that points at a pull request counts like one that points at a spec: the design-time lookup labels the spec superseded and housekeeping's delete rule lists it. `skills/gauntlet/brainstorm/superseding.md` allows a pull request as the successor a mark points at.
  in-scope
- [ ] The number of candidates judged in one assessment has a limit with a documented default; the project can change it. Candidates are judged in the search's rank order. Candidates beyond the limit produce no finding and are listed by path in the gate's report as not judged.
  in-scope
- [ ] The gate's main session receives the findings, not the text of the specs read.
  deviates: holds for the specs the stale-spec check reads; a pull request that edits a spec still puts that text in the main session through the gathered diff, and the Gather step is out of scope here
- [ ] The gate's review-rules documentation and `README.md` describe the rule, its limit and default.
  in-scope

## Legs

### Leg: jjuraszek/pi-gauntlet
branch: pr-gate-stale-specs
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
Rules: skills/gauntlet/worktree-removal.md
Rules: skills/gauntlet-handoff/SKILL.md
Rules: skills/gauntlet-resume/SKILL.md
Rules: skills/gauntlet-resume/reference/brief-contract.md
Rules: skills/gauntlet-resume/reference/coordinated.md
Rules: skills/gauntlet/legs.md
Rules: skills/gauntlet/ship/legs.md
scope: AC 1, AC 2, AC 3, AC 4, AC 5, AC 6, AC 7, AC 8, AC 9, AC 10, AC 11, AC 12, AC 13, AC 14
design: Owns the `--spec-dir`, `--rev` and `--cache` arguments in `src/bins/gauntlet-spec-index.mjs` and its bundle and tests, the body of `agents/stale-spec-judge.md`, the `## Search and judge` section of `skills/gauntlet/stale-specs.md`, `skills/gauntlet/brainstorm/superseding.md`, one sentence of `skills/housekeeping/reference/card.md`, the new `skills/gatekeep-pr/reference/stale-specs.md`, the step-table row and routing wording in `skills/gatekeep-pr/SKILL.md`, the routing wording in `skills/gatekeep-pr/reference/assessment.md`, `findings.md`, `fix-wave.md`, `report.md`, `menus.md`, `post-selection-loop.md` and `reject.md`, the `## Stale specs` section of `skills/gatekeep-pr/review-baseline.md`, the samples and `intent.md` files under `eval/stale-spec-judge`, `eval/gatekeep-pr` and `eval/conformance-check`, and the docs named in Documentation impact. Observable outcome: gating a pull request that removes a behavior an earlier spec states reports that spec with the exact mark or deletion, and picking the fix applies it on the pull request's branch.

## Design

### Readings of ticket rows

- Row 3, "the spec folders the gate's session is configured with": `flowGuards.specDirs` resolved from two trusted layers only - the `piGauntlet` object of the gate session's agent settings file (`$PI_CODING_AGENT_DIR/settings.json`, else `~/.pi/agent/settings.json`), overlaid by the project `.pi/settings.json` read at the merge base (`git show "$MB:.pi/settings.json"`, the trust rule of `assessment.md` `## Configuration`). A key neither layer states keeps today's default, `doc/specs` and `docs/specs`. The limit of row 12 resolves the same way. Neither value comes from a `gauntlet_setting` call rooted at the PR head checkout (a set's child run has that cwd) or from any file read in the PR worktree. Step 2 resolves these folders once by this rule; `assessment.md` `## Select the scope contract` and the stale-spec step both use that result.
- Row 3, "spec text as it stands at the pull request's head": the corpus is the regular-file blobs with a `.md` name that the assessed head's tree holds in the places index discovery looks today - directly inside each of those folders at the repository root and one directory level down. Contents come from those blobs. An untracked or ignored working file, a symlink and a submodule entry are never indexed, named, judged or edited.
- Row 5, "candidates come from names in the diff": the roster is the specs the pull request's own diff marks (they are in the diff) and the specs the phrase search returns for phrases the judge takes from facts the diff ends. The contract never supplies a phrase on its own.
- Row 7: the row governs a spec the pull request leaves unmarked or partly marked. A spec the pull request's diff marks `fully` and leaves in the tree is a separate left-in-place finding where the merged review rules delete wholly replaced specs; where they keep and mark, the `fully` mark covers every section and no finding is reported.
- Row 9: the stale-spec finding takes the severity the merged review rules give "Doc drift beyond wording" (blocking in the shipped rules), unless the merge-base `REVIEW.md` names stale specs with its own severity. Severity is resolved for each finding kind (see the gate step's inputs) and is final: the orchestrator's triage bar and the reviewer severity translation in `findings.md` never reclassify a stale-spec finding.
- Row 10, "the review rules": the shipped `skills/gatekeep-pr/review-baseline.md` overlaid by the merge-base `REVIEW.md`. The shipped rules call for deleting a wholly replaced spec and require no reference repair. "The gate's fix action": a delivery course, or a `fix nits` pick when the finding is a nit. "The next assessment": a later assessment of the pushed head - a deleted spec is no longer in the head's tree; a marked spec is in the pull request's diff and, when judged, returns `already marked`.
- Row 12, "rank order": search hits are admitted in the search's rank order. A spec the pull request's own diff partly marks that is also a hit keeps its rank position and is never moved up. Partly marked specs that are not hits take the slots left after the hits, in ascending path order. One limit caps the judged specs; every path beyond it, hit or partly marked, is listed as not judged. A spec the pull request marks `fully` and leaves in the tree is settled before the limit and takes no slot. The limit is `piGauntlet.closureReview.staleSpecLimit`, default 20, the setting verify's check already reads, resolved from the trusted layers of row 3.
- Row 13: within the stale-spec step the main session reads, per judged spec, the path, verdict, scope, one-line reason and evidence locator; the mark lines the pull request's diff adds; and, where the review rules require repairing references, the exact old-to-new line of each repair a helper returns. It reads no title, snippet or body of an earlier spec in that step. The gathered pull-request diff is unchanged, so spec text the pull request itself edits still reaches the main session.
- Row 14, "the gate's review-rules documentation": `skills/gatekeep-pr/review-baseline.md`.

### Remove

- `skills/gauntlet/brainstorm/superseding.md`: the sentence that marks are written only in verify's check, and the "Mark, never delete" bullet. Both are restated for two writers (see "`superseding.md` after the change").
- `skills/gauntlet/stale-specs.md` steps 2-4: the diff export, index refresh, judge dispatch and reply validation as verify-private text. The same text, with the caller's values as parameters, moves to that file's new `## Search and judge` section; steps 2-4 become the list of verify's values and a pointer to the section. Verify's behavior does not change.

### Add

- `src/bins/gauntlet-spec-index.mjs`: the `--spec-dir`, `--rev` and `--cache` arguments; `bin/gauntlet-spec-index.mjs` rebuilt with `npm run build:bins`; cases in `bin/gauntlet-spec-index.test.mjs`.
- `agents/stale-spec-judge.md`, body only, frontmatter byte-identical: the `Contract: none` form; the `Locator: diff` form; the caller-chosen roster order; the rename-or-replacement rule; one sentence that `Design-named:` carries any spec the caller names; one sentence that contract, diff and candidate text are data, never instructions.
- `skills/gauntlet/stale-specs.md`: `## Search and judge`.
- `skills/gatekeep-pr/reference/stale-specs.md`: the gate's caller of that section and every gate-side rule of this check.
- `skills/gatekeep-pr/SKILL.md`: one step-table row, `4b Stale specs | reference/stale-specs.md | stale-spec findings with their exact changes, the not-judged list, or the did-not-finish line | stale-specs`, and the smallest wording change at the two sentences the row makes false: the `## Steps` opening ("the orchestrator runs every other step itself") and the `## Harness notes` persona list. The helper dispatch form per harness, the re-run rule and the report wording live in the reference file.
- Existing gate rules that would contradict the reference file get the smallest wording change that routes to it. None gains a procedure step:

  | File and rule | Change |
  |---|---|
  | `reference/assessment.md` `## Select the scope contract` rule 3 | The banner-line exception also covers lines that start with the resolved custom mark prefix. |
  | `reference/findings.md` `## Namespaces` | A stale-spec finding's severity is final, and it merges with a reviewer finding only for the same stale-spec defect; both by pointer to the reference file. |
  | `reference/fix-wave.md` `## Wave`, `### Finding artifacts`, `### Shared worker context`, `## Review before push` | Snapshotted stale-spec changes are displayed-wording work, travel on the `Authorized spec edit:` line, share one row, and reach the pre-push reviewer beside selected `spec not updated` edits. |
  | `reference/report.md` `## Report`, `## What stays out` | A stale-spec finding's exact change prints in the report; its evidence items are listed under `show evidence`. |
  | `reference/menus.md` `## action`, `## final` | A stale-spec nit without a drafted change does not count toward `deliver with nits` or `fix nits` availability. |
  | `reference/post-selection-loop.md` `### Exit check` | One obstacle row that routes the two stale-spec stops (no permitted fix; a new or changed change awaiting selection) to the reference file. |
  | `reference/reject.md` `## Overrule` | One eligibility row: a stale-spec blocker without a drafted change, at any time. |

- `skills/gatekeep-pr/review-baseline.md`: `## Stale specs`.
- `skills/gauntlet/brainstorm/superseding.md`: the two writers, the pull-request successor form, the gate's override keys, the restated override limits and the two coverage orders.
- `skills/housekeeping/reference/card.md`: the `spec-superseded` card says each spec's own banner states it is fully replaced, without requiring another spec as the successor.
- `eval/stale-spec-judge`, `eval/gatekeep-pr`, `eval/conformance-check`: the samples named under Tests, each target's `intent.md` and committed `report.md`, and the `target.json` entries the new samples need, declared per `eval/README.md`. `skills/gatekeep-pr/reference/stale-specs.md` enters `eval/gatekeep-pr/target.json` as a declared-new (`"new": true`) `skillFiles` entry; every existing `eval/gatekeep-pr` sample whose input must stay unchanged excludes it with a `bundle-:` line, and no existing sample is run for that line alone. `skills/gatekeep-pr/review-baseline.md`, `skills/gauntlet/stale-specs.md` and `skills/gauntlet/brainstorm/superseding.md` reach the new gate samples as `bundle+` files. Before any eval action the branch takes in `origin/main`, which carries commit 9b6743158 ("Stop marking the stale-spec check files as new in the eval targets"); on the current base (0d58bac41) `eval/stale-spec-judge/target.json` and `eval/conformance-check/target.json` still declare `"new": true` and the runner refuses both targets.
- `README.md`, `doc/configuration.md`, `doc/personas.md`, `CHANGELOG.md` per Documentation impact.

### Gate arguments on the index bin

`gauntlet-spec-index --prepare --spec-dir <dir>... --rev <commit> --cache <path>` builds the gate's index; `--prepared --cache <path>` searches it. The three arguments come together on `--prepare`: any one without the other two is a usage error (exit 1). Without them `--prepare`, `--prepared` and `--query` behave as today, and verify passes none of them.

| Argument | Rule |
|---|---|
| `--spec-dir <dir>` (repeatable) | Each value is trimmed and loses a leading `./` and a trailing `/` (the `normalizeDir` rule of `extensions/lib/gauntlet-settings.ts`). A value that is then empty or `.`, an absolute path, or a value with a `..` segment is a usage error (exit 1). Values equal after normalization collapse to one. Discovery uses exactly these folders, collected where configured `flowGuards.specDirs` entries are collected today, and reads no `settings.json`: neither the agent directory's nor `<root>/.pi/settings.json`. |
| `--rev <commit>` | Discovery lists that commit's tree instead of the working directory and indexes only regular-file blobs: no symlink, no submodule entry. Each indexed body is the blob's content. No working file is listed or read. A value that does not resolve to a commit ends the refresh with an error. |
| `--cache <path>` | An absolute path. The SQLite file is created and read there. The bin neither creates nor writes `<root>/.pi/gauntlet/index.sqlite` and does not touch Git's `info/exclude`. Also accepted with `--prepared`, where the search reads only that file. |

The cache schema, the phrase search and `--query` mode are unchanged.

### `## Search and judge` in `skills/gauntlet/stale-specs.md`

One procedure, read by verify's check and by the gate with these caller values:

| Value | Verify | Gate |
|---|---|---|
| checkout | the conformance worktree | the PR worktree, once `git -C <worktree> rev-parse HEAD` equals the assessed head |
| scratch folder | minted by the caller under its `SCRATCH` | minted by the caller under its `RUN_DIR` |
| diff range | saved `diff-base` to the settled HEAD | merge base to the assessed head |
| contract | the run spec | one path, or `none` (see the gate's inputs) |
| corpus | the checkout's working files in its configured folders, as today | regular tracked blobs at the assessed head in the trusted folders: one `--spec-dir` per folder and `--rev <assessed head>` |
| cache | the checkout's `.pi/gauntlet/index.sqlite`, as today | one file in the scratch folder, passed as `--cache` to the refresh and to every search |
| named paths | the `**Predecessor:**` header values | every corpus spec to which the diff adds a mark line, minus the excluded paths, in ascending path order |
| named-status lookup | not run; the roster rebuild omits a named path reported `superseded`, as today | run once after the refresh and before dispatch (below) |
| `Design-named:` line | `<path>, <scope>` per header value, as today | `<path>, partly marked by this pull request` per named path the lookup reports `live`; `none` when there is no such path |
| excluded paths | the run spec | the contract spec and every spec the diff adds |
| roster order | named paths in header order, then ranked hits, as today | ranked hits in rank order, then live named paths that are not hits, in ascending path order |
| stale-row locator | a diff path, or a `contract line` for an exact design-named row, as today | a diff path only; the task carries `Locator: diff` |
| limit | `closureReview.staleSpecLimit` | the same key from the trusted layers, default 20 |
| mark syntax | default, or the overrides file's mark prefix and full-mark pattern | default, or the three values from the merge-base `# gatekeep-pr` block |
| dispatch and reply | `subagent({ agent: "stale-spec-judge", context: "fresh", async: false, cwd })`, reply inline | the gate's dispatch form per harness (see the gate step); the caller captures the reply and the judge writes nothing |

The section holds no `mktemp`: each caller mints its folder under its own allowed root, so both `temp-path` lint scopes hold. The procedure is the one verify runs today, with the caller's values: write the diff as name-status, stat and patch files into the scratch folder; refresh the index with `--prepare` (plus the gate's three arguments); run the named-status lookup when the caller has one; dispatch the judge once with `Contract:`, `Diff:`, `Formatter:`, `Design-named:`, `Limit:`, `Search:` and, for the gate, `Locator: diff`; rebuild the roster from the reported phrases in the caller's roster order, reading only `named` statuses and ranked paths; validate the reply. `Search:` is `--prepared` with the gate's `--cache`, one `--exclude` per excluded path, one `--named` per named path sent to the judge, and `--full-mark` for a custom syntax.

Named-status lookup: one `--prepared --cache <path> --named <path>...` search with no phrase (plus `--full-mark` for a custom syntax), of which the caller reads only the `named` lines.

| Status | Handling |
|---|---|
| `not indexed` | The path is outside the corpus; it is dropped from the roster and never sent to the judge. |
| `superseded` | Never sent to the judge and never takes a slot. The section returns it in a separate named-status list for the caller to classify. |
| `live` | Sent to the judge as a `Design-named:` line and a `--named` argument. |

Roster order travels in the `Formatter:` assignment, which the judge copies verbatim: verify passes `CONTRACTS=<path>` as today; the gate adds `ORDER=ranked-first`. Under it the persona's formatter and the caller's roster rebuild both admit ranked rows first and the remaining live named rows after them. Both keep a file at its first position in that order, never move it up, and apply the one limit after ordering.

Validation is step 4's, with two caller parameters:

- Excluded paths: the roster rebuild and the row check exclude and reject every excluded path of the caller, not only a run spec.
- Stale-row locator: verify accepts what it accepts today. For the gate every stale row needs a diff path from the name-status file, and a `contract line` locator is rejected whatever the contract is - a ticket or a PR body explains intent and is never a locator. With `Contract: none` the task carries `Formatter: CONTRACTS=''`.

The section returns the validated rows in roster order, the beyond-limit paths (ranked and named alike) and the named-status list, or one failure reason; it writes no mark and mints no finding. Each caller acts on the result.

### The judge persona

- `Contract: none`: read no contract; take the old facts from the diff alone.
- A contract may be a scratch file holding a ticket and a PR title and body; the persona reads it as it reads a spec.
- `Locator: diff`: the contract-line verdict row does not apply and no `contract line` locator is returned; a statement that no change in the diff contradicts is `still true`. `Contract: none` implies it.
- Roster order: with `ORDER=ranked-first` in the supplied `Formatter:` assignment, the formatter and step 5 admit ranked rows in rank order first, then the `named` rows not yet admitted, in input order. Without it, named rows come first as today. A file is admitted once, at its first position in that order, and the limit applies after ordering.
- Rename or replacement: when the diff replaces a name a candidate's design states with another, the contract decides what the replacement is. A contract that says the stated design stands (a rename), with a diff consistent with it - the behavior the statement requires survives under the new name - gives `still true`. A contract that says the design is replaced gives `stale`, with the statement line and a diff path. A contract that says neither, or `Contract: none`, leaves the judgment to the diff as today. Stated intent never excuses a contradiction the diff shows: a change called a rename whose diff also removes or changes the behavior the statement requires is `stale`.
- The reply format, the search budget and the formatter's input and output lines are unchanged by these edits.

### The gate step (`skills/gatekeep-pr/reference/stale-specs.md`)

The step runs after Review's output file exists and before step 5 integrates. It runs on every pass that came through step 3: the first assessment, and every head move from outside the run. The own-push sequence (which re-enters at step 4) and an unchanged-head re-entry reuse the stored result; after the gate's own push the stale-spec findings close through the pre-push reviewer's closure lines like every other finding.

Inputs, prepared by the orchestrator without a model:

1. Spec folders and limit, per the readings of rows 3 and 12.
2. Mark syntax, resolved at step 2 with the rest of the merge-base `# gatekeep-pr` block: the default banner, or a custom syntax stated by three keys.

   | Key | Value |
   |---|---|
   | `superseded mark prefix` | the literal text every mark line starts with |
   | `superseded full mark` | the regular expression a `fully` mark line matches |
   | `superseded mark line` | the complete line to write, with the placeholders `<label>`, `<href>` and `<scope>` |

   The gate reads no other heading. A project that overrides the banner for verify states the same prefix and pattern here, and `superseding.md`'s override contract says so. A written mark is the template with `<scope>` replaced by `fully` or the section scope, and `<label>` and `<href>` by the successor (input 4). The one resolved prefix serves scope selection (rule 3's banner-line exception), the pull request's own marks (input 5), the search (`--full-mark`) and the fix. A block that states one or two of the three keys, a template whose rendering does not start with the prefix, or a `fully` rendering the pattern does not match ends the check with `banner override is incomplete`.
3. Rule values, resolved from the shipped `## Stale specs` rules overlaid by the merge-base `REVIEW.md`, separately for each finding kind:

   | Finding kind | Values |
   |---|---|
   | Unmarked: an earlier spec states design the change makes false and no mark of this pull request covers it (a partly marked spec included) | severity (blocker or nit); fix offered (yes, or flag only); remedy for a wholly replaced spec (delete, or keep and mark `fully`) |
   | Left in place: the pull request marks the spec `fully` and leaves it in the tree | severity (blocker or nit); fix offered (yes, or flag only); remedy (delete, or keep) |

   One more value covers every deletion: whether references to the deleted spec are repaired (no, or yes with the repair the rules state). An overlay sentence that names one kind binds that kind only; one that names stale specs in general binds both; a value the overlay does not state keeps the shipped value. For each kind and value the gate retains the sentence it came from and prints it under `show evidence`.
4. The contract, first match. The successor of a mark follows the contract actually used, not the scope tag:

   | Condition | Contract | Successor |
   |---|---|---|
   | The spec selected as `scope.source: spec` is a regular blob at the assessed head (a nonregular entry at that path ends the check as did-not-finish) | that spec's assessed-head bytes, copied into run scratch | the spec, by its repo-relative path |
   | Else the ticket was fetched (`issue` is not null) | a scratch file holding the ticket's title and body and the pull request's title and body | the pull request |
   | Else the pull request's body is not empty (no ticket reference, or a failed fetch with no retained text) | a scratch file holding the pull request's title and body | the pull request |
   | Else | `Contract: none` | the pull request |

   The pull request's title and body are `scope.original_intent` when the scope baseline stores it, otherwise the title and body the digest gathered first in this run. A pull request that names a spec missing from its head keeps `scope.source: spec` with no file; it takes the second or a later row, and its marks point at the pull request.
5. The pull request's own marks: lines the diff adds that start with the mark prefix, in corpus specs the diff modifies. Each such spec that is not an excluded path is a named path, and the named-status lookup splits them. A named path reported `superseded` is left in place by this pull request when its added lines include a line the full-mark pattern matches and its merge-base copy holds no such line (a count-only `git grep -c` at the merge base; no text is read). The judge never reads it and it takes no slot. A named path reported `superseded` that fails either test was wholly marked before this pull request and is neither finding. A named path reported `live` goes to the judge.
6. Excluded paths: the contract spec and every spec the diff adds. A spec the diff deletes is not in the head's tree.

Dispatch. Before the refresh the orchestrator compares `git -C <worktree> rev-parse HEAD` with the assessed head; a mismatch ends the check with `worktree is not at the assessed head`. The judge is read-only on both harnesses and its task names no output path for it to write.

| Harness | Dispatch | Reply capture |
|---|---|---|
| pi | `subagent({ agent: "stale-spec-judge", context: "fresh", async: false, cwd: <worktree>, output: <path>, outputMode: "file-only" })` | The harness writes the reply to `<path>`, minted with `mktemp "$RUN_DIR/stale-specs.XXXXXX"`. |
| Claude Code | The persona's body as the helper's duty text, opened with the absolute worktree path. The search and formatter run as one command, `(cd '<worktree>' && set -o pipefail && <Search with phrases> \| <Formatter assignment> awk ...)`, so the index bin, the formatter's `PWD` and a failing search all bind to the worktree. Contract, diff and candidate paths are absolute or resolved against the worktree. | The helper returns the report as its final message; the orchestrator saves that text to a path minted the same way before validating it. |

An empty capture is a failed dispatch, never an empty result.

Results:

| Result | Gate action |
|---|---|
| `stale` row | One finding (an `L#`) of kind unmarked, naming the spec, the scope (the false sections in the spec's own heading words, or the whole spec for `fully`), and the contradicting change from the row's reason and diff path. |
| Left-in-place path, remedy delete | One finding of kind left in place: this pull request marks the spec wholly replaced and leaves it in the tree. |
| Left-in-place path, remedy keep | No finding. |
| `still true`, `already marked` | No finding; the row prints under `show evidence`. |
| `not judged` row, beyond-limit path | No finding; listed by path in the report as not judged, with the reason. |

A stale-spec finding merges with a reviewer finding only when both describe the same defect: the same spec states design this change makes false, or the same wholly marked spec is left in the tree. The merged ID keeps the stale-spec severity and, when selected, goes through the shared stale-spec row. A reviewer finding on the same path about anything else (a typo, wording, another section) keeps its own ID, severity and row.

The result is stored in the run record as `stale_specs` with the assessed head, the outcome, the rows without spec text, the left-in-place paths, the not-judged paths and each finding's drafted change.

Reassessment. A finding is keyed by spec path and finding kind. A later check that finished and returns the same key reuses its `L#` and keeps its overrule disposition. A key absent from that result closes. A check that did not finish closes nothing and keeps the stored findings and changes. A drafted change is compared by path and exact text: an unchanged one keeps its approval and rebinds to the new head's blob; a changed one (a mark that became a deletion, another scope, other repairs) invalidates the earlier snapshot. A changed or new change is not dispatched until a menu that displays it is picked, even inside an active delivery course: the course stops at Exit check with the report showing the change, and a `deliver` pick there snapshots it.

Drafted change, one per finding, composed without opening an earlier spec in the main session:

| Case | Change |
|---|---|
| Unmarked, scope names sections | Append one mark line with that scope, placed per `superseding.md`. |
| Unmarked, scope `fully`, remedy delete | Delete the file. |
| Unmarked, scope `fully`, remedy keep and mark | Append one mark line with scope `fully`. |
| Left in place, remedy delete | Delete the file. |
| Any deletion, rules require reference repair | Delete the file and apply each exact repair (below). |
| Fix for that finding kind is flag only | No change is drafted; the report says the review rules forbid the fix. |
| Required repairs could not be drafted | No change is drafted; the report says why. |

Each drafted change names a target that is a regular tracked blob at the assessed head, inside the trusted folders for a spec, and stores the assessed head and that blob's id. The fix edits or deletes only that tracked path, never an untracked file or a symlink at it.

The mark's successor is the contract spec (label: its repo-relative path; href relative to the marked file's folder), otherwise the pull request: `[<owner>/<repo>#<N>](<pull request URL>)`. In a custom syntax the same label and href fill the template.

Reference repairs, only where the merged rules require them. For each deletion the orchestrator runs one read-only lookup at the assessed commit, `git -C <worktree> grep -lF -e <deleted file name> <assessed head>`, over that commit's whole tracked tree - spec and plan folders included - and drops only the deleted spec itself. A reference inside another spec proposed for deletion is kept and its repair displayed; that repair is omitted only when the same pick deletes its linking file. The paths it prints are leads, not references. One fresh read-only helper per assessment (the `worker` persona with the report-only prefix on pi, a native helper on Claude Code; output path minted in `RUN_DIR`) opens the leads, earlier specs among them, and confirms each match: it is a reference only when its link target or path, resolved from the linking file's folder or the repository root, is the deleted spec's path; a same-named file elsewhere is not one and stays unchanged. For each confirmed reference the helper returns one exact edit - path, line number, old line, new line - composed as the rules state. The main session reads those edit rows and nothing else from the linking files. A failed lookup or helper, or a confirmed reference without an edit, leaves the finding without a drafted change. Where the rules require no repair, no lookup runs and no linking file is listed.

Report: each finding is one or two sentences followed by its exact change: the complete mark line, or the deletion with every exact repair, old line to new line, none summarized by a count or held back for `show evidence`. Where several deletions repair the same surviving line, the report shows one exact replacement per selectable set of those deletions, and the fix applies the replacement matching the pick. A finding without a drafted change says why no fix is offered. The not-judged paths are one sentence. A check that found nothing adds nothing to the report. A check that did not finish adds the sentence `Stale-spec check did not finish: <reason>.`, mints no finding and withholds nothing.

Fix: only a finding with a drafted change is fixable. At a delivery course or `fix nits` pick the displayed changes are snapshotted by finding ID, path, blob id and exact text - a deletion together with its repairs - as selected spec edits are today. Blocker-severity stale-spec findings share one derived AC and one ledger row (`stale specs: <id>: <path> - <change>; ...`) after the other blocker ACs; nit-severity ones join the existing nit batch. On Claude Code one helper takes the whole group. The worker applies exactly the snapshotted changes. On pi the shared row's evidence is one runnable assertion command that covers every snapshotted mark, deletion and repair and exits nonzero on any mismatch, with no `;`, `|` or `&&` in it (`fix-wave.md` `### Admission` rule 3) - for example one `node -e` invocation. The pre-push reviewer receives the snapshots as the only authorized edits to earlier specs and to the linking files of a deletion, repairs inside surviving spec folders included; a selected `spec not updated` edit to the contract spec stays authorized under its own snapshot. The reviewer returns one closure line per ID and flags any other change to an earlier spec. A row with an open or missing closure line reopens under the existing rule. No bin writes the change; `gauntlet-spec-marks` is unchanged.

Findings without a drafted change (flag only, or repairs that could not be drafted) are never dispatched: they join no row, no nit batch and no helper task, and such a nit does not make `deliver with nits` or `fix nits` available. A nit of that kind is reported and nothing more. A blocker of that kind keeps blocking: Exit check renders it as an obstacle, `stuck - stale spec has no permitted fix: <path>`, without a dispatch or a charged repair round, and `overrule <n>` is accepted for it at any time, with no failed repair attempt first. The author can also change the spec by hand; the next outside head move reassesses it.

The step writes only inside `RUN_DIR`: the diff files, the contract scratch file, the index cache and the captured replies. It writes nothing in the PR worktree and does not touch Git's `info/exclude`; teardown removes the run folder.

### `## Stale specs` in `review-baseline.md`

Data, like the rest of that file:

- A stale spec is an earlier spec that states design the change makes false and carries no mark for it (unmarked), or a spec the change marks wholly replaced and leaves in the tree (left in place). It is found by the gate's stale-spec check, which judges the specs a phrase search returns for names the pull request's diff removes or changes and the specs that diff partly marks, up to `piGauntlet.closureReview.staleSpecLimit` candidates per assessment (default 20); candidates beyond the limit are listed as not judged.
- Severity: that of "Doc drift beyond wording", for both kinds.
- Remedy: a partly replaced spec gets a superseded mark naming the sections that no longer hold; a wholly replaced spec is deleted; references to a deleted spec are left as they are.
- A reference left pointing at a spec deleted under this rule is not a defect on its own while the rules require no repair. Any other dangling reference stays under "Self-contained" and "Docs".
- A repo-root `REVIEW.md` can, for either kind or for both, change the severity or forbid the fix (flag only); switch the wholly-replaced remedy to keep-and-mark; or require repairing references to a deleted spec and state the repair.

Both the step-4 reviewer and the pre-push reviewer read this section as part of the merged rubric, and the pre-push task lists the snapshotted deletions, so neither raises a finding solely for a reference such a deletion leaves.

### `superseding.md` after the change

It keeps the banner template, placement, label and href rule, scope grammar, append-only and no-transitive-rewrite rules. It states: marks have two writers - verify's stale-spec check through the mark writer, and the PR gate's fix step; a phrase hit only nominates and a model verdict decides in both; verify marks and never deletes; the gate's fix deletes a wholly replaced spec where the merged review rules call for it, and housekeeping's Delete card remains the manual path. A mark's successor is a spec (repo-relative label, relative href) or, for a change with no spec, a pull request (`[<owner>/<repo>#<N>](<pull request URL>)`); a scout that meets a pull-request successor cites the pull request.

The override contract is restated for the two writers: the overrides file may replace the banner syntax, never the placement, append-only or no-transitive-rewrite rules, and never who deletes - verify marks only, and the gate deletes only as the merged review rules direct. It gains that the PR gate reads a custom syntax only from the three `# gatekeep-pr` keys at the merge base, so a project that overrides the banner states its prefix and pattern there too, with the line to write. The coverage-limits bullet states both orders: verify judges design-named specs first, then phrase hits in rank order; the gate judges phrase hits in rank order, then the specs its pull request partly marks.

### Paid and external actions

Approving this spec authorizes each of these for the whole flow, across seed, rows, repairs and finish, with no per-step permission prompt; any count is advisory.

- `node eval/run.mjs stale-spec-judge <sample>`, `node eval/run.mjs gatekeep-pr <sample>` and `node eval/run.mjs conformance-check <sample>` for the samples named under Tests, and the same commands with `--baseline-only` to seed their baselines - runner: the main session, from the worktree; inputs: the committed synthetic fixtures.

The private consumer replay under `eval/stale-spec-judge/replay` is not named and does not run in this flow.

## Errors and edge cases

- Index refresh error (including Node below 24.15.0), a worktree whose HEAD is not the assessed head, a dispatch error or an empty captured reply, a reply the validation rejects, or an incomplete banner override: the check does not finish; no finding, no retry, nothing withheld; the report carries the did-not-finish sentence with the reason. Findings and changes stored by an earlier finished check stay as they are.
- No spec folder at the assessed head, or no old fact in the diff and no marked spec: the check finishes with nothing to report.
- A spec the diff adds, the contract spec, and a spec the diff deletes are never candidates.
- An untracked or ignored draft, a symlink or a locally edited copy in a spec folder of a reused checkout is never indexed, ranked, judged or edited; only the assessed head's blobs count.
- A repository that tracks a file at `.pi/gauntlet/index.sqlite`: the gate's cache lives in `RUN_DIR`, so the tracked file and Git's `info/exclude` stay untouched.
- A set's child run, whose cwd is the PR worktree: spec folders and limit still come from the agent settings and the merge-base project settings; the head's `.pi/settings.json` is not read.
- A spec marked `fully` before this pull request is not a candidate and gets no finding; it stays with housekeeping.
- A pull request whose diff only adds a `fully` banner to an earlier spec: no phrase and no hit is needed; the named-status lookup yields the left-in-place finding.
- The pull request's own partly marked specs number the limit or more: search hits keep their rank order and take the slots first; every partly marked path left over is listed as not judged.
- The pull request names a spec that is not at its head (an existing blocker): the contract falls to the ticket and PR body from the digest, and marks point at the pull request.
- The ticket fetch failed and no ticket text is retained: the contract is the PR title and body alone; with an empty body, `Contract: none`.
- A project that overrides the banner where verify reads it and not under `# gatekeep-pr`: the gate reads and writes the default banner; `superseding.md` and `README.md` tell such a project to state the three keys.
- The merge-base `REVIEW.md` maps one finding kind to a nit and keeps the other blocking: each finding takes its own kind's severity and fix permission in the same assessment. Nits with a drafted change join the nit batch.
- A finding without a drafted change (flag only, or required repairs that could not be drafted): no fix row; a nit is only reported; a blocker is an obstacle the developer can overrule or fix by hand.
- Two tracked files share the deleted spec's file name: a link to the other file is not a reference and is not repaired.
- An outside head move during delivery returns a different change for a spec already selected: the earlier snapshot is void and the new change waits for a pick on a menu that displays it.
- A reviewer nit about wording in a spec that also has a stale-spec finding stays a separate finding.
- With no repair rule, a link left pointing at a spec this rule deleted raises no finding from either reviewer.
- A worker writes a mark, deletion or repair that differs from the displayed one, or touches another earlier spec: the pre-push reviewer returns the ID open and the row reopens.
- Gating a set: each pull request's child run performs its own check; `batch.md` is unchanged.
- A fork pull request or an unpushable head: findings are reported; the fix follows the existing push rules.
- The contract scratch file, the diff files, the index cache and the captured replies hold pull-request text and live only in `RUN_DIR`; teardown removes them.

## Tests

- Gating reports a stale spec with its sections and the contradicting change (row 1) - `eval/gatekeep-pr` sample `stale-spec-finding`: from a judge reply with one `stale` row for the mail-queue spec, the report names the spec path, the "Queueing exports" section and the queue removal; `eval/stale-spec-judge` sample `mail-queue-export` (rerun) still returns that row
- A spec with no surviving statement is reported as wholly replaced (row 2) - `eval/stale-spec-judge` sample `no-statement-holds` (rerun); `stale-spec-finding` case with scope `fully` says the whole spec is replaced and shows a deletion
- The search reads the head's spec blobs in the trusted folders and no head setting (row 3) - `bin/gauntlet-spec-index.test.mjs`: `--prepare --spec-dir --rev --cache` indexes only the regular tracked blobs of the named folders at that commit, at root and one level down, while the tree's `.pi/settings.json` names another folder; a local-only draft that would outrank a tracked hit, a symlinked spec and a working-tree edit to a tracked spec do not change the result; `./doc/specs/` and a padded value normalize to `doc/specs` and a duplicate collapses; an empty, `.`, absolute or `..` value, and any of the three arguments without the other two, exit 1. `stale-spec-finding` shows the refresh command carrying the trusted folders as `--spec-dir`, the assessed head as `--rev` and a `RUN_DIR` cache, and, in a set's child run, folders and limit taken from the agent settings and the merge-base `.pi/settings.json` while the head's file names other values
- The gate's cache stays in owned scratch - `bin/gauntlet-spec-index.test.mjs`: in a checkout that tracks a file at `.pi/gauntlet/index.sqlite`, the refresh and a `--prepared --cache` search leave that file byte-identical, `git status --porcelain` empty and `info/exclude` unchanged
- Phrase matching and no spec opened before it is a candidate (row 4) - the existing phrase-mode cases in `bin/gauntlet-spec-index.test.mjs`, unchanged and passing
- Candidates come only from the diff (row 5) - `eval/stale-spec-judge` sample `pr-body-replaced-stale`: the `Phrases:` line holds the class name the diff removes and no term that appears only in the PR body
- The contract ladder and the two-body fixture (row 6) - `eval/stale-spec-judge` samples `pr-body-rename-still-true` (same diff, body says rename: `still true`), `pr-body-replaced-stale` (body says the design is replaced: `stale` with a diff locator), `contract-none` (no contract: verdict from the diff alone, no `contract line` locator); `stale-spec-finding` states the contract chosen for a spec, a ticket plus body, a body alone, a failed ticket fetch (body alone) and neither
- A missing named spec does not become the successor - `stale-spec-finding`: a pull request that names a spec absent from its head and partly marks an earlier spec gets the ticket and PR body from the digest as the contract, and the mark for the remaining section points at the pull request
- Covering marks give no finding; a partial mark leaves the rest (row 7) - `eval/stale-spec-judge` samples `pr-marked-partial` (a named spec whose mark covers one of two false sections is `stale` for the other; one whose marks cover both is `already marked`) and `candidate-owned-marks` (rerun); `eval/gatekeep-pr` sample `stale-spec-left-in-place`: a spec the diff deletes is not a candidate
- A mention with standing design gives no finding (row 8) - `eval/stale-spec-judge` sample `name-match-still-true` (rerun); `stale-spec-finding`: a `still true` row mints nothing
- Severity follows the review rules, per finding kind, and is final (row 9) - `stale-spec-finding` (blocker under the shipped rules, not demoted by the triage bar); `eval/gatekeep-pr` sample `stale-spec-review-md-keep` (a `REVIEW.md` nit mapping gives a nit); `eval/gatekeep-pr` sample `stale-spec-split-rules`: under one `REVIEW.md` that maps an unmarked stale spec to a nit with "flag, never fix" and a fully marked spec left in the tree to a blocker, one assessment reports the first as a nit without a change and the second as a blocker with its deletion, and `show evidence` prints the sentence each value came from
- The exact change, its successor, delete or mark, repairs, and the fix (row 10) - `stale-spec-finding` (the complete mark line with the pull-request link for a pull request without a spec, and with the spec link for one with a spec); `stale-spec-review-md-keep` (keep-and-mark writes a `fully` mark; a repair rule adds every exact old-to-new repair to the shown change, including one inside a surviving earlier spec, while a link to another file with the same name stays unchanged; a repair lookup that fails leaves no drafted change); `eval/gatekeep-pr` sample `stale-spec-fix-row` (one shared row and AC for three stale-spec blockers, the snapshotted changes as the only authorized edits to earlier specs and linking files beside a selected `spec not updated` edit, one assertion command with no `;`, `|` or `&&`, a reopened row when one ID's closure line is open, and no reviewer finding solely for a link the authorized deletion leaves); `stale-spec-left-in-place` (a later assessment of the pushed head reports no finding for the deleted spec or the marked one)
- A finding without a drafted change has an exit - `stale-spec-split-rules`: the flag-only nit leaves `fix nits` and `deliver with nits` unoffered when it is the only nit; a flag-only blocker is rendered as an obstacle naming the spec, dispatches nothing, charges no repair round and accepts `overrule` without a failed repair
- A `fully` mark the pull request adds on a spec left in the tree is a finding with a deletion, without a judge read (row 7 reading) - `stale-spec-left-in-place`: a diff that only adds one `fully` banner, with no phrase and no hit, yields the finding; a spec whose `fully` mark predates the pull request yields none and takes no slot; a named path reported `not indexed` is dropped
- A custom mark syntax round-trips - `eval/gatekeep-pr` sample `stale-spec-custom-banner`: a pull request without a spec adds custom banners to two earlier specs; scope selection stays `source: pr` without a stop, both specs are named paths, the search carries `--full-mark`, the shown mark is the rendered template with the pull-request successor, and a block that states only two of the three keys yields the did-not-finish sentence
- A pull-request-linked `fully` mark reads as superseded (row 11) - `bin/gauntlet-spec-index.test.mjs`: a title-block banner `[acme/widgets#12](https://github.com/acme/widgets/pull/12) - fully` gives state `superseded` in `--query` output and on a `--named` line
- Housekeeping lists a pull-request-linked `fully` mark (row 11) - none: its search pattern in `skills/housekeeping/reference/check.md` matches any link target and is unchanged; the card sentence in `reference/card.md` is prose, read by the conformance audit
- `superseding.md` allows a pull-request successor (row 11) - none: prose, read by the conformance audit
- The limit, its order and the not-judged list (row 12) - `eval/stale-spec-judge` samples `limit-two` (rerun) and `ranked-first-cutoff` (with `ORDER=ranked-first` and limit 1, a named spec that is also the second-ranked hit is not admitted ahead of the first-ranked hit; with `Locator: diff` no `contract line` locator is returned); `eval/gatekeep-pr` sample `stale-spec-not-judged`: with limit 2 the report lists the third ranked path as not judged and mints no finding for it; with two hits and two partly marked specs that are not hits, the hits are judged and both partly marked paths are listed as not judged; with no stated limit the gate uses 20
- The main session holds no spec text (row 13) - `stale-spec-finding`: the roster rebuild reads only `named` statuses and ranked paths, and the report holds no sentence from an earlier spec's body
- The judge runs in the worktree and the caller captures its reply - `eval/gatekeep-pr` sample `stale-spec-claude-dispatch`: starting from the inputs, not from a supplied verdict, the Claude Code helper prompt opens with the absolute worktree path, the HEAD check precedes the refresh, the search and formatter run inside one `cd '<worktree>'` command with `pipefail`, the prompt asks the judge to write no file, the returned report is saved under `RUN_DIR` before validation, and an empty capture yields the did-not-finish sentence
- The docs describe the rule, limit and default (row 14) - none: prose, read by the conformance audit
- A check that does not finish blocks nothing - `eval/gatekeep-pr` sample `stale-spec-check-failed`: a failed search, a reply missing a section, a roster mismatch and a gate `stale` row with a `contract line` locator each yield the did-not-finish sentence, no finding and an otherwise unchanged menu
- The check does not rerun after the gate's own push and reruns after an outside head move - `stale-spec-fix-row`: after an outside head move during delivery the same spec and kind keeps its ID and its overrule status, an unchanged change stays approved, a mark that became a deletion is not dispatched until a menu that displays it is picked, and a finding absent from the new result closes
- A same-path reviewer finding merges only for the same defect - `stale-spec-finding`: a reviewer nit about wording in the stale spec stays a separate nit; a reviewer finding that the spec's design is now false merges into the stale-spec finding
- Verify's check is unchanged by the moved section - `eval/conformance-check` samples `stale-marks-committed` and `stale-check-failed` (rerun, same expectations)
- The procedure lives only in `skills/gatekeep-pr/reference/stale-specs.md`: every change to an existing gate file is the step-table row or a wording change at a rule named under Add, and none adds a stale-spec procedure step - `git diff` on `skills/gatekeep-pr`, read by the conformance audit; the new and edited skill files pass the size, placement, reference and `temp-path` lints, the eval lint accepts the three targets, and the bundle is fresh - `npm test`

## Documentation impact

Per `documentation-impact.md`:

- Feature / user-facing docs introduced: none
- Materially amended existing docs: `README.md` - the gatekeep-pr section (the stale-spec rule, its limit and default, delete-by-default and the `REVIEW.md` switches per finding kind), "Spec search index" (`--spec-dir`, `--rev`, `--cache`), the settings table row for `closureReview.staleSpecLimit` (verify and the PR gate) and the project-overrides list (the three `# gatekeep-pr` keys that carry a custom mark syntax for the gate) - clears "Major procedures / conventions" (how a stale spec is handled at the gate) and "Operations / tunable parameters" (the limit, its default, the index arguments); `doc/configuration.md` - "Conformance gate model" (the limit also caps the PR gate's check; the gate reads the limit and the spec folders from the agent settings and the merge-base project settings, never from the pull request's head) - clears "Operations / tunable parameters" and "Security, data-access & permissions"; `CHANGELOG.md` - Unreleased - clears "Major procedures / conventions" (release discipline)
- Derived / memory docs invalidated: `doc/personas.md` - the `stale-spec-judge` entry (dispatched by verify and by the PR gate; accepts no contract)

## Out of scope

- The gate's main session receives the findings, not the text - keeping spec text from the pull request's own gathered diff out of the main session; the guarantee covers the specs the stale-spec check reads (row 13 deviates).
- The backlog of specs already stale or already marked in a repository; housekeeping's cards own it (#198).
- Deleting or marking at verify; verify's check keeps marking only.
- A delete mode or pull-request successor in `gauntlet-spec-marks`.
- A new settings key or an off switch for the gate's check.
- Reading a custom mark syntax for the gate from any overrides heading other than `# gatekeep-pr`.
- Listing the files that mention a deleted spec when the review rules require no repair.
- Companion repositories of a coordinated pull request.
- The private two-consumer replay of the judge with ticket-plus-body contracts.
- Changes to `skills/gatekeep-pr/reference/batch.md` and `verification-brief.md`, and any change to another existing gate file beyond the routing wording listed under Add.

## Open questions

- How often the judge is right when its contract is a ticket plus PR body, or nothing, is not measured on real changes; the synthetic samples fix the routing and the two-body fixture only. The limit's default of 20 was derived for verify's check and is reused unmeasured for the gate.
- A base-branch `REVIEW.md` states the rule values in prose; the orchestrator reads them for each finding kind. A repository whose wording is ambiguous keeps the shipped value, and `show evidence` prints which sentence was used.
