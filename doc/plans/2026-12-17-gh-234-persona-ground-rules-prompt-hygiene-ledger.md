# Ledger - loop engine
**Spec:** `doc/specs/2026-12-17-gh-234-persona-ground-rules-prompt-hygiene.md`
base: 4b845844464bda3c3d4fc6a4b8aad1ff029b0e5f
verification: npm test
checks: commands
iterations: 4
allowance: 10
returned: 3 | home | 79490023c6c978b41796043af490ceab32c778cb

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 45 node --test scripts/brainstorming-contract.test.mjs; 72 passed, 0 failed |
| 2 | done | 1 | timeout -k 30 10 perl -0777 -ne 'exit !(/Correctness.*never hunt speculative edge cases.*one failing input.*owning cause/ and /Simplicity.*severity.*consequence.*omit `input:`/ and /`delete:`.*guard.*guaranteed by the caller or owning boundary.*`shrink:`/ and /`shrink:`.*bypass.*repository helper or abstraction.*name the helper/ and /failing input and its source/)' agents/wave-reviewer.md; all five priority and input checks passed |
| 3 | done | 1 | timeout -k 30 45 node --test scripts/loop-implementer-actions.test.mjs; 10 passed, 0 failed |
| 4 | open | 0 | |
| 5 | done | 0 | timeout -k 30 45 node --test scripts/loop-implementer-actions.test.mjs; 10 passed, 0 failed |
| 6 | open | 0 | |
| 7 | open | 0 | |
| 8 | open | 0 | |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 1
row 1 done | The council critic now flags symptom patches, parallel abstractions, repository guideline violations and speculative guards while retaining required safety checks. | Use agents/spec-council-member.md for the root-cause-and-defensive-guards and in-scope-excess evals.
row 2 done | The wave reviewer now flags symptom patches under Correctness and redundant guards and bypassed helpers under Simplicity without hunting speculative inputs. | Use agents/wave-reviewer.md for the symptom-patch-and-redundant-guard and rare-input-is-minor evals.
row 3 done | Both workers now follow local idioms, refine abstractions, validate once and fix the owning cause or report out-of-scope edits through their own contracts. | Use agents/implementer.md and agents/loop-implementer.md for the root-cause-and-boundary-validation evals.
row 5 done | Both workers retain the ordered reuse ladder and use only their own return instructions for work already satisfied. | Run scripts/loop-implementer-actions.test.mjs to check the ladder, cross-scope calls and engine-specific returns.
