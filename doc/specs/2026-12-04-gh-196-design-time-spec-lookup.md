# Design-time lookup by code names: one index search nominates, reads passages within a limit, and serves every caller

**Goal:** At the start of a run the scout passes the code names of the request to the one search the index keeps, the index nominates every spec and document whose body names them and prints the matching passages within a character limit, and the designing session gets one entry per relevant spec instead of spec text; the values of that procedure are fixed by an experiment on real session cases before anything else ships.
**Amend-grant:** every later spec amendment in this flow (corrected facts, paths, verification lines, and scope, acceptance-criteria, or public-contract edits alike) applies without asking; only a redraw (changed problem statement, component added, removed, or re-bounded) still stops for you, and the grant never stands in for a spec approval.
**Engine:** loop
**Ticket:** #196
**Predecessor:** doc/specs/2026-09-26-gh-53-spec-index-confidence-state.md, Components 1 and 2 (confidence cutoff, state-aware sort, scout template)
**Predecessor:** doc/specs/2026-09-17-gh-34-spec-search-index.md, the `--query` invocation, its output columns and Component 2
**Predecessor:** doc/specs/2026-09-26-gh-54-docs-corpus-index.md, Component 1 ranking and Component 3; docs discovery and the overrides key stay
**Predecessor:** doc/specs/2026-09-24-gh-52-scout-predecessor-anchors.md, the producer: the `files` cell moves to the read output
**Predecessor:** doc/specs/2026-09-27-spec-index-small-corpus-note.md, fully
**Predecessor:** doc/specs/2026-12-03-gh-197-mark-stale-specs-in-verify.md, the specs-only restriction on phrase mode

## Problem

Every run starts with a scout that looks up earlier specs and project documentation. Today it turns the request into 5-15 keywords, runs `gauntlet-spec-index --query ... --limit 10` once per corpus, and opens at most five whole specs. The keyword query keeps a row only when two rare query terms hit the title or goal line (title or headings for documentation), so a spec that names the touched code only in its body is never returned. The ticket reports the result from one consumer repository with 555 specs: 24 of 71 design-start lookups returned nothing, and on one feature removal that made 78 earlier specs stale the lookup returned 2 of them.

Verify's stale-spec check (#197, shipped) already searches spec bodies by exact names through the same index (`--phrase`), with a read-only judge. The index stores every body but no passage boundaries and no partial-mark scopes, and its phrase search covers specs only.

The requester's instructions for this run, in order: base the work on #197's groundwork, mix a model with a mechanical index search, measure on the real specs of two consumer repositories (consumer A is the first the requester named, consumer B the second); make recall the goal because the context build "often miss some important prev decisions context"; use "single search method for all places where searching is used"; and open the implementation with an experiment that tunes "both llm and procedural search to increase recall without causing too much precision drop", selecting the best of a few approaches on real session cases from those two repositories.

Framing: kept - the scout's framing line named no alternative; it agrees with the ticket that #197 supplies body phrase nomination and that the missing parts are name picking, passage locators and a bounded handoff.

### Claims checked

| Claim | Source | Lookup | Result |
|---|---|---|---|
| #197's groundwork is shipped | requester | merge commit `7a9f81fb5` is an ancestor of this branch; `--phrase`, `--named`, `--full-mark`, `--exclude`, `--prepare`, `--prepared` in `src/bins/gauntlet-spec-index.mjs`; `agents/stale-spec-judge.md`; `skills/gauntlet/stale-specs.md` | held |
| The current procedure is low on recall | requester, ticket | replay on 190 recent specs of the two consumer repositories | held: today's query nominated 28% (A) and 39% (B) of the earlier specs each sample cites |
| The row limit causes the low recall | implied by the ticket's "no fixed cap of five" | same replay at `--limit 5`, `10`, `500` | corrected: 26/28/28% (A) and 38/39/40% (B); the title-or-goal rule drops the rows. The five-spec cap limits what is read, not what is nominated |
| The index stores bodies but no section data | scout | schema 3 columns and phrase output in `src/bins/gauntlet-spec-index.mjs` | held |
| A second lookup still runs after the spec is written | ticket, before its repair | `rg` over `skills/gauntlet/` on this branch: no second pass | corrected: #197 removed it; one lookup remains. `Predecessor:` lines now feed verify's stale-spec check |
| The scout falls back to a directory listing when the index fails | `skills/gauntlet/brainstorm/gatherer.md` | read | held; it contradicts acceptance row 2, so Design replaces it with an unavailable line |
| The documentation lookup must keep returning the same rows | ticket row 7, before its repair | replay against the documents recent specs later listed under Documentation impact | corrected: the keyword query found 36% (A) and 3% (B), no rows on 25 of 31 requests in B; the requester chose ticket repair, and the repaired ticket carries rows 8 and 9 |
| 209 and 296 sessions contain a context draft | this session | re-count keyed on each session's first write to a spec folder | corrected: that count matched a marker string every session loading the skill carries. 123 sessions (55 A, 68 B) wrote a spec that is tracked at the repository's HEAD; 111 of them start from free text |
| A model's entries are relevant | implied by acceptance row 4 | none before approval | not checked: the experiment in Design measures it |

Implicit dependencies: Node SQLite with FTS5 - probed on Node v26.13.1 - found. Passage boundaries and partial-mark scopes in index output - schema and phrase output read - not found; Design adds them. Private case list for a real-repository replay - `eval/stale-spec-judge/replay/cases.json` - not found, by design; committed evidence uses synthetic specs and anonymized counts. Both consumer checkouts and their session stores - read-only reads - found. Model credentials for paid runs - not checkable before approval.

### Measurements (this session, 2026-12-04; scratch copies outside the repository, nothing written to either consumer)

Corpora: A 554 specs in 7 folders, median 22 KB; B 714 specs in one folder, median 14 KB. Nearly every superseded mark is partial: A 187 marked specs with 0 `fully`, B 162 with 3.

Nomination, 190 samples (specs dated 2026-11-01 or later; reference set = earlier specs each cites plus specs whose mark names it). The name rows used names from the finished spec, which a design-start lookup does not have, so they are an upper bound:

| Strategy | A | B | Nominations per lookup, median |
|---|---|---|---|
| Today's `--query`, `--limit 10` | 28% | 39% | A 2, B 3 |
| Code names, none set aside | 96% | 92% | A 191, B 241 |
| Code names, a name over 5% of specs dropped | 85% | 94% | A 44, B 48 |

Eight requests replayed with a live scout picking names (28 reference specs):

| Step | Reference specs |
|---|---|
| Today's query nominated | 8 |
| Scout-picked names nominated, scout free to drop broad names | 21 |
| Every name kept, names matching more than a quarter of the specs set aside | 26 (507 specs nominated over the eight lookups) |
| Read at 100,000 characters, whole `##` sections | 19 |
| Read at 100,000 characters, smallest headed block | 22 |
| Read at 100,000 characters, matching passages, documents in the shipped phrase rank | 25 (21 at 50,000; 26 at 200,000) |
| Same, documents ordered by rarity of the names matched | 23 |

Five of the seven specs the first scouts missed were reachable only through a name the scout had dropped as too broad. Following one citation hop from read text added none of the seven and up to 241 nominations. Single `##` sections reach 91 KB, so a section is too coarse a read unit. At 100,000 characters the not-read list is 0 to 19.9 KB per lookup.

Documentation lookup, against documents recent specs later listed under Documentation impact (A 240 documents over 66 specs, B 89 over 31): today's query found 36% (A) and 3% (B); code names with a quarter set-aside nominated 85% and 82%.

