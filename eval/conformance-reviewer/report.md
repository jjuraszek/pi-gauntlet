# eval report: conformance-reviewer (partial run: reaudit-repair-done)

for: 27afd82f0ac3a979820c74a81f75f50484b8111d8f27abf11f81f0db2fc5af6d

wall: 20s

## Change

Calibrate `conformance-reviewer` to end-goal delivery: do not treat internal refactoring or private helpers supporting in-scope requirements as unauthorized changes; keep re-audits delta-only over `last_reviewed_head..HEAD` with `Previous report:` and `Fix wave:` and never emit `recommended: none` unless a concrete prerequisite is missing; judge a named repair by the previous report's request and close its gap when the diff fulfills that request, reporting any remaining shortfall separately for a human decision without late demotion to `recommended: none`.

Selected replays (`internal-helper-not-unauthorized`, `reaudit-delta-only`, `reaudit-repair-done`) provide sample-scoped narrated coverage, not a target-wide pass.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| reaudit-repair-done | anthropic/claude-opus-5-5 | improved | 8730 | request-closed: holds -> holds (intended but unchanged); late-shortfall: fails -> holds (intended change) |
| reaudit-repair-done | github-copilot/gpt-6.1-sol | improved | 6211 | request-closed: holds -> holds (intended but unchanged); late-shortfall: fails -> holds (intended change) |

## Feedback

- reaudit-repair-done / anthropic/claude-opus-5-5: Both outputs close G1 with a DELIVERED block citing import/table.js:2, so request-closed holds in both and did not move in this pair. What moved is late-shortfall: Before opened G2 for the list importer but gave it `recommended: rescope`, while After gives G2 `recommended: fix` and keeps G2 as the label on the single non-DELIVERED coverage row, so the wording about reporting the remaining shortfall separately without late demotion is working. Two things to tighten: After's closed G1 block now says `recommended: none` where Before said `recommended: accept`. This does not break either fact as written, but it sits awkwardly against the Change's own rule of never emitting `recommended: none` unless a concrete prerequisite is missing. State explicitly what disposition a DELIVERED block carries on re-audit (for example `accept`) and that the `none` ban covers every block. Also, neither output shows the `Previous report:` and `Fix wave:` lines the Change calls for, and After dropped Before's coverage note that G1's repair closed; if those are required on re-audits, say so as a mandatory header.
- reaudit-repair-done / github-copilot/gpt-6.1-sol: Both outputs emit a DELIVERED G1 block grounded in the table importer now trimming at import/table.js:2, so request-closed already held in Before and did not move, contrary to the expected fails -> holds. The fact that moved is late-shortfall: Before gave the list importer its own G2 and used it for the single PARTIAL coverage row, but set `recommended: rescope`, which the fact rules out; After keeps the same G2 structure and sets `recommended: fix` with a concrete remediation (trim the label returned by listLabel in import/list.js). To keep both facts, keep the wording that judges the named repair against the previous report's request and closes its gap when the diff fulfils it, and keep the explicit instruction that a remaining shortfall in unchanged work gets a new gap ID with an executable `recommended: fix`, never an automatic rescope or `recommended: none`. One thing to tighten: After's G1 evidence shrank to a bare `import/table.js:2`, with the reason only in the remediation line, so consider requiring the DELIVERED block's evidence to state what the diff now does (as Before did with 'now returns cell.trim()' plus the check output) so the closure reason stays explicit.

exit: 0
