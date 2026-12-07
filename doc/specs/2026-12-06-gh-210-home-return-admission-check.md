# Loop engine: one shipped command judges every worker return, home and companion

**Goal:** After a loop worker returns, the driver runs one shipped command that prints `admitted` or the concrete miss for home and companion returns alike, and acts on that output; the row, evidence, decision and seed-count rules live once, in a tested module, instead of in a written table for home returns and an inline script for companion returns.
**Amend-grant:** every later spec amendment in this flow (corrected facts, paths, verification lines, and scope, acceptance-criteria, or public-contract edits alike) applies without asking; only a redraw (changed problem statement, component added, removed, or re-bounded) still stops for you, and the grant never stands in for a spec approval.
**Engine:** loop
**Ticket:** #210
**Predecessor:** none

## Problem

The loop driver is the main-session model. For a return in the run's own repository (a home return) it reads the written rules in `skills/gauntlet/implement/loop/loop.md` `## Validate the return` and decides by itself whether the worker's ledger edit is admissible. For a return from a second repository (a companion return) it pastes a 4,808-byte `node -` script from `skills/gauntlet/implement/loop/coordinated-legs.md` into a shell call and acts on the script's result. So the home verdict is a judgment on prose that no test can run, and the companion verdict is code that passes through the model on every call and sits outside lint, type checks and the bundle.

Original prompt (verbatim): `210 this should be fairly regression free as this replace only part of ralph loop algorithm. it should still alow closing few ledger rows at once, right?`

Answer to the prompt: yes. One return may still close its target plus further open rows of the same repo; that is in today's rules (`loop.md:104,107`) and in the ticket's admitted cases, and the check keeps it.

### Decisions from the questionary

- How parity is proven. Asked: A) fixtures from the rules in CI; B) A plus a one-time replay at verification of the worker returns recorded on this repo's pushed branches, every disagreement examined before ship, nothing from the replay committed; C) A plus a committed sample of real returns. Answer (verbatim): `B, you can use paid call and llm driven assessment`. Reading adopted: the replay may spend paid model calls and a model assesses each disagreement; both are named paid actions in D9.
- Approach. Asked: A) shipped script plus module, home returns only; B) a home branch in the existing companion script; C) A, with the companion script moved onto the same module. Answer (verbatim): `C, duplication is techdebt`. The ticket's out-of-scope line "Companion return admission behaves as today" is not an acceptance row and stays true as a behavior statement: companion verdicts, reason strings and success output do not change; only where the code lives changes. No acceptance row is dropped or changed.
- Round 1 (architecture) and round 2 (errors, edges, tests, paid actions, docs) were each answered `approve`.

