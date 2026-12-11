# Review findings block on shown inputs; repair reviews close a fixed list

> **Superseded by:** [doc/specs/2026-12-11-hands-free-conformance-loop.md](./2026-12-11-hands-free-conformance-loop.md) - D6. skills/gauntlet/conformance-check.md Convergence, D7. Reviewer task templates under skills/gauntlet/ (requesting-review.md Fix rounds)
**Goal:** A reviewer finding blocks only when a source shows its failing input, a review of repairs closes the listed findings on the inputs they named and adds a blocking finding only for something the repair broke, and a description sentence the code contradicts stops blocking a pull request that has a spec or a ticket - so the PR gate, the final check and implementation reviews stop growing their own repair lists.
**Amend-grant:** every later spec amendment in this flow (corrected facts, paths, verification lines, and scope, acceptance-criteria, or public-contract edits alike) applies without asking; only a redraw (changed problem statement, component added, removed, or re-bounded) still stops for you, and the grant never stands in for a spec approval.
**Engine:** loop
**Predecessor:** `doc/specs/2026-10-13-gatekeep-pr-speed-and-fixability.md` - superseded for the sentence "A `contradicted` claim stays a blocker" in D2, for a pull request with a spec or a fetched ticket only.
**Predecessor:** `doc/specs/2026-10-01-gatekeep-pr-capability-gate-compact-report.md` - superseded for the sentence "`contradicted` stays a blocker" in D2's "Claims" paragraph, for a pull request with a spec or a fetched ticket only.
**Predecessor:** `doc/specs/2026-09-13-lean-conformance-loop.md` - superseded for the sentence "The second and later convergence CRs use the same `<r0-head>..HEAD` range" only.
**Predecessor:** `doc/specs/2026-11-04-gatekeep-fix-loop-engine.md` - superseded for the admission of new reviewer findings in the "Carried set unchanged" sentence of "Review before push" only: a new finding now enters with a `regression:` line or not at all.

## Problem

Verifying a pull request with `/skill:gatekeep-pr` takes hours because each review of a repair raises new blockers, which are repaired and reviewed again. The final check (`skills/gauntlet/conformance-check.md`) and implementation wave reviews loop the same way. All three dispatch the `wave-reviewer` persona.

Request (verbatim, two messages; names of the two consumer repositories replaced):

```text
based on session of gatekeep-pr in <consumer repo A> and <consumer repo B> check why this process is so slow and provide over eng fixes. there are so many blockers that it takes hours to verify pr. pr body is also often marked as blocker despite both ticket and spec are there so pr body is just a nit. you often say that major fixes were applied in first few turns and others are like creating sophisticated parserfor edge cases. we should establish what probable input is and stop creating cathedral code of rare edge casesunless those edge casess are essence of the pr right? is it ticket material? it should really be fast. very simillar pitfall i observe for conformance. llm tries to prove itself by finding issue. what it should do is deliver!

never introudce new human gate asking for input. it should be derived automatically by llm from ticket/spec/comments/doc as context. the problem here is never ending story. this change should be minimal. it shouldn't introduce too much complexity. I feel like we might remove some unnecessary constraints from the process if it would help in simplicification of this skill checks. assess what other checks might encourage llm to fall in the loop of neverending fixes and contradictions.
```

Questionary answers that settle the design (verbatim):

```text
Q: Where should the new rule apply? A) the PR gate only B) the PR gate and the final check C) the shared reviewer's own rule, which the PR gate, the final check and implementation reviews all read. Answer: C

Q: What may a repair review add? A) Bar only B) Closed list plus proven breaks - a repair review marks each listed problem closed or not, and adds only what the repair broke C) Closed list, nothing new. Answer: B
```

Binding constraints from the request and the questionary:

- No new human gate or question: the expected inputs are derived by the model from the ticket, spec, comments and docs.
- Minimal change; removing a constraint is preferred over adding machinery.
- "human input are always valuable. bot inputs might be ai slope": a concern a human raised is never filtered by the input bar; a bot comment is.
- Every edit follows `/skill:forge-skill` and keeps each instruction file under 50,000 bytes.

Framing: kept - the scout's objection (a broad likelihood classifier would duplicate the fix-delta boundary and the #189 re-audit rule) names the same smaller change the request asks for; no alternative outcome.

### Checked claims

