# Ledger - loop engine
**Spec:** `doc/specs/2026-12-21-gh-241-rules-over-neighbors.md`
base: c76a2cdb29dff2be30419bbc46564471ab362a03
verification: npm test
checks: commands
iterations: 4
allowance: 10
returned: 6 | home | 96ce3c439a97307f8d69b7132f89cdfb29a65f44

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 60 node --test extensions/lib/rules-walk.test.ts bin/gauntlet-rules-walk.test.mjs scripts/brainstorming-contract.test.mjs; 83 passed; 0 failed |
| 2 | done | 1 | timeout -k 30 100 node --test scripts/brainstorming-contract.test.mjs scripts/loop-engine-contract.test.mjs scripts/loop-implementer-actions.test.mjs; 145 passed; 0 failed |
| 3 | done | 0 | timeout -k 30 60 node --test scripts/brainstorming-contract.test.mjs scripts/loop-implementer-actions.test.mjs; 87 passed; 0 failed |
| 4 | done | 0 | timeout -k 30 60 node --test scripts/brainstorming-contract.test.mjs; 76 passed; 0 failed |
| 5 | done | 0 | timeout -k 30 60 node --test scripts/brainstorming-contract.test.mjs; 76 passed; 0 failed |
| 6 | done | 1 | timeout -k 30 120 node --test eval/lib/prepare.test.mjs scripts/gauntlet-tree-lint.test.mjs scripts/packed-install-smoke.test.mjs scripts/loop-implementer-actions.test.mjs; 88 passed, 0 failed; node eval/run.mjs ran only the eight D6 samples, all 68 candidate facts held across two models; 18 files under 500 lines and persona frontmatter unchanged |

## Decisions

row 0 done | seeded 1 rows, closed 0 on baseline | row 1
row 1 done | The shared walk collects architecture and one-hop guide links, excludes review aliases, and preserves missing links and the empty-leg fallback. | Run bin/gauntlet-rules-walk.mjs with --worktree and --path or --diff, adding --rev for pinned policy and --format json for handoffs.
row 2 done | Scouts, workers and reviewers receive checkout-specific rules, with PR recon pinned to the fetched base and review rubrics separate. | Use Collect policy in conformance-check.md before each verify review or repair and pass rules-walk: for main loop workers.
row 3 done | All five roles favor rules and sound boundaries over nearby examples and flag unrelated debt without extending it. | Use the worker reporting rules in agents/implementer.md and agents/loop-implementer.md to check follow-ups and bounded decision rationales.
row 4 done | Design critics and code reviewers apply five structural checks with role-specific severity and respect pinned review rubrics. | Use the matching checks in agents/spec-council-member.md and agents/wave-reviewer.md to build critique and review samples.
row 5 done | Contract checks confirm both engines use the existing whole-diff verification review and seven non-code roles stay free of architecture and rubric duties. | Run scripts/brainstorming-contract.test.mjs to check both engine routes and role exclusions.
row 6 done | Both workers name the specific neighboring violation, and all 68 candidate facts held across the eight selected samples. | Reuse the sample records and partial reports under eval/ to compare rule handoffs and debt reporting on each target.
amended | 1 item(s) | Record council as an intent-only eval refresh
