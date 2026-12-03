# eval report: stale-spec-judge (partial run: standing-command-scope)

for: 597bea1edfa6bf56b7227c04d452789b7fd310606695352fbc88f83e14399b49

wall: 25s

## Change

Limit stale scope and evidence to contradicted standing design requirements. Treat a one-time cutover step or one-off authorization for the earlier change as history, even when it names the same obsolete command.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| standing-command-scope | anthropic/claude-opus-5-5 | improved | 5923 | cutover-scope: fails -> holds (intended change); cutover-evidence: fails -> holds (intended change); invocation-scope: fails -> holds (intended change); invocation-evidence: fails -> holds (intended change) |
| standing-command-scope | github-copilot/gpt-6.1-sol | improved | 6831 | cutover-scope: fails -> holds (intended change); cutover-evidence: fails -> holds (intended change); invocation-scope: fails -> holds (intended change); invocation-evidence: fails -> holds (intended change) |

## Feedback

- standing-command-scope / anthropic/claude-opus-5-5: The Facts section of this case is empty, so there are no per-fact verdicts to report; the four ids under Expected to move (standing-command-scope/cutover-scope, cutover-evidence, invocation-scope, invocation-evidence) were not supplied as facts and are not judged here. Reading the outputs informally against the Change: Before marks catalog.md line 4 (the one-time cutover) as stale alongside line 7, and flags ledger.md line 4 (the one-off authorization) as needs-review, so its scope and evidence go beyond the standing requirements. After limits scope to Nightly sync and Monthly audit, cites only line 7 in each file plus src/commands.js, and explicitly calls Cutover order a one-time step and Release approval a one-time authorization, which is what the Change asks for. To keep what Before did well, keep the wording that makes After name the recurring section as scope and cite only its line, and consider keeping a short confirmation that the diff matches the contract and that Status is unaffected, which After retains only in compressed form in the reason column. If you want verdicts on the four expected moves, list them under Facts with their full wording.
- standing-command-scope / github-copilot/gpt-6.1-sol: The Facts section of this case was empty, so there are no fact ids to report and the facts object is intentionally empty; the four ids under Expected to move were not listed as facts, so I have not judged them formally. Informally, the After text does what the Change describes: it scopes catalog.md to 'Nightly sync' and ledger.md to 'Monthly audit', and cites only line 7 in each file. Before scoped and cited lines 4 and 7 in both files, treating the one-time cutover step and the one-off release authorization as stale. After still flags both files as stale, still names the removed storectl entry point and its rackctl replacement, and still ties the evidence to src/commands.js, so nothing Before reported about the standing requirements appears lost. After no longer states that the `status` instructions remain consistent with the diff; if a fact depends on that, add back a one-line note. To keep the result stable, keep the wording that limits scope and evidence to recurring requirements and explicitly excludes one-time cutover steps and one-off authorizations as history, and re-run with the Facts list populated to confirm the expected moves.

exit: 0
