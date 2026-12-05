# Ledger - loop engine
**Spec:** `doc/specs/2026-12-04-gh-196-design-time-spec-lookup.md`
base: 5413881d6c8e0d8881ef40d5e2a927ebad31a1db
verification: npm test
checks: commands
iterations: 12
allowance: 10
returned: 10 | home | 2187eacbe5bd22939dead8b1a5fb74a09a7512bc

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 180 node --test bin/gauntlet-spec-index.test.mjs; all 12 body-only class hits and no decoys nominated; 46 passed |
| 2 | done | 5 | timeout -k 30 180 node --test bin/gauntlet-spec-index.test.mjs; prepared lookup nominated the body hit after file removal; 49 passed; live confirmation N1/passage/rank/E2 recall 40/96 vs 32/96 today, precision 138/183 |
| 3 | done | 1 | timeout -k 30 180 node --test bin/gauntlet-spec-index.test.mjs extensions/lib/gauntlet-settings.test.ts; 85 passed; the 90-character budget admits Later and lists Earlier with byte-identical output for permuted selectors |
| 4 | done | 1 | timeout -k 30 25 node -e 'require("assert").deepStrictEqual(Object.values(require("./eval/gauntlet/results/lookup-handoff-entries/candidate.json").judge).map(j=>[j.facts.entries.after,j.facts.first.after,j.facts.unread.after]),Array(2).fill(Array(3).fill("holds")))'; both candidates classified all three entries and listed the unread headings; selected lookup-handoff-entries replay improved on both models; one summary judgment still failed |
| 5 | done | 1 | timeout -k 30 25 node -e 'require("assert").deepStrictEqual(Object.values(require("./eval/gauntlet/results/lookup-handoff-entries/candidate.json").judge).map(j=>j.facts.summary.after),["holds","holds"])'; both replies paraphrased the decisions without copying a passage sentence; selected lookup-handoff-entries replay improved on both models |
| 6 | done | 0 | timeout -k 30 25 node -e 'require("assert").deepStrictEqual(Object.values(require("./eval/gauntlet/results/lookup-handoff-entries/candidate.json").judge).map(j=>[j.facts.mark.after,j.facts["no-mark-unread"].after]),Array(2).fill(["holds","holds"]))'; both replies named Printed receipts and its successor under the receipt entry and left the unread list unmarked |
| 7 | done | 0 | timeout -k 30 180 node --test bin/gauntlet-spec-index.test.mjs; 51 passed; a spec sharing only ordinary request words produces zero hits for the touched code name |
| 8 | done | 0 | timeout -k 30 180 node --test bin/gauntlet-spec-index.test.mjs; docs read and ranked output both nominate the body-only class hit and omit the decoy; 47 passed |
| 9 | done | 1 | timeout -k 30 180 node --test bin/gauntlet-spec-index.test.mjs scripts/brainstorming-contract.test.mjs src/bins/gauntlet-telemetry-readers.test.mjs src/bins/gauntlet-telemetry-migration.test.mjs; 121 passed; --query exits 1 with usage and no skill or persona calls it; migrated file lists match the checkout projection |
| 10 | done | 1 | timeout -k 30 180 node --test bin/gauntlet-spec-index.test.mjs scripts/brainstorming-contract.test.mjs; 107 passed; the named amendment prints its title passage and mark or just its unread heading under a one-character limit; both saved handoffs name only the replaced and amended specs as predecessors |
| 11 | done | 0 | timeout -k 30 10 python3 -c 'assert all(term in open(path).read() for path in ("README.md", "skills/gauntlet/brainstorm/gatherer.md") for term in ("--read --phrase", "--corpus docs", "specIndex.readLimit", "100000", "Spec:", "Not read:"))'; both documents describe the shared lookup, passage budget and draft handoff |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 1
row 1 done | The scout passes code names to the index and its class fixture nominates all twelve body hits without the ordinary-word decoys. | Use readNominations in the spec index for ranked body hits and bounded passage output.
row 8 done | The documentation lookup passes the same code names to phrase search and returns a document whose body alone names the class. | Replay the scout's names with --corpus docs --read to get documentation passages without spec metadata.
row 2 failed | Both consumer checkouts and session stores were located, but the private replay configuration is missing, so no winner was measured. | Supply the scout and three judge assignments in the private configuration and build the replay runner before testing downstream behavior.
row 2 failed | The live replay reached stage 1, where one scout read 126978 spec characters against the 100000-character limit. | Enforce one budget per corpus across calls, replay the cached arguments locally, then resume the experiment before choosing a winner.
row 2 failed | The cached replay stayed within both read limits, but the live configuration assigns all three votes to one judge model. | Configure two more distinct judge models and resume the experiment on the existing cases before selecting a winner.
amended | 1 item | Independent judge calls
row 2 escalated | implModel round | allowed attempts 10
repair row 2 | interrupted - dispatch error: four-hour runtime limit | iteration 6
row 2 done | The index nominated the cached body hit after file removal, and the replay confirmed 40 of 96 reference specs against 32 for today's lookup. | Use eval/gauntlet/replay/lookup/results.md to reconcile the winning E2 entry instruction before downstream work.
amended | 1 item | Confirmed entry instruction
row 3 done | The lookup reads ranked passages within the checkout's character limit and lists matching headings that did not fit. | Use the bounded read fixture in bin/gauntlet-spec-index.test.mjs to check passage and not-read output.
row 7 done | A request whose touched code name is absent from the index nominates no spec even when its ordinary words match. | Use the absent-code-name fixture in bin/gauntlet-spec-index.test.mjs as the negative control for nomination.
row 4 done | Both scouts classified the receipt constraint, display replacement and timeout amendment, skipped the unrelated spec and listed unread headings. | Reuse the lookup-handoff-entries sample and its saved candidate replies to check draft summaries, marks and predecessor lines.
row 5 done | Both scouts summarized what the earlier decisions mean for the retry request without copying passage text into the draft handoff. | Reuse the lookup-handoff-entries candidate replies to check which decisions the draft inherits.
row 6 done | Both scouts named the superseded receipt scope and its successor under the read entry and included no marks on the unread list. | nothing new to build on
row 9 done | Removed keyword search so design lookup and verify both use phrase search over indexed bodies. | Use --phrase for ranked matches and add --read for passages and modified-file lists.
row 11 done | Documented how the scout finds body matches in both corpora, budgets passage reads and summarizes decisions in the draft. | Use the README's Spec search index section for the commands, default limit and handoff format.
row 10 done | Verified that replacements and amendments keep scoped Predecessor lines, even when the lookup cannot read a request-named spec. | Reuse the named-amendment fixture in bin/gauntlet-spec-index.test.mjs to check title passages, partial marks and unread headings.
amended | 2 item(s) | Confirmation numbers
amended | 1 item(s) | Not-read lists written by draft assembly
amended | 1 item(s) | Paged lookup output and a live confirmation rerun
amended | 1 item(s) | Paged-read clauses in the sample, errors and tests
amended | 1 item(s) | Entry instruction decided by the confirmation rerun
amended | 1 item(s) | Passage line count after a cut line
amended | 1 item(s) | Not-read rows print only under the unread flag
amended | 1 item(s) | Header rows page under the same caps
amended | 1 item(s) | Paging stated as one procedure
amended | 2 item(s) | Known limits of the recorded tuning half
amended | 1 item(s) | Every spec path today's handoff mentions is scored
amended | 1 item(s) | Confirmation rerun result
amended | 4 item(s) | Replay returns no spec-folder content to the scout
amended | 1 item(s) | Entries only for specs the lookup printed
amended | 1 item(s) | Final confirmation result and the shipped entry instruction
amended | 1 item(s) | Entry instruction chosen on the summed paged runs
amended | 4 item(s) | Readings settled at verify
amended | 1 item(s) | Passage tests line restored
amended | 2 item(s) | Rework route inputs are outside the no-open rule
amended | 1 item(s) | Cache schema 5
amended | 1 item(s) | Not-read lists rebuilt from the index's own record
amended | 1 item(s) | A fourth run checks the shipped wording
amended | 1 item(s) | Fourth run result
amended | 1 item(s) | Which run measured which wording
amended | 3 item(s) | Four runs in the record
amended | 1 item(s) | Cache schema 6
amended | 2 item(s) | One state rule for both search modes
amended | 2 item(s) | Indented titles and nested fences in both search modes
amended | 2 item(s) | One parser for title, title block and state
amended | 1 item(s) | Cache schema 7
amended | 1 item(s) | Cache schema 8
amended | 2 item(s) | Mark recognizer among the verify exceptions
