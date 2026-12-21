# Ledger - loop engine
**Spec:** `doc/specs/2026-12-21-gh-243-subproject-architecture-rules.md`
base: b2a500feff89b9386d3366c6f17313a7fde857e6
verification: npm test
checks: commands
iterations: 3
allowance: 10
returned: 2 | home | c7438ebe79578a3d38028cf1c16ee4a791b524c7

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 60 node --test bin/gauntlet-rules-walk.test.mjs extensions/lib/rules-walk.test.ts; 22 passed including hotfix dispatch and real-bin fixture; 11 adapter tests passed with clean Pyright and Ruff checks; 29 hotfix landing and outside-return tests passed |
| 2 | done | 1 | timeout -k 30 60 node --test bin/gauntlet-rules-walk.test.mjs; 6 passed including scout wiring and primary and sibling checkout fixtures; 9 adapter tests passed with clean Pyright and Ruff checks |
| 3 | open | 0 | |
| 4 | open | 0 | |
| 5 | open | 0 | |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 1
row 1 done | Hotfix dispatches and inline attempts collect root and touched-directory rules, links and overrides without review rubrics. | Reuse the optional-source exclusions in extensions/lib/rules-walk.ts and the real-bin adapter fixture pattern in bin/gauntlet-rules-walk.test.mjs for other roles.
row 2 done | Ticket scouts now read root and touched-directory guides, root review rules and one-hop links in each checkout before reporting findings. | Use the command and failure response in skills/shape-ticket/reference/repo-audit.md to exercise primary and sibling reads in the selected eval.