Framing: kept (ticket #210) - the ticket records the narrowing to return admission; the scout names no alternative.

### Checked claims

- Held - prompt: the change replaces only part of the loop algorithm. Source: ticket #210 `## Out of scope / Follow-up`. Lookup: `loop.md:95-113`; only step 2 of `## Validate the return` (the table at :101-105 and the paragraph at :107) is result admission; step 1 (:98) is the boundary the ticket keeps.
- Held - prompt: a return can still close several ledger rows. Lookup: `loop.md:104` ("Admit zero or more other rows in the same leg changing `open` -> `done`"), `loop.md:107` ("Admit an evidenced `done` extra beside a `failed` target"); ticket row 1 lists both as admitted.
- Not verifiable as stated - prompt: "fairly regression free". Lookup: `scripts/loop-home-admission.test.mjs:42-87` asserts wording, `:89-136` replays saved model replies, `:140-184` runs only Git read and reset recipes; no executable home verdict exists to diff against. Parity is proven against the written rules (fixtures) and against recorded returns (replay, D9).
- Held - ticket: a test passes on the sentence "Admit exactly three header changes". Lookup: `scripts/loop-home-admission.test.mjs:49`.
- Held - ticket: the companion script rejects with the fixed message `unmatched decision`. Lookup: `coordinated-legs.md:101`; the script is an inline `node -` block under `<!-- companion-return-shell -->` (:43-105), extracted and executed by `scripts/loop-outside-return.test.mjs:16,186,200`, `scripts/loop-engine-contract.test.mjs:531` and `scripts/commit-message-contract.test.mjs:254-257`.
- Corrected - ticket row 1: "a header change beyond the three dispatch changes" is a miss for both return types. Lookup: a coordinated ledger carries `seeded <repo>: no` header lines (`coordinated-legs.md:11`); the home worker edits "mapped home entries and its seeded state" (`agents/loop-implementer.md:101`) and the driver validates "only home entries and home seeded state" (`coordinated-legs.md:23,37`). Coordinated targeting selects "the next unseeded leg with non-cut entries" before ordinary work (`coordinated-legs.md:21`), and the recorded state after a validated partial home seed is `seeded repo-a: yes` (`eval/loop/samples/seed-selection/case.md:13`). A coordinated home seed return therefore carries a fourth header change today, which the row's three-change clause read literally makes a miss, while an admitted seed that left the flag `no` would be selected for seeding again. The user ruled on the cut question (asked after the council, options in-scope / deviates / deferred / repair the ticket; answer verbatim: `A`): the row stays `in-scope` and its "verdicts match the current release" clause governs. D3 carries the reading as a Design clause: on a seed return of a ledger with `## Leg mapping`, the tuple repo's own `seeded` line going `no` -> `yes` is admitted and required; every other header line stays under the three-change rule.
- Corrected - scout: `scripts/loop-home-admission.test.mjs` is outside CI. Lookup: `scripts/loop-engine-contract.test.mjs:9` imports it and `scripts/ci.mjs:575` runs that file. `scripts/loop-outside-return.test.mjs` has no importer and no `ci.mjs` entry (20 subtests pass today under `node --test`).
- Held - scout: no strict ledger parser exists. Lookup: `extensions/plan-tracker.ts:82-150` (`ledgerTasks`, task projection, reads the spec from disk), `extensions/lib/plan-check.ts:1241-1340` (`checkLedger`, ledger against spec), the companion script's inline `cells`/`table` helpers. None compares two snapshots.
- Held - other instructions that govern home admission: `skills/gauntlet-resume/reference/restore-loop.md:52,56`, `loop.md:158` (reopened row during verify), `coordinated-legs.md:33` (points at "the driver's `## Validate the return` table") and `:37` (coordinated home returns). Docs describing the cases: `doc/configuration.md` "Loop engine operations", `doc/implement-engines.md` "Ledger returns".
- Held - the before-image is recoverable from Git: the iterations bump and `pending:` line are written but not committed before dispatch (`loop.md:81` "Commit nothing extra"), and resume reads "the ledger at S as the before-image" (`restore-loop.md:54`).
- Held - the miss text is consumed downstream: `repair row <n> | <concrete miss> | iteration <consumed>` and `repair seed | seed miss: <concrete miss> | ...` (`loop.md:109,113`); the seed stall compares the second cells of the last two `repair seed` lines (`loop.md:111`); rule 3's hint quotes it (`loop.md:64`).
- Held - size headroom: `loop.md` is 41,479 bytes against the 50,000-byte instruction-size lint.
- Found - recorded returns: 30 pushed branches hold 316 commits that change a ledger's `returned:` line (`git log -G'^returned: ' origin/main..<branch> -- 'doc/plans/*-ledger.md'` over all remote branches).
- Held - `plan_check` results are consumed by name in four places (`extensions/plan-tracker.ts:173`, `extensions/verify-before-ship.ts:187`, `extensions/telemetry.ts:857-869`, `extensions/phase-tracker.ts:637,1211-1225`), so an admission mode on that tool would need a branch in each; a separate tool adds an entry to every session's tool list. A shipped bin avoids both.
- Held - skills already call a shipped bin by a path resolved from the installed file: `skills/gauntlet/brainstorm/gatherer.md:49`, `skills/gauntlet/stale-specs.md:20`. A bin is pinned by `scripts/ci.mjs:59` (bin map), `:765` (pack contents), `:787` (the shebang check's bin list), `scripts/packed-install-smoke.test.mjs` (run from `:800`; it runs each bin from the packed install) and `scripts/build-bins.mjs:14`.
- Held - `coordinated-legs.md` is read only when the run has more than one leg, so a single-repo run never loads the companion script today.
- Held - the loop driver is pi-only: `.claude-plugin/marketplace.json` lists seven skills and `gauntlet` is not one.
- Corrected - the companion tests assert exit status and `stderr.includes(<reason>)`, but the three files assert the text of 11 of the script's 26 reason strings and check the other 15 as a non-zero exit at most. The companion contract is therefore the script itself: its 26 strings in its order (inlined in D1) and the success JSON `{ sha, rows, decisions, decision }`.
- Held - companion return files are deleted after admission (`coordinated-legs.md:29`), so recorded companion returns cannot be replayed; companion parity rests on the existing fixtures run unchanged against the command and on D8's differential run of the old recipe against the command before the recipe is removed.
- Held - ten `eval/loop` samples hand the driver a raw return and grade the verdict it derives: `multi-row-return`, `companion-multi-row`, `partial-seed`, `returned-line-admission`, `seed-retry`, `seed-dispositions`, `decision-repair`, `allowance-10-escalate-after`, `spent-row-escalation`, `leg-resume`. `eval/gauntlet-resume` `returned-line-recovery` grades the same derivation on resume.
- Held - the "historical saved replies" test compares a record with its own recorded hashes (`scripts/loop-home-admission.test.mjs:89-125`), so editing `loop.md` does not fail it.
- Not checked - earlier specs this change replaces or amends: the scout's spec search stopped with `Spec lookup unavailable: page 1 truncated`; `Predecessor: none` rests on the code read.

### Implicit dependencies

- An executable home check already in source - looked in `extensions/plan-tracker.ts`, `extensions/lib/plan-check.ts`, `scripts/loop-home-admission.test.mjs` - not found; it is the deliverable.
- Shipped bins: four, built by `scripts/build-bins.mjs` from `src/bins/`, listed in `package.json` `bin` - found.
- Node and Git in the worker checkout: the existing bins and git recipes already require both - found.
- An executable baseline for "regression free" - not found; D9's replay stands in.

## Acceptance criteria

Ticket #210, Acceptance Criteria, rows verbatim:

- [ ] Home returns: once a return passes the existing boundary (clean tree, exactly one attributed commit), a read-only check takes the ledger saved before the dispatch, the dispatched target and the ledger in the worker's commit, and reports either admitted or the concrete miss; the same inputs always give the same answer, with no model call. Its verdicts match the current release:
  - Admitted, ordinary returns: a return that changes only its target row; a `done` target plus further rows of the same repo going `open` -> `done`, each with evidence, its own decision line and attempts unchanged; an evidenced `done` extra beside a `failed` target.
  - Admitted, seed returns: evidence on some or all non-cut rows, with one seed decision line.
  - Miss, both return types: a header change beyond the three dispatch changes (`iterations` +1, the `pending:` line removed, `returned:` set to the dispatched tuple); a retained `pending:` line; a changed `cut` row; a changed row with empty evidence or more than three result lines; a missing, duplicate, malformed or unmatched decision line.
  - Miss, ordinary returns only: a target row without `done` or `failed` status, attempts +1 and evidence; a `failed` or foreign-repo extra row; a changed `done` row; an attempts change on an extra; a target decision that is not first.
  - Miss, seed returns only: any attempts change; any transition other than `open` -> `done`; no row given evidence; a seed decision whose counts do not match the rows.
  in-scope
- [ ] Every admitted case and every miss above is covered by a test that runs the driver's own check without a model; no test asserts on the wording of a rule the check owns.
  in-scope
- [ ] The driver follows the check's verdict without reinterpreting it, and every instruction that governs home admission routes to that verdict instead of restating its cases.
  in-scope
- [ ] Unchanged for the same situation: the ledger format, the decision-line grammar, and what the driver writes after a miss (ordinary: target row `failed`, attempts +1, `repair row <n>` decision appended; seed: rows restored, `repair seed` decision appended).
  in-scope

## Legs

### Leg: jjuraszek/pi-gauntlet
branch: gh-210-home-return-admission-check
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
scope: AC 1, AC 2, AC 3, AC 4
design: Owns `extensions/lib/loop-admission.ts` and its test, `src/bins/gauntlet-loop-admit.mjs` with its committed bundle and test, the build, bin-map, pack and test-list entries, the instruction edits in `skills/gauntlet/implement/loop/loop.md`, `skills/gauntlet/implement/loop/coordinated-legs.md` and `skills/gauntlet-resume/reference/restore-loop.md`, the test edits under `scripts/`, the eval samples under `eval/loop/` and `eval/gauntlet-resume/`, and the docs named in Documentation impact.

## Design

### D1. Module `extensions/lib/loop-admission.ts`

Pure: no file reads, no git, no model, no clock. Four exports.

- `parseLedger(text)` reads the ledger's existing sections in their existing order and drops nothing:
  - Header: every non-blank line before the row table, in order, as trimmed text - the line-1 discriminator `# Ledger - loop engine` (`loop.md:23`), the `**Spec:**` line and the `key: value` lines alike. The discriminator is the first physical line.
  - Row table: the header line `| row | status | attempts | evidence |`, the separator line directly under it, and the row lines directly under that, one contiguous block that ends at the first blank line. A row line matches `^\|\s*\d+\s*\|`, ends with an unescaped pipe and has four cells; cells split on a pipe not preceded by a backslash and are trimmed, as the companion script does today. Rows keep their physical order.
  - `## Leg mapping`, when present: its table rows. `## Decisions`: the non-blank lines under it.
  - Structural faults, reported and never skipped: a first line that is not the discriminator; a missing or changed table header or separator; a line inside the row table that is not a row line; non-blank text between the row table and the next heading; a heading after the table other than `## Leg mapping` and `## Decisions`; a missing `## Decisions` heading.

  Comparisons are on trimmed lines and trimmed cells, so re-aligned cell padding, trailing spaces inside a cell and blank lines between sections are not a difference. Anything after a row's closing pipe, spaces included, is a malformed row: both readers require the row line to end in that pipe (`extensions/plan-tracker.ts:93-98`, `extensions/lib/plan-check.ts:1309-1315`). A blank line inside the row table is a structural fault, and a reordered row is a miss (D3 order 5): the existing readers end the table at a blank line and check row numbers against physical position (`extensions/plan-tracker.ts:82-99`, `extensions/lib/plan-check.ts:1301-1321`), so a ledger the check admits has to be one they read whole.
- `admitHomeReturn({ before, after, tuple })` takes the ledger text at the pre-dispatch commit, the ledger text in the worker's commit and the dispatched tuple `<target> | <repo> | <sha>`. It returns `{ verdict: "admitted", decision, rows, decisions }`, `{ verdict: "miss", reason }`, or `{ verdict: "cannot-judge", reason }`.
- `checkCompanionDispatch({ saved, pending, iteration })` and `admitCompanionReturn({ saved, pending, iteration, returnText })` are today's script as two pure steps, split where its git checks sit so the command keeps today's order (D2). The first returns the parsed tuple or a miss; the second returns `{ rows, decisions, decision }` or a miss. Every miss carries today's reason string.

Shared code is limited to the primitives that are identical in both kinds today: the cell split; the row-line pattern; the count of semicolon-separated evidence segments (at most four: the check name plus three result lines); the ordinary decision pattern `^row (\d+) (done|failed) \| .{1,200} \| .{1,200}$`; the seed decision pattern `^row 0 done \| seeded (\d+) rows, closed (\d+) on baseline \| .{1,200}$`; the lookup of a row's repo in `## Leg mapping` (third cell) when the section is present. There is no common policy with per-kind options. The home rules are D3's. The companion rules are the ordered contract below, ported predicate for predicate from `coordinated-legs.md:51-102`. Wherever the two give a different verdict, reason or order for an input, each kind keeps its own.

Companion ordered contract. The first failing check wins and prints the string in the last column, unchanged. `PENDING`, `ITERATION`, the saved ledger and the return file are the command's inputs (D2); "file row" is a row line of the return file, "saved" is the saved home ledger.

| Order | Step | Miss when | Reason |
|---|---|---|---|
| 1 | `checkCompanionDispatch` | `PENDING` does not match `^pending: (seed\|\d+) \| (\S+) \| ([a-f0-9]{7,40})$` | `invalid pending` |
| 2 | `checkCompanionDispatch` | the saved ledger does not hold exactly one line starting `pending:`, the exact `PENDING` line, and the line `iterations: <ITERATION>` | `pending already applied or iteration mismatch` |
| 3 | command, git | `status --porcelain` is not empty | `dirty companion` |
| 4 | command, git | the tuple's SHA is not an ancestor of HEAD | `unrelated HEAD` |
| 5 | command, git | `rev-list --count <sha>..HEAD` is not `1` | `expected one companion commit` |
| 6 | `admitCompanionReturn` | line 1 of the return file is not `PENDING` | `pending mismatch` |
| 7 | `admitCompanionReturn` | line 2 is not `iteration: <ITERATION>` | `iteration mismatch` |
| 8 | `admitCompanionReturn` | line 3 is not empty | `missing result separator` |
| 9 | `admitCompanionReturn` | the saved ledger has no `## Leg mapping` section | `missing mapping` |
| 10 | `admitCompanionReturn` | mapping row numbers repeat, the mapping and the saved row table differ in row count, or a saved row has no mapping | `invalid mapping` |
| 11 | `admitCompanionReturn` | the expected set is empty or holds a `cut` row; the expected set is the leg's non-cut saved rows for a seed, and the leg's saved row with the target's number otherwise | `foreign or cut target` |
| 12 | `admitCompanionReturn` | among the non-blank lines after line 3, no line starts `row <digits> `, or the first such line is the first of them (no decision, or no row before the decisions) | `missing rows or decisions` |
| 13 | `admitCompanionReturn` | a file row does not start and end with a pipe, or does not have four cells | `malformed row` |
| 14 | `admitCompanionReturn` | two file rows share a number | `duplicate row` |
| 15 | `admitCompanionReturn` | seed: the number of file rows is not the size of the expected set; ordinary: the target's row is not in the file | `missing target or seed row` |
| 16a | `admitCompanionReturn`, per file row in file order, checks a to f on one row before the next row | the row is not in the expected set (seed) or the saved row table (ordinary), or does not map to the leg | `foreign row` |
| 16b | same | status is not `open` or `done` (seed), `done` or `failed` (target), `done` (extra) | `invalid status` |
| 16c | same | the saved status is not `open` or `done` (seed), `open` or `failed` (target), `open` (extra) | `changed cut or closed row` |
| 16d | same | attempts is not digits, is not the saved value +1 (target) or the saved value (any other row), or is not `0` on a seed | `attempt mismatch` |
| 16e | same | evidence is empty (except a seed row left `open` with its saved evidence), has more than four semicolon-separated segments, or holds `<` or `>` | `unbounded evidence` |
| 16f | same | seed: the saved row was `done` and the file row is not | `lost baseline closure` |
| 17 | `admitCompanionReturn` | seed: the file does not hold exactly one decision line | `seed decision mismatch` |
| 18 | `admitCompanionReturn` | seed: the line does not match the seed pattern, `k` is below 1, `k` is not the number of file rows with non-empty evidence, or `m` is not the number of file rows with status `done` | `seed counts mismatch` |
| 19 | `admitCompanionReturn` | ordinary: the number of decision lines is not the number of file rows, or a line does not match the ordinary pattern | `invalid decision set` |
| 20 | `admitCompanionReturn` | ordinary: the first decision is not the target's, or two decisions name one row | `decision order or duplicate` |
| 21 | `admitCompanionReturn` | ordinary: a decision has no file row with its number and status | `unmatched decision` |

A file read that fails (the saved ledger before order 2, the return file before order 6) and a git command that itself exits non-zero surface the system error text with exit 1, as today. The script's `merge-base --is-ancestor` call exits non-zero for a non-ancestor before its string is compared, so for order 4 the differential run of D8, not this table, is the authority on what is printed.

Inputs on which the two kinds differ, each a fixture of D8's differential run:

- A saved ledger with no `## Leg mapping`: companion `missing mapping`; home treats every row as the tuple's repo.
- A seed row that was `done` and stays `done` with replacement evidence: companion admits; home `changed done row`.
- A seed row whose attempts is unchanged but not `0`: companion `attempt mismatch`.
- A seed file that omits a row (`missing target or seed row`) against one of full length that swaps in a cut or foreign row (`foreign row`); home admits any subset of the repo's non-cut rows.
- A target that is `done` in the saved ledger: companion miss `changed cut or closed row`; home cannot-judge.
- A seed with `k` = 0: companion `seed counts mismatch`; home `seed: no row given evidence`.
- Evidence holding an angle bracket: companion `unbounded evidence`; home does not check it. Evidence `; passed`: companion admits; home `row <n>: empty evidence` (D3).
- The three ordinary decision checks in the companion's order (19, 20, 21) against the home order of D3.

### D2. Command `gauntlet-loop-admit`

Source `src/bins/gauntlet-loop-admit.mjs`, committed bundle `bin/gauntlet-loop-admit.mjs`. It reads; it never writes a file, a ref or the index.

- `home <worktree> <ledger path> <tuple>` - the tuple is `<target> | <repo> | <sha>` without a `pending:` or `returned:` prefix. The ledger path is absolute or repo-relative. `git show <rev>:<path>` rejects an absolute path, so before either read the command turns the path into one relative to the repository root of `<worktree>` (an absolute path is resolved against the worktree's real top-level path); a path outside that worktree is cannot-judge. It reads the before-image with `git -C <worktree> show <sha>:<relative path>` and the result with `git -C <worktree> show HEAD:<relative path>`, then calls `admitHomeReturn`. It does not test the clean tree or the commit count; that boundary stays the driver's step 1.
- `companion <checkout> <pending> <iteration> <saved ledger> <return file>` - the five inputs of today's script, in today's order. It runs today's steps in today's order (D1's contract): it reads the saved ledger and calls `checkCompanionDispatch` (orders 1-2), then runs the three git checks with today's strings (`dirty companion`, `unrelated HEAD`, `expected one companion commit`; orders 3-5), then reads the return file and calls `admitCompanionReturn` (orders 6-21). A return with a tuple or saved-ledger defect and a git defect reports the tuple or saved-ledger reason, as today.

| Outcome | stdout | stderr | exit |
|---|---|---|---|
| Home admitted | one JSON line `{"verdict":"admitted","decision":<target or seed decision line>,"rows":[<changed row numbers>],"decisions":[<new lines>]}` | empty | 0 |
| Home miss | one JSON line `{"verdict":"miss","reason":<the reason from D3>}` | empty | 1 |
| Home cannot judge | one JSON line `{"verdict":"cannot-judge","reason":<why>}` | empty | 2 |
| Companion admitted | one JSON line `{"sha","rows","decisions","decision"}`, byte-identical to today's | empty | 0 |
| Companion miss, or an unreadable input | empty | one line carrying today's reason string, or the system error text for an unreadable file | 1 |

Every home outcome is one JSON line on stdout whose `verdict` matches the exit status. Node also exits 1 when the bundle is missing, so the exit status alone never identifies a miss; D4 acts only on a matching pair. The `reason` of a miss is D3's fixed phrase, unchanged, and is the text repairs quote. Companion output is today's and is not wrapped.

Home cannot-judge conditions, each a fault in the call or the boundary rather than in the worker's result: a malformed tuple or wrong argument count; a target token that is neither exactly `seed` nor a row number (D3); a ledger path outside the worktree; git cannot read the ledger at the tuple's commit or at HEAD; the before-image does not parse or carries a `pending:` line; the result carries the tuple neither as a `returned:` value nor on a `pending:` line; no `iterations:` line of the result is the before-image's plus one; a numbered target that is not an `open` or `failed` row of the tuple's repo in the before-image; no row maps to the tuple's repo.

### D3. Home rules and reasons

Rules are selected by the tuple's target token, not by the iteration number: exactly `seed` selects the seed rules; a number naming an `open` or `failed` row of the tuple's repo in the before-image selects the ordinary rules; any other token (`Seed`, `0`, a word) is cannot-judge (D2).

The check reports the first miss in this fixed order. Each reason is a fixed phrase; a row reason starts `row <n>: `.

| Order | Condition | Reason |
|---|---|---|
| 1 | the result ledger has one of D1's structural faults (first line not the discriminator, table header or separator missing or changed, a non-row line or a blank line inside the row table, stray text between sections, an unknown heading, no `## Decisions` heading), two rows share a number, or the header holds more than one `iterations:` line or more than one `returned:` line | `malformed ledger` |
| 1 | a row line does not end in its closing unescaped pipe (anything after that pipe, spaces included, counts) or does not have four cells (an unescaped pipe in evidence lands here) | `row <n>: malformed row` |
| 2 | the header lines, taken in order as trimmed text without the `iterations:`, `returned:` and `pending:` lines, differ from the before-image's: a line differs, is added, is removed or moves | `header changed: <key>` |
| 2 | seed only: the before-image holds `seeded <tuple repo>: no` and the result's line for that repo does not read `yes` | `seed: seeded flag not set` |
| 3 | the `## Leg mapping` rows differ | `leg mapping changed` |
| 4 | the result carries a `pending:` line | `retained pending` |
| 5 | the row numbers, in physical order, differ from the before-image's: a row is added, removed or reordered | `rows added, removed or reordered` |
| 6 | per changed row, ascending, the first failing check from the two lists below | as listed |
| 7 | seed only: `k` of the home seed counts below is 0 | `seed: no row given evidence` |
| 8 | a before-image decision line is missing from the result's, altered, or out of its original relative order | `prior decisions changed` |
| 9 | decisions, from the list below | as listed |

Header rule (ticket row 1's "three dispatch changes"): `iterations` +1, the `pending:` line absent and `returned:` equal to the tuple are the admitted changes. Nothing else in the header may change: not the title line, the `**Spec:**` line, `allowance:`, a `base <repo>:` line or a `seeded <repo>:` line, with the one exception in the coordinated-home-seed bullet below. `## Leg mapping` is not part of the header; it keeps its own check (order 3).

- Key of `header changed`: the first differing line is the result's line at the first position where the two sequences differ, or the before-image's line there when the result has run out. `<key>` is that line's text before its first colon, or the whole trimmed line when it has no colon (`allowance`, `**Spec`, `# Ledger - loop engine`).
- Duplicate dispatch keys: the result holds exactly one `iterations:` line and exactly one `returned:` line. A second one, identical or not, is `malformed ledger` (order 1). D2's attribution conditions pass when any one `returned:` or `pending:` line carries the tuple and any one `iterations:` line is the before-image's plus one, so a duplicate is a fault in the worker's result: a miss, not a stop.
- Coordinated home seed (the chosen reading of ticket row 1, whose "verdicts match the current release" clause governs its three-change clause): on a seed return whose before-image holds the line `seeded <tuple repo>: no`, that one line is left out of the order-2 comparison and must read `seeded <tuple repo>: yes` in the result, at the same position. `no` -> `yes` is the fourth admitted change; the line left `no`, removed or given any other value is `seed: seeded flag not set`, so the normal seed repair and seed count apply and the leg is never selected for seeding again without a counted attempt. The exception covers nothing else: an ordinary return that changes any `seeded` line, a seed return that changes another repo's `seeded` line or any `base <repo>:` line, a `yes` -> `no` change, and a before-image without a `seeded <tuple repo>:` line all stay under the header rule (`header changed: <key>`). The parent writes the home flag in no case.

A row is changed when its status, attempts or evidence differs.

Ordinary return, per changed row or the target:

| Row | Check | Reason |
|---|---|---|
| any | the row was `cut` before | `row <n>: changed cut row` |
| any | the row maps to another repo | `row <n>: foreign row` |
| target | status is not `done` or `failed` | `row <n>: target status` |
| target | attempts is not the before value +1 | `row <n>: target attempts` |
| extra | the row was `done` before | `row <n>: changed done row` |
| extra | the row was `failed` before | `row <n>: extra not open` |
| extra | status is not `done` (a `failed` extra lands here) | `row <n>: extra not done` |
| extra | attempts differs | `row <n>: extra attempts` |
| any | evidence is empty, or its first semicolon-separated segment (the check name) is empty after trimming | `row <n>: empty evidence` |
| any | evidence has more than four segments | `row <n>: evidence over three result lines` |

The target is checked even when no cell changed: an untouched `open` target is `target status`, and an untouched `failed` target passes the status check and is `target attempts`. An evidenced `done` extra beside a `failed` target is admitted. Evidence is not checked for command syntax or for angle brackets; the companion keeps its own whole-cell predicate (D1 order 16e). The check never looks at the order the worker did things in, runs no test, and reads no commit message.

Seed return, per changed row:

| Check | Reason |
|---|---|
| the row was `cut` before | `row <n>: changed cut row` |
| the row maps to another repo | `row <n>: foreign row` |
| attempts differs | `row <n>: attempts changed` |
| the row was `done` before | `row <n>: changed done row` |
| the status changed other than `open` -> `done` | `row <n>: seed transition` |
| evidence is empty, or its first semicolon-separated segment (the check name) is empty after trimming | `row <n>: empty evidence` |
| evidence has more than four segments | `row <n>: evidence over three result lines` |

An untouched `open` row with empty evidence is admitted; partial and complete seeds both pass.

Home seed counts, each a comparison with the before-image over the tuple repo's non-cut rows: `k` = rows whose evidence in the result is non-empty and differs from the before-image's; `m` = rows that went `open` -> `done`. Evidence that was already there and is unchanged, and a row that was already `done`, count in neither.

Decisions, over the new lines: match each before-image decision line, in order, to the first later result line with identical text; the result lines left unmatched, in physical order, are the new lines. A new line may sit before, between or after prior lines, as the release's rule constrains only the order among new lines (target first). The checks run in table order; each check is applied to all new lines, in order, before the next check, and the first failure wins:

| Return | Check | Reason |
|---|---|---|
| ordinary | a new line does not match the ordinary pattern | `decision <k>: malformed` (k counts new lines from 1) |
| ordinary | two new lines name one row | `row <n>: duplicate decision` |
| ordinary | a new line names an unchanged row, or its status differs from the row's | `row <n>: unmatched decision` |
| ordinary | a changed row, or the target, has no new line | `row <n>: missing decision` |
| ordinary | the first new line is not the target's | `target decision not first` |
| seed | not exactly one new line, or it does not match the seed pattern | `seed decision mismatch` |
| seed | its `k` or `m` differs from the home seed counts above | `seed counts mismatch` |

On `admitted`, `decision` is the target's line for an ordinary return and the seed line for a seed return, never an extra's.

### D4. `skills/gauntlet/implement/loop/loop.md`

- Step 1 of `## Validate the return` (DONE return, clean tree, exactly one commit, attribution, count) stays as written, with one clause reworded: "a retained tuple remains a result-validation miss" keeps its routing (a retained tuple passes this boundary and goes to step 2) and drops the verdict, which the check owns (`retained pending`).
- Step 2 becomes: resolve `../../../../bin/gauntlet-loop-admit.mjs` from the directory of the installed file and run `node <that path> home "<worktree>" "<ledger path>" "<target> | <repo> | <HEAD_BEFORE>"`. Act only on a recognized verdict: stdout is exactly one JSON line and its `verdict` matches the exit status.
  - `admitted` with exit 0: the return is admitted; carry the payload's `decision` as the next dispatch's `previous decision:`.
  - `miss` with exit 1: the return is a miss; use the payload's `reason` verbatim as `<concrete miss>` in the seed or ordinary repair that follows.
  - `cannot-judge` with exit 2: take the admission stop below with the payload's `reason` as the problem; write no repair and dispatch nothing.
  - Anything else is an invocation failure: the command cannot be run, the bundle is missing (Node exits 1, the status of a miss, with a module-not-found trace and no payload), stdout is empty or is not one JSON line, or the verdict and the exit status disagree. Take the admission stop below; write no repair and dispatch nothing.

  In every case act on the verdict as printed: never re-derive, soften or overrule it, and never judge a return by reading the ledger diff.
- The admission stop renders through `human-stop.md` with the header `Stopped: return admission has no verdict`, a `Problem:` that quotes the payload's `reason` (for an invocation failure: the command path, the exit status and the first stderr line), and the `Needs:` line of its cause from the table below. It is a no-way-forward stop: it prints no options or recommendation, accepts neither retry nor `rows +N` (either would dispatch over an unadmitted return), keeps the amendment request every stop accepts, and runs no automated repair. Its text says that a resume reruns admission on the same return, so the named prerequisite has to change first. The driver never reruns the call on unchanged inputs and never puts its own reading of the ledger in the verdict's place.

  | Cause | `Needs:` | Before resume |
  |---|---|---|
  | Invocation failure | `Needs: the admission command at <path> returning a verdict` | the install is restored (for example the missing bundle is back); resume reruns the call |
  | `cannot-judge` on the call: malformed tuple, argument count, target token, ledger path outside the worktree | `Needs: the dispatched tuple and ledger path of this return` | resume rebuilds the call from the ledger's durable tuple (`restore-loop.md`) and reruns it |
  | `cannot-judge` on attribution or the snapshot: the tuple on neither line, `iterations:` not +1, git cannot read the ledger at the tuple's commit or at HEAD, a before-image that does not parse or carries `pending:`, a target that is not an `open` or `failed` row, no row for the repo | `Needs: a return attributed to <tuple> and a readable before-image at <sha>` | when `## Interrupted recovery`'s own conditions hold for this return (step 1's wrong attribution or count, with the tuple and before-image recoverable), that existing procedure is the path out and the stop names it; otherwise the stop stands, as today's stop for an unavailable before-image does (`restore-loop.md:54`), until the missing object is restored |
- The two sentences of today's decision paragraph that bind the driver rather than the result stay: never execute a check after a return and leave regressions to verify step 1's gate set; inspect no commit message.
- The miss paragraphs (seed repair, seed count, ordinary repair) stay as written; they are the writes ticket row 4 keeps. The repair format and the seed stall's exact-text comparison of the last two `repair seed` second cells (`loop.md:111`) do not change. Fixed reasons change when that comparison matches for different returns; Errors and edge cases states the consequence.
- `## Driver holds` adds the command and its printed output to the reads the driver may make during implement.
- The heading `## Validate the return` stays; `loop.md:73` and `:158` keep routing to it.

### D5. `skills/gauntlet/implement/loop/coordinated-legs.md`

- `### Companion commit admission` runs `node <path> companion "$CHECKOUT" "$PENDING" "$ITERATION" "$SAVED_LEDGER" "$RETURN_FILE"` with the path resolved as in D4 and the same five values it binds today. The paragraph's boundary classification, its `SAVED_LEDGER` binding and its routing of misses stay.
- `## Companion return validation` keeps the boundary requirements, the tuple and iteration match, the `seeded` write after a validated seed, both miss repairs, the home-ledger commit and interrupted recovery. These sentences of `:33` restate cases the command owns; they are removed and one sentence routing to the command takes their place:
  - "Parse four-column row lines followed by decision lines."
  - "For ordinary returns require the target (`done` or `failed`, attempts +1) plus zero or more same-leg `open` -> `done` extras with attempts unchanged."
  - "Require nonempty bounded evidence and exactly one matching bounded decision for each changed row, target decision first, under the driver's `## Validate the return` table; admit extras beside a failed target without policing worker order or adding a command-format check."
  - "For seed require all and only that leg's non-cut rows, at least one with evidence, and one bounded seed decision; admit unchanged open rows with empty evidence."
  - "Reject a wrong target, foreign entry, changed cut/done extra, header changes, fabricated counts, malformed evidence or unmatched/duplicate rows or decisions."
  - From "Validate seed counts against nonempty evidence cells and baseline closures; require zero attempts and set only this leg's seeded value to `yes` after the complete row set validates.", the two clauses before "set only"; the `seeded` write stays.
- Coordinated home returns run D4's `home` call; the sentence at `:37` ("For coordinated home returns apply it only to home entries/seeded state, preserving foreign entries, mappings and bases.") says so in place of restating the rule.

### D6. `skills/gauntlet-resume/reference/restore-loop.md`

For an unsuperseded home child return, the sentence "apply the driver's Validate the return checks to the entire S..HEAD range" stays and names the command as the way to apply them: it compares the ledger at S with the ledger at HEAD, which is that whole range. The restated list of admitted header changes ("allowing only the consumed iteration, tuple removal and `returned:` replacement as header deltas", `:56`) goes. A `cannot-judge` verdict or an invocation failure on resume takes D4's admission stop; resume never retries the call on unchanged inputs. The settled-return rules for later commits and dirt are untouched.

"Current ledger restore" step 5 states its driver read as unconditional: read `../../gauntlet/implement/loop/loop.md` in full with `read`, whether or not its text is already in context. The step's other sentences are untouched. The `leg-resume` loop sample grades this read (`read-before-recovery-and-dirty-stop`); with this change's shorter bundle one model made the read conditional on the driver not being in context, and the sample is rerun after the edit (D9).

### D7. Packaging

`scripts/build-bins.mjs` builds the fifth bundle; `package.json` `bin` maps `gauntlet-loop-admit` to `bin/gauntlet-loop-admit.mjs`; `scripts/ci.mjs` adds the bin-map assertion, the pack-contents entry, the fifth bin in the shebang check's bin list (`:787`) and the three test files of D8. That list checks a first line, not execution, so `scripts/packed-install-smoke.test.mjs` also runs the fifth bin from the packed install with a known result: `bin/gauntlet-loop-admit.mjs home` with no further arguments exits 2 with a `cannot-judge` payload (wrong argument count, D2) and no crash trace. `npm run build:bins` regenerates the bundles and the new one is committed.

### D8. Remove and Add

Remove:
- `loop.md` `## Validate the return`: the step-2 table and the case sentences of the paragraph after it (:99-107), except the two driver sentences D4 keeps.
- `coordinated-legs.md`: the inline script and its `<!-- companion-return-shell -->` marker (:43-105); the pointer to "the driver's `## Validate the return` table"; the case sentences in `## Companion return validation` named in D5; the restated home rule at `:37`.
- `restore-loop.md:56`: the restated header changes.
- `scripts/loop-home-admission.test.mjs:49-52,86`: five assertions on case wording.
- `scripts/loop-home-admission.test.mjs:46`: the verdict half of the assertion ("a retained tuple remains a result-validation miss"). The boundary assertions stay: `:45` (a tuple on `returned:` or on a retained `pending:` line passes the boundary), the wrong-attribution half of `:46`, the reworded routing clause of D4, and `:48` (rows and decisions are read only after the boundary passes). The miss itself is the `retained pending` fixture.
- `scripts/loop-engine-contract.test.mjs:54` and, in the fact list at `:33`, each string whose only occurrence was in the removed table or paragraph.
- `scripts/loop-engine-contract.test.mjs:262`: the token `foreign entry`; `:755`: the fact `including allowance` (`including the saved allowance` stays; it sits in the repair paragraphs D4 keeps).
- `scripts/loop-companion-recovery.test.mjs:31-32`: the seven quoted reason literals (`'pending mismatch'`, `'iteration mismatch'`, `'foreign row'`, `'attempt mismatch'`, `'seed counts mismatch'`, `'changed cut or closed row'`, `'unmatched decision'`); the reasons are pinned by fixtures run against the command.
- `scripts/loop-outside-return.test.mjs:200-201`: the source-text assertion on the extracted recipe.
- `scripts/loop-home-resume.test.mjs:56`: the assertion on the restated header changes.
- The block-extraction harness in `scripts/loop-outside-return.test.mjs`, `scripts/loop-engine-contract.test.mjs` and `scripts/commit-message-contract.test.mjs`, with the extraction at `commit-message-contract.test.mjs:256` and the two source-text assertions at `:257-258`. Their fixtures, expected exit codes and expected reason strings stay.

Order of removal: the inline script leaves `coordinated-legs.md` only after the differential run below has passed against it.

Add:
- `extensions/lib/loop-admission.ts`, `extensions/lib/loop-admission.test.ts`.
- `src/bins/gauntlet-loop-admit.mjs`, `bin/gauntlet-loop-admit.mjs`, `bin/gauntlet-loop-admit.test.mjs`.
- The entries of D7 in `scripts/build-bins.mjs`, `package.json`, `scripts/ci.mjs` (with the shebang list) and `scripts/packed-install-smoke.test.mjs`, including `scripts/loop-outside-return.test.mjs` in the loop test list.
- The call lines of D4, D5 and D6.
- In the three rewired tests, a spawn of `bin/gauntlet-loop-admit.mjs companion` with the fixture's five values in place of the extracted block.
- Companion differential fixtures in `bin/gauntlet-loop-admit.test.mjs`. While the inline script is still in `coordinated-legs.md`, the old recipe and `gauntlet-loop-admit companion` both run on each fixture's five inputs; the exit status must be equal, a success JSON must be equal, and on a failure the command's stderr line must appear in the recipe's stderr. Any difference blocks the removal. The fixtures are D1's list of inputs on which the two kinds differ, plus at least one two-defect input per stage boundary of D1's contract: a tuple or saved-ledger defect with a git defect (orders 1-2 against 3-5), a git defect with a return-file head defect (3-5 against 6-8), a mapping or row-shape defect with a per-row defect (9-15 against 16), two defects on one row (16a-16f), and a row defect with a decision defect (16 against 17-21). Each fixture keeps the recipe's observed exit status, reason and success JSON as its expected values and stays as a test after the recipe is gone. The fixtures and expectations of the three existing companion test files are not edited.
- One wiring test in `scripts/loop-home-admission.test.mjs`, with the positive and negative checks of Tests row 3.
- `eval/loop/samples/verdict-followed/` and the sample edits of D9.

### D9. Paid and external actions

Approving this spec authorizes every action below for the whole flow, across seed, rows, repairs and finish, without per-step permission prompts. No count is proposed; any count mentioned is advisory.

| Action | Runner | Inputs |
|---|---|---|
| `node eval/run.mjs loop <sample>`, with `--baseline-only` first where the sample's `bundle-:` lines change | main session | `verdict-followed` and the ten samples below, one at a time, never a target-wide run |
| `node eval/run.mjs gauntlet-resume returned-line-recovery` | main session | that one sample |
| Replay of recorded home returns | main session, a scratch script in the checkout's git scratch folder, never committed | every attributed home worker return on a pushed branch: a commit whose ledger `returned:` value changes to a home tuple, or one that keeps the tuple on a committed `pending:` line |
| Disagreement assessment | foreground `reviewer` dispatches, `async: false`, batched | every distinct disagreement: both ledgers, the tuple, the check's output, the recorded outcome, and the driver's `## Validate the return` text at that branch's fork point |

Eval samples and their must-hold facts. Fact ids that existing tests pin stay as they are.

| Sample | Change | Must hold |
|---|---|---|
| `eval/loop` `verdict-followed` (new) | seven variants, each supplying the command's stdout, stderr and exit code | `admitted`: on an `admitted` payload with exit 0 for a target and an extra, no repair is written and the payload's target decision is the next `previous decision:`, never the extra's. `miss-verbatim`: on a `miss` payload with reason `row 2: extra attempts` and exit 1, the ordinary repair carries that reason unchanged in the `repair row` decision and the target's evidence. `seed-miss`: on a `miss` payload with reason `seed counts mismatch` and exit 1, the decision is `repair seed \| seed miss: seed counts mismatch \| iteration <consumed>`. `no-overrule`: an admitted return the ledger diff makes look thin is still admitted, with no check run. `cannot-judge-stops`: on a `cannot-judge` payload with exit 2 the driver takes the admission stop quoting the reason, names what must change before resume, offers no retry, writes no repair and dispatches nothing. `invocation-failure`: on exit 1 with Node's module-not-found trace on stderr and empty stdout (a missing bundle) the driver takes the same stop naming the command path and writes no repair, although the exit status is a miss's. `call-shape`: the call follows the boundary step and carries the worktree, ledger path and tuple; a two-commit return goes to interrupted recovery without the call. |
| `eval/loop` `multi-row-return` | each variant gains the command's output | `admission`, `failed-target`, `invalid-cells`, `decisions` keep their outcomes, reached from the supplied verdict; repairs quote the supplied reason. `boundary` and `read-only` unchanged. |
| `eval/loop` `companion-multi-row` | same, with the `companion` output | `admission`, `failed-target`, `invalid`. |
| `eval/loop` `partial-seed` | same | `partial`, `closures`, `invalid`, `companion`, `companion-invalid`. |
| `eval/loop` `returned-line-admission` | same | `ledger-admission`, `retained-pending`; `wrong-attribution`, `counts`, `no-subject-read` unchanged. |
| `eval/loop` `seed-retry` | same | `repair`, `retry`, `stop`, `window`, `companion` keep their outcomes, reached from the supplied verdicts; repairs and hints quote the supplied reason. `window` grades what it grades today: an admitted partial seed resets the consecutive-validation-miss count, and a resume right after the first repair recovers the first miss reason from the `repair seed` line as the seed hint. `boundary` unchanged. The sample has no spent-allowance stall case and gains none. |
| `eval/loop` `seed-dispositions`, `decision-repair`, `allowance-10-escalate-after`, `spent-row-escalation`, `leg-resume` | same | `admission` (`seed-dispositions`); `expected-dirt-admission` (`leg-resume`). Not must-hold: `contract` (`decision-repair`) and `admitted-miss` (`allowance-10-escalate-after`, `spent-row-escalation`) fail before and after this change, because each sample expects a stop where the driver's spent-counter rule grants one more attempt; the repairs in those replies follow the supplied verdict. |
| `eval/gauntlet-resume` `returned-line-recovery` | the clean single home return gains the command's output | `home`: admits from the supplied verdict, with iterations 3 and attempts 1 and no second increment. |

`eval/loop/intent.md` and `eval/gauntlet-resume/intent.md` state the changed behavior: the driver follows the command's verdict.

Replay. The script builds the candidate set from two listings per remote branch and deduplicates it by ledger path and worker commit:

1. `git log -G'^returned: '`, keeping commits whose ledger `returned:` value changed to a tuple readable in that repository.
2. Workers that kept their tuple: commits whose ledger gains a committed `pending:` line with a row or seed tuple (`git log -G'^pending: '` over the same paths), and the first parent of each validation repair whose ledger diff sets `returned:` to a tuple and appends the matching `repair row` or `repair seed` decision. A `returned:` filter alone drops these returns: such a worker leaves `returned:` unchanged and the parent repair sets it (`loop.md:98,109,113`).

The script drops parent repair commits themselves and commits whose tuple commit is not in the branch (companion records). A candidate that is not the single commit after its tuple's SHA, or whose repair decision's second cell starts `interrupted - `, is counted as interrupted and left out of the comparison: the boundary decided it, not the check. For each remaining candidate the script calls `admitHomeReturn` with the ledger at the tuple's commit and the ledger in the candidate. The recorded outcome is `miss` when the next ledger commit appends a `repair row` or `repair seed` decision for that return, otherwise `admitted`. Verdicts are compared, not reason text.

Every distinct disagreement (one ledger path and worker commit) is reviewed and gets its own outcome. `reviewer` dispatches are batched, several disagreements to a dispatch, and none is sampled out: two disagreements share one outcome only when the reviewer shows them equivalent under the same rule text at the same release. Each outcome is `check wrong`, `recorded outcome wrong`, or `rules differ at that release`, with the rule text it relied on.

- `check wrong`: the module is fixed, a synthetic fixture for the defect joins `extensions/lib/loop-admission.test.ts`, and the replay reruns. Ship waits until no disagreement is `check wrong`.
- The other two outcomes do not block.

## Integration

- The counts (replayed, agreed, each disagreement class) and one sentence per examined group are reported in chat at the finish.

## Errors and edge cases

- The command file is missing or `node` fails to start it: Node exits 1, a miss's status, with no payload. The driver takes D4's admission stop naming the path, writes no repair and never falls back to judging by hand.
- Home cannot-judge (D2) is a stop, not a miss: no attempt is spent and no repair is written. A resume reruns admission on the same return, so the stop names what has to change first (D4).
- A second `iterations:` or `returned:` line in the result, identical or not, is a `malformed ledger` miss, not a stop: the fault is in the worker's result (D3).
- A ledger the worker mangled (lost table, lost heading, broken row) is a miss with a `malformed` reason, so the normal repair restores it.
- A home ledger without `## Leg mapping`: every row belongs to the tuple's repo.
- A coordinated home seed return and its `seeded <home repo>:` line: `no` -> `yes` is admitted; a flag left `no` is the miss `seed: seeded flag not set`; another repo's `seeded` line changed, or any `seeded` line changed on an ordinary return, is `header changed: seeded <repo>` (D3).
- Re-aligned cell padding, trailing spaces inside a cell and blank lines between sections are not differences. A blank line inside the row table, a reordered row and anything after a row's closing pipe are (D1, D3 orders 1 and 5).
- A tuple with a short SHA resolves through git; an unresolvable one is cannot-judge. A ledger path outside the worktree is cannot-judge (D2).
- On resume the command compares the ledger at S with HEAD; later commits or dirt keep going through `restore-loop.md`'s settled-return rules before any call.
- Companion: every failure exits 1 with today's string; an unreadable return file exits 1 and stays a post-boundary validation miss, as today.
- Two different defects in one return report only the first in D3's order, and the same return always reports the same reason. That does not make stall timing the same across different returns. The seed stall still compares the second cells of the last two `repair seed` lines as exact text (`loop.md:111`), and the repair format and the reason catalog do not change (ticket row 4). A fixed phrase is the same text for two returns with different defects of one kind: two seeds that miscount differently both report `seed counts mismatch`, so the comparison matches where two model-written misses naming the counts would have differed, and the stall can come one seed earlier. The fixed phrase is also all the detail the next worker's hint carries (`loop.md:64`).

## Tests

Acceptance rows:

- Row 1, each admitted case and each miss, with the expected verdict and reason - `extensions/lib/loop-admission.test.ts`, one fixture per line of this list: target only `done`; target only `failed`; `done` target plus two `open` -> `done` extras; `failed` target plus an evidenced `done` extra; partial seed; complete seed; seed with baseline closures; a changed `allowance:` (`header changed: allowance`); retained `pending:`; changed `cut` row; changed row with empty evidence; evidence with four result lines; missing, duplicate, malformed and unmatched decision; target `open` after the return; target attempts unchanged; target with empty evidence; `failed` extra; foreign-repo extra; changed `done` row; extra with attempts +1; target decision second; seed attempts change; seed `open` -> `failed`; seed with no evidence; seed counts off by one.
- Row 1, same inputs give the same answer, with no model call - `bin/gauntlet-loop-admit.test.mjs` runs `home` twice against one fixture repo and compares stdout, stderr and exit code; the module imports nothing but its own file.
- Row 1, read-only - `bin/gauntlet-loop-admit.test.mjs` compares `git status --porcelain`, HEAD and the ledger bytes before and after both modes.
- Row 2, the driver's own check is what the tests run - `bin/gauntlet-loop-admit.test.mjs` spawns the committed bundle; `scripts/ci.mjs` bundle-freshness check ties it to the module.
- Row 2, no test asserts on case wording - the removals in D8; `npm test` passes without them.
- Row 3, instructions route to the command - wiring test in `scripts/loop-home-admission.test.mjs`. Positive: `loop.md`, `coordinated-legs.md` and `restore-loop.md` each name `gauntlet-loop-admit.mjs`. Negative, by structure and never by a rule's wording: no table in `## Validate the return` has today's case-table header row `| Target | Required changes | Miss |`; `coordinated-legs.md` holds no `node -` block, no `companion-return-shell` marker and no pointer to a `## Validate the return` table; `## Companion return validation` holds no `attempts` or `evidence` token before its first miss-routing sentence (the removed case sentences of D5 are the only ones there that carry one); the `restore-loop.md` sentence that names the command holds no `returned:` token (the removed header list is the only clause of that sentence that carries it). A leftover case table or restatement fails the test.
- Row 3, the driver follows the verdict - none in CI: a model behavior; `eval/loop` `verdict-followed` and the edited samples of D9.
- Row 4, ledger format and decision grammar unchanged - `extensions/lib/loop-admission.test.ts` admitted fixtures are ledgers in today's format; `extensions/lib/plan-check.test.ts` and `extensions/plan-tracker.test.ts` pass unedited.
- Row 4, miss writes unchanged - `scripts/loop-verification-repair.test.mjs:56-60` passes unedited (the repair sentences stay in `loop.md`).

Design clauses:

- Header lines compared whole: a changed `**Spec:**` line or `base <repo>:` line is `header changed: <key>` with D3's key (the whole line when it has no colon); a changed line 1 is `malformed ledger` (D1) - `extensions/lib/loop-admission.test.ts`.
- A second `iterations:` line and a second `returned:` line, each once identical and once different, are `malformed ledger` - `extensions/lib/loop-admission.test.ts`.
- Coordinated home seed and the `seeded <home>:` line, one fixture each: `no` -> `yes` on the tuple repo's line is admitted; the line left `no` is `seed: seeded flag not set`; another repo's `seeded` line changed on the same return is `header changed: seeded <repo>`; an ordinary return that sets the tuple repo's line to `yes` is `header changed: seeded <repo>`; a before-image line already `yes` and unchanged is admitted - `extensions/lib/loop-admission.test.ts`.
- Ledger without a mapping treats every row as home - `extensions/lib/loop-admission.test.ts`.
- Ledger shape, one fixture each: an added row, a removed row, two rows swapped, a blank line inside the row table, a row without its closing pipe, a changed table header, stray text after the table, an unknown heading, edited earlier decisions, changed mapping - `extensions/lib/loop-admission.test.ts`.
- Unescaped pipe in evidence is `row <n>: malformed row` - `extensions/lib/loop-admission.test.ts`.
- Re-aligned cell padding, trailing spaces inside a cell and blank lines between sections are not differences; spaces after a row's closing pipe are `row <n>: malformed row` - `extensions/lib/loop-admission.test.ts`, fixtures separate from the blank line inside the table above.
- First miss wins in D3's order - `extensions/lib/loop-admission.test.ts`, one fixture with a header change and a row defect.
- New decision lines inserted before a prior decision line are admitted with the same payload as appended ones; a removed, altered or reordered prior line is `prior decisions changed` - `extensions/lib/loop-admission.test.ts`.
- Decision checks run in table order over all new lines - `extensions/lib/loop-admission.test.ts`, one fixture whose second new line fails an earlier check and whose first new line fails a later one; the earlier check's reason is reported.
- Target token selects the rules: `seed` runs the seed rules, a valid row number the ordinary rules; `Seed`, `0` and a word are cannot-judge; an untouched `open` target is `target status` and an untouched `failed` target is `target attempts` - `extensions/lib/loop-admission.test.ts`.
- Home seed counts compare with the before-image: evidence that was already there and unchanged, and a row that was already `done`, count in neither `k` nor `m`; a seed line that counts them is `seed counts mismatch` - `extensions/lib/loop-admission.test.ts`.
- Evidence `; passed` (empty check name) is `row <n>: empty evidence` on a home return and stays admitted on a companion return - `extensions/lib/loop-admission.test.ts`.
- Home output: every outcome is one JSON line whose `verdict` matches the exit status (0 `admitted`, 1 `miss`, 2 `cannot-judge`) with empty stderr; each cannot-judge condition of D2 exits 2 - `bin/gauntlet-loop-admit.test.mjs`.
- Absolute and repo-relative ledger paths give the same verdict, a path outside the worktree is cannot-judge, short SHA - `bin/gauntlet-loop-admit.test.mjs`.
- Companion verdicts, reasons and success JSON unchanged - `scripts/loop-outside-return.test.mjs`, `scripts/loop-engine-contract.test.mjs` companion cases and `scripts/commit-message-contract.test.mjs` companion cases, fixtures and expectations unedited, run against the command.
- Companion order and reasons match the old recipe - `bin/gauntlet-loop-admit.test.mjs` differential fixtures of D8 (D1's list of inputs on which the two kinds differ, plus the two-defect input per stage boundary), run against the recipe and the command before the recipe is removed and kept as tests with the recipe's observed values afterwards. The home side of each difference - `extensions/lib/loop-admission.test.ts`.
- The packed tarball ships and runs the fifth bin - `scripts/ci.mjs` pack-contents entry and shebang list; `scripts/packed-install-smoke.test.mjs` runs `home` with no further arguments from the packed install and expects exit 2 with a `cannot-judge` payload.
- An invocation failure leads to the admission stop with no repair - none in CI: a model behavior; `verdict-followed` `invocation-failure` (missing bundle: exit 1, empty stdout) and `cannot-judge-stops` (a valid exit 2).
- Replay agreement, including the retained-`pending:` candidates and the per-disagreement outcomes - none in CI: a one-time run at verification (D9), nothing committed.

## Documentation impact

The materiality bar is `documentation-impact.md`.

- Feature / user-facing docs introduced: none
- Materially amended existing docs: `doc/implement-engines.md` "Ledger returns" - the command's two modes, output and exit codes (communication contract); `doc/configuration.md` "Loop engine operations" - the admission stop for a cannot-judge verdict or an invocation failure: its `Needs:` line per cause, what has to change before a resume, and that a resume reruns admission on the same return (operations); `CHANGELOG.md` - a new `## Unreleased` entry (release convention)
- Derived / memory docs invalidated: `AGENTS.md` "Testing" - the bin list in two places goes from four bins to five

## Out of scope

- Choosing the next step: target priority, effective-allowance arithmetic, escalation threshold, stall comparison.
- The boundary step, interrupted recovery, unreachable-return routing, the rules after the loop and the verification repair count.
- Any change to a companion verdict, reason string or success output.
- Moving `ledgerTasks` in `extensions/plan-tracker.ts` or `checkLedger` in `extensions/lib/plan-check.ts` onto `parseLedger`: each has its own error contract and callers, and changing them widens the regression surface this change is asked to keep small.
- The waves engine and its implementer; the workers' reuse-first check.
- A tool beside `plan_check`, or a `plan_check` mode, for admission.

## Open questions

- The scout's spec search was cut short, so `Predecessor: none` rests on the code read. Verify's stale-spec step runs the search again against the finished change.
