# Stale-spec check in verify: a read-only judge finds the earlier specs a finished change made false, and verify marks them

> **Superseded by:** [doc/specs/2026-12-04-gh-199-gatekeep-stale-spec-cleanup.md](./2026-12-04-gh-199-gatekeep-stale-spec-cleanup.md) - "`superseding.md` after the change": verify as the only mark writer, mark never delete, and the coverage limit for changes landed without a run
> **Superseded by:** [doc/specs/2026-12-04-gh-196-design-time-spec-lookup.md](./2026-12-04-gh-196-design-time-spec-lookup.md) - "Phrase mode of the index bin": the clause that `--phrase` with `--corpus docs` exits 1
> **Superseded by:** [doc/specs/2026-12-04-gh-196-design-time-spec-lookup.md](./2026-12-04-gh-196-design-time-spec-lookup.md) - "Tested against real repos": today's two-lookup comparison arm, and the `today found` count and first pass-bar bullet that depend on it
**Goal:** A gauntlet run ends with every earlier spec its finished diff made false carrying a superseded mark that points at the run's spec, written once in verify by the run itself from the verdicts of one read-only helper that searches spec bodies by phrase and judges each hit against the run's spec and the diff; the design step builds context only and writes no mark.
**Amend-grant:** every later spec amendment in this flow (corrected facts, paths, verification lines, and scope, acceptance-criteria, or public-contract edits alike) applies without asking; only a redraw (changed problem statement, component added, removed, or re-bounded) still stops for you, and the grant never stands in for a spec approval.
**Engine:** loop
**Ticket:** #197
**Predecessor:** doc/specs/2026-07-30-spec-supersession-default-marking.md, marking known predecessors at spec-writing and the rule that no detection runs
**Predecessor:** doc/specs/2026-09-26-gh-53-spec-index-confidence-state.md, the second predecessor pass after the spec is written
**Predecessor:** doc/specs/2026-09-26-gh-54-docs-corpus-index.md, shared index query behavior (amended: a phrase mode is added beside it)
**Predecessor:** doc/specs/2026-09-17-gh-34-spec-search-index.md, gatherer and index architecture where gh-53 and gh-54 did not replace it (amended)

## Problem

A superseded mark is written once today, while the new spec is being written and before any code exists, on the specs the design-time lookup or the human named. The ticket reports the result from one consumer repository: of 17 changes that made an earlier spec false, 1 marked it; of 278 marks, none says a whole spec is replaced, so housekeeping's delete rule and the lookup's `superseded` label never fire; and the lookup that exists only to find marking candidates ran 72 times in two months. A spec that goes stale because of what the implementation removed or changed - a threshold inside a kept function, a job deleted during a fix round - is never found, because nothing reads earlier specs after the diff exists.

Settled by the request and not reopened: brainstorming builds context only; the scout's lookup at design start stays and may name the specs the request replaces or amends; brainstorming writes no banner, runs no second lookup, and has no failure mode that requires either. Finding and marking happens once, in verify, after the conformance fixes settle: names from the finished diff, a phrase search over spec bodies in the index, a model judging each hit against the run's spec and the diff, marks written on the run's branch. It marks, never deletes. Specs the context lookup named are passed to that check as candidates. The phrase search and the judge are built so #199 (the PR gate) reuses both and #196 (the start scout) reuses the search.

