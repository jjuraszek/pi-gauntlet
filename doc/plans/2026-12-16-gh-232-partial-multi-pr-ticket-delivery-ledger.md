# Ledger - loop engine
**Spec:** `doc/specs/2026-12-16-gh-232-partial-multi-pr-ticket-delivery.md`
base: 97ba0c72e4b75ad8eb2e6c34116810ddb036c197
verification: npm test
checks: commands
iterations: 2
allowance: 10
returned: 1 | home | d7738dd68c8ebbfaad52764878138e6b81028c3d

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 90 node --test scripts/brainstorming-contract.test.mjs; 71 passed, 0 failed |
| 2 | done | 0 | timeout -k 30 90 node --test scripts/brainstorming-contract.test.mjs; 71 passed, 0 failed |
| 3 | done | 0 | timeout -k 30 90 node --test scripts/brainstorming-contract.test.mjs; 71 passed, 0 failed |
| 4 | open | 0 | |
| 5 | open | 0 | |
| 6 | open | 0 | |
| 7 | open | 0 | |
| 8 | open | 0 | |

## Decisions

row 0 done | seeded 1 rows, closed 0 on baseline | row 1
row 1 done | Brainstorming confirms one same-ticket partition before ordinary cuts, and council protects the confirmed shares. | Reuse ticket-acceptance.md for partition routing and the council Human input contract for follow-up slices.
row 2 done | Added one-line dispositions for landed rows and split shares, with a single destination ref and a binding current share. | Use the grammar in ticket-acceptance.md and the Ticket contract present lint in spec-finalization.md for downstream readers.
row 3 done | Gather surfaces prior PRs and sibling specs, and the approval gate uses only current shares to recommend an engine. | Reuse gatherer.md's builds-on citation and spec-finalization.md's Scope cuts rule for follow-up cases.
