# Ledger - loop engine
**Spec:** `doc/specs/2027-01-01-rename-pigauntlet-settings-key.md`
base: f54ce525b3c77fc988d29a13e4fc6863dc947191
verification: npm test
checks: commands
iterations: 6
allowance: 10
returned: 7 | home | ccdcba667d540b8a2e27b61c7cda3d10b654466a

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 120 node --test extensions/lib/gauntlet-settings.test.ts; 37 passed, 0 failed; gauntlet wins by own-property presence and piGauntlet is read only when it is absent |
| 2 | done | 0 | timeout -k 30 120 node --experimental-loader ./extensions/test-support/pi-stubs.mjs --test extensions/lib/gauntlet-settings-loader.test.ts; 4 passed, 0 failed; mixed-key layers keep repo overrides and legacyLayers names only the layers that fell back |
| 3 | done | 1 | timeout -k 30 300 node --experimental-loader ./extensions/test-support/pi-stubs.mjs --test extensions/phase-tracker.test.ts; 282 passed, 0 failed; the TUI warns at startup and on a new session, stays silent on reload and in rpc, json and print; telemetry.ts, verify-before-ship.ts and src/bins contain no call to the notice |
| 4 | done | 1 | timeout -k 30 300 node --test bin/gauntlet-spec-index.test.mjs bin/gauntlet-telemetry-seal.test.mjs bin/gauntlet-performance.test.mjs src/bins/gauntlet-performance-replay.test.mjs eval/gauntlet/replay/lookup/lookup.test.mjs; 161 passed, 0 failed; each reader prefers gauntlet, falls back to piGauntlet silently and prints gauntlet keys; replay slots name the repo under either key and bundles are rebuilt |
| 5 | done | 0 | timeout -k 30 120 node --test extensions/lib/gauntlet-settings.test.ts; 37 passed, 0 failed; maxIterations and telemetry.dir no longer warn; piGauntletRecoveryEdge has no diff |
| 6 | done | 1 | timeout -k 30 120 node --test scripts/brainstorming-contract.test.mjs; 78 passed, 0 failed; the five selected eval samples ran through eval/run.mjs and every fact holds on both models; saved judgments for 12 unselected samples are re-pinned in scripts/replay-facts.mjs and their tests pass |
| 7 | done | 1 | timeout -k 30 120 node --test scripts/finish-verification.test.mjs; 47 passed, 0 failed; the five product docs name gauntlet keys, and the two migration notes cover rename in place, same-file shadowing and the TUI warning |

## Decisions

row 0 done | seeded 7 rows, closed 0 on baseline | Take row 1 and close row 5 with it, since both use gauntlet-settings.test.ts; row 3's test file also needs the runtime strings in extensions/phase-tracker.ts renamed.
row 1 done | Settings selection picks gauntlet over piGauntlet within one file, and the deprecation text names the affected files. | Call extractGauntletSection(raw).block per file before mergeGauntlet; legacySettingsWarning(layers) returns the notice or undefined.
row 5 done | Removed the two retired-key warnings, kept all 21 setting leaves, and covered telemetry.remote in the resolver test. | nothing new to build on
row 2 done | The loader selects the key in each settings layer before merging and reports which layers still use piGauntlet. | loadGauntletSettings(cwd).legacyLayers feeds legacySettingsWarning directly; row 3 needs only the TUI handler and string renames.
row 3 done | The TUI now warns once per session, not on reload, about settings files still using piGauntlet, and guard messages name gauntlet keys. | Check notices with harness({ mode: "tui" }).notices; row 6's runtime strings are already renamed, so only its skills and eval samples remain.
row 4 done | The command-line tools and the replay helper now read gauntlet first, fall back to piGauntlet silently, and print gauntlet keys; bundles are rebuilt. | nothing new to build on
row 6 done | Skills and samples name gauntlet keys, all seven manual settings readers apply the per-file rule, and five selected evals pass; commit-contract-docs.test.mjs, outside CI, failed before this. | Link settings-precedence.md#the-rule for settings reads; after any edit to gauntlet or gatekeep-pr skills or intents, recompute the pins in scripts/replay-facts.mjs.
row 7 done | The five product docs name gauntlet keys, the configuration guide and README explain the rename in place, and the two retired-key warnings are gone from the docs. | Link doc/configuration.md#settings-key when another doc needs the migration steps or the same-file rule.
