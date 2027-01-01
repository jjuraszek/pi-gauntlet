# Ledger - loop engine
**Spec:** `doc/specs/2027-01-01-gh-254-seed-ticket-and-repair-promotion.md`
base: b1323eb37369811424e26603325d5bf74061ba82
verification: npm test
checks: commands
iterations: 1
allowance: 10
returned: seed | home | 3b4b2fa8df366b59477c69ae758c56b36985d317

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | open | 0 | timeout -k 30 120 node --test scripts/draft-ticket-prompt.test.mjs; 0 passed, 4 failed; human-only start and create authorization: prompts/draft-ticket.md does not exist |
| 2 | open | 0 | timeout -k 30 120 node --test scripts/draft-ticket-prompt.test.mjs; 0 passed, 4 failed; assignee and team resolution: prompts/draft-ticket.md does not exist |
| 3 | open | 0 | timeout -k 30 120 node --test scripts/draft-ticket-prompt.test.mjs; 0 passed, 4 failed; existing caretaker label only: prompts/draft-ticket.md does not exist |
| 4 | open | 0 | timeout -k 30 120 node --test scripts/draft-ticket-prompt.test.mjs; 0 passed, 4 failed; direct parked write: prompts/draft-ticket.md does not exist |
| 5 | open | 0 | timeout -k 30 120 node --test scripts/shape-ticket-lifecycle-status.test.mjs; 8 passed, 4 failed; repair ignores outsideInvestigation and proposes Draft -> Backlog; skipped ready moves name no current status |
| 6 | open | 0 | timeout -k 30 300 node --test scripts/packed-install-smoke.test.mjs scripts/gauntlet-tree-lint.test.mjs scripts/retired-names.test.mjs scripts/skill-size-lint.test.mjs scripts/model-literal-lint.test.mjs; 49 passed, 7 failed; the package ships no prompts and no lint scans prompts/; not seeded: Claude Code smoke, CI manifest checks, docs |

## Decisions

row 0 done | seeded 6 rows, closed 0 on baseline | Take row 5 first because it has no open question; rows 1-4 share scripts/draft-ticket-prompt.test.mjs, and row 6 needs the prompt they add.
