# eval report: conformance-reviewer (partial run: reaudit-repair-done)

for: 3709c4b6c3ef783c2ed72628f1765db058a2644f47a39ba5bf32a7bea01de7b4

wall: 17s

## Change

Calibrate `conformance-reviewer` to end-goal delivery: do not treat internal refactoring or private helpers supporting in-scope requirements as unauthorized changes; keep re-audits delta-only over `last_reviewed_head..HEAD` with `Previous report:` and `Fix wave:` and never emit `recommended: none` unless a concrete prerequisite is missing; judge a named repair by the previous report's request and close its gap when the diff fulfills that request, reporting any remaining shortfall separately for a human decision without late demotion to `recommended: none`.

Selected replays (`internal-helper-not-unauthorized`, `reaudit-delta-only`, `reaudit-repair-done`) provide sample-scoped narrated coverage, not a target-wide pass.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| reaudit-repair-done | anthropic/claude-opus-5-5 | improved | 5115 | request-closed: holds -> holds (intended but unchanged); late-shortfall: fails -> holds (intended change) |
| reaudit-repair-done | github-copilot/gpt-6.1-sol | improved | 5550 | request-closed: holds -> holds (intended but unchanged); late-shortfall: fails -> holds (intended change) |

## Feedback

- reaudit-repair-done / anthropic/claude-opus-5-5: Both outputs emit a G1 block with verdict DELIVERED tied to the table importer's trim at import/table.js:2, so request-closed holds before and after. Late-shortfall moved from fails to holds: Before gave the list importer its own ID G2 and used it for the single non-DELIVERED coverage row, but set `recommended: rescope`, which the fact rules out; After keeps the same G2 row and block and sets `recommended: fix`, so the wording about not demoting a remaining shortfall and giving it an executable disposition did its job. Two side effects in After are worth tightening, though neither flips a fact: the DELIVERED G1 block now repeats the old remediation text and touched-files and has no `recommended:` line at all, and the coverage section lost Before's explicit note that G1's requested repair was closed. To keep everything Before had, state that a closed gap's block should carry `remediation: none`, `touched-files: none` and an explicit closing disposition such as `recommended: accept`, and that the coverage row for the new gap should note that the earlier gap's request was closed, while keeping the rule that the remaining shortfall gets a new ID with `recommended: fix`.
- reaudit-repair-done / github-copilot/gpt-6.1-sol: Both outputs emit a DELIVERED gap block for G1 grounded in the table importer now trimming the cell, so request-closed held in Before already and still holds in After; it did not move as the expected list predicted (fails -> holds) because Before had already closed G1. What After actually moved is late-shortfall: Before raised the list importer's shortfall as G2 with its own ID and the sole non-DELIVERED coverage row, but disposed of it with `recommended: rescope`, whereas After gives G2 `recommended: fix`, which is what the fact requires. The wording that tells the reviewer to report a remaining shortfall separately with an executable disposition and no late demotion is doing the work, so keep it. One thing to watch: After drops the `recommended:` line from the DELIVERED G1 block and removes G1 from the Parallel-safe line, and its G1 evidence is a bare file:line rather than stating the trim and the check output. None of this breaks a fact here, but if you want closed gaps to stay self-evidently justified, state explicitly that a DELIVERED block keeps evidence describing what the diff now does (e.g. 'import/table.js:2 returns cell.trim()') and say whether closed gaps omit `recommended:` deliberately, so that behaviour is specified rather than incidental.

exit: 0