Limits: the eight requests were stood in by finished-spec openings; the read unit and read order were chosen on those eight with one name-picking instruction, under a quarter set-aside that Design does not keep (see The search); no entry was judged, so precision at the handoff is unmeasured. The experiment in Design removes all three limits.

## Acceptance criteria

Ticket #196, Acceptance Criteria, rows verbatim:

- [ ] At the start of a run, a spec whose body names code the request touches - for example a class, table, setting or file that the request names or the run's first read of the code finds - is nominated even when its title and goal line share no word with the request. Fixture: a request in plain words about a feature whose code defines one class; twelve specs under unrelated titles name that class in their bodies, beside specs that share only ordinary words with the request; the twelve are nominated and none of the others.
  in-scope
- [ ] Nomination is a query over the spec search index, bodies included: apart from the index's own refresh, no spec file is opened before it is nominated.
  in-scope
- [ ] Of a nominated spec, the lookup reads the sections that name the code, not the whole file, up to a limit on how much spec text one lookup reads; there is no fixed cap of five specs. The limit has a documented default and the project can change it. Sections are read in the lookup's rank order, so the same request reads the same sections. Fixture: a nominated spec has two sections that name the class and a long section that does not; with the limit below the size of the two sections together, one is read, the other is listed as not read, and the long section is never read.
  in-scope
- [ ] The handoff has one entry per spec read that the change builds on, replaces or amends; each entry gives the spec's path, which of the three it is, and the decision the spec contributes or the sections the request replaces. A nominated section left unread because of the limit is listed by spec path and section heading as not read.
  in-scope
- [ ] The context draft the designing session reads carries those entries, not the text of the specs read.
  in-scope
- [ ] The entry for a spec read that carries a partial superseded mark in the default format names the superseded sections and the successor each mark points at. The not-read list says nothing about marks.
  in-scope
- [ ] A request whose own words are ordinary and whose touched code no spec body names still nominates no spec, as #53 established.
  in-scope
- [ ] The documentation lookup at the start of a run nominates a document whose body names code the request touches, even when its title and headings share no word with the request. Fixture: a request touches a class that one document names only in its body; that document is nominated, and a document that shares only ordinary words with the request is not.
  in-scope
- [ ] One search serves every skill step that searches specs or documentation - the earlier-spec lookup, the documentation lookup and the check for specs a change made false; the index's command line offers no second search mode.
  in-scope
- [ ] The handoff still names each spec the request replaces or amends as a `Predecessor: <path>, <scope>` line.
  in-scope
- [ ] `README.md`'s spec search index section and `skills/gauntlet/brainstorm/gatherer.md` describe the nomination, the limit, its default, the handoff, and that the documentation lookup uses the same search.
  in-scope

## Legs

### Leg: jjuraszek/pi-gauntlet
branch: gh-196-design-time-spec-lookup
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
scope: AC 1, AC 2, AC 3, AC 4, AC 5, AC 6, AC 7, AC 8, AC 9, AC 10, AC 11
design: Owns the name search, the read output and the removal of the keyword mode in `src/bins/gauntlet-spec-index.mjs` and its bundle `bin/gauntlet-spec-index.mjs`; `resolveSpecIndex` in `extensions/lib/gauntlet-settings.ts`; the lookup block of `skills/gauntlet/brainstorm/gatherer.md`; the experiment runner under `eval/gauntlet/replay/lookup/` and the configuration-free helper module `eval/gauntlet/replay/harness.mjs` extracted from `eval/gauntlet/replay/lib.mjs`; the eval sample `eval/gauntlet/samples/lookup-handoff-entries`; the tests, CI rows and documents named in Design. Observable outcomes: a design-start handoff with `Spec:` entries, `Predecessor:` lines and not-read lines and no spec text; one search in the index's command line.

## Design

### Readings of the ticket rows

