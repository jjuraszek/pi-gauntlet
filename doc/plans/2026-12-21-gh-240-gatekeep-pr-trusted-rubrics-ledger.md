# Ledger - loop engine
**Spec:** `doc/specs/2026-12-21-gh-240-gatekeep-pr-trusted-rubrics.md`
base: 1e5fc7e6227004db124b8912dae2e17cdc0dcccb
verification: npm test
checks: commands
iterations: 2
allowance: 10
returned: 1 | home | 01d049315e940892e3661b7ca008255126766e24

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 60 node --test scripts/gatekeep-trusted-policy.test.mjs scripts/gatekeep-reject.test.mjs extensions/lib/rules-walk.test.ts bin/gauntlet-rules-walk.test.mjs; 44 passed including real Git smoke and four review callers; 4 passed in test_trusted_policy.py; Pyright and Ruff format/check passed on both trusted policy files |
| 2 | open | 0 | timeout -k 30 30 node --test scripts/gatekeep-fix-loop-contract.test.mjs; 6 passed, 2 failed; loop persona lacks Rules: none and shared worker context lacks Trusted policy bundle: |
| 3 | done | 0 | timeout -k 30 60 node --test scripts/gatekeep-trusted-policy.test.mjs; 5 passed including set delegation and sync recovery mapping |
| 4 | done | 0 | timeout -k 30 60 node --test scripts/gatekeep-trusted-policy.test.mjs; 5 passed including the Conventions precedence check |
| 5 | done | 0 | timeout -k 30 10 python3 -c 'assert not any(name in open("skills/gatekeep-pr/verifier-brief.md").read() for name in ("review-baseline.md", "REVIEW.md", "ARCHITECTURE.md"))'; Verify brief assigns no review policy duties |
| 6 | open | 0 | |

## Decisions

row 0 done | seeded 5 rows, closed 1 on baseline | row 1
row 1 done | Both harnesses now supply pinned, indexed policy bundles to all four reviewer modes and stop on collection failure. | Reuse trusted_policy.py build --role repair with assessment.md's BASE_SHA and MB, and extend scripts/gatekeep-trusted-policy.test.mjs.
row 3 done | Set orchestration reports a failed policy collection after entry-sync recovery and leaves handoffs to the single-PR procedure. | Reuse the set delegation check in scripts/gatekeep-trusted-policy.test.mjs when changing the repair handoff.
row 4 done | The review rubric now puts sound boundaries and governing rules ahead of bad neighboring precedent even without a written rule. | Use review-baseline.md as the rubric input for the conventions-over-precedent sample.