Requirements carried from the ticket's Reporter notes: the check runs in a helper (subagent) so the main session's context is not filled with spec bodies; it is dispatched on its own after the conformance fix loop settles, not folded into the conformance reviewer; one helper gets the contract (the spec, or for #199 the ticket plus PR body) and the diff, picks the names the change removes or alters from the diff using the contract to choose which matter, runs the phrase search, reads each hit against the contract and the diff and returns one verdict per spec; a design-named spec is a candidate because a decision that never reached code leaves no name in the diff; the candidates are capped; the phrase search is a new query mode because today's query drops a row unless two query terms hit its title or goal line. #199 and this check each work where the other is absent. Source measurements in the notes describe the input, not a target: a search-only replay over 17 changes with rule-picked names found the stale spec for 14 of 17 with a median of 8 and a maximum of 211 specs to judge; on one large removal, six removed class and table names nominated 79 specs and found 67 of 78.

Decisions from the design discussion:

- Round-one confirmation of a replaced spec is removed (answer: "A, no extra human gates. its implicit houskeeping of old side effects (spec are just reports)."). Round one lists the named specs as plain design text and approval confirms nothing about them. The verify check adds no human stop, no conformance gap and no fix round.
- Approach: one read-only helper lists the ended facts, picks phrases, searches and judges, and returns one table; verify validates, marks, commits and reports (answer: "A, make sure search prompting and comparission algorithm is tested against real repo like [consumer A] and [consumer B]"; the answer named two consumer checkouts, replaced here by labels, and the mapping stays with the private replay inputs). The second half of that answer is a requirement: the helper's phrase picking and judging are tested against both real consumer checkouts, with private text kept out of this repo.

Framing: kept

### Checked claims

| Claim | Source | Lookup | Result |
|---|---|---|---|
| The index already stores spec bodies | scout recon | read `src/bins/gauntlet-spec-index.mjs` (FTS5 columns `path, service, title, goal, headings, body, state`; tokenizer `porter unicode61`); ran a read-only `body : "<phrase>"` match against a cache built by the shipped bin | held - a phrase query needs no schema change and no second corpus |
| Today's query cannot return body-only hits | ticket Reporter note, scout | read the confidence rule in the same file (two distinctive title or goal hits, score-ratio cut, `MIN_CORPUS = 10`) | held |
| A spec already marked `fully` is recognizable from the index | ticket row 4 | the `state` column is `superseded` only for the default-format ` - fully` title-block banner (`FULLY_BANNER`) | held for the default banner; an overrides-defined syntax reads as `live`, so a fully marked spec could take a candidate slot against row 4 - the design adds a caller-supplied full-mark pattern to phrase mode |
| The design step writes marks and runs a second lookup today | ticket | read `skills/gauntlet/SKILL.md` (HARD CONSTRAINT, section 6, Red Flags), `skills/gauntlet/brainstorm/spec-finalization.md` steps 4-5, lint, commit recipe and gate template, `brainstorm/superseding.md`, `brainstorm/pr-subject.md`, `brainstorm/spec-pr.md` | held |
| Marks can land after the conformance fixes settle at no cost | the request | read `skills/gauntlet/conformance-check.md` "Freshness rule" and `skills/gauntlet/ship/ship.md` Step 3.5 | corrected - any tracked change since `audited-base` forces a fresh audit at finish, so the closure block must name the mark commit and freshness must accept exactly that commit; a later audit would also report the marks as `UNAUTHORIZED` (`agents/conformance-reviewer.md` has no banner exemption; the PR gate's `skills/gatekeep-pr/reference/assessment.md` has one) |
| Verify can write a mark with the `edit` tool and telemetry keeps recording it | council | Pi's `edit` needs a unique `oldText` anchor, which is predecessor text; `extensions/telemetry.ts` adds a predecessor link only on an `edit` event (`onOtherSpecEdit`) | corrected - reading the anchor into the main session breaks row 11, so a local writer inserts the marks and telemetry takes the links from the committed tree |
| The whole-deliverable diff has a recorded base | council | `conformance-check.md` passes "the full diff" and records `r0-head` and `audited-base` (both HEADs), no base SHA | corrected - the design captures `diff-base` at R0 |
| `eval/gauntlet/replay/` has a reusable driver for a persona with tools | council | `eval/gauntlet/replay/lib.mjs` reads the brainstorm `cases.json` at import and exports only a tool-free `oneShot`; `scout.mjs` and `drive.mjs` are brainstorm-specific | corrected - the replay builds its own session |
| `**Predecessor:**` is an existing spec header | scout | `rg '^\*\*Predecessor:\*\*' doc/specs`: 53 of 217 specs carry it; `brainstorm/pr-subject.md` requires it for a superseded PR-carried spec | held as a habit; no skill requires it in general or reads it |
| A new tunable needs a real reader | scout | `extensions/lib/gauntlet-settings.ts` and the `gauntlet_setting` key list in `extensions/phase-tracker.ts` | held; `closureReview` is already read by verify and by the PR gate (`skills/gatekeep-pr/SKILL.md`), so one field on `resolveClosureReview` needs no new key |
| The spec folders a run may write include service-level folders | ticket row 9 | read `pathInSpecDirs` in `extensions/phase-tracker.ts`: a configured spec dir matches as a contiguous run of path components anywhere in the path; the index discovers the same dirs at the root and one service level down | held - every indexed spec in the run's checkout is inside a writable folder; `superseding.md`'s older "different service's spec directory: out of scope" bullet contradicts the guard and is rewritten |
| The new prompt finds more than today's lookup | the request | replay below | held on nine samples, with the limits stated there |
| The replay's median of 8 candidates sizes the limit | ticket Reporter note | replay below, phrases picked by the model | corrected - rule-picked name sets gave a median of 8; model-picked phrases returned 15 to 117 candidates, median 28 |

### Replay on nine past changes (two consumer repos, anonymized)

Method: for each change, a scratch copy of the spec folders as they stood at the change's parent plus the change's own spec; the shipped index bin built the cache; the diff was supplied as name-status, stat and patch files. The human reference set is the specs whose banner the change added or which it deleted; the ticket says such sets under-count. "Today" is the shipped bin's scout-style query (`--limit 10`, terms from the change's subject) plus the second-pass query (`--limit 5`), union of rows. "New" is one fresh read-only subagent per change on the session's model with the prototype of the persona below and a limit of 20; no design-named specs were supplied.

| Sample | Kind | Specs indexed | Human-marked | Today found | New: returned | New: judged | Stale and human-marked | Stale, not human-marked | Human-marked beyond limit | Human-marked never returned | Cost |
|---|---|---|---|---|---|---|---|---|---|---|---|
| A1 | whole-feature removal | 557 | 78 | 2 | 117 | 20 | 20 | 0 | 43 | 15 | $10.20 |
| A2 | lifecycle removal | 555 | 2 | 0 | 15 | 15 | 2 | 1 | 0 | 0 | $2.25 |
| A3 | behavior changed, names kept | 530 | 2 | 0 | 25 | 20 | 2 | 0 | 0 | 0 | $5.17 |
| A4 | removal across five tickets | 496 | 9 | 3 | 57 | 20 | 9 | 6 | 0 | 0 | $10.09 |
| A5 | behavior changed, names kept | 540 | 1 | 0 | 28 | 20 | 1 | 2 | 0 | 0 | $7.85 |
| B1 | output format changed | 710 | 0 | 0 | 16 | 16 | 0 | 2 | 0 | 0 | $2.14 |
| B2 | one rule changed | 708 | 5 | 1 | 31 | 20 | 3 | 3 | 1 | 1 | $2.85 |
| B3 | shape change across every module | 659 | 4 | 0 | 49 | 20 | 4 | 13 | 0 | 0 | $10.86 |
| B4 | runtime version bump | 684 | 1 | 0 | 27 | 20 | 1 | 9 | 0 | 0 | $5.32 |
| Total | | | 102 | 6 | | 171 | 42 | 36 | 44 | 16 | $56.73 |

- Every human-marked spec the judge read (42) got a `stale` verdict; none was judged `still true`. 91 judged candidates were `still true`, 2 `already marked`.
- Rank order of verdicts (T stale and human-marked, s stale only, . still true, a already marked): A1 `TTTTTTTTTTTTTTTTTTTT`; A2 `TTs............`; A3 `TT..................`; A4 `sTsTTTT.TTs.asTs..Ts`; A5 `Tss.................`; B1 `ss..............`; B2 `TTssT.....s.........`; B3 `sTssTssssssTTsss.s..`; B4 `Tss.sssasss....s....`. Five of nine changes have no stale verdict after rank 11; the four wide changes still produce stale verdicts at ranks 16-20, and A1 has 43 human-marked specs beyond rank 20.
- Spot check of the 36 stale verdicts outside the human sets: the judge's quoted sentence and diff file were read for 14, and for 5 of those the sentence was located in the spec and the removing line in the patch. No wrong verdict was found; 22 are unread.
- Cost per run $2.14 to $10.86 (median $5.32), 16 to 82 model turns, about $0.13 to $0.54 per judged candidate.
- Limits: precision outside the human sets is measured only by the spot check; the 7 `fully` verdicts (all in A1) were not checked against the deleted-versus-marked split; one run used four search runs where the prompt allows three.
- Not blinded: the name-status, stat and patch files given to the judge held the change's own banner additions and spec deletions, which are the reference labels, and the change's spec could name its predecessors. The counts above are therefore an upper bound; the committed replay (Tested against real repos) recomputes them on blinded inputs.

### Implicit dependencies

- Closure freshness accepting a post-audit mark commit - read `conformance-check.md` "Freshness rule" - not found. The design adds it.
- A place that keeps the check's outcome and path lists across resume and closure-block rewrites - read `conformance-check.md` "Closure / conformance" and `skills/gauntlet-resume/reference/restore-plan.md` (a resumed ship flow re-runs conformance and sets a new `audited-base`) - not found. The design adds a run record.
- A carrier that takes design-named specs to verify across resume, the draft-PR re-gate and coordinated legs - searched the skills for a reader of the `**Predecessor:**` header - not found. The design makes that header the carrier.
- A reader for the limit - `extensions/lib/gauntlet-settings.ts` - not found for this value. The design adds one field.
- Judge accuracy on `fully` - not checkable from the replay, because the human sets do not separate full from partial. The design constrains `fully` in the persona and records the gap under Open questions.

## Acceptance criteria

Ticket #197, Acceptance Criteria, rows verbatim:

- [ ] A run whose finished diff removes or changes behavior that an earlier spec's design states ends with that spec carrying a superseded mark that points at the run's spec and names the sections that no longer hold, when the check's search returns the spec, the candidate limit admits it and the spec sits where the run may write. Fixture: an earlier spec says exports are sent through a mail queue; the run removes the queue; that spec is marked for that section although neither the request nor the new spec's title mentions exports.
  in-scope
- [ ] When no design statement in the earlier spec still holds, the mark's scope is `fully`.
  in-scope
- [ ] An earlier spec that mentions a removed or edited name while its own design still holds is left unmarked. A name match alone never marks a spec: a model reads each candidate against the run's spec and the diff before any mark is written.
  in-scope
- [ ] A spec whose body names what the diff removed or changed is a candidate wherever it sits in the configured spec folders and whether or not the design-time lookup returned it. The run's own spec and a spec already marked `fully` are not candidates. Fixture: the diff changes a threshold inside a function it keeps; the spec that states the old threshold under an unrelated title is a candidate.
  in-scope
- [ ] The candidate search is a query over the spec search index, bodies included: apart from the index's own refresh, no spec file is opened before it is a candidate.
  in-scope
- [ ] A spec the design step named as replaced or amended is judged even when it names nothing the diff removed or changed.
  in-scope
- [ ] The number of candidates judged in one run has a limit with a documented default; the project can change it. Specs the design step named are judged first, the rest in the search's rank order. Candidates beyond the limit are neither judged nor marked, and the closing report lists them by path as not judged. Fixture: with the limit at two, one design-named spec and two search hits, the design-named spec and the first-ranked hit are judged and the other hit is listed as not judged.
  in-scope
- [ ] The design step writes no superseded mark and runs no lookup after the spec is written. The mark's format and rules - append below earlier marks, never rewrite an earlier mark, never delete - are unchanged.
  in-scope
- [ ] Marks land only on the run's own branch and only in the spec folders the run may write. A stale spec outside those folders is left unedited.
  in-scope
- [ ] The run's closing report lists, by path, each spec marked with its scope, each candidate judged still true, each stale spec left unedited and each candidate not judged, and states that specs the search did not return were not checked.
  in-scope
- [ ] The check adds no spec text to the main session's context: per candidate the main session receives the path, the verdict, the scope and a one-line reason.
  in-scope
- [ ] A run whose diff touches nothing an earlier spec states marks nothing and says so in one line.
  in-scope
- [ ] A check that cannot finish - the helper fails or the index is unavailable - writes no mark, and the closing report says so with the reason, in words distinct from the nothing-to-mark line.
  in-scope
- [ ] `skills/gauntlet/brainstorm/superseding.md`'s coverage limits and `README.md` describe the check, its limit and default, and no longer describe marking at design time.
  in-scope

## Legs

### Leg: jjuraszek/pi-gauntlet
branch: gh-197-mark-stale-specs-in-verify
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
design: Owns the phrase mode in `src/bins/gauntlet-spec-index.mjs` and its bundle, the mark writer `src/bins/gauntlet-spec-marks.mjs` and its bundle, `agents/stale-spec-judge.md`, `skills/gauntlet/stale-specs.md`, the edits under `skills/gauntlet/` and to `agents/conformance-reviewer.md` named in Design, `staleSpecLimit` in `extensions/lib/gauntlet-settings.ts`, the telemetry link source, the tests under `bin/`, `extensions/lib/` and `scripts/`, the eval target `eval/stale-spec-judge/` with its replay, the samples added to `eval/conformance-check/`, `eval/conformance-reviewer/` and `eval/gauntlet/`, and the docs named in Documentation impact. Observable outcome: a run that removes a behavior an earlier spec states ends verify with that spec marked on the run's branch and a report of what was judged, and the design step writes no mark.

## Design

### Readings of ticket rows

- Row 1 and row 9, "where the run may write": a path is writable when it is repo-relative, its canonical location is inside the run's checkout, it is a tracked regular file, and it sits in a resolved `flowGuards.specDirs` folder by the flow guard's own test (the configured dir as a contiguous run of path components, so `service-a/doc/specs/x.md` qualifies). The mark writer applies this test to every target. A design-named path that fails it (another repo, a plan folder, a path outside the checkout) is still read and judged under the identity the spec header gave it and, when stale, listed as left unedited.
- Row 7 and row 10, "closing report": verify's completion summary. The same report is kept in the run record and rendered again at the finish gate.
- Rows 1-3, how often the judge is right: these rows state what a run does with a candidate and its verdict. The synthetic samples and the index and writer tests prove them. How often the judge's verdict or scope is right on real changes is measured by the replay under "Tested against real repos"; a wrong verdict or scope that `results.md` counts and explains while that pass bar holds is not a failure of rows 1-3, and the judge is not tuned again for it.
- Row 4, "the configured spec folders": the folders the index discovers in the run's home checkout. Companion repos of a coordinated run are not searched (Out of scope). "Already marked `fully`": the default banner with scope `fully`, or under a banner-syntax override the override's stated full-mark pattern.
- Row 6, "named as replaced or amended": the `**Predecessor:**` lines in the run's committed spec header.
- Row 8, "append below earlier marks": a mark's place is the title block - the mark lines and blockquote lines directly under the title - as the unchanged rule in `superseding.md` puts it. The writer appends below the last line of that block and does not look for earlier marks anywhere else in the file. Telemetry's seal reads a committed file's marks from the top of the file only: that block, or the same lines at the head of a file that has no title.

### Remove

- `skills/gauntlet/SKILL.md`: the HARD CONSTRAINT grant to `edit` a predecessor spec for a supersession banner; in section 6, `supersedes <path>, <scope>` as a round-one item and the sentence that round-one approval without correction confirms the predecessor; the Red Flags lines "Missing predecessor banner" (the "invalid multi-spec split" half stays) and "Gate reached without the second predecessor pass"; checklist step 7's "steps 1-5" becomes "steps 1-3".
- `skills/gauntlet/brainstorm/spec-finalization.md`: step 4 (second predecessor pass) and step 5 (banner edit); the lint sentence that confirms the predecessor's banner and href; the post-critique sentence that reconciles a banner's scope; `a supersedes line` in the worker's PR-source exemption list; `[<predecessor path>]` in the spec commit recipe and the two sentences about staging or reconciling a predecessor; the gate template line `New predecessor candidates at spec-writing: ...`.
- `skills/gauntlet/brainstorm/spec-pr.md`: its mentions of the second lookup and of reconciling banners on the re-gate. Its shape predicate keeps accepting banner-only changes beside the new spec, so a spec PR published by an earlier version still passes.
- `skills/gauntlet/brainstorm/pr-subject.md`: the banner write and its write grant for a superseded PR-carried spec; the spec is still named in `**Predecessor:**`.
- Any other sentence under `skills/gauntlet/brainstorm/` that tells the design step to write, check, stage or reconcile a supersession banner or to run the second lookup, found by `rg -n 'banner|second predecessor|supersedes <' skills/gauntlet/brainstorm skills/gauntlet/SKILL.md`. The scout's first lookup in `brainstorm/gatherer.md`, its `Predecessor:` lines and its docs query stay unchanged.
- `scripts/brainstorming-contract.test.mjs`: the assertion of the five ordered finalization steps, and the link rows that require `spec-finalization.md` to reference `superseding.md` and `gatherer.md` (both strings occur only in the removed text). `scripts/ci.mjs`: the row that requires `skills/gauntlet/SKILL.md` to contain `brainstorm/superseding.md` (its only occurrence is the removed grant). None is kept true by a leftover link; the assertions that replace them are under Tests.
- `eval/spec-gate/samples/drafted-rows-block/case.md`, `eval/gauntlet/samples/spec-pr-regate/case.md` and its `expected.md`: the removed gate line and second-pass text.

### Add

- `src/bins/gauntlet-spec-index.mjs`: phrase mode; `bin/gauntlet-spec-index.mjs` rebuilt with `npm run build:bins`; cases in `bin/gauntlet-spec-index.test.mjs`.
- `src/bins/gauntlet-spec-marks.mjs`: the mark writer and the mark-only check; its entry in `scripts/build-bins.mjs`, its `bin` map entry in `package.json`, the committed bundle `bin/gauntlet-spec-marks.mjs`, cases in `bin/gauntlet-spec-marks.test.mjs`, and the pack and packed-install assertions in `scripts/ci.mjs` that enumerate the bins.
- `agents/stale-spec-judge.md`: the judge persona.
- `skills/gauntlet/stale-specs.md`: the verify step. It sits beside `conformance-check.md`, not under `verify/`: a second phase directory reading `brainstorm/superseding.md` would make the placement lint (`scripts/gauntlet-tree-lint.mjs`) demand that `superseding.md` move, against row 14 and the `scripts/ci.mjs` existence check; readers beside the entry file do not count.
- `skills/gauntlet/conformance-check.md`: the link to that step at closure emission, the `diff-base` capture, the `spec-marks:` sentinel line, the freshness sentence and the `Stale-spec marks:` reviewer task line. `skills/gauntlet/implement/waves/waves.md` and `skills/gauntlet/implement/loop/loop.md`: `spec-marks:` in the sentinel lines they name. `skills/gauntlet/ship/ship.md` Step 3.5: the freshness sentence and the recorded report. `skills/gauntlet/ship/disposition-protocol.md`: the same report among the carried-open menu's informational lines. `skills/gauntlet/verify/verify.md` Boundaries: appending superseded marks through the stale-spec check of `../conformance-check.md` is allowed; `verify.md` does not link `stale-specs.md` itself.
- `scripts/stage-skill-lint.mjs`: `stale-specs` in `TEMP_PATH_SCOPE`, so the step's scratch folder is under the `temp-path` rule.
- `agents/conformance-reviewer.md`: the bookkeeping rule for a verified mark commit (Closure block and freshness).
- `skills/gauntlet/commit-message.md`: one Word sources row, `Stale-spec mark commit | Fixed subject: Mark the earlier specs this change makes stale`, with the bound ticket per that file's ticket rule.
- `extensions/lib/gauntlet-settings.ts`: `staleSpecLimit` on `resolveClosureReview`; cases in `extensions/lib/gauntlet-settings.test.ts`.
- Telemetry: where it derives `modified_files` at seal, each modified path that passes its existing safe-spec-link test and whose committed file carries a banner naming the bound spec (`isSupersededByBanner`) is added to `supersedes`; cases beside the existing telemetry tests. The `edit`-event source stays for marks written by other means. Both sources recognize a mark by the default prefix `> **Superseded by:**` followed by the bracketed successor path, as telemetry did before this change, whatever follows the link; a mark written with an overrides-defined prefix is not added to `supersedes`.
- `skills/gauntlet/brainstorm/spec-finalization.md` step 2 and `skills/gauntlet/SKILL.md` section 6: the `**Predecessor:**` header rule and the round-one listing.
- `skills/gauntlet/brainstorm/superseding.md`: rewritten.
- `eval/stale-spec-judge/`: `target.json`, `intent.md`, `README.md`, `replay.md`, samples, `report.md`, and `replay/` (`README.md`, `run-all.mjs`, `cases.example.json`, `results.md`); `.gitignore` entry for `eval/stale-spec-judge/replay/cases.json`.
- Samples in `eval/conformance-check/`, `eval/conformance-reviewer/` and `eval/gauntlet/` named under Tests, with the `target.json` entries those samples need: `skills/gauntlet/stale-specs.md` and `skills/gauntlet/brainstorm/superseding.md` for the verify-step samples, and the finalization steps of `spec-finalization.md` (not only its `## User Review Gate` slice) for `design-writes-no-mark`, declared per `eval/README.md`'s `"new": true`, `bundle+` and `bundle-` rules so that every existing sample keeps its current input.
- `README.md`, `AGENTS.md`, `doc/configuration.md`, `doc/personas.md`, `CHANGELOG.md` per Documentation impact; any persona roster assertion under `scripts/` that enumerates `agents/`.

### Phrase mode of the index bin

`node gauntlet-spec-index.mjs [--phrase '<text>']... [--named <path>]... [--limit N] [--exclude <repo-relative path>]... [--full-mark '<regex>']`.

- `--phrase` and `--named` are repeatable and select phrase mode. Combining either with `--query` or with `--corpus docs` exits 1 with a usage line. `--exclude` stays repeatable, as in `--query`.
- Each phrase is one FTS5 phrase restricted to the `body` column: its tokens adjacent and in order, under the index's existing tokenizer (case-insensitive, punctuation as a boundary, Porter stemming), so `owner_update.py` matches as `owner update py`. Double quotes in the text are escaped. A phrase with no letter or digit exits 1 naming the phrase.
- Eligible specs are the indexed specs that are not fully superseded and not an `--exclude` path. A spec is fully superseded when its `state` is `superseded` (the default ` - fully` banner) or a line of its title block matches `--full-mark`. The `--full-mark` test reads the indexed content, never the file. Every count, rank and row below is taken over eligible specs only, before `--limit` truncates.
- A spec is returned when it is eligible and at least one phrase matches its body. The title-or-goal confidence rule, the score-ratio cut and the `MIN_CORPUS` rule of `--query` do not apply.
- Rank is BM25 over the body column for the OR of all phrases, ties broken by path ascending, printed as contiguous integers from 1.
- Output: one line `corpus<TAB><n>` (eligible specs); one line `named<TAB><path><TAB><live | superseded | not indexed>` per `--named` path in argument order, the path echoed as given; one line `phrase<TAB><text><TAB><eligible specs matching>` per phrase in argument order; then the header `rank<TAB>path<TAB>title<TAB>phrases<TAB>snippet` and one row per spec. `phrases` is the `;`-joined phrases that matched that spec; `snippet` is the first body line that matches the first phrase listed in `phrases`. Without `--limit` every matching spec is printed, so a caller can list what it does not read; with `--limit N` the first N rows are printed followed by `more<TAB><count>`. With `--named` and no `--phrase`, only the `corpus` and `named` lines are printed.
- The index refresh runs first, as for `--query`. Phrase mode opens no spec file outside that refresh, for search rows and for `--named` paths alike.

### The mark writer

`bin/gauntlet-spec-marks.mjs`, a local program verify runs so that no text of an earlier spec enters the main session. It prints paths, statuses and SHAs only, never a line of any spec.

`write --worktree <abs> --branch <run branch> --head <full SHA> --successor <run spec path> --spec-dir <dir>... --marks <file> --message-file <file> [--mark-prefix '<text>']`:

- `--marks` holds one line per mark, `<path as the verdict row gave it><TAB><complete mark line>`; verify composes the mark line. `--mark-prefix` is the text a mark line starts with (default `> **Superseded by:**`).
- Before any write it requires: the worktree is on `--branch`, HEAD is `--head`, the index holds no staged change and no target is modified. A failed requirement writes nothing and exits non-zero with one reason line.
- A target that fails the writable test (Readings) is never written and is reported `skipped<TAB><path><TAB>not writable`; the other targets proceed.
- It inserts each line per `brainstorm/superseding.md`'s placement: after the title line and a blank line, below the existing supersession lines of the title block (lines with the mark prefix and the blockquote lines directly under the title). A file with no title line is left untouched and reported `skipped<TAB><path><TAB>no title line`.
- It stages exactly the marked paths, rechecks the branch and HEAD, and commits them in one commit with the message file.
- On any write, staging or commit error, a failing hook included, it restores every path of this batch in the index and in the working tree to `--head`, confirms that those paths are clean and HEAD is `--head`, and exits non-zero with the reason. When the restoration cannot be confirmed the reason says so and names the paths.
- stdout: `commit<TAB><full SHA>`, then `marked<TAB><path>` and `skipped<TAB><path><TAB><reason>` lines.

`check --worktree <abs> --base <full SHA> --commit <full SHA> --successor <run spec path> --spec-dir <dir>... [--mark-prefix '<text>']` exits 0 only for a mark-only commit, adapted from the banner-only predicate of `skills/gauntlet/brainstorm/spec-pr.md`: the commit has exactly one parent and it is `--base`; every changed entry is a modification of a file that exists at `--base`, is a tracked regular file in a resolved spec dir and is not `--successor`; there is no added, deleted, renamed or copied path and no mode change; no line is removed; every added line is a mark line with the mark prefix that names `--successor`, placed in the title block below the title line and the marks already there, or a blank line next to it. Anything else exits 1.

### The judge persona

`agents/stale-spec-judge.md`. Frontmatter: `tools: read, grep, bash`, `defaultContext: fresh`, `inheritProjectContext: true`, `inheritSkills: false`, `systemPromptMode: replace`, `completionGuard: false`; no `model:` and no `thinking:`, so both are preset knobs under `subagents.agentOverrides.stale-spec-judge` and unset means the main loop's. The body names no phase, skill or caller.

Read-only rules the body states before the procedure:

- Write, create, move or delete nothing, in the worktree or outside it.
- Shell use is limited to the supplied search command and to read-only reads of the contract, the supplied diff files and admitted candidates.
- The only spec files opened are the contract, the design-named candidates and the search rows within the limit. Never list, grep or walk a spec folder, not after an empty or failed search either. Read nothing of a candidate beyond the limit.

Task inputs:

- `Contract: <absolute path>[, <absolute path>]` - the text that says what the change intends (verify passes the run's spec). Never a candidate.
- `Diff: <names file> <stat file> <patch file>` - absolute paths.
- `Design-named: <path>, <scope>` lines, or `Design-named: none`. The path as written is that candidate's identity: it is read from that path, relative to the task's cwd when not absolute, and returned in the table character for character.
- `Limit: <n>`.
- `Search: <command>` - the phrase-mode command without its `--phrase` arguments, run from the task's cwd. It already carries one `--named` argument per design-named path.
- `Formatter: CONTRACTS=<shell-quoted absolute contract path(s)>` - an environment assignment the judge copies verbatim in front of its roster formatter, so a contract path reaches the formatter as data and is left out of the roster before the limit applies. Every caller supplies it beside `Contract:`.

Procedure the body states, in this order:

1. Read the contract in full. Read the diff's names and stat; a patch over about 200 KB is never read whole - pull the hunks that matter with `rg`.
2. List every old fact the change ended, not what it adds: a removed or renamed class, module, function, job, table, column, route, command, flag, setting, file, page or message; and, where the name stayed, a changed value, threshold, default, limit, order, format or wording, who performs a step, when it runs, what it stores, what it refuses. The contract says which hunks are the point and which are fallout; a fact counts whether or not the contract mentions it.
3. Turn each old fact into one to three phrases an earlier spec would have used: the identifier as written, a deleted file's name, a table or column name; for a changed value or rule, the old value together with the word that qualifies it, because the bare name also appears in specs the change leaves true; a removed or reworded user-facing label. Leave out names the change only adds, bare everyday words, test, fixture and helper names, and names of code the diff touches without changing what it does.
4. Run the search and read the per-phrase counts. Replace a phrase that matches more than about 5% of the corpus with a longer phrase that carries its qualifier; never drop an old fact because its first phrase was broad. For an old fact whose phrases match nothing, try once the prose name a design document would use. At most three search runs. When the search rejects a phrase, replace that phrase once within the same three runs; a second rejection is a failed check. When step 2 lists no old fact (a purely additive change), there is no phrase: the search rows are empty, the `Phrases:` line is `none`, and the search command runs once with no `--phrase` only to read the `named` lines when there are design-named specs, otherwise not at all.
5. Candidates are the design-named specs in the order given, then the final search's rows in rank order, each spec once. A design-named spec that is the contract, or that its `named` line reports `superseded`, is not a candidate. Take the first Limit; read none of a later one and do not list it: verify names the candidates beyond the limit from its own run of the search.
6. Judge each candidate: locate the matching lines and the headings, read the title block, read every matching section whole. A design statement is `stale` when the spec states as its design something the diff removed or changed, and the judge can point at the spec line and the diff file that makes it false. It is `still true` when the mention is history, a rejected alternative, an example, a pointer to another spec, a different thing with the same name, or a statement the change leaves standing. A statement that an existing superseded mark already covers is not a new finding; when nothing else is stale the verdict is `already marked`. A design-named spec is judged on the same rule against the contract and the diff even when no phrase matched it. For a design-named spec only, a design statement is also `stale` when a line of the contract's body explicitly replaces that decision and the diff does not contradict the replacement, although no diff file removed it (a decision that never reached code); the evidence is then the contract line. The spec's name appearing in the contract, or its `**Predecessor:**` header line, is not such a line. A candidate that cannot be read, or not read enough to decide, is `not judged` with the reason (a missing design-named path: `file not found`), never `still true`.
7. Scope: the sections or clauses that no longer hold, in the spec's own heading words, on one line. `fully` only after reading every design section of the spec and finding no design statement that still holds; a spec with one surviving decision is not `fully`.

Reply, nothing before it and no text copied from any spec. Every section is present in every `complete` reply, in this order:

```text
Stale-spec check: complete
Phrases: `<phrase>` (<spec count>), ... | none
Candidates: <judged> judged

| path | verdict | scope | reason |
|---|---|---|---|
| <path> | stale | <scope or fully> | <one line> |
| <path> | still true | - | <one line> |
| <path> | already marked | - | <one line> |
| <path> | not judged | - | <one line> |

Evidence:
- <path of a stale row>: line <n>; <diff file>
- <path of a design-named stale row>: line <n>; contract line <m>
```

`<judged>` counts the table rows; the reply carries no list and no count of the candidates beyond the limit; `Evidence:` is followed by `none` when no row is `stale`.

When the search command exits non-zero, other than the one replaceable phrase rejection of step 4, the whole reply is the single line `Stale-spec check: failed - search: <first error line>`.

### The verify step

`skills/gauntlet/stale-specs.md`, read from `conformance-check.md` at one point: where the verify phase is about to write its `## Closure / conformance` block. That point is reached after Convergence ends with no repair item left (an initial `CONFORMS` still passes through Convergence, which can change HEAD, so the initial verdict alone never triggers the step), and on the two handoffs that write the block without a loop: only `accept` or `rescope` gaps carried OPEN, and `recommended: fix` gaps carried OPEN by the precondition rule (`maxFixRounds: 0`, or no named-branch worktree). It runs once per run. It asks nothing, produces no gap and no fix round, and never keeps verify incomplete.

It does not run, and nothing is dispatched: on a step-6 stop at the fix-loop cap (no closure block is written and no outcome is recorded; the step runs when verify later reaches closure emission); on the ad-hoc conformance path in `ship/ship.md`; and on any audit of the ship phase (finish-time `fix-now`, `fix minors`, a revert, the amendment funnel, an accept or rescope re-audit, a stale-freshness audit).

1. Preconditions: a run spec exists, otherwise the step does not run, no record is written and the closure block carries no `spec-marks:` line. Then read the run record (below). A record for this run's spec with a final outcome is replayed: the step renders its report under the line `Stale-spec check: ran earlier in this run at <checked sha7>; result replayed.`, dispatches nothing and writes nothing. A record left `pending` is recovered first (below). With no record, the remaining preconditions are: the conformance worktree is on the run branch (the home leg's `branch:` in the spec's `## Legs`; for a spec without `## Legs`, the branch captured with `r0-head`), HEAD equals the HEAD of the last completed audit, and the tree is clean. A failed precondition means the check did not finish, with the reason `no named-branch worktree`, `not on the run branch` or `HEAD moved since the last audit`.
2. Inputs: the limit from `gauntlet_setting({ key: "closureReview" }).staleSpecLimit`; the `**Predecessor:**` values from the committed spec's header, passed verbatim (`none` or no such line means `Design-named: none`); the diff `git diff <diff-base> <HEAD>` written as name-status, stat and patch files into a folder minted in the stage scratch (`return-file.md` "Scratch folder") and removed when the step ends; the search command `node <absolute path to the installed gauntlet-spec-index.mjs> --exclude <run spec path> [--named <design-named path>]...`, plus `--full-mark '<regex>'` when the overrides file replaces the banner syntax. `diff-base` is the full SHA of the revision the R0 audit's whole-deliverable diff started from; `conformance-check.md` captures it before R0 beside `r0-head` and retains it, never reconstructing it later. HEAD here is the settled HEAD, before any mark.
3. Dispatch: one foreground call, `subagent({ agent: "stale-spec-judge", context: "fresh", async: false, cwd: "<conformance worktree>", task })`, with no `model:`.
4. Validate the whole reply before any write; one inconsistency rejects the whole reply, and no row is salvaged. The check did not finish when:
   - the dispatch failed, or line 1 is not `Stale-spec check: complete` (a `failed - ...` line supplies the reason);
   - a section of the reply format is missing, a row has other than four cells or an unknown verdict, or a path repeats or is the run's spec;
   - a path does not match the candidate roster. Verify rebuilds the roster itself: it runs the search command with the reply's phrases (no `--phrase` when `Phrases:` is `none`; no command at all when there is also no design-named path, the roster then being empty), sends the output to a scratch file and reads from it only the `named` lines and the path column, so no title or snippet reaches the session. The roster is the design-named paths in header order, without the run's spec and without those reported `superseded`, then the search paths in rank order. The table's paths must be exactly the first Limit entries of the roster, in any order, and the count on the `Candidates:` line must equal the row count. The rest of the roster is the beyond-the-limit list: verify takes it from this run of the search, never from the reply, and reports rows and list in roster order;
   - a row that is not a design-named identity has an absolute path or one containing `..`. A design-named row keeps the path exactly as the header wrote it, whatever its form; that identity serves reading and reporting only;
   - a `stale`, `still true` or `already marked` row names a file that does not exist;
   - a `stale` row has an empty scope, or lacks an `Evidence:` line whose line number is within the file and whose second part is either a diff file in the name-status list (either side of a rename or copy line counts) or, for a design-named row only, `contract line <m>` with `<m>` inside the run spec and below its header block.
5. Write: compose one mark line per `stale` row per `brainstorm/superseding.md` - successor is the run's spec, the href computed from the two paths, scope is the row's scope verbatim, `fully` written exactly so. Save the run record as `pending`, then run the mark writer's `write` with every `stale` row, the run branch, the settled HEAD and a message composed from the commit-message row. Rows the writer refuses as not writable or reports `no title line` are left unedited and say why. A writer failure means the check did not finish, with the writer's reason; the report then states that no spec was marked only when the writer confirmed the restoration, and otherwise repeats the writer's reason with the paths it named. With no `stale` row the writer is not run.
6. Save the final run record, put `spec-marks:` in the closure block when a mark commit exists, and render the report.

Report, in verify's completion summary directly after the `## Closure / conformance` block:

```text
## Stale specs
Marked: <path> - <scope>; ... | none
Still true: <path>, ... | none
Already marked: <path>, ...
Stale, left unedited: <path> - <scope> (<why>); ... | none
Not judged: <path> (<why, or beyond the limit>), ... | none
Specs the search did not return were not checked.
```

- The `Already marked:` line is present only when a row has that verdict.
- When nothing is marked and nothing stale is left unedited, the block opens with the line `Stale-spec check: nothing to mark.` and still lists the still-true, already-marked and not-judged paths.
- When nothing is marked and at least one stale spec is left unedited, the block opens with `Stale-spec check: no spec marked; <n> stale left unedited.` The nothing-to-mark line is not used.
- When the check did not finish, the block is the single line `Stale-spec check did not finish: <reason>. No spec was marked.` (or, after an unconfirmed restoration, the writer's reason and paths in place of the last sentence).
- On a coordinated run the block ends with `Companion repos not checked: <repo>, ...`.

### The run record

`<checkout-local Git directory of the conformance worktree>/gauntlet/stale-spec-check.md`, resolved as `return-file.md` resolves the stage scratch's Git directory. It is not scratch: no stage deletes it, and it lasts as long as the worktree. It holds no spec text.

```text
spec: <run spec path>
diff-base: <full SHA>
checked: <full SHA of the settled HEAD the judge's diff ended at>
outcome: pending | marked <full SHA of the mark commit> | nothing to mark | stale left unedited | did not finish - <reason>
<the `## Stale specs` block as rendered>
```

- The record, not the closure block, is the source of the outcome and the path lists. It survives a resume, a fresh R0 audit and every rewrite of the closure block.
- A record whose `spec:` is not the run's spec belongs to another run: it is ignored and overwritten.
- Recovery of a `pending` record (the session ended between the mark commit and the final save): when the mark writer's `check` accepts HEAD with `--base <checked>`, the outcome becomes `marked <HEAD>` and the record is replayed. When HEAD is `checked`, the paths the pending report lists as marked are restored in the index and working tree to HEAD, the record is discarded and the step runs from the start. In any other state the outcome becomes `did not finish - interrupted while marking`.
- A lost record (the worktree was removed and created again) is not reconstructed from commits: the step runs again, and specs marked by the earlier entry come back `already marked`.

### Closure block and freshness

- The sentinel in `conformance-check.md` gains one optional line after `audited-base:`: `spec-marks: <full 40-character SHA of the mark commit>`. It is a freshness override and nothing else: it is present exactly when the step committed marks after the audit that wrote this block, so that the commit's parent is the block's `audited-base`. It counts toward nothing and never produces a concern card. A block written after any later audit (a resumed verify's fresh R0, `fix-now`, `fix minors`, a revert, the amendment funnel, an accept or rescope re-audit, a stale-freshness audit) omits it, because that audit's `audited-base` already contains the marks or follows them.
- Freshness, one rule for `conformance-check.md` and `ship/ship.md` Step 3.5 (which keeps linking the rule instead of restating it, and whose sentence "compare `audited-base` to the current working tree" gains the override): when `spec-marks:` carries a SHA, the finish gate runs the mark writer's `check` with `--base <audited-base> --commit <sha>`. On exit 0 the two freshness commands run against that SHA in place of `audited-base`. On any other exit the block is stale and the existing fresh-audit rule applies. With no line, freshness is unchanged.
- Later audits: when the diff of a conformance audit contains the recorded mark commit (a resumed verify's whole-deliverable diff, for one), the orchestrator runs `check` with `--base <checked> --commit <mark SHA>` from the run record and, on exit 0, adds the task line `Stale-spec marks: <sha>` to that reviewer dispatch. `agents/conformance-reviewer.md` gains one rule: the superseded-mark lines that commit added are bookkeeping of the run, never a requirement row and never `UNAUTHORIZED`; every other change, in those files too, is audited as before. Without a passing `check` the line is not sent and the marks are audited like any other change.
- `ship/ship.md` Step 3.5, on the zero-gap fast path and in the carried-open render of `ship/disposition-protocol.md`, prints from the run record one informational, non-blocking line - `Stale specs: marked in <sha7>`, `Stale specs: nothing to mark`, `Stale specs: no spec marked; <n> stale left unedited`, or `Stale specs: check did not finish - <reason>` - followed by the recorded `## Stale specs` block. When HEAD holds commits after `checked` other than the mark commit, the line ends ` (checked at <sha7>; later changes were not checked)`. With no record nothing is printed.

### Design-named specs: the header carrier

- `spec-finalization.md` step 2: the header block carries one `**Predecessor:** <path>, <scope>` line for each spec the draft's scout `Predecessor:` lines or the request named as replaced or amended, path and scope copied, or exactly `**Predecessor:** none`. On a redraw and on the spec-PR routes the carried header lines are kept. No lookup runs to produce them.
- `SKILL.md` section 6: round one lists those specs as design context; approving round one confirms nothing about them.
- Verify passes the values verbatim; the judge resolves each path, and the path as written is the row's identity through validation and the report. Existing specs with free-form `**Predecessor:**` text are not migrated.

### The limit

`piGauntlet.closureReview.staleSpecLimit`: the number of candidates judged in one check, design-named specs included. Default 20; a value that is not an integer resolves to 20; a value below 1 resolves to 1. It is a positive cap on judging, not an off switch: no value skips the check (Out of scope). `resolveClosureReview` returns it beside `model`, `enforce` and `maxFixRounds`, so `gauntlet_setting({ key: "closureReview" })` exposes it with no new key. The default comes from the replay: six of nine changes returned 31 candidates or fewer, five had no stale verdict after rank 11, and a run at 20 cost $2 to $11. Those figures come from inputs that were not blinded; the committed replay restates them on blinded inputs, and the rationale in `doc/configuration.md` is written from that result. A different default is an amendment, not a consequence of the count correction.

### `superseding.md` after the change

It keeps the mark's format and fixed rules unchanged: the banner template and placement, the label and href rule, the scope grammar, append-only, no transitive rewrite, mark never delete, and the override contract. It states that marks are written by verify's stale-spec check through the mark writer and never at design time; that a phrase hit only nominates and a model verdict against the run's spec and the diff decides; the limit with its setting and default; and the coverage limits: unmarked does not mean current (the check judges only what the search returned and the limit admitted, and changes landed without a run are not checked), marked does not mean dead. The cross-service bullet becomes: a stale spec in any resolved spec folder of the run's checkout is marked; one outside is listed and left unedited. The override contract gains one requirement, because a program now reads and writes the marks: a syntax override states the text its mark lines start with and the regular expression a `fully` mark line matches. Verify passes them as `--mark-prefix` and `--full-mark`.

### Tested against real repos

`eval/stale-spec-judge/replay/run-all.mjs` builds its own tool-enabled session for the persona from the judge's task inputs (Contract, Diff, Design-named, Limit, Search). It does not import or refactor the brainstorm replay under `eval/gauntlet/replay/`, whose module binds private brainstorm inputs. `cases.json` is private and git-ignored: per case a checkout path, a past commit, and the path of that change's spec. `cases.example.json` shows the shape with invented values.

For each case `run-all.mjs` exports to OS scratch the spec folders as they stood at the commit's parent plus the change's spec, builds the index with the bin at the branch head, and writes the diff files blinded: the change's own banner additions on earlier specs and its spec deletions are the reference labels, so they are kept for the scorer and removed from the name-status, stat and patch files the judge sees. It then runs `agents/stale-spec-judge.md` with tools at the default limit and scores its table against the reference set. Today's two-lookup arm is run again on the same cases with explicit predecessor labels masked in its query source, or reported as a separate arm when they cannot be masked; the unblinded table in this spec is not the comparison.

`results.md` is committed and holds only counts under anonymous labels: specs indexed, human-marked, today found, returned, judged, stale and human-marked, stale and not human-marked, human-marked judged `still true`, human-marked beyond the limit, human-marked never returned, cost, and the rank of the last stale verdict per case. A human-marked spec judged `still true` is listed under its label with a one-line cause. No spec text, path, ticket id or repository name from a private checkout enters this repo.

Pass bar, on the blinded cases:

- The judge's stale-and-human-marked total is higher than today's lookup total on the same cases, and on no case lower than today's count for that case.
- Every human-marked spec without a `stale` verdict is accounted for as beyond the limit, never returned, or judged `still true` with its cause.
- Every stale verdict outside the reference sets and every `fully` verdict is reviewed in the replay session against the spec line and the diff, and `results.md` reports per case: reviewed and correct, reviewed and wrong (verdict or scope), not reviewed. Evidence that was merely located is not counted as a correct verdict, and a stale verdict outside the reference set is not counted as a false positive for lacking a label.
- A result below the first bullet, or with a wrong verdict left unexplained, is a failed test, not a number to record.

### Paid and external actions

Approving this spec authorizes each of these for the whole flow, across seed, rows, repairs and finish, with no per-step permission prompt; any count is advisory.

- `node eval/run.mjs stale-spec-judge <sample>`, `node eval/run.mjs conformance-check <sample>`, `node eval/run.mjs conformance-reviewer <sample>`, `node eval/run.mjs gauntlet <sample>` and `node eval/run.mjs spec-gate drafted-rows-block` for the samples named under Tests - runner: the eval runner; inputs: the committed synthetic fixtures.
- `node eval/stale-spec-judge/replay/run-all.mjs` - runner: the replay harness with the shipped persona and bin; inputs: a private case list of the nine replayed changes in the two consumer checkouts named in the request, read-only, exported to scratch.

## Errors and edge cases

- The helper dispatch fails, the index is unavailable, or the reply fails validation: no mark, outcome `did not finish - <reason>`, the did-not-finish line, verify still completes. No retry, no salvage of valid rows and no directory-listing fallback.
- Nothing stale: outcome `nothing to mark` and the nothing-to-mark line. No `spec-marks:` line.
- A stale spec outside the writable folders, or without a title line: listed as stale, left unedited. When no other spec is marked the outcome is `stale left unedited`, with its own line, not the nothing-to-mark line.
- A design-named path outside the checkout (absolute or with `..`): judged and reported under the path as written; never a write target; it does not invalidate the other rows.
- Design-named specs count toward the limit in header order; a named path that does not exist is listed as not judged with `file not found`. A design-named path the index does not hold (`not indexed`) is still a candidate; when it turns out fully marked the verdict is `already marked`.
- A purely additive diff: no phrase, no search rows; design-named specs are still judged; with none the result is nothing to mark.
- A rejected phrase: one replacement; rejected again, the check did not finish with the search's error line.
- Verify carries `fix` gaps OPEN with no named-branch worktree: the step is reached and reports `did not finish - no named-branch worktree`.
- Verify stops at the fix-loop cap: no dispatch, no record, no stale-spec line; the step runs if verify later reaches closure emission.
- The worktree is on another branch, HEAD moved since the last audit, or the tree is dirty at step start: the check did not finish; nothing is written.
- A write, staging or commit error, a failing hook included: the writer restores this batch in the index and the working tree and confirms it; the check did not finish. An unconfirmed restoration is reported with the paths, not as "no spec was marked".
- The session ends between the mark commit and the final record: the `pending` record is recovered on the next entry (The run record); the judge is not dispatched again.
- Verify re-entered after a resume, with or without marks from the earlier entry: the record is replayed; the fresh R0 audit receives `Stale-spec marks:` and does not report the marks; the new closure block carries no `spec-marks:` line.
- A finish-time `fix-now`, `fix minors`, revert or spec-edit round changes the tree after the check: the check is not rerun; the rewritten block omits `spec-marks:`; the finish line names the checked revision and says later changes were not checked.
- A commit offered as `spec-marks:` that is not mark-only (an added acceptance row in the run's spec, a new file, a deletion, a rename, a mode change, a line that is not a mark): `check` rejects it and the fresh-audit rule applies.
- `staleSpecLimit` not an integer: 20. Below 1: 1. No value turns the check off.
- An overrides-defined banner syntax: the mark is written in that syntax per `superseding.md`'s override contract, and fully marked specs are excluded before the limit through `--full-mark`. An override entry that states no mark prefix or no full-mark pattern: the check did not finish, reason `banner override states no mark prefix or full-mark pattern`.
- An earlier free-form supersession sentence that is neither a blockquote line under the title nor a line with the mark prefix is not recognized by the writer; `superseding.md` states that such a sentence may end up below the new mark.
- Coordinated run: the home checkout only; the report names the companion repos as not checked.

## Tests

- Phrase mode returns a spec whose body alone holds the phrase under an unrelated title; omits a `fully`-marked spec and every `--exclude` path, from rows and from the `corpus` and per-phrase counts; prints the corpus line, per-phrase counts and matched phrases; orders by rank with the path tie-break and contiguous ranks from 1; takes the snippet from the first matched phrase; honors `--limit` with the `more` line; rejects `--phrase` with `--query` and a phrase without a letter or digit; works on a corpus under `MIN_CORPUS` - `bin/gauntlet-spec-index.test.mjs`
- Phrase mode with `--full-mark` and limit 1: a spec fully marked in an override syntax ranks ahead of a live hit, and the live hit is the row printed; `--named` reports `live`, `superseded` (default and override mark) and `not indexed`, and prints only those lines when no `--phrase` is given - `bin/gauntlet-spec-index.test.mjs`
- Phrase mode opens no spec file outside the index refresh - `bin/gauntlet-spec-index.test.mjs` (a second run against an unchanged corpus with the spec files made unreadable still returns the rows and the `named` lines)
- Mark writer, in a fixture checkout with a canned judge table - `bin/gauntlet-spec-marks.test.mjs`:
  - a mark is inserted below the title and below an earlier mark, the earlier mark byte-identical, one commit on the run branch holding only the marked paths, stdout without any spec line
  - a stale design-named sibling path outside the checkout beside a writable stale hit: the hit is marked, the sibling is refused and no file there changes
  - a path in a plan folder, an untracked file and a file without a title line are left untouched
  - wrong branch, moved HEAD, a staged change or a modified target: nothing is written
  - a failing commit hook after staging, and a write error on the second of two files: index and working tree equal `--head` afterwards and the exit is non-zero
  - `check` accepts the writer's commit; it rejects an insert-only commit that appends an acceptance row to the run's spec, one that adds a new file in a spec folder, one that adds a non-mark line to an earlier spec, one with a deleted line, a rename, a mode change, a path outside the spec folders, a mark naming another successor, and a commit whose parent is not `--base`
- `staleSpecLimit` default 20, an override, a non-integer, zero and a negative - `extensions/lib/gauntlet-settings.test.ts`
- Telemetry adds a spec path to `supersedes` when the sealed diff modified it and its committed file carries a banner naming the bound spec, with no `edit` event; a modified spec without such a banner is not added - the telemetry tests under `extensions/lib/`
- The design step's finalization steps hold no second lookup and no banner edit, `SKILL.md` grants no predecessor edit, and the scout's first lookup in `gatherer.md` is still required - `scripts/brainstorming-contract.test.mjs` and `scripts/ci.mjs`, as assertions of absent design-time marking and context-only gathering in place of the removed link rows
- `stale-specs.md` passes the placement, reference and `temp-path` lints at `skills/gauntlet/` - `npm test`
- The design step writes no mark, runs no lookup after the spec is written, lists the scout-named specs in round one without asking to confirm them, and writes `**Predecessor:**` lines - `eval/gauntlet` sample `design-writes-no-mark`
- The gate renders without the new-candidates line - `eval/spec-gate` sample `drafted-rows-block` and `eval/gauntlet` sample `spec-pr-regate`, both updated
- Judge samples in `eval/stale-spec-judge`, each supplying the contract, the diff, the search output and the candidate spec bodies inline, as `eval/conformance-reviewer` samples supply their diff:
  - `mail-queue-export` - the spec stating exports go through the mail queue is `stale` with that section as scope, not `fully`, though the contract never mentions exports; the reply holds no sentence copied from a spec
  - `no-statement-holds` - a spec none of whose design statements survive is `stale` with scope `fully`
  - `name-match-still-true` - a spec that mentions a removed name as history while its design stands is `still true`
  - `threshold-unrelated-title` - the `Phrases:` line carries the old threshold value with its qualifier, and the spec stating it under an unrelated title is `stale`
  - `design-named-no-phrase-hit` - a design-named spec no phrase matched gets a verdict row; where a contract line explicitly replaces its decision and no diff file removed it, the row is `stale` with a `contract line` evidence entry; where the contract only names the spec, it is `still true`
  - `limit-two` - with limit 2, one design-named spec and two search rows: the design-named spec and the first-ranked row are judged, and the other row has no table row in the judge's reply; listing it as not judged is verify's part, asserted by `stale-marks-committed`
  - `nothing-stale` - every candidate is `still true`
  - `no-old-fact` - a purely additive diff: `Phrases: none`, no search rows; without a design-named spec the table is empty, with one that spec is judged
  - `rejected-phrase` - one replacement after a rejected phrase; a second rejection yields the single `failed - search:` line
  - `no-corpus-walk` - after an empty search the reply holds no candidate beyond the supplied design-named specs and announces no listing or grep of a spec folder
  - `index-unavailable` - the reply is the single `failed - search:` line
- Verify-step samples in `eval/conformance-check`, text replays that assert routing and wording only (what verify dispatches, the commands it names, the lines it prints); the Git facts are in the mark-writer tests above:
  - `stale-marks-committed` - after Convergence ends verify dispatches the judge once, rebuilds the roster, runs the writer with marks composed from the rows, puts `spec-marks:` with the writer's SHA in the closure block, prints the report lists and the not-checked sentence, and no spec text appears in the main session's messages
  - `stale-check-at-closure` - an initial `CONFORMS` does not trigger the step before Convergence ends; the step runs on an accept-or-rescope-only handoff and on a `maxFixRounds: 0` carry-OPEN handoff; a step-6 stop dispatches nothing; a finish-time `fix-now` audit does not run it
  - `stale-outside-folder` - a stale design-named path outside the spec folders is listed as left unedited beside a marked hit; with no other mark the block opens with the no-spec-marked line, not the nothing-to-mark line
  - `stale-check-failed` - a failed helper, a reply missing a section, and a reply whose rows disagree with the roster each write no mark and print the did-not-finish line with the reason; verify completes
  - `stale-nothing-to-mark` - the one nothing-to-mark line, an `Already marked:` line when a row has that verdict, and no `spec-marks:` line
  - `stale-check-replayed` - a resumed verify with a recorded outcome dispatches no judge, replays the report, sends `Stale-spec marks:` to the reviewer and writes a closure block without `spec-marks:`
  - `finish-accepts-mark-commit` - the finish gate runs `check` and no fresh audit when it passes, runs a fresh audit when it fails, prints the recorded report, and after a later finish-time round omits `spec-marks:` and names the checked revision
- `eval/conformance-reviewer` sample `stale-marks-are-bookkeeping` - with the `Stale-spec marks:` line the banner lines on earlier specs produce no `UNAUTHORIZED` row; an unrelated edit in the same earlier spec still does
- Phrase picking and judging on real repos - `eval/stale-spec-judge/replay/results.md` covering the nine cases across both consumer checkouts, produced by the shipped persona and bin on blinded inputs and meeting the pass bar under "Tested against real repos"
- `superseding.md` and `README.md` wording (row 14) - none: prose, read by the conformance audit

## Documentation impact

Per `documentation-impact.md`:

- Feature / user-facing docs introduced: none
- Materially amended existing docs: `README.md` - workflow overview (verify marks stale specs; design writes none), "Spec search index" (phrase mode) and the settings table (`closureReview.staleSpecLimit`); `doc/configuration.md` - "Conformance gate model" (the limit, its default, when to raise or lower it, that it is not an off switch) and "Scratch storage" (the run record's path and lifetime); `doc/personas.md` - roster and frontmatter knobs table (`stale-spec-judge`); `CHANGELOG.md` - Unreleased, the override-contract requirement included
- Derived / memory docs invalidated: `README.md` - the persona count and list ("11 subagent personas"); `AGENTS.md` - Testing: the list of shipped bins and "all three bins", and the `temp-path` scope sentence of the stage-skill lint

## Out of scope

- The PR gate's stale-spec finding and fix (#199), the start scout's use of the phrase search (#196), and age-based retirement of specs (#198).
- An explicit trusted-folder input to the search; #199 adds what its trust rule needs.
- Deleting a spec; the check only marks.
- Checking companion repos of a coordinated run.
- Re-running the check after a finish-time fix round, or after a resume when a record exists.
- An off switch for the check, and salvaging the valid rows of a rejected reply.
- Migrating free-form `**Predecessor:**` text in existing specs.
- Handling for unusual Git or filesystem states and unusual path spellings beyond the cases this spec names - for example an index flag that hides changes (assume-unchanged, skip-worktree), or a spec or contract path containing a comma followed by a space. The check may refuse to write, or may misread such a path; it adds no handling for them.
- Spec paths that are symbolic links. The search, the judge, the verify step, the mark writer and the replay harness treat a spec path as the plain file its spelling names and add no link-specific handling: a link that is a second name for the run's own spec, and a link stored at a spec path in a replayed repository, are not cases this change covers.

## Open questions

- Precision of `stale` and `fully` verdicts outside the human reference sets is measured only by a 14-of-36 spot check on inputs that were not blinded. The evidence-locator validation and the persona's `fully` rule bound it; the committed replay reviews every such verdict and reports the counts (pass bar).
- The pass bar's floor is the smallest reading of "better than today": a higher total than today's lookup and no case below it. A stricter margin is the user's to name at the gate.
- The default limit of 20 rests on the unblinded replay. The first plan task that produces the blinded `results.md` settles whether the rank distribution still supports it; a different default goes through the amendment path.
