# Ledger - loop engine
**Spec:** `doc/specs/2026-12-15-gh-222-candidate-model-role-replay.md`
base: 304fe034e0a3c9a21d17466fe65db6290efffea4
verification: npm test
checks: commands
iterations: 8
allowance: 10
returned: 7 | home | b5ec98d0a03e839f585ccb36645f1d37bc52a578

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 60 node --test --test-reporter=dot extensions/lib/replay-snapshots.test.ts extensions/telemetry.test.ts; 177 passed; 0 failed |
| 2 | done | 1 | timeout -k 30 10 python3 -c 'assert all(x in open("skills/gauntlet-performance/SKILL.md").read() for x in ("disable-model-invocation: true","path-only","reference/forward-eval.md","free text","Never run the history digest")) and all(x in open("skills/gauntlet-performance/reference/forward-eval.md").read() for x in "spec-council-member spec-council-synthesizer wave-reviewer conformance-reviewer plan-writer implementer loop-implementer spec-council-applier spec-summarizer stale-spec-judge brainstorm implement verify ship pr-gatekeeper delivery-checker --dir --input provider/model[:thinking] malformed".split())'; route and role assertions passed; node eval/run.mjs gauntlet-performance role-history-assessment unchanged overall, both routing judgments held |
| 3 | done | 1 | timeout -k 30 100 node --test --test-reporter=spec extensions/lib/checkout.test.ts src/bins/gauntlet-performance-replay.test.mjs bin/gauntlet-performance.test.mjs; 51 passed; 0 failed |
| 4 | done | 1 | timeout -k 30 60 node --test --test-reporter=spec src/bins/gauntlet-performance-replay.test.mjs bin/gauntlet-performance.test.mjs; 31 passed, 0 failed; node eval/run.mjs gauntlet-performance forward-plan-gate improved on both models, all five facts held; gate contract lint passed |
| 5 | done | 1 | timeout -k 30 90 node --experimental-loader ./extensions/test-support/pi-stubs.mjs --test --test-reporter=dot extensions/phase-tracker.test.ts src/bins/gauntlet-performance-replay.test.mjs bin/gauntlet-performance.test.mjs; 313 passed, 0 failed; dispatcher descriptions and approval flag checked |
| 6 | done | 1 | timeout -k 30 90 node --experimental-loader ./extensions/test-support/pi-stubs.mjs --test --test-reporter=dot extensions/phase-tracker.test.ts extensions/lib/plan-check.test.ts src/bins/gauntlet-performance-replay.test.mjs bin/gauntlet-performance.test.mjs; all four files passed, 0 failures; rebuilt CLI reported unavailable for missing checkout |
| 7 | done | 1 | timeout -k 30 90 node --test --test-reporter=spec src/bins/gauntlet-performance-replay.test.mjs; 8 passed, 0 failed; all seven roles paired with random labels and verified-only judge references |
| 8 | open | 0 | |
| 9 | open | 0 | |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 1
row 1 done | Telemetry keeps bounded local drafts and review diffs linked to accepted audits and integrated repairs. | Use replayMetadataDir and listReplaySnapshots from extensions/lib/replay-snapshots.ts for discovery and isReplayTrial for observer isolation.
row 2 done | The performance skill separates history from free-text candidate requests and validates roles, slots, models and explicit inputs before dispatch. | Extend skills/gauntlet-performance/reference/forward-eval.md after Parse the request with discovery and the plan gate, using the role and slot matrix.
row 3 done | Replay discovery validates and deduplicates role inputs across repositories from snapshots, Git, cached telemetry, sessions and typed inputs without fetching. | Extend slots in src/bins/performance/replay-discover.mjs and pass a Map to discoverReplay(args, payloads) to recover case bytes by ID outside the plan JSON.
row 4 done | The replay plan gate checks active baselines and candidates, shows case validity and paired costs, and requires fresh approval after edits. | Use replay discover --matrix with --profile-stdin to recheck slots, selected case pins, judge and blockers before Step 2.
row 5 done | Approved replay rechecks case pins and prepares fresh parallel trials for seven roles in separate Git repositories without affecting phase tracking. | Use replay discover --approved with the plan digest for groups of dispatch tasks and matching trials with base, spec and plan paths, then replay dispose on the run root.
row 6 done | Step 2 checks disposable plans without stamping and runs approved implementation tests before judging, separating failed checks from missing evidence. | Use replay check-plan --spec PATH --plan PATH --root DIR with optional --leg-root repo=DIR for JSON status and findings alongside verification output.
row 7 done | A fresh read-only judge compares randomized anonymous pairs with checks and verified outcomes, treating failed calls as missing evidence. | Use replay discover --approved with --pair JSON containing root, group and candidate to get dispatch and baselineLabel for mapping verdicts.
