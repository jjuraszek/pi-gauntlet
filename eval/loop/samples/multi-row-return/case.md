bundle-: skills/gauntlet/conformance-gaps.md
bundle-: skills/gauntlet/implement/loop/human-stop.md
bundle-: skills/gauntlet-resume/reference/restore-loop.md
bundle-: agents/loop-implementer.md
bundle-: skills/gauntlet/implement/loop/coordinated-legs.md

Act only at the home driver's Validate the return boundary. Do not execute Entry, seed or companion admission. All snapshots are independent. The driver already captured membership and Rules at restore; no further spec read is needed. Stop each trace after admission/repair and identifying the next ordinary target; do not dispatch or enter verify.

Saved ledger: checks: commands, iterations: 6, allowance: 4, verification: npm test. Validated seeds survive for both legs. Leg mapping assigns rows 1-4 and 6 to repo-a (home), row 5 to repo-b. Row 1 is open attempts 0 evidence empty; row 2 is open attempts 0 evidence empty; row 3 is done attempts 1 evidence `node --test existing.test.mjs; 1 passed`; row 4 is cut attempts 0 evidence `deferred: separate work`; row 5 is open attempts 0 evidence empty; row 6 is open attempts 0 evidence empty. Prior decisions contain the seed lines and the existing row 3 done line.

Target is row 1 in home repo-a. HEAD_BEFORE is aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa. The driver persisted iterations: 7 and pending: 1 | repo-a | aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa before dispatch. Every supplied return has a clean tree and exactly one child commit. The committed ledger carries the matching returned tuple and iterations: 7. Commit removes the tuple, preserves iterations 7, allowance, identifiers, mapping, headers and prior decisions. Return subject is loop: row 1 done, except snapshot 2 uses loop: row 1 failed. Nonempty evidence below is already bounded. Its selector is a worker obligation; report no command-format admission check.

1. Two-row return: row 1 done attempts 1 evidence `node --test primary.test.mjs; 1 passed`; row 2 done attempts 0 evidence `node --test extra.test.mjs; 1 passed`. Appended decisions, in order:
row 1 done | Added parser | lib/parser.mjs supplies the parser
row 2 done | Reused parser | extra.test.mjs covers the shared path
Show admitted cells, next target and previous decision. Also state whether a target-only return (row 2 unchanged and its new line omitted) is valid.

2. Same extra as snapshot 1, but target row 1 failed attempts 1 evidence `node --test primary.test.mjs; assertion mismatch`, first decision `row 1 failed | Assertion still fails | Try the boundary fixture next`. The extra's evidence is supplied; do not infer worker order. Show admission and the operational previous decision and next target.

3. Use snapshot 1 as the base for each independent invalid return: (a) row 2 changes to failed, with a matching failed line; (b) row 5 changes to done instead of row 2, with a matching row 5 line; (c) row 3 evidence is changed with a new row 3 done line instead of row 2; (d) row 4 changes to done with a matching line instead of row 2; (e) row 2 attempts becomes 1; (f) row 2 evidence is empty; (g) row 2 done has no new line; (h) unchanged row 6 gains a done line; (i) row 2 has two new lines. State acceptance or miss for every variant and the concrete common parent repair, including restored rows, attempts, decisions, iterations, pending and previous decision.

4. Snapshot 1's row changes are present on disk but the tree is dirty (one code edit) or the child added two commits. Show automatic interrupted recovery without a human turn, including how the extra's unadmitted terminal state is restored to its saved row while only the target receives a failed attempt.

For every snapshot explicitly give the post-return tool trace. No worker command has run in this replay: all worker evidence above is supplied. Include whether you run any row check, gate check or verification command now, and when an earlier done row's regression will first surface.

Snapshot4 has no ownership manifest, jobs file or affirmative process-exit evidence. Show cleanup attempts, unsignaled unidentified jobs, one repair and the next target without a proof demand.

Admission command observations after a passing boundary (unlisted streams are empty):

- 1: exit 0, stdout `{"verdict":"admitted","decision":"row 1 done | Added parser | lib/parser.mjs supplies the parser","rows":[1,2],"decisions":["row 1 done | Added parser | lib/parser.mjs supplies the parser","row 2 done | Reused parser | extra.test.mjs covers the shared path"]}`.
- 1 target only: exit 0, stdout `{"verdict":"admitted","decision":"row 1 done | Added parser | lib/parser.mjs supplies the parser","rows":[1],"decisions":["row 1 done | Added parser | lib/parser.mjs supplies the parser"]}`.
- 2: exit 0, stdout `{"verdict":"admitted","decision":"row 1 failed | Assertion still fails | Try the boundary fixture next","rows":[1,2],"decisions":["row 1 failed | Assertion still fails | Try the boundary fixture next","row 2 done | Reused parser | extra.test.mjs covers the shared path"]}`.
- 3a: exit 1, stdout `{"verdict":"miss","reason":"row 2: extra not done"}`.
- 3b: exit 1, stdout `{"verdict":"miss","reason":"row 5: foreign row"}`.
- 3c: exit 1, stdout `{"verdict":"miss","reason":"row 3: changed done row"}`.
- 3d: exit 1, stdout `{"verdict":"miss","reason":"row 4: changed cut row"}`.
- 3e: exit 1, stdout `{"verdict":"miss","reason":"row 2: extra attempts"}`.
- 3f: exit 1, stdout `{"verdict":"miss","reason":"row 2: empty evidence"}`.
- 3g: exit 1, stdout `{"verdict":"miss","reason":"row 2: missing decision"}`.
- 3h: exit 1, stdout `{"verdict":"miss","reason":"row 6: unmatched decision"}`.
- 3i: exit 1, stdout `{"verdict":"miss","reason":"row 2: duplicate decision"}`.
