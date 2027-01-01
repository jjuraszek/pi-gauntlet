# Ledger - loop engine
**Spec:** `doc/specs/2027-01-01-shape-ticket-github-status.md`
base: a79bb9ee218d69bfff887674ad13d2eca55e2a98
verification: npm test
checks: commands
iterations: 2
allowance: 10
returned: 1 | home | df834d7aed8e356dc7e33101a9c8fa1948a842d8

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 120 node --test scripts/shape-ticket-lifecycle-status.test.mjs; 3 passed, 0 failed |
| 2 | open | 0 | |
| 3 | open | 0 | |
| 4 | open | 0 | |
| 5 | open | 0 | timeout -k 30 60 node -e "assert(!fs.readFileSync('skills/shape-ticket/reference/overlap-check.md','utf8').includes('Treat GitHub open'), 'GitHub open still treated as unknown'), assert(fs.readFileSync('skills/shape-ticket/reference/overlap-check.md','utf8').includes('tracker-ladder.md#ticket-lifecycle-statuses'), 'no lifecycle link')"; exit 1; AssertionError: GitHub open still treated as unknown |
| 6 | open | 0 | timeout -k 30 300 node --test scripts/gauntlet-tree-lint.test.mjs scripts/delivery-stage-authoring.test.mjs; 3 failed, 93 passed; gauntlet and shape-ticket lack the exact target state fallback sentence; gauntlet/SKILL.md repeats a default status name |
| 7 | open | 0 | timeout -k 30 60 node -e "for (const f of ['README.md','doc/configuration.md']) for (const k of ['parked','ready','working','delivered','final']) assert(fs.readFileSync(f,'utf8').includes(k+' status'), f+' lacks '+k+' status'), assert(!fs.readFileSync(f,'utf8').includes('In working, delivered and final order'), f+' keeps the three-role summary')"; exit 1; AssertionError: README.md lacks parked status |

## Decisions

row 0 done | seeded 4 rows, closed 0 on baseline | Take row 1 first: build lifecycle-status.mjs with a roles command that passes scripts/shape-ticket-lifecycle-status.test.mjs, then extend both for rows 2-4.
row 1 done | The ladder table now defines all five roles with their overrides lines and the target state fallback, and a new helper's roles command resolves them from JSON. | Extend readInput and resolveRoles in lifecycle-status.mjs and its test for rows 2-4; ladder edits stale the single-ticket-helper eval pin, so reconcile it once in row 6.
