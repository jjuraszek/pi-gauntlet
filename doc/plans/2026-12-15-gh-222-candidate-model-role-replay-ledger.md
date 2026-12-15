# Ledger - loop engine
**Spec:** `doc/specs/2026-12-15-gh-222-candidate-model-role-replay.md`
base: 304fe034e0a3c9a21d17466fe65db6290efffea4
verification: npm test
checks: commands
iterations: 2
allowance: 10
returned: 1 | home | bf0573a35ba41d10893de057be6cd9ad024f2a24

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 60 node --test --test-reporter=dot extensions/lib/replay-snapshots.test.ts extensions/telemetry.test.ts; 177 passed; 0 failed |
| 2 | open | 0 | |
| 3 | open | 0 | |
| 4 | open | 0 | |
| 5 | open | 0 | |
| 6 | open | 0 | |
| 7 | open | 0 | |
| 8 | open | 0 | |
| 9 | open | 0 | |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 1
row 1 done | Telemetry keeps bounded local drafts and review diffs linked to accepted audits and integrated repairs. | Use replayMetadataDir and listReplaySnapshots from extensions/lib/replay-snapshots.ts for discovery and isReplayTrial for observer isolation.
