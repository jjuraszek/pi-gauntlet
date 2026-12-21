# Ledger - loop engine
**Spec:** `doc/specs/2026-12-21-gh-241-rules-over-neighbors.md`
base: c76a2cdb29dff2be30419bbc46564471ab362a03
verification: npm test
checks: commands
iterations: 2
allowance: 10
returned: 1 | home | 628144e65dd5f55fbffbb9ccbc9a3ea1b46542ee

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 60 node --test extensions/lib/rules-walk.test.ts bin/gauntlet-rules-walk.test.mjs scripts/brainstorming-contract.test.mjs; 83 passed; 0 failed |
| 2 | open | 0 | |
| 3 | open | 0 | |
| 4 | open | 0 | |
| 5 | open | 0 | |
| 6 | open | 0 | |

## Decisions

row 0 done | seeded 1 rows, closed 0 on baseline | row 1
row 1 done | The shared walk collects architecture and one-hop guide links, excludes review aliases, and preserves missing links and the empty-leg fallback. | Run bin/gauntlet-rules-walk.mjs with --worktree and --path or --diff, adding --rev for pinned policy and --format json for handoffs.