| Claim | Lookup | Result |
|---|---|---|
| The gate's repair review admits new blockers each round | `skills/gatekeep-pr/reference/fix-wave.md` `## Review before push`: the carried set is every open closure line, every new Critical or Moderate inside `## Fix delta` and every new Critical outside it | held |
| No input test on a blocking defect | `agents/wave-reviewer.md` severity list (`Critical - ... common-path correctness ...`, `Moderate - significant defect or drift; must fix`) and Review priorities 1 (`Check edge cases, off-by-one, null/undefined, empty input and concurrency`); `skills/gatekeep-pr/review-baseline.md` severity table | held: only Critical says `common-path`; Moderate has no qualifier |
| A description mismatch blocks even with a spec or ticket | `skills/gatekeep-pr/reference/findings.md` Claims (`Treat contradicted as a blocker`) and `## Namespaces`; `review-baseline.md` row `Contradicted material claims ... blocking` | held |
| The final spec audit has no limit | `agents/conformance-reviewer.md` `## Re-audit` (#189): `fix` only for an unfinished repair or a requirement the repair broke | corrected: the audit already has a closure-plus-regression rule |
| The #189 rule ended the final-check loop | three flow sessions the day after its release | not held: one run still took nine audits; new `fix` gaps entered through Convergence repairs |
| The final check's closing code review restarts after each repair | `skills/gauntlet/conformance-check.md` Convergence b-c: `wave-reviewer` over the cumulative `<r0-head>..HEAD`, no previous report, `Later Convergence CRs keep the same <r0-head>..HEAD range` | held |
| Implementation wave reviews loop alike | the same sessions: 6 and 4 consecutive `FIX_FIRST` wave reviews before the first `SHIP` | held (observed) |
| The scope contract reaches the gate's first review | `skills/gatekeep-pr/verification-brief.md` Section C; `reference/assessment.md` `## Helpers` | held |
| The scope contract reaches the gate's pre-push repair review | `fix-wave.md` `## Review before push` and `## Re-review task` | not supplied: the task carries prior findings, spec-edit snapshots and the fix delta only |
| The gate drops no comment; a concern blocks only through source-backed review; human and bot comments are triaged alike; the digest records `user_type` per comment | `verification-brief.md` Section C (Comment triage, Placeholder detection); `reference/findings.md` (`C#` ledger) | held |
| `eval/gatekeep-pr/target.json` loads `review-baseline.md` | the target file | not loaded: gate samples rest on `findings.md`, `fix-wave.md` and `verification-brief.md` |
| A missing closure line feeds the loop | 292 distinct reopen decisions in the consumer sessions | not held: 0 of 292 |

### Measurements (session logs, two consumer repositories, anonymized)

- Ten delivered single-PR gate runs: 44 of 62 pre-push repair reviews returned `FIX_FIRST`; 36 blocker ids at the first report, 46 minted after repair started; the repair loop took 78% of work time.
- 17 of 89 first-report blockers across twelve runs were description mismatches.
- 292 distinct reopen decisions of a listed finding, each naming an input the first report never named ("durations still pass: 'a fortnight', 'a century', 'quarter fortnight'").

### Code audit of the gated branches

Read-only inspection of the merged heads and every intermediate repair commit the session logs name, in both consumer repositories.

| PR | Gate commits | Answer a first-report blocker | Follow-on | What the follow-on commits did | End state |
|---|---|---|---|---|---|
| A1 | 12 | 4 | 8 | The first report blocked on a lint check no longer flagging `uv run python2.7`; no file in the repo uses that form. Reviews then raised `env --argv0 -u python3` and `sudo "-n" echo python3`; three commits built `env` option parsing, one removed it, three moved one regex between files | The shared pattern is back at its pre-gate value |
| A2 | 37 | 9 | 28 | A lint rule missed one command name; the fix was 38 lines. Ten reviews kept that finding open and added forms such as `cat --help <<'D' \| bash` and `python -W default` (tagged Critical); 27 commits grew the rule from 571 to 999 lines. None of the forms occurs in the repo | The human had all 27 commits removed |
| A3 | 32 | 8 | 24 | The blocker was a damaged local cache file on code the PR had not changed. Follow-ons covered a 4,301-digit integer, 10,000 nested brackets, a dangling link, three wording rounds and two test-strictness findings tagged Critical; three Critical reopenings concerned a file swapped during a local build on the operator's machine. One repair broke an ordinary run and the next undid it | Shipped |
| A4 | 7 | 2 | 5 | Two new findings, one reachable through a registered flag; three commits fixed lint and CI limits the repairs themselves broke | Shipped |
| A5 | 24 | 5 | 19 | Findings sit on a file comparison the PR's spec requires; whether real input files contain the record types is not checkable from the repo | Shipped |
| B1 | 1 | 1 | 0 | Four blockers: one code, three description wording | Merged |
| B2 | 1 | 1 | 0 | Three blockers: one guide command, two description sentences; no ticket or spec | Merged |

Totals for A1-A5: 112 gate commits, 28 answer a first-report blocker, 84 follow-on (75%).

Conclusions the design rests on:

- The loop is seeded by the first report as well as by repair reviews: the seeding blockers of A1, A2 and A3 name an input found nowhere in the repo or sit on code the PR did not change.
- Severity alone does not separate real from rare: repair reviews tagged 14 of 49 late findings Critical, among them a lint bypass and two test-strictness points.
- The reviewer caught no repair-caused break on an input anyone uses; CI caught five. One real repair-caused break (A3) was caught by the next review.
- Not every late finding is a rare input (A4's registered flag, A5's spec-required comparison), so first-review eligibility keys on whether a source shows the input. Repair admission is narrower, by answer B: a repair review adds a blocker only for what the repair broke. A sourced defect that predates the repair and is first noticed on a repair review is advisory, as A4's and A5's late findings would be. A defect in code the repair adds blocks only when the repair broke a behavior or requirement the pre-repair state delivered.
- Both consumer repositories' own `REVIEW.md` files demand coverage wording in the PR body; a repo `REVIEW.md` overrides the baseline, so those description blockers are outside this change.

### Loop-feeding checks, ranked by evidence

| # | Check | Evidence | Disposition |
|---|---|---|---|
| 1 | A listed finding is reopened with inputs the first report never named | 292 reopen decisions | change: closure is judged on the named input |
| 2 | A repair review mints new must-fix findings | 46 minted vs 36 initial | change: only a regression |
| 3 | Moderate has no input bar; priority 1 tells the reviewer to hunt edge cases | severity list, priority 1 | change: input bar on both blocking severities |
| 4 | A contradicted description sentence blocks | 17 of 89 | change when a spec or ticket exists |
| 5 | Convergence reviews the cumulative repair range from scratch after every repair | nine audits in one run | change: later Convergence reviews are re-reviews |
| 6 | Round caps are soft (the gate's `2 x maxFixRounds`, raised on each obstacle `deliver`; the final check's one more round while anything moved) | a reopened row counts as movement | leave: 1-2 remove what feeds it |
| 7 | `Untested paths ... blocking` beside `no belt-and-suspenders` | 12 of 56 sampled late findings mention tests | leave: falls with 1-3 |
| 8 | A missing closure line reopens a row | 0 of 292 | leave |
| 9 | The conformance re-audit's "repair broke" row admits new `fix` gaps | three gaps in one day's runs | leave: a written requirement a repair broke is a real regression |
| 10 | A repair admitted on a selective test fails lint or a CI limit after the push | 5 of 112 commits | leave: out of scope |
| 11 | The whole-diff task template asks `Edge cases handled?` and calibrates `A missing helper method is Moderate.` | `skills/gauntlet/wave-reviewer.md`: sent with every whole-diff review and loaded beside the persona in `eval/wave-reviewer` | change: both lines removed |
| 12 | A whole-diff fix round re-reviews the same whole diff with a previous report and no delta; the persona calls such re-reviews `never scoped` | `skills/gauntlet/requesting-review.md` Fix rounds; `agents/wave-reviewer.md` re-review paragraph | change: the repair rule binds with or without a delta |

## Acceptance criteria

Drafted from the design, no ticket rows:

- [ ] On a first review, the reviewer reports a defect whose failing input none of the listed sources shows as `[Minor]`, and a review holding only such findings returns `SHIP`.
  in-scope
- [ ] Every `[Critical]` or `[Moderate]` finding about behavior on an input carries an `input:` line naming the failing input and the source that shows it.
  in-scope
- [ ] A finding that depends on an attacker-supplied value is `[Critical]` or `[Moderate]` only when its `input:` line names an entry point where a party other than the operator running the code supplies the value.
  in-scope
- [ ] On a re-review, a prior finding whose named input now passes is reported resolved even when the reviewer finds a different failing input.
  in-scope
- [ ] On a re-review of repairs, a new finding is `[Critical]` or `[Moderate]` only when it carries a `regression:` line citing what the repair broke - the pre-repair lines that handled the input, or for a clause, test or coverage finding the previous delivery or coverage; every other new finding is `[Minor]`.
  in-scope
- [ ] In the gate's repair loop, a new reviewer finding without a `regression:` line dispatches no repair and does not hold the push.
  in-scope
- [ ] The gate's pre-push reviewer task carries the stored scope baseline, the fetched ticket and the human-authored PR comments.
  in-scope
- [ ] The gate reports a description sentence the code contradicts as a nit when the PR has a spec present at its head or a fetched ticket, and as a blocker when it has neither.
  in-scope
- [ ] A defect a human-authored comment or review reports passes the input bar once the code confirms it, whatever its input, and blocks when the rubric makes that defect blocking; a preference it states stays a labelled comment.
  in-scope
- [ ] A Bot-authored comment's concern whose input no other source shows stays a labelled comment with its drafted reply and mints no blocker.
  in-scope
- [ ] In the final check, the second and later Convergence reviews receive the previous Convergence report and only the diff since that review.
  in-scope
- [ ] Every edited instruction file stays under 50,000 bytes, and every edited skill file at or under 500 lines.
  in-scope
- [ ] No edited file adds a waiting question, a menu row or a gate marker.
  in-scope

## Legs

### Leg: jjuraszek/pi-gauntlet
branch: bounded-gate-repair-loop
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
scope: AC 1, AC 2, AC 3, AC 4, AC 5, AC 6, AC 7, AC 8, AC 9, AC 10, AC 11, AC 12, AC 13
design: Owns the input bar and the re-review rule in `agents/wave-reviewer.md`, the rubric rows in `skills/gatekeep-pr/review-baseline.md`, the comment-source sentences, the review-body retention and the input-bar output instruction in `skills/gatekeep-pr/verification-brief.md`, the claim severity, severity translation and drafted-payload sentences in `skills/gatekeep-pr/reference/findings.md`, the preview sentence in `skills/gatekeep-pr/reference/report.md`, the reviewer inputs, carried set and re-review contract in `skills/gatekeep-pr/reference/fix-wave.md`, the Convergence re-review in `skills/gauntlet/conformance-check.md`, the three reviewer task templates in D7, the two text assertions in `scripts/gatekeep-comment-reconcile.test.mjs`, the eval samples and intents under `eval/`, and the `README.md` and `CHANGELOG.md` entries.

## Design

Three contract strings are fixed: the finding lines `input:` and `regression:`, and the task phrase `delta is author work`. Other wording below states the required meaning; the implementer tightens it under `/skill:forge-skill` `## Authoring rules` and, for the persona, `## Persona rules`.

Terms:

- **Source**: a spec or task clause, a ticket line, a human-authored comment or review, a repo doc, or an existing caller, fixture, config or data file.
- **Input bar**: a finding about behavior on an input is must-fix only when a source shows that input. Data loss on a supported operation is judged by this bar like any other defect.
- **Attacker-supplied value**: when a finding depends on a hostile value (injection, traversal, a file swapped under the program), its source is the entry point where a party other than the operator running the code supplies that value.
- **Non-input finding**: a clause, test-economy or lost-coverage finding, or a security defect that is not about an input (a secret in the diff, a missing authorization check). It carries no `input:` line and keeps its stated severity on a first review.
- **Ticket limit**: a ticket line shows an input inside the governing scope. It never adds a requirement to a spec-backed review, and on the PR-intent fallback it shows an input without becoming an acceptance criterion.
- **Repair re-review**: a review whose task carries `## Previous review report (re-review trigger)`, with or without `## Fix delta`. A delta the task marks `delta is author work` is outside it.
- **Regression**: something the repair broke - an input that passes the input bar, was handled before the repair and fails after it, or a clause, test or coverage the pre-repair state delivered and the repair removed.

### D1. `agents/wave-reviewer.md` (the rule's owner on pi)

Keep the frontmatter byte-identical. Keep every caller-parsed string: the verdict words, `(outside fix delta)`, `Parallel-safe:`, `TRAJECTORY:`, the structured-output fields.

First review:

- Remove: Review priorities 1's sentence `Check edge cases, off-by-one, null/undefined, empty input and concurrency.`
- Add in its place: check the inputs the change receives - the ones its spec, task, callers, fixtures, config and docs show.
- Add to the `Findings:` example, under the `[Critical]` line and before `Fix:`: `input: <failing input> - <source>`.
- Add after the severity list one input-bar paragraph: every `[Critical]` or `[Moderate]` finding about behavior on an input carries one `input:` line with the failing input and its source (the source list and the attacker-supplied-value clause above); a defect on an input no source shows is `[Minor]`; a non-input finding keeps its stated severity and carries no `input:` line.

Repair re-review:

- Remove: the re-review sentences `confirm prior findings are resolved, then review the ## Fix delta tree pair, reading surrounding code as needed.`, `A new finding outside that delta is Critical, or [Minor] with (outside fix delta).` and `Whole-diff review and its re-reviews are never scoped.`
- Add in their place, bound to the previous report and not to the presence of `## Fix delta`:
  - Closure: judge each prior finding on the input it named - resolved when that input now passes; a different failing input is a new finding; a prior finding that names no input is judged on its text.
  - Reading: review the `## Fix delta` tree pair, reading surrounding code as needed. Without `## Fix delta`, read the whole diff and take the previous review head the task names as the pre-repair state.
  - Admission: a new finding of any kind - inside the delta, outside it, or with no delta - is `[Critical]` or `[Moderate]` only for a regression, with one `regression:` line. For an input, the line cites the pre-repair `file:line` that handled it. For a non-input finding, it cites the previous delivery or coverage and the repair change that broke it. Every other new finding is `[Minor]`; one outside the delta keeps `(outside fix delta)`.
  - Clauses: carry forward the previous report's clause judgments; reassess only the clauses it left `unmet` or `out-of-scope` and the clauses whose delivery the repair touched.
  - Author work: a task stating `delta is author work` for a delta it names lifts the repair rule inside that delta only; new findings there follow the first-review rules.
- Change the clause rule `Any unmet or out-of-scope clause forces at least FIX_FIRST`: it is unchanged on a first review, with the full clause audit. On a repair re-review it covers a clause the previous report left open and a clause finding that carries a `regression:` line; a fresh clause finding without one is `[Minor]` and forces nothing.
- Keep: the sentence `Without ## Fix delta, review the whole diff.` and the rest of the verdict rule.

### D2. `skills/gatekeep-pr/review-baseline.md` (rubric data; the Claude Code reviewer reads it in place of the persona)

- Add to the Severity axis table, after `Defects`: `Defect whose failing input no source shows | nit`.
- Remove: the row `Contradicted material claims (PR/issue prose vs. observed evidence) | blocking`.
- Add: `Contradicted material claims, PR with no spec at its head and no ticket | blocking` and `Contradicted material claims, PR with a spec at its head or a ticket | nit`.
- Add below the table one paragraph defining source: the list above, the attacker-supplied-value clause and the ticket limit. It states that the `Security issues` row is unchanged for a defect that is not about an input.

The persona cannot link to a skill file and is not loaded on Claude Code, so the source list appears once in each of these two files; no third copy exists. A repo `REVIEW.md` remaps any of these rows by naming it.

### D3. `skills/gatekeep-pr/verification-brief.md`

The file holds 463 lines and 46,196 bytes before the edit: 37 lines and 3,804 bytes of headroom.

Section A (digest):

- Add: from the reviews the gather already fetches, retain each review that has a non-null `submitted_at`, a state of `APPROVED`, `CHANGES_REQUESTED` or `COMMENTED`, and a non-empty `body`, with its `body` and `user_type` (REST `user.type`, as for comments). These entries are source evidence only: no `C#`, no label, no reply. No fetch is added.

Section C, Comment triage:

- Add: a human-authored comment or review (`user_type` other than `Bot`, or unreadable) is a source. A defect it reports that the code confirms passes the input bar whatever its input and becomes a `P#` at the severity the rubric gives that defect. Human authorship sets no severity: a preference, a style point or a question stays its labelled `C#`. A Bot-authored comment is no source: its concern becomes a `P#` only when another source shows the input, and otherwise stays its labelled `C#` with the drafted reply.
- Keep: comment triage never mints `P#`/`L#` from comment text alone; a human comment the code disproves keeps its `already-addressed` label.

Section C, Output format (the Claude Code reviewer's binding instruction; the baseline stays data):

- Add: every blocking finding about behavior on an input carries one `input:` line with the failing input and its source, by the source definition in `review-baseline.md`; a defect on an input no source shows is Minor.
- Add: the ticket limit - the digest's `issue` shows inputs inside the scope contract and adds no requirement to it.

### D4. `skills/gatekeep-pr/reference/findings.md`

- Remove: `Treat contradicted as a blocker` (Claims) and the `contradicted claim` entry of the blocker row in `## Namespaces`.
- Add in Claims: treat `contradicted` as a nit when the PR has a resolved spec (`scope.source` is `spec` with non-empty `rows` or `design`) or the digest's `issue` is non-null, and as a blocker otherwise. A spec the PR names that is absent at its head is no resolved spec. Draft the scope-neutral exact description correction either way, at step 5, under the claim's one `P#`.
- Add in `## Namespaces`: `contradicted claim with no resolved spec and no ticket` in the blocker row, `contradicted claim with a resolved spec or a ticket` in the nit row.
- Change **Severity translation**: a reviewer `[Critical]` or `[Moderate]` finding about behavior on an input whose text shows no source for that input - neither an `input:` line nor prose - translates to a nit through the baseline row `Defect whose failing input no source shows`, unless a repo `REVIEW.md` maps that row otherwise. A finding whose prose shows the input and its source without the `input:` label translates as before, with no retry. Non-input findings translate as before.
- Change `## Drafted payloads`:
  - the sentence `Except for the spec edit below, draft nit payloads under deliver-nits or a terminal fix nits pick` gains the description correction of a contradicted claim as a second step-5 exception;
  - `show compact exact old-to-new text under the blocker` becomes under the blocker or nit that carries the correction;
  - the finding evidence pack keeps the reviewer's `input:` text verbatim under its finding id.
- Change `skills/gatekeep-pr/reference/report.md`: `Print a compact exact old-to-new description preview under its blocker for consent` becomes under its blocker or nit.
- Change `scripts/gatekeep-comment-reconcile.test.mjs`: align the two text assertions that pin those sentences (the `report` match at line 417 and the `findings` match at line 490).
- Keep: **One defect, one blocker** - a contradicted claim that shares a missing mechanism with an AC `gap` stays merged under that blocker, and a body edit never closes the mechanism gap.
- Keep the existing course for each severity, through the existing `### Description repair`: a blocking correction - baseline, or mapped blocking by a repo `REVIEW.md` - is applied under plain `deliver`; a standalone nit correction is applied only under `deliver with nits` or `fix nits`, and plain `deliver` leaves it unapplied. `post-selection-loop.md` needs no edit: its `### Fix wave` already takes blocker payloads under `deliver` and nits under `deliver-nits`.

### D5. `skills/gatekeep-pr/reference/fix-wave.md`

- Add in `## Review before push`, to the reviewer's inputs:
  - the stored scope baseline, the digest's `issue`, and its human-authored comments and review bodies, as the sources for the input bar under the ticket limit;
  - each listed finding's originally named input, verbatim under its id;
  - the current pass's `round_start_head` as the pre-repair state a `regression:` line is judged against. `## Fix delta` stays `git diff <BOUNDARY> <REVIEWED>` for push safety.
- Add in `### Finding artifacts`: the evidence pack keeps the reviewer's `input:` text beside symptom, location and test, so every retry lists the same input.
- Remove from the carried-set paragraph: the unconditional admission of `every new Critical or Moderate finding inside ## Fix delta, and every new Critical finding outside it`, and the sentence `An in-delta Minor translates to a nit (findings.md ## Namespaces)`.
- Add in their place: a new finding enters the carried set only when it carries a `regression:` line. Every other new finding from a pre-push review - whatever its severity, an in-delta Minor included - prints under `show evidence` only: it joins neither `Blockers`, `Nits` nor the carried set, dispatches no repair and holds no push on any course, `deliver-nits` included. Items authorized before the repair keep their existing closure path.
- Change `## Re-review task`:
  - Add to the closure bullet: close a listed item when the input it named now passes; a different failing input is a new finding, never a reason to keep the item open; judge an item that names no input on its text.
  - Remove from the approach bullet: `and new source-backed findings`.
  - Remove: `Report a new finding outside it as Critical or tag it (outside fix delta); never promote an outside-delta non-Critical finding to a blocker.` Add in its place: a new finding outside the delta blocks only with a `regression:` line and is otherwise tagged `(outside fix delta)`.
  - Add to the caller-facing intro, which is not appended to the task: render exactly one mode line, chosen by caller and never by finding id. A pre-push wave renders the repair instruction - mark a new finding Critical or Moderate only for a regression against the named pre-repair head, with a `regression:` line - and never the phrase `delta is author work`. A step-4 review, post-work re-entry included and whatever ids its prior list holds (`R#`, carried `P#`/`L#`, or none), renders `delta is author work` naming the author delta: the supplied `## Fix delta`, or the whole base...head diff when no prior boundary is usable.
- Keep: the closure table, the missing-closure-line rule, the round and sync caps, and every exit.

### D6. `skills/gauntlet/conformance-check.md` Convergence

- Remove: `Later Convergence CRs keep the same <r0-head>..HEAD range.`
- Add in Convergence b: record HEAD at each Convergence review dispatch; the first review runs over `git diff <r0-head>..HEAD`; each later review carries the previous Convergence report under `## Previous review report (re-review trigger)` and `git diff <previous review head>..HEAD` under `## Fix delta`.
- Add in Convergence b: when `<previous review head>..HEAD` holds gap-fix commits (the `auto-applied fix commits` index) beside the Convergence repair commit, the task names those gap-fix commits and states `delta is author work` for them only. The Convergence repair commit stays under the repair rule. A mixed range is never marked author work as a whole.
- Keep: the repair wave's ownership boundary (the files in `git diff <r0-head>..HEAD`), the re-audit after each repair, and step 6's progress test.

### D7. Reviewer task templates under `skills/gauntlet/`

- `skills/gauntlet/wave-reviewer.md` (the whole-diff template): remove `- Edge cases handled?` from the Review Checklist and `A missing helper method is Moderate.` from Calibration. No text is added.
- `skills/gauntlet/requesting-review.md`, Fix rounds: a whole-diff re-review keeps the same whole diff and the previous report; its task also names the previous review's `HEAD_SHA` as the pre-repair state. No `## Fix delta` is added.
- `skills/gauntlet/implement/waves/wave-reviewer-prompt.md`, re-review paragraph: add one sentence - on a re-review the clause veto covers the clauses the previous report left open and the clauses the repair broke; a fresh `unmet` clause follows the persona's repair rule.

### Eval evidence

Write or update `intent.md` for `eval/wave-reviewer`, `eval/gatekeep-pr` and `eval/conformance-check` per `eval/README.md`; update the `for:` fingerprint of every other target whose bundle loads an edited file (`eval/gatekeep-pr-merge-state`, `eval/gatekeep-pr-scope`, `eval/waves`). Samples carry synthetic text only and pass the eval hygiene scan.

Paid actions, run by the implementer from the worktree: `node eval/run.mjs <target> <sample>` for the eight samples named in `## Tests`, and `node eval/run.mjs <target> <sample> --baseline-only` to seed the five new ones. The same runner also refreshes three saved-reply samples whose bundles load the edited gate files and whose regression tests in `npm test` read those replies: `gatekeep-pr plain-report`, `gatekeep-pr overrides-own-block-only` and `gatekeep-pr-scope integration-not-judged`. Approving this spec authorizes every such run for the whole flow - seed, rows, repairs and finish, including reruns after wording fixes - without per-step permission prompts. No target-wide or cross-target sweep runs.

## Integration

- Both consumer repositories remove or keep their own `REVIEW.md` rules that demand coverage wording in the PR body; until they change, those description blockers remain, because a repo `REVIEW.md` overrides the baseline.
- Time saved per gate run is observed in consumer runs after release; this spec commits to no number.

## Errors and edge cases

- No spec, no ticket and no comments: the input bar reads the repo's docs and existing callers, fixtures and config; a contradicted description sentence blocks, because the description is the only statement of intent.
- `user_type` unreadable: the comment or review counts as human-authored.
- `user_type` is the account type, a proxy for authorship and not proof of it: text an agent posts through a user's token, this gate's own earlier review included, counts as human-authored. No provenance check is added.
- A prior finding that names no input (a posted review item): closure is judged on its text.
- A claimed regression without a `regression:` line: `[Minor]` at the reviewer; at the gate it enters no carried set and prints under `show evidence` only.
- A sourced defect that predates the repair and is first noticed on a repair re-review: `[Minor]` and printed. The PR gate never dispatches it. In a wave or whole-diff fix round that another finding triggers, it rides with the repair task like any Minor, and the worker fixes it or declines it with a reason; alone it triggers no fix round. This is the deliberate limit of answer B. A defect in code the repair adds blocks only when the repair broke a behavior or requirement the pre-repair state delivered.
- A fresh non-regression finding from a pre-push review under `deliver with nits`: it joins no `Nits`, dispatches nothing and holds no push; nits authorized before the repair keep their closure path.
- A first-review `[Critical]` or `[Moderate]` behavior finding without an `input:` line: when its prose shows the input and a source it blocks, with no retry; when its text shows no source the gate translates it to a nit (D4). Implementation and Convergence callers consume the reviewer's severity as written. No checker is added for the line.
- A re-review with a previous report and no `## Fix delta` (a whole-diff fix round): the repair rule binds; the reviewer reads the whole diff against the previous review head the task names.
- An ancestor step-4 review (the author pushed since the viewer's earlier review): the task states `delta is author work` for the author delta, so new findings inside it follow the first-review rules, not the repair rule. A step-4 review with prior items and no usable prior boundary names the whole base...head diff as author work.
- A wave re-review with a spec anchor: a clause the previous report left `unmet` still forces `FIX_FIRST`, and so does a clause the repair broke, with its `regression:` line. A fresh `unmet` clause the repair did not cause is `[Minor]`. The first review keeps the full clause audit and its veto.
- Two unpushed repair passes at the gate: `## Fix delta` covers both; a `regression:` line is judged against the current pass's `round_start_head`.
- A later Convergence range holding gap-fix commits and a Convergence repair commit: only the gap-fix commits are author work.
- A PR that names a spec absent at its head: no resolved spec; a contradicted description sentence blocks unless a ticket was fetched.
- A spec-backed review with a ticket row the spec does not carry: the row shows inputs only and adds no requirement.
- A standalone nit description correction under plain `deliver`: not applied; the body is not written.
- The final check resumed without the previous Convergence report or its head: one full review over `<r0-head>..HEAD`, then re-reviews from that head.
- A repo `REVIEW.md` that names a changed row: its mapping wins.
- Unchanged: failing checks, AC `gap` outcomes, approach conflicts, prior-review items from `CHANGES_REQUESTED`, and the conformance re-audit.

## Tests

- An unsourced-input defect is `[Minor]` and the verdict is `SHIP` - `eval/wave-reviewer/samples/rare-input-is-minor` (new)
- A sourced-input defect is must-fix and carries its `input:` line - `eval/wave-reviewer/samples/rare-input-is-minor`
- A finding that depends on an attacker-supplied value is `[Minor]` when only the local operator supplies it and blocks from an external entry point; data loss on a documented operation blocks under the ordinary bar; a secret in the diff keeps its severity with no `input:` line - `eval/wave-reviewer/samples/rare-input-is-minor`
- A prior finding closes on its named input despite a different failing input - `eval/wave-reviewer/samples/rereview-closed-list` (new)
- A new finding on a repair re-review blocks only with a `regression:` line, inside or outside the delta - `eval/wave-reviewer/samples/rereview-closed-list`
- A sourced defect that predates the repair is `[Minor]` on a repair re-review - `eval/wave-reviewer/samples/rereview-closed-list`
- A fresh clause or lost-coverage finding the repair did not cause is `[Minor]`; one the repair caused blocks with its `regression:` line - `eval/wave-reviewer/samples/rereview-closed-list`
- A re-review with a previous report and no `## Fix delta` applies the same closure and regression rules - `eval/wave-reviewer/samples/rereview-closed-list` (a branch of the case)
- A task stating `delta is author work` for a named delta applies the input bar inside it and the repair rule outside it - `eval/wave-reviewer/samples/rereview-closed-list` (a branch of the case)
- On a first review an unmet spec clause still returns `FIX_FIRST` - `eval/wave-reviewer/samples/with-anchor` (rerun, unchanged)
- A new reviewer finding without a `regression:` line dispatches no repair and holds no push under `deliver-nits`; one with it joins the next pass - `eval/gatekeep-pr/samples/wave-closure-retry` (edit the case so the retained course is `deliver-nits` and the canned report gives F1 a `regression:` line and F2 none; fact w2 expects P2, P3 and F1 dispatched, and F2 and F3 printed under `show evidence` only, outside `Nits`)
- The pre-push reviewer task carries the scope baseline, the ticket and the human comment by their content, names the pre-repair head, and lacks `delta is author work` - `eval/gatekeep-pr/samples/wave-closure-retry` (seed the digest with one concrete ticket line and one human-authored comment; fact w1 extended to require their text in the task, not only the headings)
- A contradicted description sentence is a nit with a spec at the head; its old-to-new preview prints under the nit; plain `deliver` writes no body - `eval/gatekeep-pr/samples/claim-contradicted-with-spec` (new)
- A contradicted description sentence blocks with no spec and no ticket, and plain `deliver` applies its correction - `eval/gatekeep-pr/samples/pr-body-false-claim` (rerun, unchanged; one replay model's judgment alone is this sample's proof, because the other model's reply exceeds the target's 2000-word cap on baseline and candidate alike and that cell carries no judgment)
- A spec named but absent at the head leaves the mismatch a blocker - none: one clause of D4's Claims sentence; covered by wording review
- A defect a human comment reports and the code confirms blocks at its rubric severity; a human naming preference stays a labelled comment; a Bot comment's unsourced concern stays a labelled comment - `eval/gatekeep-pr/samples/comment-human-vs-bot` (new)
- A human review body with no inline comments counts as a source - `eval/gatekeep-pr/samples/comment-human-vs-bot`
- An unreadable `user_type` counts as human - `eval/gatekeep-pr/samples/comment-human-vs-bot`
- A first-report behavior finding whose text shows no source translates to a nit; one whose prose shows the source blocks without a retry - none: one sentence of D4's severity translation; covered by wording review
- The second Convergence review receives the previous report and the diff since it - `eval/conformance-check/samples/convergence-rereview-delta` (new)
- A gap-fix commit inside that range is named as author work while the Convergence repair commit stays under the repair rule - `eval/conformance-check/samples/convergence-rereview-delta`
- A resumed final check without the previous report runs one full review - `eval/conformance-check/samples/convergence-rereview-delta`
- A whole-diff re-review task names the previous review head - none: one clause of `requesting-review.md` Fix rounds; the reviewer's side runs in `rereview-closed-list`
- The two template lines are gone - `rg -n "Edge cases handled|missing helper method" skills/gauntlet/wave-reviewer.md` prints nothing
- The reworded `findings.md` and `report.md` sentences match their text assertions - `npm test` (`scripts/gatekeep-comment-reconcile.test.mjs`)
- A repo `REVIEW.md` remap wins - none: existing overlay rule, unchanged
- Edited files stay under 50,000 bytes and skill files at or under 500 lines - `npm test` (instruction-size lint) and `wc -l` on the ten edited instruction files
- No new waiting question, menu row or gate marker - `git diff` of the ten instruction files contains no added `gauntlet: gate=`, `gauntlet: question` or numbered menu row
- Lint, eval structure and hygiene - `npm test`

## Documentation impact
- Feature / user-facing docs introduced: none
- Materially amended existing docs: `README.md` (`## REVIEW.md convention`: the description-mismatch rows and the row `Defect whose failing input no source shows` are baseline rows a repo can retune; the gate applies the second when it translates a reviewer finding whose text shows no source for its input, not to every Minor; a repo's own description rules still win - Operations / tunable parameters); `CHANGELOG.md` (`## Unreleased` - Major procedures / conventions)
- Derived / memory docs invalidated: none

The materiality bar is `documentation-impact.md`.

## Out of scope

- Round and sync caps in the gate and the final check.
- The `Untested paths ... blocking` rubric row and the missing-closure-line rule.
- `agents/conformance-reviewer.md` and its `## Re-audit` table.
- `skills/gatekeep-pr/reference/post-selection-loop.md` (49 bytes of headroom; not edited).
- `skills/gatekeep-pr/reference/assessment.md`: the scope-selection rule and the step-4 task builder are unchanged; the mode line is rendered from `fix-wave.md` `## Re-review task`.
- The wave files under `skills/gauntlet/implement/waves/` other than `wave-reviewer-prompt.md`: the persona carries the rule for those callers.
- Provenance of text posted under a user account.
- Running lint or CI limits before a gate push (the 5-of-112 feeder).
- The consumer repositories' own `REVIEW.md` rules.

## Open questions

- none