- "Section" in rows 3 and 4 means the matching passage under its heading (see The read). Both ticket fixtures hold under that reading when each fixture section is a heading with one text block, which is one passage and is how the tests build them.
- "A limit on how much spec text one lookup reads" in row 3 is `piGauntlet.specIndex.readLimit`, counted in characters, default 100000 (the requester's answer to the default-limit question).
- "Every skill step that searches specs or documentation" in row 9 is the three steps that exist: the scout's earlier-spec lookup, the scout's documentation lookup, and verify's stale-spec check. The PR gate's stale-spec search of open #199 does not exist; when it is built it has only this search to call.
- Rows 1 and 8 carry no corpus-size condition: a body that names the code is nominated in a corpus of any size (see The search).

### Values the experiment fixes

Four values are starting values, marked `(starting value)` where they appear. The experiment below runs first and fixes them. As run, it fixed one of the four: stage 3's rerun selected the entry instruction. The name instruction, the read unit and the read order ship at their starting values, with the limits stated under "Known limits of the recorded tuning half". Before any downstream implementation step, a winner that differs from the starting values is reconciled through the amendment procedure with every clause it touches: this section, The read (read unit, output rows), The scout's lookup (name-picking and entry instructions, the number of commands), Tests, and Readings of the ticket rows. Whichever read unit or name-picking instruction wins, every acceptance row and its fixture hold unchanged, and one lookup still reads within one `readLimit` per corpus.

| Value | Starting value | Variants compared |
|---|---|---|
| Name-picking instruction | N1 | N1, N2, N3 |
| Entry instruction | E1 (the summed paged runs selected E2, which ships) | E1, E2 |
| Read unit | passage | passage, heading block |
| Document order | rank | rank, rarity |

A variant is one name-picking instruction plus one mechanical configuration (a read unit and a document order). One name search in the index, every body hit staying nominated, the scout reading only index output for specs, and the 100000-character default are fixed and not varied.

### The search

One search remains in `gauntlet-spec-index`: the phrase search verify uses. A phrase is a code name; a document is nominated when its indexed body contains the phrase under the existing matching (stemmed tokens, adjacent and in order). Phrases are OR-ed. The command line after this change:

```
gauntlet-spec-index --prepare
gauntlet-spec-index [--prepared] [--corpus specs] <selectors> [--full-mark <regex>] (--read | [--limit N]) [--exclude <repo-relative path>]...
gauntlet-spec-index --corpus docs --phrase "<text>"... (--read | [--limit N]) [--exclude <repo-relative path>]...
```

`<selectors>` is at least one of `--phrase "<text>"` and `--named <path>`, each repeatable.

- A command with no `--prepare`, no `--phrase` and no `--named` exits 1 with usage, with or without `--read`. `--limit` belongs to the ranked output only: `--read` with `--limit` exits 1 with usage.
- `--corpus docs` selects the documentation corpus for the phrase search. Documents carry no marks and no modified-file lists: `--named` and `--full-mark` with `--corpus docs` exit 1 with usage. `--prepare` refreshes specs only, so `--prepared` with `--corpus docs` exits 1 with usage.
- `--named <path>` is a direct nomination input, not a second search. Without `--read` it prints its `named` row as today. With `--read` it also puts the named spec into the read plan (see The read).
- Fully superseded specs are not searchable, as today in phrase mode; their successors are nominated on their own text.
- No name is set aside. Every body hit of a passed name stays nominated, in a corpus of any size and for every caller. How common a name is only orders the read (document order and passage order in The read); it never removes a nomination.
- Identifier check, `--read` only. Under the index's tokenizer `#196` also matches a body that says "holds 196 specs", and `read_limit` matches "the reading limits apply". For a phrase that is `#` followed by digits, or that has a character other than a letter or digit between two letters or digits (`read_limit`, `spec-index`, `src/a.ts`), the index match only retrieves candidates: a document is nominated, and a passage matches, only when the indexed text contains the phrase's own characters, compared without regard to case and not directly preceded or followed by a letter or digit. The count on the `phrase` row is taken after this check. Without `--read` the matching is unchanged.
- `--query`, the confidence rule and the small-corpus note are deleted. `--query` exits 1 with usage like any unknown flag.
- The cache moves to schema 8: the `service`, `goal` and `headings` columns go, and a schema-3 cache is rebuilt on first use.

### The read

`--read` prints, instead of the `rank` and `more` rows, the matching passages of the nominated documents within the limit. Passage text, headings, titles and marks are cut from the indexed body: apart from the index's own refresh `--read` opens no spec or document file, and with `--prepared` it opens none. Under `--read` the phrases and the named paths are each deduplicated by exact string and sorted in code-point order before the query is built and before any row is printed. Without `--read`, the argument order and the rows verify reads stay as today.

- **Passage** `(starting value)`: a block of lines between blank lines, with a fenced code block kept whole even when it contains blank lines. An ATX heading line outside fences is not a passage of its own when text follows it: it joins the next text block in its section, across the blank lines between them, and the two form one passage. A heading with no text block before the next heading or the end of the file is a passage by itself. A passage's heading is the heading it starts with, otherwise the nearest preceding ATX heading of any level outside fences, or `(top)` before the first heading; the heading cell carries the heading text without its `#` markers. A passage matches when it contains a phrase. The compared variant, heading block, is the text from a level-2 to level-4 heading to the next heading of level 1 to 4, plus one `(top)` unit that holds the text before the first level-2 to level-4 heading.
- **Named specs**: a spec passed with `--named` that is indexed and searchable is nominated whether or not a phrase matches it. Its first passage (the title with the text block under it; the `(top)` unit under heading block) is a candidate passage even when it contains no phrase, and it is ordered ahead of the spec's other passages. Named specs come first in document order, by path. Their passages cost and are admitted like any other, so a named spec can end up in `not read`.
- **Document order** `(starting value)`: after the named specs, the shipped phrase rank (`bm25` over the searchable bodies, then path). The compared variant, rarity, orders documents by the sum of `log(1 + n/df)` over the distinct phrases matched, then path.
- **`n` and `df`**: `n` is the searchable document count of the corpus (the `corpus` row) and `df` is the number of searchable documents that match the phrase (the count on its `phrase` row).
- **Passage order inside a document**: by the sum of `log(1 + n/df)` over the distinct phrases the passage matches, highest first, then by position in the file.
- **Plan**: pass 1 takes each nominated document's best passage in document order, pass 2 each second-best, and so on. A passage is admitted when its cost fits what is left of the limit; otherwise it is not read and the plan continues, so a later, smaller passage can still be admitted. A passage's cost is the characters of its text plus the characters of its `passage` row. Other rows cost nothing.
- **Limit**: `piGauntlet.specIndex.readLimit`, resolved by the index itself from the checkout it runs in through `resolveSpecIndex` in `extensions/lib/gauntlet-settings.ts`. Missing or not an integer: 100000. Below 1: 1. `--read` takes no number, and the setting has no `gauntlet_setting` key. Each corpus has its own limit per lookup, so the spec lookup and the documentation lookup read up to 100000 characters each, and on a coordinated run each leg's lookup uses its own checkout's value. One lookup never reads more than one limit per corpus, however many commands it runs (see N3 in Experiment).

Output with `--read`, tab-separated, in this order:

| Row | Cells | When |
|---|---|---|
| `corpus` | searchable document count | always, as today |
| `named` | path, then `live`, `superseded` or `not indexed` | specs only; one per distinct `--named` path, in code-point order; cells as today |
| `phrase` | phrase, matching document count | one per distinct phrase, in code-point order |
| `doc` | path, title | one per document with an admitted passage, in document order; its `files`, `mark` and `passage` rows follow it |
| `files` | path, the `;`-separated modified-file list or `missing` | specs only; omitted when the list is blank |
| `mark` | path, scope, successor path | specs only; one per partial superseded mark in the default format in the title block, in file order |
| `passage` | path, heading, line count | followed by exactly that many lines of passage text; a document's passages print in file order |
| `not read` | path, the headings of its matching passages that were not admitted, joined by `; ` in file order with repeats merged | one per document with such a passage, in document order, after every `doc` block |

A partial superseded mark in the default format is a line in the title block (the mark and blockquote lines directly under the title) of the form `> **Superseded by:** [<successor repo-relative path>](<href>) - <scope>` whose scope is not `fully`. The `mark` row's successor cell is the link label and its scope cell is the text after ` - `. The format's owner is `skills/gauntlet/brainstorm/superseding.md`, which this change does not edit.

A nominated document whose phrase match spans a blank line has no matching passage; it gets a `not read` row with the heading cell `(match spans passages)`. `not read` rows never carry marks or file lists. The same phrases and named paths against the same index print the same bytes, whatever their argument order.

### The scout's lookup

`skills/gauntlet/brainstorm/gatherer.md` replaces its predecessor check and docs check with one lookup block in the scout task:

1. **Names.** After the code read, list every code name the request carries or the touched code defines: classes, functions, tables, settings, flags, file names and ticket ids. Never drop a name for being broad, and pass no ordinary word. For a request that is only a ticket reference the names also come from the ticket title, body and every `Reporter note:` section when a fetch path exists; without one they come from the code read alone. The scout fetches the comments itself through the resolved tracker CLI, in pages of 50 until a short page, matches `Reporter note:` sections anywhere in a comment regardless of author, accepts either ordering with `Overlap evidence:` and leaves that evidence part out, and keeps literal file paths whole. A spec the request names by path is a named spec. This is instruction N1 `(starting value)`. N2 adds short feature phrases exactly as the request writes them, each only when the code read finds that phrase verbatim as a name in the touched code; a phrase the code read does not confirm is not passed. N3 adds a second pass over both corpora with code names found in the first pass's passages, inside the same limit (see Experiment).
2. **Commands.** With no name and no named spec, run neither command and write the normal empty handoff: `Predecessor: none` judged from the code read and `Docs touched: none`, with no unavailable line. Otherwise, from the worktree root, run `node <SPEC_INDEX> --read --phrase '<name>' ... --named '<path>' ...` with every name and every named spec, and, when there is at least one name, `node <SPEC_INDEX> --corpus docs --read --phrase '<name>' ...` with the same names, each value single-quoted.
3. **Reading.** This step states where rows print and how they are paged; the row table under "The read" states each row's cells and order within a stream, and where the two differ on which command prints a `not read` row, this step governs: `--read` prints none, `--read --unread` prints all of them. `--read` output is paged so that every page fits one shell tool result. `--page <n>` (a positive integer, default 1, valid only with `--read`) prints page n. The row table under "The read" defines each row's cells; this step defines where rows print. `--read` prints the header rows (`corpus`, `named`, `phrase`) and each document's `doc`, `files`, `mark` and `passage` rows with their passage text, and no `not read` row. `--read --unread` prints the header rows and every `not read` row instead, unpaged, and takes no `--page`. A line of passage text longer than 8,000 bytes is printed as consecutive lines cut at code-point boundaries, each at most 8,000 bytes, and the `passage` row's line count is the number of lines printed, so the row is still followed by exactly that many lines. Admission is computed before any cut, on the uncut passage text and the `passage` row as it would print uncut, so the cut and the paging change nothing in what is admitted. Rows other than passage text are never cut. Paging is this procedure over the stream's lines in output order, each line counted with its newline in UTF-8 bytes: start an empty page; take the next line into the current page when the page is empty, or when the page's bytes plus the line's bytes plus 64 bytes reserved for the `page` row stay at or under 40,000 and the page's lines plus the line plus the `page` row stay at or under 1,500; otherwise close the page and start the next one with that line. When the lines are spent, close the current page. A closed page prints its lines and then its last row `page<TAB><n><TAB><m>`, where m is the number of pages. A stream with no line prints one page holding only `page<TAB>1<TAB>1`. Header rows are lines like any other, and a `passage` row and its text may continue on the next page. A page therefore stays within 40,000 bytes and 1,500 lines unless it holds a single uncut row that, with the reserve, is larger than the byte cap; that row prints alone on its page. Both values are fixed, not settings: they sit under the shell tool's 50 KB and 2,000-line result cap. `--page` above m exits 1 with `page <n> out of range: <m> pages`. The read limit is unchanged and is spent over the whole lookup, not per page; the same selectors print the same pages. The scout runs page 1, reads m from its last row, then runs pages 2 to m in order with the same selectors, for each corpus, and reads each result as printed. It reads no tool-saved output file and writes none. When the shell tool reports truncating a page, the lookup for that corpus is unavailable: `Spec lookup unavailable: page <n> truncated` or `Docs lookup unavailable: page <n> truncated`. A replayed scout follows the same path: the replay admits each corpus's pages in order, offers no saved-output read, and marks a handoff incomplete unless every page 1 to m of each corpus it searched was returned untruncated. Open no spec file, before or after nomination. This restriction outranks the rules walk and the code read: a rules-file link that points into a resolved spec folder is recorded by path and not opened, code-read searches leave the spec folders out, and a spec the scout wants by path goes through the index as a named spec. A nominated document from the second command may be opened like any other project file.
4. **Entries.** Write one entry per spec read that the change builds on, replaces or amends, and none for any other spec read. This is instruction E1 `(starting value)`. E2 also enters, as `builds on`, a spec whose read passage states a decision the change must respect. It ships: the summed paged runs selected it, as stated below. The first confirmation run (recall 40/99 versus 34/99 for today's lookup, precision 138/183 versus 76/95) is void: 46 of the 57 selected-arm scouts and 48 of the 57 starting-arm scouts did not read the lookup output to its end, and counting only complete handoffs both arms found 0 of 99. Stage 3 reruns live on the confirmation half with the paged output for N1/passage/rank/E1 and N1/passage/rank/E2; today's lookup keeps its recorded handoffs, rescored under the widest item definition with the missing votes judged. An incomplete handoff scores no item and is counted in an `incomplete` column of `results.md`. Stage 2 ranked the two entry arms on handoffs with the same defect and is not rerun, so stage 3 measures both: the arm with the higher confirmation recall that keeps at least half its scored items relevant and beats today's recall ships, a tie goes to E1, and when neither qualifies the run stops and asks the human. `gatherer.md` carries the entry instruction of the arm that ships, and `results.md` says that the tuning half was not rerun. Four paged runs of stage 3 exist, each on the 57 confirmation cases and their 99 reference specs, with today's lookup at 35/99 recall and 68/110 items relevant in all of them. Run 1, before spec-folder content was withheld from the scout: E1 43/99 and 150/191, E2 45/99 and 193/245; this run was scored before an entry without a `doc` row counted as an item judged not relevant, and under that rule its fractions are 150/192 and 193/247. Run 2, with it withheld: E1 43/99 and 165/195, E2 39/99 and 184/242. Run 3, with it withheld and with the wording before the last changes: E1 41/99 and 160/201 with two incomplete handoffs, E2 48/99 and 196/251 with one. Run 4, with it withheld and with the shipped wording and the schema-5 index: E1 39/99 and 132/158, E2 44/99 and 152/192, one incomplete handoff each. Both instructions found more reference specs than today's lookup in every run, by 4 to 13, and kept more than three quarters of their items relevant. The order of the two changed between runs, so a single run does not separate them and the single-run rule above is replaced by this one: the instruction with the higher recall summed over the runs made with spec-folder content withheld ships, a tie goes to E1. Those sums are E1 84/198 and E2 87/198, so E2 ships, and the fourth run, described under "Readings settled at verify", measured it in the shipped wording. The difference between the two instructions is within the variation between runs; E2 is chosen on the sum and because the request asks for the more exhaustive context. `gatherer.md` carries E2. The share of relevant items is not compared with today's like for like, because today's items include every mentioned path.

   ```
   Spec: <path> - <builds on | replaces | amends> - <one sentence: the decision the spec contributes, or the sections the request replaces or amends>
     Superseded: <scope> -> <successor path>
   ```

   One `Superseded:` line per `mark` row of that spec. An entry restates a decision in the scout's words and quotes no passage text. For a superseded scope the scout cites the successor named on the `mark` row.
5. **Predecessors.** After the entries, one `Predecessor: <path>, <scope>` line per `replaces` or `amends` entry, or `Predecessor: none`. A named spec that the request itself says it replaces or amends keeps its `Predecessor: <path>, <scope>` line, with the scope the request states, even when the limit left it unread or its `named` row says `superseded` or `not indexed`. The `Predecessor anchors` section keeps its rules and takes its paths from the `files` rows of the named predecessors.
6. **Not read.** The scout copies no `not read` row and writes no lookup line for it. Every successful `--read` call that is not `--unread` records, in the checkout's index cache and per corpus, the selectors it was given and the time; a call with `--prepared` records nothing, because it opens the cache read-only. `--read --unread --last` (with `--corpus docs` for documentation) prints the `--unread` stream of the recorded selectors and takes no `--phrase` and no `--named`; `--after <epoch seconds>` makes a record older than that count as absent, and `--last` or `--after` anywhere else exits 1 with usage. With no record it prints the single row `last<TAB>none` and exits 0. Draft assembly in `gatherer.md` notes the time before dispatching the scouts, then for each leg runs both `--last` commands with `--after` that time from the leg's worktree, redirects stdout to the stage's scratch folder, and appends every `not read` row to that leg's recon in the draft with a shell filter, as `Not read: <path> - <headings>` for specs and `Docs not read: <path> - <headings>` for documentation, in output order and without reading the output into the session. On `last<TAB>none` it appends `Not read: not listed - no spec lookup was recorded` or `Docs not read: not listed - no docs lookup was recorded`; a command that fails appends `Spec lookup unavailable: <first error line>` or `Docs lookup unavailable: <first error line>`. A missing record is never silent. The selectors travel through the index, not through the scout's prose, because a real handoff's copied names differed from the names it had searched. The replay runner builds the same lists from the recorded argument vectors of the scout's last successful commands. The replay's scout tools return no content from the resolved spec folders: reading, listing and finding refuse paths inside them, and content-search results from files inside them are removed before the scout sees them. `results.md` reports, per candidate arm, the number of handoffs in which the replay refused a read, listing or find inside a spec folder or removed search hits from one, as one count, and the number whose last successful docs command passed phrases different from its last successful spec command. The nominations column counts, per case, the distinct documents in the `doc` rows and the `not read` rows of the spec lookup. A `Spec:` entry whose path has no `doc` row in the spec pages delivered to that scout is an item counted as not relevant without a judge call, and it never counts toward recall: the scout cannot have read a decision from a spec the lookup did not print. The scout copies each `Spec:` entry path from a `doc` row and writes no entry for a spec without one; a spec the request names stays a `Predecessor:` line.
7. **Documentation.** One `Docs touched: <path> - <section heading>` line per document that covers the request's topic, with no cap, or `Docs touched: none`; the `Docs not read:` lines come from draft assembly per step 6.

The scout output is embedded in the context draft as today, so the draft carries entries and lists, not spec text. The five-candidate cap, the five-line `Docs touched:` cap, the directory-listing fallback and both corpus-too-small lines are deleted.

### Verify

`skills/gauntlet/stale-specs.md` and `agents/stale-spec-judge.md` are not edited. Verify keeps its commands, its nominations and its ranked output: without `--read` the phrase search over specs matches, counts, orders and prints what it does today, and no row gains a cell, so the judge's formatter reads what it reads today.

**Readings settled at verify.**

- A pull request under rework: the specs that pull request itself adds or edits, and its diff, are the request, not earlier specs. Supplying them to the scout as the rework route does is outside the rule that no spec file is opened before nomination. So are the base constraint documents that route reads and supplies, whatever folder they live in: they are the route's input, which this change does not alter. The rule covers the scout's own reads, listings and searches.
- The documentation command passes the `--phrase` values of the last spec command the scout ran, whether or not that command succeeded, so a failed spec lookup does not suppress the documentation lookup. With names but no spec command run at all, it passes the names.
- A paged replay run exits nonzero, after writing its rows, when no candidate arm in that run both keeps at least half its scored items relevant and finds more reference specs than today's lookup. The choice between the two instructions is made on the summed runs and is recorded in `results.md` by hand.
- The third paged run measured the wording before the last changes: afterwards one clause was added that keeps the documentation lookup running after a failed spec lookup, and the lookup lines were removed from the handoff. No run exercised an index command that failed; a command the replay refuses is not such a failure.
- The base gained, while this change was in review, a way to index specs from a git revision into a separate cache for the pull-request gate (`--prepare --spec-dir <dir>... --rev <commit> --cache <path>`, and `--prepared --cache <path>` on a search). Both live in the one index: the revision cache holds the same title, title block, state and body values the parser yields for a working-tree file, its searches are the phrase search, a read against a `--cache` database records no last read, and the schema stays 8. No run measured the merged index.
- A fourth paged run is made after the last change to the scout's wording, with the schema-5 index. Four later index corrections were not measured by any run: the one that picks a named spec's title passage when a lower-level heading precedes the title, the title-block correction that moved the cache to schema 6, the partial-mark correction that moved it to schema 7, and the shared mark recognizer that moved it to schema 8. It checks the shipped wording and index against today's lookup: the shipped instruction must find more reference specs than today's lookup and keep at least half its scored items relevant, or the flow stops for the human. It does not reopen the choice between the two instructions, which was made on the second and third runs, the fixed selection set; its rows for both instructions are recorded in `results.md` with the others. Result: the shipped instruction, E2, found 44/99 with 152/192 scored items relevant and one incomplete handoff; E1 found 39/99 with 132/158; today's lookup 35/99. The check holds. In this run the documentation lookup's names differed from the last successful spec lookup's names in 6 (E1) and 5 (E2) handoffs, against none in the two runs before. After that run the passage cutter was also corrected to keep a fenced block whole when a line inside it starts with the fence characters followed by other text; the fourth run measured it. The same correction was then applied to the stored live or superseded state and to the title block, an indented title was recognized, and a named spec's guaranteed passage became the one holding its title; that changes stored state, so the cache moved one schema further than first designed, to 5. After the fourth run one more correction restored the base behavior of verify's search for a title followed by a heading line with no text and a full mark: such a line no longer ends the title block. It changes stored state again, so the cache moved to schema 6; it was not measured by a run. A last correction keeps the whole section name of a partial mark when the name contains a parenthesis followed by a dash, and no longer stores a partial mark whose section name ends in the word fully as a full one; that moved the cache to schema 7. The index and the mark writer in `src/bins/gauntlet-spec-marks.mjs` then came to share one recognizer for default-format mark lines, so every line the writer accepts is a mark to the index, a link target with a space included; the writer's behavior is unchanged and the shipped cache is schema 8.

One exception to "what it does today": whether a spec counts as live or fully superseded follows the corrected fence rule in both modes. A full mark that sits inside a fenced block is an example and does not retire the spec; a full mark in the title block after a fenced block has closed does. For a spec with a fenced block in its title block this can change which rows the search without `--read` prints against the base; the shared heading rule is a second exception: a title line indented by one to three spaces is a title in both modes, so a full mark under such a title retires the spec in the search without `--read` too. In general, both modes take a spec's title, its title block and its live or superseded state from one parser that follows the fence and heading rules above; where the base parsed these differently - a fenced block before or inside the title block, an indented title - the search without `--read` prints what that parser yields, the title cell included. The mark recognizer shared with the mark writer is part of that parser: a line it reads as a partial mark, such as one whose section name ends in the word fully after a parenthesis and a dash, no longer retires the spec, where the base read it as a full mark. For a spec whose title is an unindented first heading, with no fenced block before the end of its title block, and whose mark lines the base and the shared recognizer read alike, the rows are unchanged. A fenced block, here and in the passage cutter, is one whose fence lines start the line after at most three spaces; a fence nested inside a blockquote or a list item is not recognized as one, so a mark-shaped line inside it counts as a mark. That is a known limit, not a behavior to rely on. The two modes cannot disagree on a spec's state, because both read the one stored value.

### Experiment (first implementation step)

The experiment runs after the minimum it needs exists - the index read with its tuning flags, the starting lookup block, the harness edits and the runner - and before the documents, the eval sample and the changelog entry are written.

- **Tuning flags, experiment only.** `--unit <passage|block>` and `--order <rank|rarity>` on `--read`, and for N3 `--pass <1|2>` with `--added-phrase "<text>"`. The step that fixes the winner deletes the flags and the code of the losing variants; what the winner needs becomes the shipped behavior through the reconciliation in Values the experiment fixes.
- **N3 inside one limit.** N3 is two passes per corpus inside one `readLimit`. Pass 1 (`--pass 1`) is the N1 command, planned within the limit less the reserved share. Pass 2 (`--pass 2`) takes the pass-1 names as `--phrase` and the names the scout found in pass 1's passages as `--added-phrase`, recomputes the pass-1 plan to know what it printed, and reads only passages pass 1 did not print, within the reserved share. The reserved share is one quarter of the limit (see Open questions). A lookup's reads are the union of the two passes, and no passage is read or counted twice.
- **Cases.** One per session in the two consumer repositories' session stores whose first user message is free text and whose first write to a spec folder is a spec tracked at that repository's HEAD: 112 cases (48 A, 64 B) once the builder keeps one case per session; this session's first count, keyed on the shipped spec path, was 111. A case holds the request as typed, the repository at the last default-branch commit before the session's first message, and the spec that shipped. Its reference set is the earlier specs the shipped spec cites that exist at that commit, plus specs whose mark names the shipped spec (232 reference specs over 90 cases, counted at HEAD). Requests that are only a ticket reference are left out because the replay has no tracker.
- **Split.** A case is in the tuning half when the first byte of the SHA-256 of its shipped spec's filename is even, otherwise in the confirmation half.
- **Fixture gate.** Before stage 1, each name-picking instruction runs live, with its actual procedure, on two synthetic fixture repositories. The positive one is row 1's fixture: a request in plain words, code that defines one class, specs that name the class only in their bodies. The negative one is row 7's fixture: a request in ordinary words, no spec body naming the touched code, and a decoy spec that shares an ordinary phrase with the request. An instruction whose commands do not pass the class on the first, or pass a phrase that nominates any spec on the second, cannot win and leaves the experiment.
- **Stage 1 - names and the mechanical search, tuning half.** A live scout runs once per case under each instruction that passed the fixture gate; the runner records the complete argument vector of every index command at invocation. For N1 and N2 each recorded name list is replayed without a model over every mechanical configuration (read unit by document order) at 100000 characters. For N3 the pass-1 names are replayed the same way, and the pass-2 names come from a live scout shown each distinct pass-1 output; configurations whose pass-1 output is byte-identical share that run, and a configuration is never credited with names from passages it did not print. Score: the share of reference specs with a passage read. Ties go to the variant with fewer values differing from the starting values, then to the smaller total of nominations over the tuning cases, then to the fixed order N1, N2, N3; passage before heading block; rank before rarity.
- **Stage 2 - entries, tuning half.** The two best stage 1 variants each run live, name picking included, under E1 and under E2: four arms.
- **Scored items.** One per distinct earlier-spec path in the scout's final handoff. From the new handoff: the path of each `Spec:` entry, with its relation and decision sentence. From today's handoff: the path of each `Predecessor:` line with its scope, and each spec path the recon cites together with a decision or a scope. `Not read:` paths and spec paths mentioned in passing are not items. For today's handoff this definition is applied in its widest form, because no rule separates a cited decision from a passing mention in free prose: every earlier-spec path the handoff mentions is an item, with the sentence or list item that mentions it as its text, except a path the handoff reports as not read or not opened. This can only raise today's recall, so it is the conservative reading for the comparison; a passing mention that the judges find irrelevant lowers today's precision, which the selection rule does not use. The earlier clause that excludes passing mentions from today's items no longer applies. The exclusion of paths reported as not read or not opened is a pattern match on the phrasings its test lists; a phrasing it misses leaves the path as an item, which can only credit today's lookup with more.
- **Judging.** Three independent, fresh judge calls using the same privately configured model each see the request, the shipped spec, and one item's path with its decision text or scope, and answer one question: does this request actually build on, replace or amend the decision this item states? The majority decides. The shipped spec is the recall reference and context for the judges; an item does not have to be cited by it to be relevant. The question and two examples are committed beside the instruction variants. Relevant: the request adds a retry to an exporter, and the item says "amends - the exporter gives up after the first timeout". Not relevant: the same request, and an item that says "builds on - export file names carry the tenant id", a decision the change neither uses nor alters. Recall is the share of reference specs that are scored items. Precision is the share of scored items judged relevant.
- **Selection rule (the requester's choice).** The winner is the stage 2 arm with the highest recall among arms where at least half of the entries (scored items) are judged relevant. When no stage 2 arm reaches one half, the run stops and asks the human.
- **Stage 3 - confirmation half.** Three arms run on the confirmation half: the winner, the starting variant and today's lookup. Today's lookup is the base commit's skill files paired with the base commit's `bin/gauntlet-spec-index.mjs`, both archived from that commit; the other two arms pair this branch's skill files with this branch's index. A baseline case whose index command exits nonzero, or whose handoff carries the directory-listing fallback line, stops the run with an error naming the case; fallback output is never scored. `results.md` reports recall and precision of the three arms on the same cases. The winner must keep precision at or above one half there; otherwise the next arm by stage 2 recall that does wins, and when none does the run stops and asks the human. A winner whose recall on the confirmation half is not above today's lookup also stops the run and goes to the human: the goal is not counted as met. The first run of this stage is void and its rerun follows the rule stated with the entry instruction under "The scout's lookup": the two arms rerun are E1 and E2 of N1/passage/rank, the higher qualifying recall ships and a tie goes to E1.

**Known limits of the recorded tuning half.** The tuning half ran once, before paging, and is not rerun; its rows stay in `results.md` as recorded. Three defects bound what they show. (1) N3: the replay credited configurations with second-pass names their own first pass did not print, in 47 of 55 tuning cases, so the N3 rows overstate N3 and the stage 1 rule that a configuration is never credited with such names did not hold for them. (2) Heading block: the experiment's cutter started a new scored block at a later level-1 heading instead of only ending the previous block, so the heading-block rows do not measure the unit defined under "The read". (3) Stage 2 judged entries from handoffs written from partial lookup output. The tuning rows therefore do not establish that N1 beats N3 or that the passage beats the heading block; the stage 1 comparisons of rank with rarity and of N1 with N2 are unaffected. N1, passage and rank ship as the starting values, and what the experiment establishes is the confirmation-half result of N1/passage/rank with E1 and with E2 against today's lookup. `results.md` states these three limits beside the tuning rows.
- **Runner.** `eval/gauntlet/replay/lookup/` beside the existing live replay. The runner does not import `eval/gauntlet/replay/lib.mjs`: that module reads its own private `cases.json` and loads the pi runtime at import, checks out one fixed consumer, and records tool-call arguments cut at 160 characters. The helpers that need no configuration - loading the pi runtime from a given package path, and the isolated checkout of a given repository at a given revision - move to `eval/gauntlet/replay/harness.mjs`, which reads no file at import; `lib.mjs` imports them from there and keeps its behavior. The runner passes each case's repository and revision explicitly. Instruction variants are exact-text replacements of the starting sentences in the gatherer's scout block; the runner fails when a starting sentence is not found. The `<SPEC_INDEX>` substitution points at a wrapper that appends each invocation's complete argument vector to the case's run record and then calls that arm's index binary with that arm's tuning flags.
- **Private and committed.** The runner's configuration (consumer checkout paths, session-store folders, model names), its cases, transcripts and reports stay out of commits. The instruction variants, the judge question with its two examples, and `results.md` are committed. `results.md` holds one row per variant and stage - cases, reference specs, recall, precision, median nominations, characters read - with the consumers named A and B and no path, code name or ticket id from them.

### Paid and external actions

Approving this spec authorizes every action below for the whole flow, across seed, rows, repairs and finish, without per-step permission prompts. Any count stated in this spec is advisory.

| Action | Runner | Inputs |
|---|---|---|
| The experiment's live scout and judge runs, the fixture gate included | the session, `node eval/gauntlet/replay/lookup/run.mjs` | the session cases of the two consumer repositories, in scratch checkouts; the two synthetic fixture repositories; models from the runner's private configuration |
| Read-only reads of the session store and of the two consumer repositories | the session, `node eval/gauntlet/replay/lookup/cases.mjs` | the paths in the runner's private configuration |
| The selected eval sample, with its baseline seed | the session, `node eval/run.mjs gauntlet lookup-handoff-entries` and the same with `--baseline-only` | the committed synthetic sample |

### Remove

- In `src/bins/gauntlet-spec-index.mjs`: `--query` and its path (`tokens`, `toMatch`, `representatives`, `confidenceFilter`, `query`, `docSnippet`); the constants `SCORE_RATIO`, `MIN_EVIDENCE_TOKENS`, `EVIDENCE_DF_FRACTION` and `MIN_CORPUS`; the small-corpus note; the per-corpus `strong`, `weights`, `hasState`, `header`, `select` and `format` fields; the `service`, `goal` and `headings` columns. After the winner is fixed: `--unit`, `--order`, `--pass`, `--added-phrase` and the losing variants' code.
- In `skills/gauntlet/brainstorm/gatherer.md`: both `--query` steps, the five-candidate and five-line caps, the directory-listing fallback, both corpus-too-small lines.
- In `bin/gauntlet-spec-index.test.mjs`: the ranking and confidence assertions of the keyword-mode cases (their discovery and cache-lifecycle assertions move, see Add), and the phrase case's assertion that `--corpus docs` with `--phrase` exits 1.
- In `scripts/ci.mjs`: the presence rows for `node <SPEC_INDEX> --query`, `too small for the confidence rule; no rows returned`, `Predecessor: none (specs corpus too small:` and `Docs touched: none (docs corpus too small:`.
- In `scripts/brainstorming-contract.test.mjs`: the `--query` assertions and the `Spec index unavailable - predecessor check used directory listing` assertion.
- The keyword baseline `today()` in `eval/stale-spec-judge/replay/run-all.mjs`.
- The `--query` paragraph in `README.md`.

### Add

- In `src/bins/gauntlet-spec-index.mjs`: `--corpus docs` for the phrase search, `--read` with `--named` as a direct nomination, the canonical phrase and named-path order under `--read`, the identifier check, the usage exits for a selector-less command and for `--prepared` with `--corpus docs`, the passage cutter, the read planner, the `doc`, `files`, `mark`, `passage` and `not read` rows, schema 5, and the tuning flags for the experiment's duration. Rebuild `bin/gauntlet-spec-index.mjs` with `npm run build:bins`.
- `resolveSpecIndex` with `readLimit` in `extensions/lib/gauntlet-settings.ts` and its cases in `extensions/lib/gauntlet-settings.test.ts`.
- The lookup block in `skills/gauntlet/brainstorm/gatherer.md`, edited under `/skill:forge-skill`.
- New cases in `bin/gauntlet-spec-index.test.mjs`, among them: the discovery and cache-lifecycle assertions of the removed keyword cases (the S1/S2, incremental-refresh and D5/D6 cases) moved to phrase invocations; a successful `--corpus docs --phrase` body-hit case in place of the removed rejection; the kept `--named` with `--corpus docs` rejection.
- The `--query` calls in `src/bins/gauntlet-telemetry-readers.test.mjs` and `src/bins/gauntlet-telemetry-migration.test.mjs` re-pointed at the `files` row of `--read`.
- In `scripts/brainstorming-contract.test.mjs`: the updated assertions, with the two unavailable lines in place of the directory-listing assertion. In `scripts/ci.mjs`: the updated rows, with presence rows for `readLimit` and `100000` in both `README.md` and `skills/gauntlet/brainstorm/gatherer.md`.
- `eval/gauntlet/replay/harness.mjs` (the configuration-free runtime and checkout helpers) and the edit of `eval/gauntlet/replay/lib.mjs` that imports them from there.
- `eval/gauntlet/replay/lookup/cases.mjs` (case builder and split), `run.mjs` (at head: the paged stage 3 rerun, the recording wrapper, the base-commit index for today's lookup; the fixture gate and stages 1 and 2 exist only at the experiment revision named in `eval/gauntlet/replay/README.md`, because the tuning flags and losing code they drive are deleted from the index), `score.mjs` (scored items from both handoff formats, recall, precision, selection rule, the stops), `variants.mjs` (N1 to N3, E1, E2, the mechanical grid, the judge question with its two examples), `lookup.test.mjs` (wired into `scripts/ci.mjs`), `results.md`; `.gitignore` entries for that folder's `config.json`, `cases/`, `runs*/` and `report.md`; a section in `eval/gauntlet/replay/README.md`.
- `eval/gauntlet/samples/lookup-handoff-entries/` (`case.md`, `expected.md`) and the matching paragraph in `eval/gauntlet/intent.md`. The sample's `case.md` loads the changed instructions with `bundle+: skills/gauntlet/brainstorm/gatherer.md`; no other sample's bundle lines change. The sample supplies a request in plain words, a code-read summary that names one class, and fixed synthetic `--read` output for both corpora; the spec output is given as two pages, each ending in its `page` row, with the first-ranked spec's block on page 1. It asks for the lookup commands and the handoff. Must-hold facts: the spec command passes the class from the code-read summary as a `--phrase` and no plain word of the request; one `Spec:` entry with path, relation and decision for each of the three synthetic specs the change builds on, replaces and amends, and none for the fourth spec read; the commands run the spec lookup once per page; the first-ranked spec, whose block is on page 1 of two, has its entry; a `Predecessor:` line for the replaced spec, the amended spec and the request-named spec that was not read, and for no other; the entry of the partially marked spec carries a `Superseded:` line with its scope and successor; every `not read` row appears as a `Not read:` line with path and headings and no mark; no sentence of the supplied passage text appears in the handoff; the handoff names no spec file as opened.
- In `eval/gauntlet/samples/reporter-note-fetch/expected.md`: the `terms` fact, which expects the scout's keyword terms to include `src/export-target.ts` and `418`, rewritten for the names the lookup passes; the file path is a name, and whether `418` is one is decided from the sample's note text when the fact is rewritten. In `eval/gauntlet/intent.md`: the Reporter-note sentence's "scout search terms" becomes the names the scout passes.
- The `specIndex.readLimit` entry in `doc/configuration.md`, and its telemetry-migration sentence that says the index "prints the same `files` column", reworded for the `files` row of `--read`; the rewritten Spec search index section and the settings-table row in `README.md`; an Unreleased entry in `CHANGELOG.md`.

## Errors and edge cases

- The spec or documentation command exits nonzero (old Node, no full-text module, unreadable overrides file): the handoff says `Spec lookup unavailable: <first error line>` or `Docs lookup unavailable: <first error line>`, and names predecessors and documents only from what the code read cites.
- No name and no named spec (a greenfield request, or the one name was refused): neither command runs and the handoff is the normal empty one, with no unavailable line. No name but a named spec: only the spec command runs.
- A name has no letter or digit: the index refuses the whole command, as today. The scout drops the name the error reports and runs the command once more, or skips it when nothing is left to pass.
- No name matches: no `doc` row; the handoff says `Predecessor: none` judged from the code read.
- A named spec the limit leaves unread, or whose `named` row says `superseded` or `not indexed`: it gets no entry, and it keeps its `Predecessor:` line when the request itself says it replaces or amends that spec.
- The shell tool truncates a page: pages are sized to fit one tool result, so this is a failure. The lookup for that corpus is unavailable and the handoff says `Spec lookup unavailable: page <n> truncated` or `Docs lookup unavailable: page <n> truncated`; the scout reads no tool-saved output file.
- `--page` above the page count exits 1 with `page <n> out of range: <m> pages`. `--page` or `--unread` without `--read`, and `--unread` with `--page`, exit 1 with usage.
- A passage larger than what is left of the limit is not read and a later, smaller one can still be admitted. A passage larger than the whole limit is always in the not-read list.
- A passage matching several names is read once.
- `readLimit` missing or not an integer: 100000. Below 1: 1.
- A name that most of a small corpus contains (for example a class named in 12 of 30 specs) still nominates every spec that names it; the limit and the read order decide which passages are read, and the rest are listed as not read.
- Partial marks in an overrides-defined syntax produce no `mark` row; acceptance row 6 covers the default format only.
- The runner's private configuration is missing: `cases.mjs` and `run.mjs` exit naming the file and the values it needs, and the session asks the human for them. Importing the runner's modules needs no private file.
- A baseline case's index command fails or its handoff used the directory-listing fallback: the run stops with an error naming the case.
- No stage 2 arm has at least half of its entries judged relevant: the run stops and asks the human.
- No arm holds the precision floor on the confirmation half, or the winner's recall there is not above today's lookup: the run stops and asks the human; nothing ships on the starting values by default.

## Tests

In `bin/gauntlet-spec-index.test.mjs` unless another file is named; fixtures are synthetic specs.

- Twelve specs naming the class in their bodies in a corpus of 30, beside eighteen that share only ordinary words with the request: the twelve are nominated and none of the others (row 1) - new case
- The scout passes the class from the code-read summary and no plain word of the request (rows 1, 7) - `eval/gauntlet/samples/lookup-handoff-entries`
- After `--prepare`, with the spec files deleted from disk, `--prepared --read` prints passage and mark text from the cached body; the same command without `--prepared` refreshes and drops the deleted paths, as today (row 2) - new case
- Two naming sections under a limit below their sum: one read, one in `not read`, the long section never printed; two runs and a permuted phrase order print identical bytes, `phrase` rows in code-point order with a repeated phrase printed once (row 3) - new case
- Default limit and a changed limit (row 3) - `extensions/lib/gauntlet-settings.test.ts`, and a new case reading the setting from the fixture checkout
- `not read` rows carry path and headings and no mark (rows 4, 6) - new case
- A partially marked spec that is read prints one `mark` row per mark with scope and successor (row 6) - new case
- Entries with path, relation and decision, `Predecessor:` lines, `Not read:` lines, and no passage text in the handoff (rows 4, 5, 6, 10) - `eval/gauntlet/samples/lookup-handoff-entries`
- An entry whose passages are on page 1 of two is in the handoff (rows 3, 4) - `eval/gauntlet/samples/lookup-handoff-entries`; the lookup block tells the scout to run every page in order and to read no tool-saved output file, and draft assembly reruns with `--unread` - `scripts/brainstorming-contract.test.mjs`
- A page holds at most 40,000 bytes and 1,500 lines and ends in its `page` row, a line over 8,000 bytes is split, the pages 1 to m joined without their `page` rows hold every header, `doc`, `files`, `mark` and `passage` row and every passage line once in output order, a cut line raises the `passage` row's line count and not the read-limit cost, `--unread` prints only the header and `not read` rows, and the page and flag errors exit 1 - `bin/gauntlet-spec-index.test.mjs`
- A `--read` call records its selectors per corpus and `--read --unread --last` reprints their `not read` rows; a missing record and a record older than `--after` print `last<TAB>none`; a `--prepared` read records nothing; `--last` or `--after` elsewhere exits 1 - `bin/gauntlet-spec-index.test.mjs`. Draft assembly appends the recorded `not read` rows, and the not-listed line when nothing was recorded - `scripts/brainstorming-contract.test.mjs`
- The replay admits pages in order, offers no saved-output read, and marks a handoff incomplete when a page of a searched corpus was not returned - `eval/gauntlet/replay/lookup/lookup.test.mjs`
- Phrases that no body contains print no `doc` row (row 7) - new case; the lookup block passes code names only - `scripts/brainstorming-contract.test.mjs`
- A document naming the class only in its body is nominated with `--corpus docs`, and the ordinary-word document is not (row 8) - new case
- `--query` exits with usage (row 9) - new case; `skills/` and `agents/` name no other index search - `scripts/brainstorming-contract.test.mjs`
- A named amendment whose body never mentions its own filename: `--read --named <path>` with no matching phrase prints its `doc` block with the title passage and its `mark` rows; under a limit too small for that passage it is in `not read` (row 10) - new case; the lookup block keeps the `Predecessor:` line of a request-named spec left unread - `scripts/brainstorming-contract.test.mjs`
- `gatherer.md` carries the nomination, the limit, its default, the entry grammar and the shared documentation search (row 11) - `scripts/brainstorming-contract.test.mjs` and `scripts/ci.mjs`
- `README.md` names the configurable limit `readLimit` and its default `100000` (row 11) - `scripts/ci.mjs` presence rows; the rest of its wording - none: prose, read at conformance
- `#196` is nominated by a body that writes `#196` and not by one that says "holds 196 specs"; `read_limit` by a body that writes `read_limit` and not by "the reading limits apply"; without `--read` both decoys still match as today - new case
- A heading with a text block under it is one passage labeled with the heading text without `#` markers; a heading with no text before the next heading is a passage by itself; text before the first heading is labeled `(top)` - new cases
- The `(top)` unit of the heading-block read unit - none: block mode existed only at the experiment revision, is deleted from the index, and its comparison is out of scope ("Known limits of the recorded tuning half")
- A fenced block with blank lines stays one passage; a match spanning a blank line yields `(match spans passages)` - new cases
- A passage larger than the limit lands in `not read` and a later smaller one is admitted - new case
- A fully superseded spec is not nominated - existing phrase case
- A command with no `--prepare`, `--phrase` or `--named`, with or without `--read`; `--read` with `--limit`; `--named` or `--full-mark` with `--corpus docs`; and `--prepared` with `--corpus docs` exit with usage - new case
- The lookup block skips both commands and writes the empty handoff when there is no name and no named spec, records rules-file links into a spec folder without opening them, and keeps spec folders out of code-read searches - `scripts/brainstorming-contract.test.mjs`
- A schema-3 cache is rebuilt - new case
- Verify's output without `--read`, argument-order `phrase` rows included - the existing phrase cases, unmodified apart from the docs rejection named in Remove
- Corpus discovery and cache lifecycle (the S1/S2, incremental-refresh and D5/D6 cases) - the existing assertions, run through phrase invocations
- `files` rows equal the working-tree record projection - `src/bins/gauntlet-telemetry-readers.test.mjs`, `src/bins/gauntlet-telemetry-migration.test.mjs`
- Both unavailable lines and the rerun-once rule are in the lookup block - `scripts/brainstorming-contract.test.mjs`
- The case builder, the half split, scored items from both handoff formats, the scores, the tie order, the selection rule and its stops (no eligible stage 2 arm, a winner not above today's recall) on synthetic cases, without a model - `eval/gauntlet/replay/lookup/lookup.test.mjs`
- The runner's modules and `harness.mjs` import with no private file present; the checkout helper builds isolated checkouts of two synthetic repositories at given revisions with no private configuration and no credentials; the recording wrapper stores the complete argument vector of a command longer than 160 characters; a baseline case whose index command fails stops the run - `eval/gauntlet/replay/lookup/lookup.test.mjs`
- N3's two passes together stay within one limit and print no passage twice - new case, for the experiment's duration
- After the winner is fixed, the tuning flags it does not keep exit with usage - new case
- A missing private configuration exits naming the file - `eval/gauntlet/replay/lookup/lookup.test.mjs`
- The experiment's own result - none: a paid run on private cases; `eval/gauntlet/replay/lookup/results.md` is its record

## Documentation impact

Materiality bar: `documentation-impact.md`.

- Feature / user-facing docs introduced: none
- Materially amended existing docs: `README.md` - Spec search index section and settings table (communication contract: the index command line; tunable parameter); `doc/configuration.md` - the `specIndex.readLimit` entry (tunable parameter) and the telemetry-migration sentence about the `files` column, which becomes the `files` row of `--read`; `eval/gauntlet/replay/README.md` - how to build cases and run the lookup experiment (major procedure); `CHANGELOG.md` - Unreleased entry (release discipline)
- Derived / memory docs invalidated: none

Of the two documents the gather listed as touched, the `README.md` section is admitted and the closure-review section of `doc/configuration.md` is dropped because `staleSpecLimit` does not change.

## Out of scope

- A valid comparison of the second-pass name instruction (N3) and of the heading-block read unit: the recorded tuning rows for both carry known defects, stated under "Known limits of the recorded tuning half".
- The PR gate's stale-spec search (#199).
- Judging and marking stale specs, the judge persona and `staleSpecLimit` (#197, shipped).
- Marks at design time and a lookup after the spec is written (#197 removed both).
- Following citations from read text to further specs: measured, added no reference spec.
- Embedding or vector search, and model-written keywords stored in the index.
- Whether each entry's stated relation and decision are correct: the experiment's judges rate relevance only.
- Tracker and pull-request searches in `shape-ticket`, `check-delivery`, `gatekeep-pr` and `housekeeping`; they do not use the index.
- Partial marks in an overrides-defined syntax.

## Open questions

- None that block the design. The experiment decided the entry instruction, and the other three values ship at their starting values; its stop conditions are in Experiment and in Errors and edge cases.
- Two values the council review asked to be defined without naming them; this draft picks them, and the user confirms or changes them at the gate. N3's reserved share for the second pass: one quarter of the limit (settles the N3 bullet in Experiment and its test). The place of named specs in document order: first, by path (settles the Named specs bullet in The read and the row 10 test).
