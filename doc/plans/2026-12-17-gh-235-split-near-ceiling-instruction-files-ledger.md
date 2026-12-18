# Ledger - loop engine
**Spec:** `doc/specs/2026-12-17-gh-235-split-near-ceiling-instruction-files.md`
base: dd51498f1c43172d13fd8a436fcb9495acfbfd76
verification: npm test
checks: commands
iterations: 5
allowance: 10
returned: 4 | home | 834ae04ad6644ea01f336166b63d00bda1c7227f

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 10 python3 -c 'assert all(0 < len(b := open(p,"rb").read()) < 40000 and len(b.splitlines()) < 450 for p in __import__("sys").argv[1:])' skills/gatekeep-pr/reference/{post-selection-loop,delivery-exit,fix-wave,fix-wave-push}.md; four files pass, maximum 36118 bytes and 245 lines; 10 loop triggers and moved fragments verified against baseline blocks; 222 targeted tests passed and all three gatekeep eval targets prepared on both arms |
| 2 | done | 1 | timeout -k 30 10 python3 -c 'assert all(0 < len(b := open(p,"rb").read()) < 40000 and len(b.splitlines()) < 450 for p in __import__("sys").argv[1:])' skills/gatekeep-pr/{verification,verifier,reviewer}-brief.md; three briefs pass, maximum 28665 bytes and 263 lines; standalone payloads, baseline blocks and role links checked for both harnesses; 198 targeted tests passed and three eval targets prepared on both arms |
| 3 | done | 1 | timeout -k 30 10 python3 -c 'assert all(0 < len(b := open(p,"rb").read()) < 40000 and len(b.splitlines()) < 450 for p in __import__("sys").argv[1:])' skills/gauntlet/conformance-{check,gaps}.md skills/shape-ticket/{SKILL,reference/ac-integrity-gate,reference/roast}.md; five files pass, maximum 28480 bytes and 347 lines; moved blocks, anchors, gate sources, placement and temp paths checked; 275 targeted tests passed and five eval targets prepared on both arms, separate disposition ownership check still fails as recorded for row 7 |
| 4 | done | 1 | timeout -k 30 10 python3 -c 'assert all(0 < len(b := open(p,"rb").read()) < 40000 and len(b.splitlines()) < 450 for p in __import__("sys").argv[1:])' skills/check-delivery/{SKILL,reference/delivery-overrides,reference/descope-edits}.md; three files pass under both limits; baseline blocks, first-use links and fragments verified; 13 authoring checks passed and 24 samples prepared on both arms |
| 5 | open | 0 | |
| 6 | open | 0 | |
| 7 | open | 0 | timeout -k 30 30 node --test scripts/ac-definition-owner.test.mjs; 6 passed, 1 failed; spec-finalization.md repeats the exactly one trailer rule |
| 8 | open | 0 | |
| 9 | open | 0 | |
| 10 | open | 0 | |

## Decisions
row 0 done | seeded 5 rows, closed 0 on baseline | row 1
row 1 done | Split delivery exits and pre-push review from the gatekeep loop and wave, retargeted callers and tests, and updated eval assemblies. | Use delivery-exit.md for exit checks and fix-wave-push.md for re-review tasks and push evidence in the role briefs.
row 2 done | Split the Gatherer, Verifier and Reviewer briefs, passed reviewer run states through the digest before Verify, and updated dispatch, tests and eval assemblies. | Use verifier-brief.md for evidence decisions and reviewer-brief.md for comment triage and approach checks.
row 3 done | Split conformance gap handling, the ticket integrity gate and roast into triggered references and updated gate sources, tests and eval assemblies. | Use conformance-gaps.md for repair and step-6 stops, ac-integrity-gate.md for sorting and splits, and roast.md for council dispatch.
row 4 done | Split delivery overrides, idempotency and descope edits into triggered references and updated batch links and both delivery eval assemblies. | Use delivery-overrides.md for slot defaults and repeat writes and descope-edits.md for strike previews and patches.
