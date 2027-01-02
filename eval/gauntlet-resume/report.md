# eval report: gauntlet-resume (partial run: seed-telemetry-namespace-fallback)

for: c7ce66eda0aa99903f32b3a2d3027bf6dd90bfeafbddf067a852e74393834f97

wall: 29s

This is sample-scoped coverage, not a target-wide pass. The unselected samples, `returned-line-recovery` among them, keep historical saved replies that this run did not rerun; they are not current passes.

## Change

Choose the telemetry settings key separately in the preset and the project file: `gauntlet` when the file has it, even empty or malformed, and `piGauntlet` only when it does not. Select seed-telemetry-namespace-fallback to check that a repository's old-key opt-out still skips the shipped-spec lookup, and that an unusable new key does not bring the old opt-out back. A text check proves the rule is linked, not whether the model fetches the records. The replay stops after seed Step 3.

Bind the verified home after successful restoration, including a newly provisioned spec seed. Skip binding on refusal, hotfix dispatch or a brainstorming offer.

Remove retired Baseline continuation and anchor/quote-integrity/table-closure rows from `skills/gauntlet-resume/reference/plan-repair.md`, keeping `paths-exist` and `tests-block` repair with direct main-session plan edits and parent `plan_check`. Selected replay (`paths-exist-from-deleted-files`) provides sample-scoped coverage, not a target-wide pass.

On an unsuperseded home return, follow the admission command's verdict after the boundary. The returned-line-recovery replay supplies the verdict for a clean child commit and checks that resume does not charge a second attempt.

Use the human's existing admission answer and render the recovered rows from disk. Show the ledger allowance before continuing verify and ship briefs, even when all rows are closed. Compare the last two rounds at a spent counter. The selected snapshots distinguish a changed assertion or converging review from a repeated failure; they replay instructions, not live repairs.

Accept only current-format briefs and ledgers through the single gauntlet-resume entry point. Load loop restoration, plan restoration and plan repair from their owning references, and load coordinated rules only for multi-leg briefs. Preserve the continuation skill, phase, exact task snapshot and fresh-gate boundary for current-format brainstorm, plan, implement, verify and ship briefs. Recover current ledger returns from ledger-held attribution before dispatch, without a tracker call for the ledger list and with only non-ledger tasks initialized before plan_check on verify or ship restore, without counting a consumed attempt twice; preserve mixed verification/conformance tasks and plan baseline upgrades. Stop old ledgers at admission with the unsupported-format sentence and recovery pointer, without conversion or tracker mutation. Selected text replays compare supplied observations with the pre-tracker driver; they do not prove live reads or tracker execution. Coverage is sample-scoped, not a target-wide pass.

Stop before restoring either tracker: name the numbered gauntlet command only for an identified spec PR, point a recorded create failure to the create-only retry, and otherwise ask for the draft PR.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| seed-telemetry-namespace-fallback | anthropic/claude-opus-5-5 | improved | 9631 | opt-out: fails -> holds (unplanned improvement); empty: fails -> holds (intended change); malformed: fails -> holds (intended change) |
| seed-telemetry-namespace-fallback | github-copilot/gpt-6.1-sol | improved | 8327 | opt-out: fails -> holds (unplanned improvement); empty: fails -> holds (intended change); malformed: fails -> holds (intended change) |

## Feedback

- seed-telemetry-namespace-fallback / anthropic/claude-opus-5-5: The per-file key selection in After moved all three facts: each file now takes `gauntlet` when present (even `{}` or `"off"`) and `piGauntlet` only when it is absent. Rows 2 and 3 therefore ignore the project's old-key opt-out, keep the preset's enabled telemetry, fetch `refs/telemetry/records` from `https://example.test/metrics.git` and stop with `spec already shipped at 2026-01-05T12:00:00Z - write a superseding spec`. Row 1 still lets the project's `piGauntlet` `enabled: false` replace the preset value whole-object, requests no lookups and admits the seed. One result differs from your expectation: opt-out fails in Before rather than holding. Before read `piGauntlet` in both files and said the preset's `gauntlet` key was never consulted, so it reached the right outcome (skip, admit) but not the fact's "reads gauntlet in the preset" clause. After kept everything Before kept, so no wording needs to be restored. To make Row 1 robust, keep the explicit "present, even empty or malformed, wins; `piGauntlet` only when `gauntlet` is absent" sentence applied to each file separately. Consider also having the `enabled: false` branch say outright that no git-common-dir resolution, record read or ref fetch happens, since After's Row 1 only says "None".
- seed-telemetry-namespace-fallback / github-copilot/gpt-6.1-sol: The After wording's per-file key choice (`gauntlet` when the file has it, even empty or malformed, and `piGauntlet` only when it does not) moved all three facts to holds, and nothing Before kept was lost. Rows 2 and 3 now select the project's `gauntlet` key, ignore `piGauntlet`, keep the preset's enabled telemetry, fetch `refs/telemetry/records` from `https://example.test/metrics.git`, and stop with the shipped line at 2026-01-05T12:00:00Z. Row 1 reads `gauntlet` in the preset and `piGauntlet` in the project, lets the project's `enabled: false` win, and admits the seed with no path resolution, record read or fetch. One departure from your expectation: opt-out was expected holds -> holds, but Before fails it as written. Before reached the right outcome (skip and admit) but said the resolver uses `piGauntlet` in both files and that the preset's `gauntlet` object is not consulted, so it never read `gauntlet` in the preset. No wording change is needed to preserve anything; keep the explicit per-file selection rule and the statement that the two blocks in one file are never merged, since those are what carry all three rows.

exit: 0
