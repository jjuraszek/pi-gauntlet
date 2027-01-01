# Ledger - loop engine
**Spec:** `doc/specs/2027-01-01-rename-pigauntlet-settings-key.md`
base: f54ce525b3c77fc988d29a13e4fc6863dc947191
verification: npm test
checks: commands
iterations: 1
allowance: 10
returned: seed | home | d4440f9b12e92c2fa861476b7ce0feb09e70cdea

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | open | 0 | timeout -k 30 120 node --test extensions/lib/gauntlet-settings.test.ts; 31 passed, 5 failed; extractGauntletSection and legacySettingsWarning are not functions yet; the other 3 failures are retired or renamed warnings |
| 2 | open | 0 | timeout -k 30 120 node --experimental-loader ./extensions/test-support/pi-stubs.mjs --test extensions/lib/gauntlet-settings-loader.test.ts; 3 passed, 1 failed; gauntlet layers load as empty settings |
| 3 | open | 0 | timeout -k 30 300 node --experimental-loader ./extensions/test-support/pi-stubs.mjs --test extensions/phase-tracker.test.ts; 277 passed, 5 failed; no TUI notice is sent; the other 4 failures are retired or renamed runtime warnings |
| 4 | open | 0 | timeout -k 30 300 node --test bin/gauntlet-spec-index.test.mjs bin/gauntlet-telemetry-seal.test.mjs bin/gauntlet-performance.test.mjs src/bins/gauntlet-performance-replay.test.mjs eval/gauntlet/replay/lookup/lookup.test.mjs; 154 passed, 7 failed; each reader ignores gauntlet and prints piGauntlet keys |
| 5 | open | 0 | timeout -k 30 120 node --test extensions/lib/gauntlet-settings.test.ts; 31 passed, 5 failed; loopEngine.maxIterations and telemetry.dir still warn |
| 6 | open | 0 | timeout -k 30 120 node --test scripts/brainstorming-contract.test.mjs; 77 passed, 1 failed; extensions/phase-tracker.ts still names piGauntlet keys; eval samples and model runs not started |
| 7 | open | 0 | timeout -k 30 120 node --test scripts/finish-verification.test.mjs; 46 passed, 1 failed; doc/configuration.md still names piGauntlet keys |

## Decisions

row 0 done | seeded 7 rows, closed 0 on baseline | Take row 1 and close row 5 with it, since both use gauntlet-settings.test.ts; row 3's test file also needs the runtime strings in extensions/phase-tracker.ts renamed.
