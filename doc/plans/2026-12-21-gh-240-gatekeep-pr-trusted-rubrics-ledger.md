# Ledger - loop engine
**Spec:** `doc/specs/2026-12-21-gh-240-gatekeep-pr-trusted-rubrics.md`
base: 1e5fc7e6227004db124b8912dae2e17cdc0dcccb
verification: npm test
checks: commands
iterations: 4
allowance: 10
returned: 6 | home | f2274d9784d614b154048e0a518fe89fabbbad45

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 60 node --test scripts/gatekeep-trusted-policy.test.mjs scripts/gatekeep-reject.test.mjs extensions/lib/rules-walk.test.ts bin/gauntlet-rules-walk.test.mjs; 44 passed including real Git smoke and four review callers; 4 passed in test_trusted_policy.py; Pyright and Ruff format/check passed on both trusted policy files |
| 2 | done | 1 | timeout -k 30 30 node --test scripts/gatekeep-fix-loop-contract.test.mjs scripts/gatekeep-trusted-policy.test.mjs; 14 passed including both repair personas, fix-wave sync writers and real Git policy isolation |
| 3 | done | 0 | timeout -k 30 60 node --test scripts/gatekeep-trusted-policy.test.mjs; 5 passed including set delegation and sync recovery mapping |
| 4 | done | 0 | timeout -k 30 60 node --test scripts/gatekeep-trusted-policy.test.mjs; 5 passed including the Conventions precedence check |
| 5 | done | 0 | timeout -k 30 10 python3 -c 'assert not any(name in open("skills/gatekeep-pr/verifier-brief.md").read() for name in ("review-baseline.md", "REVIEW.md", "ARCHITECTURE.md"))'; Verify brief assigns no review policy duties |
| 6 | done | 1 | timeout -k 30 30 node --input-type=module -e 'import("./eval/run.mjs").then(({prepareTarget:f})=>{for(const target of ["gatekeep-pr","gatekeep-pr-scope","gatekeep-pr-merge-state"])if(!f({root:process.cwd(),target}).plans?.length)throw Error(target)})'; all three intent bindings prepared both arms; node eval/run.mjs gatekeep-pr ran only the six D6 samples, with all 38 candidate fact judgments holding; both models improved on all four handoffs and held on review judgment and conventions |

## Decisions

row 0 done | seeded 5 rows, closed 1 on baseline | row 1
row 1 done | Both harnesses now supply pinned, indexed policy bundles to all four reviewer modes and stop on collection failure. | Reuse trusted_policy.py build --role repair with assessment.md's BASE_SHA and MB, and extend scripts/gatekeep-trusted-policy.test.mjs.
row 3 done | Set orchestration reports a failed policy collection after entry-sync recovery and leaves handoffs to the single-PR procedure. | Reuse the set delegation check in scripts/gatekeep-trusted-policy.test.mjs when changing the repair handoff.
row 4 done | The review rubric now puts sound boundaries and governing rules ahead of bad neighboring precedent even without a written rule. | Use review-baseline.md as the rubric input for the conventions-over-precedent sample.
row 2 done | Both harnesses now give file repairs and fix-wave sync writers fresh bundles of pinned policy instead of checkout rules. | Use fix-wave.md's Shared worker context and Row dispatch as the contracts for the two repair handoff samples.
row 6 done | Six focused replays passed on both models, covering pi and Claude Code handoffs, review judgments and departures from bad precedent. | Reuse eval/gatekeep-pr/report.md and its sample records to check all 38 candidate judgments without new model calls.
amended | 1 item(s) | Use examined_dirs for uncovered-directory checks
