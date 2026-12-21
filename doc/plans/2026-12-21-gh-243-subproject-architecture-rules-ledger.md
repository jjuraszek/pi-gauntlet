# Ledger - loop engine
**Spec:** `doc/specs/2026-12-21-gh-243-subproject-architecture-rules.md`
base: b2a500feff89b9386d3366c6f17313a7fde857e6
verification: npm test
checks: commands
iterations: 4
allowance: 10
returned: 3 | home | 17252e84426ee60ba1b0a3d781f4907d80c010ca

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 60 node --test bin/gauntlet-rules-walk.test.mjs extensions/lib/rules-walk.test.ts; 22 passed including hotfix dispatch and real-bin fixture; 11 adapter tests passed with clean Pyright and Ruff checks; 29 hotfix landing and outside-return tests passed |
| 2 | done | 1 | timeout -k 30 60 node --test bin/gauntlet-rules-walk.test.mjs; 6 passed including scout wiring and primary and sibling checkout fixtures; 9 adapter tests passed with clean Pyright and Ruff checks |
| 3 | done | 1 | timeout -k 30 60 node --test bin/gauntlet-rules-walk.test.mjs extensions/lib/rules-walk.test.ts; 25 passed including selected paths, ordered sources and merge-base isolation; 17 adapter tests passed with clean Pyright and Ruff checks; 11 housekeeping regression tests passed |
| 4 | done | 0 | timeout -k 30 60 uv run --offline --no-project --python 3.14 --with pytest pytest --import-mode=importlib skills/chase-bug/scripts skills/shape-ticket/scripts skills/housekeeping/scripts; 37 passed across three bundled adapters; Pyright and Ruff passed on all six files; 25 walker and wiring tests passed |
| 5 | open | 0 | |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 1
row 1 done | Hotfix dispatches and inline attempts collect root and touched-directory rules, links and overrides without review rubrics. | Reuse the optional-source exclusions in extensions/lib/rules-walk.ts and the real-bin adapter fixture pattern in bin/gauntlet-rules-walk.test.mjs for other roles.
row 2 done | Ticket scouts now read root and touched-directory guides, root review rules and one-hop links in each checkout before reporting findings. | Use the command and failure response in skills/shape-ticket/reference/repo-audit.md to exercise primary and sibling reads in the selected eval.
row 3 done | Housekeeping now compiles root and touched-directory rules and links in tier order from the working tree or PR merge-base. | Pass Select's selected-paths.json to skills/housekeeping/scripts/rules_walk.py with --selection-json to get ordered sources for both files and specs.
row 4 done | Verified that all three tested skill adapters use the bundled walker for rule discovery. | nothing new to build on
