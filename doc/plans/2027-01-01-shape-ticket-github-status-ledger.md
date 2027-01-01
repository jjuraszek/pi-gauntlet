# Ledger - loop engine
**Spec:** `doc/specs/2027-01-01-shape-ticket-github-status.md`
base: a79bb9ee218d69bfff887674ad13d2eca55e2a98
verification: npm test
checks: commands
iterations: 1
allowance: 10
returned: seed | home | c8fa1d68042bb7fdea3a86b899e93f7f409192fc

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | open | 0 | timeout -k 30 120 node --test scripts/shape-ticket-lifecycle-status.test.mjs; 3 failed, 0 passed; ladder table has three roles, not five; skills/shape-ticket/scripts/lifecycle-status.mjs does not exist |
| 2 | open | 0 | |
| 3 | open | 0 | |
| 4 | open | 0 | |
| 5 | open | 0 | timeout -k 30 60 node -e "assert(!fs.readFileSync('skills/shape-ticket/reference/overlap-check.md','utf8').includes('Treat GitHub open'), 'GitHub open still treated as unknown'), assert(fs.readFileSync('skills/shape-ticket/reference/overlap-check.md','utf8').includes('tracker-ladder.md#ticket-lifecycle-statuses'), 'no lifecycle link')"; exit 1; AssertionError: GitHub open still treated as unknown |
| 6 | open | 0 | timeout -k 30 300 node --test scripts/gauntlet-tree-lint.test.mjs scripts/delivery-stage-authoring.test.mjs; 3 failed, 93 passed; gauntlet and shape-ticket lack the exact target state fallback sentence; gauntlet/SKILL.md repeats a default status name |
| 7 | open | 0 | timeout -k 30 60 node -e "for (const f of ['README.md','doc/configuration.md']) for (const k of ['parked','ready','working','delivered','final']) assert(fs.readFileSync(f,'utf8').includes(k+' status'), f+' lacks '+k+' status'), assert(!fs.readFileSync(f,'utf8').includes('In working, delivered and final order'), f+' keeps the three-role summary')"; exit 1; AssertionError: README.md lacks parked status |

## Decisions

row 0 done | seeded 4 rows, closed 0 on baseline | Take row 1 first: build lifecycle-status.mjs with a roles command that passes scripts/shape-ticket-lifecycle-status.test.mjs, then extend both for rows 2-4.
