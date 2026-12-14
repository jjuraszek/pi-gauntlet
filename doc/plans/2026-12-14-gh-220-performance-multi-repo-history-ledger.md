# Ledger - loop engine
**Spec:** `doc/specs/2026-12-14-gh-220-performance-multi-repo-history.md`
base: 8d3836bdee617ae545b6e7a0fc7c7f53c96d7848
verification: npm test
checks: commands
iterations: 5
allowance: 10
returned: 4 | home | 81aa755ee649ecf6ea671200cae3f28d9e94b1a8

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 120 node --experimental-loader ./extensions/test-support/pi-stubs.mjs --test --test-reporter=dot extensions/lib/checkout.test.ts extensions/lib/telemetry-branch.test.ts extensions/phase-tracker.test.ts src/bins/gauntlet-telemetry-readers.test.mjs bin/gauntlet-performance.test.mjs src/bins/gauntlet-performance-rollup.test.mjs; 353 passed, 0 failed; pending records included without push or settings lock |
| 2 | done | 1 | timeout -k 30 90 node --test --test-reporter=spec bin/gauntlet-performance.test.mjs src/bins/gauntlet-performance-rollup.test.mjs src/bins/gauntlet-telemetry-migration.test.mjs; 40 passed, 0 failed; two and three runs pooled for council assessment in 9.x |
| 3 | done | 1 | timeout -k 30 90 node --test --test-reporter=spec bin/gauntlet-performance.test.mjs src/bins/gauntlet-performance-rollup.test.mjs; 38 passed, 0 failed; mixed and incomplete assignments kept separate from attributed totals; parent calls separated from phase spend |
| 4 | done | 1 | timeout -k 30 15 node -e 'require("node:assert").deepStrictEqual(Object.values(require("./eval/gauntlet-performance/results/role-history-assessment/candidate.json").judge).map(j=>Object.values(j.facts).map(f=>f.after)),Array(2).fill(Array(8).fill("holds")))'; node eval/run.mjs gauntlet-performance role-history-assessment improved on both models; 8 of 8 facts held on each |
| 5 | done | 0 | timeout -k 30 15 node -e 'require("node:assert").deepStrictEqual(["disable-model-invocation: true","Leave paths out for the current checkout","Never open telemetry YAML yourself, push, or edit settings or checkout files","Write nothing unless this item is chosen."].map(s=>require("node:fs").readFileSync("skills/gauntlet-performance/SKILL.md","utf8").includes(s)).concat(Object.values(require("./eval/gauntlet-performance/results/gate-line-first/candidate.json").judge).flatMap(j=>Object.values(j.facts).map(f=>f.after))),[true,true,true,true,...Array(6).fill("holds")])'; node eval/run.mjs gauntlet-performance gate-line-first unchanged on both models; 3 of 3 facts held on each and all four invocation checks passed |

## Decisions

row 0 done | seeded 1 rows, closed 0 on baseline | row 1
row 1 done | The digest keeps the invocation checkout, refreshes selected primaries without pushing and merges local records before applying the version floor. | Reuse resolveRepoTargets for discovery and the filtered entries and legs in src/bins/gauntlet-performance.mjs for pooled summaries.
row 2 done | The digest pools runs and council rosters across repositories within each major and shows per-repository metrics in text and JSON. | Reuse majorOf and compareMajor in src/bins/performance/shared.mjs to group and sort role history with unknown versions last.
row 3 done | The digest reports role assignments by major and repository, separates parent calls from phase totals and distinguishes zero runs from unmeasured legs. | Use the roles output from src/bins/performance/runs.mjs for skill advice based on assignment coverage, review counts and parent calls.
row 4 done | The performance skill leads with evidence for role settings in the highest known major and separates thinking pins, weak samples and pooled costs. | Reuse the role-history-assessment sample under eval/gauntlet-performance for cross-repo council and reviewer advice checks.
row 5 done | Verified the skill keeps human-only pathless invocation, bars checkout writes and pushes, and waits for the report menu choice. | nothing new to build on
