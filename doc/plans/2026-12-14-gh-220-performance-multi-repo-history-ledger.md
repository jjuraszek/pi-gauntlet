# Ledger - loop engine
**Spec:** `doc/specs/2026-12-14-gh-220-performance-multi-repo-history.md`
base: 8d3836bdee617ae545b6e7a0fc7c7f53c96d7848
verification: npm test
checks: commands
iterations: 1
allowance: 10
returned: seed | home | 5ae6ed216b7dbfe4a70c27ea46131925f5173061

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | open | 0 | timeout -k 30 120 node --test src/bins/gauntlet-telemetry-readers.test.mjs; 10 passed, 1 failed; performance ran git push origin with a pending local record |
| 2 | open | 0 | |
| 3 | open | 0 | |
| 4 | open | 0 | |
| 5 | open | 0 | |

## Decisions

row 0 done | seeded 1 rows, closed 0 on baseline | row 1
