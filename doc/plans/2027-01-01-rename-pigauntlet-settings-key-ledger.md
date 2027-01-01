# Ledger - loop engine
**Spec:** `doc/specs/2027-01-01-rename-pigauntlet-settings-key.md`
base: f54ce525b3c77fc988d29a13e4fc6863dc947191
verification: npm test
checks: commands
iterations: 2
allowance: 10
returned: 1 | home | 2152b1c7d4f1deb556e297034a37cb5e23e26d2e

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 120 node --test extensions/lib/gauntlet-settings.test.ts; 37 passed, 0 failed; gauntlet wins by own-property presence and piGauntlet is read only when it is absent |
| 2 | done | 0 | timeout -k 30 120 node --experimental-loader ./extensions/test-support/pi-stubs.mjs --test extensions/lib/gauntlet-settings-loader.test.ts; 4 passed, 0 failed; mixed-key layers keep repo overrides and legacyLayers names only the layers that fell back |
| 3 | open | 0 | timeout -k 30 300 node --experimental-loader ./extensions/test-support/pi-stubs.mjs --test extensions/phase-tracker.test.ts; 277 passed, 5 failed; no TUI notice is sent; the other 4 failures are retired or renamed runtime warnings |
| 4 | open | 0 | timeout -k 30 300 node --test bin/gauntlet-spec-index.test.mjs bin/gauntlet-telemetry-seal.test.mjs bin/gauntlet-performance.test.mjs src/bins/gauntlet-performance-replay.test.mjs eval/gauntlet/replay/lookup/lookup.test.mjs; 154 passed, 7 failed; each reader ignores gauntlet and prints piGauntlet keys |
| 5 | done | 0 | timeout -k 30 120 node --test extensions/lib/gauntlet-settings.test.ts; 37 passed, 0 failed; maxIterations and telemetry.dir no longer warn; piGauntletRecoveryEdge has no diff |
| 6 | open | 0 | timeout -k 30 120 node --test scripts/brainstorming-contract.test.mjs; 77 passed, 1 failed; extensions/phase-tracker.ts still names piGauntlet keys; eval samples and model runs not started |
| 7 | open | 0 | timeout -k 30 120 node --test scripts/finish-verification.test.mjs; 46 passed, 1 failed; doc/configuration.md still names piGauntlet keys |

## Decisions

row 0 done | seeded 7 rows, closed 0 on baseline | Take row 1 and close row 5 with it, since both use gauntlet-settings.test.ts; row 3's test file also needs the runtime strings in extensions/phase-tracker.ts renamed.
row 1 done | Settings selection picks gauntlet over piGauntlet within one file, and the deprecation text names the affected files. | Call extractGauntletSection(raw).block per file before mergeGauntlet; legacySettingsWarning(layers) returns the notice or undefined.
row 5 done | Removed the two retired-key warnings, kept all 21 setting leaves, and covered telemetry.remote in the resolver test. | nothing new to build on
row 2 done | The loader selects the key in each settings layer before merging and reports which layers still use piGauntlet. | loadGauntletSettings(cwd).legacyLayers feeds legacySettingsWarning directly; row 3 needs only the TUI handler and string renames.
