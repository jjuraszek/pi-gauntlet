# Ledger - loop engine
**Spec:** `doc/specs/2026-12-17-gh-234-persona-ground-rules-prompt-hygiene.md`
base: 4b845844464bda3c3d4fc6a4b8aad1ff029b0e5f
verification: npm test
checks: commands
iterations: 3
allowance: 10
returned: 2 | home | 5b11a08f9b3241b05fcf01eb9bd574b91f881bd7

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 45 node --test scripts/brainstorming-contract.test.mjs; 72 passed, 0 failed |
| 2 | done | 1 | timeout -k 30 10 perl -0777 -ne 'exit !(/Correctness.*never hunt speculative edge cases.*one failing input.*owning cause/ and /Simplicity.*severity.*consequence.*omit `input:`/ and /`delete:`.*guard.*guaranteed by the caller or owning boundary.*`shrink:`/ and /`shrink:`.*bypass.*repository helper or abstraction.*name the helper/ and /failing input and its source/)' agents/wave-reviewer.md; all five priority and input checks passed |
| 3 | open | 0 | |
| 4 | open | 0 | |
| 5 | open | 0 | |
| 6 | open | 0 | |
| 7 | open | 0 | |
| 8 | open | 0 | |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 1
row 1 done | The council critic now flags symptom patches, parallel abstractions, repository guideline violations and speculative guards while retaining required safety checks. | Use agents/spec-council-member.md for the root-cause-and-defensive-guards and in-scope-excess evals.
row 2 done | The wave reviewer now flags symptom patches under Correctness and redundant guards and bypassed helpers under Simplicity without hunting speculative inputs. | Use agents/wave-reviewer.md for the symptom-patch-and-redundant-guard and rare-input-is-minor evals.
