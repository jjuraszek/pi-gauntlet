# Ledger - loop engine
**Spec:** `doc/specs/2026-12-17-gh-234-persona-ground-rules-prompt-hygiene.md`
base: 4b845844464bda3c3d4fc6a4b8aad1ff029b0e5f
verification: npm test
checks: commands
iterations: 8
allowance: 10
returned: 8 | home | 2fe1b8df548ddf0a82976bfa78c752ef96189896

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 45 node --test scripts/brainstorming-contract.test.mjs; 72 passed, 0 failed |
| 2 | done | 1 | timeout -k 30 10 perl -0777 -ne 'exit !(/Correctness.*never hunt speculative edge cases.*one failing input.*owning cause/ and /Simplicity.*severity.*consequence.*omit `input:`/ and /`delete:`.*guard.*guaranteed by the caller or owning boundary.*`shrink:`/ and /`shrink:`.*bypass.*repository helper or abstraction.*name the helper/ and /failing input and its source/)' agents/wave-reviewer.md; all five priority and input checks passed |
| 3 | done | 1 | timeout -k 30 45 node --test scripts/loop-implementer-actions.test.mjs; 10 passed, 0 failed |
| 4 | done | 1 | timeout -k 30 10 node -e 'require("node:assert")(require("node:child_process").execSync("git diff -U0 4b845844464bda3c3d4fc6a4b8aad1ff029b0e5f -- skills/ agents/conformance-reviewer.md").toString().toLowerCase().split("\n").filter(l=>l.startsWith("+")).every(l=>!["root cause","owning cause","owning boundary","symptom","abstraction","idiom","defensive","validate once","impossible state"].some(t=>l.includes(t))))'; no added ground rules in skills or the conformance reviewer |
| 5 | done | 0 | timeout -k 30 45 node --test scripts/loop-implementer-actions.test.mjs; 10 passed, 0 failed |
| 6 | done | 1 | timeout -k 30 45 node --test scripts/brainstorming-contract.test.mjs scripts/gauntlet-tree-lint.test.mjs; 106 passed, 0 failed; node eval/run.mjs council applier-dispatch and chair-file-only: all four cells unchanged after preserving complete human input; both tasks expand all protections without passing the token |
| 7 | done | 1 | timeout -k 30 45 node --test scripts/loop-implementer-actions.test.mjs scripts/brainstorming-contract.test.mjs eval/lib/prepare.test.mjs; 112 passed, 0 failed; five instruction files at most 197 lines and 20876 bytes; inspected the changes against forge rules and found no frontmatter or output template changes |
| 8 | done | 1 | timeout -k 30 10 python3 -c 'assert all(f"(partial run: {pair})" in (r:=open(f"eval/{t}/report.md").read()) and r.splitlines()[2]==open(f"eval/{t}/intent.md").readline().strip() and r.strip().endswith("exit: 0") and all(r.count("\n\x7c "+s+" \x7c")==2 for s in pair.split(", ")) for t,pair in zip(["spec-council-member","wave-reviewer","implementer","loop-implementer","council"],["root-cause-and-defensive-guards, in-scope-excess","symptom-patch-and-redundant-guard, rare-input-is-minor",*2*["root-cause-and-boundary-validation, reuse-existing-helper"],"applier-dispatch, chair-file-only"]))'; five partial reports match intent bindings and contain two models per sample; node eval/run.mjs on eight selected persona samples yielded 2 improved and 14 unchanged cells; both existing council samples retained 4 unchanged cells |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 1
row 1 done | The council critic now flags symptom patches, parallel abstractions, repository guideline violations and speculative guards while retaining required safety checks. | Use agents/spec-council-member.md for the root-cause-and-defensive-guards and in-scope-excess evals.
row 2 done | The wave reviewer now flags symptom patches under Correctness and redundant guards and bypassed helpers under Simplicity without hunting speculative inputs. | Use agents/wave-reviewer.md for the symptom-patch-and-redundant-guard and rare-input-is-minor evals.
row 3 done | Both workers now follow local idioms, refine abstractions, validate once and fix the owning cause or report out-of-scope edits through their own contracts. | Use agents/implementer.md and agents/loop-implementer.md for the root-cause-and-boundary-validation evals.
row 5 done | Both workers retain the ordered reuse ladder and use only their own return instructions for work already satisfied. | Run scripts/loop-implementer-actions.test.mjs to check the ladder, cross-scope calls and engine-specific returns.
row 4 done | Verified that neither skills nor the conformance reviewer gained ground-rule prose. | nothing new to build on
row 6 done | Council dispatches expand one shared protection block and keep human input separate while the solo worker retains its own rules. | Use eval/council/report.md for the applier-dispatch and chair-file-only partial evidence and scripts/brainstorming-contract.test.mjs to check all three task templates.
row 7 done | Refreshed six eval bindings and verified the prompt edits, size limits and deterministic contracts. | Keep the current for: lines in the four persona intent files when adding sample facts unless the assembled prompts change.
row 8 done | Added four ground-rule samples and updated persona intents and partial reports with two improved and fourteen unchanged model cells. | Reuse the selected sample records under eval for comparison and the five partial reports for sample-scoped evidence.
