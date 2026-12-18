# Ledger - loop engine
**Spec:** `doc/specs/2026-12-17-gh-235-split-near-ceiling-instruction-files.md`
base: dd51498f1c43172d13fd8a436fcb9495acfbfd76
verification: npm test
checks: commands
iterations: 9
allowance: 10
returned: 8 | home | 061f24e1320dcf679b42c3145f1c195cdbddad5d

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 10 python3 -c 'assert all(0 < len(b := open(p,"rb").read()) < 40000 and len(b.splitlines()) < 450 for p in __import__("sys").argv[1:])' skills/gatekeep-pr/reference/{post-selection-loop,delivery-exit,fix-wave,fix-wave-push}.md; four files pass, maximum 36118 bytes and 245 lines; 10 loop triggers and moved fragments verified against baseline blocks; 222 targeted tests passed and all three gatekeep eval targets prepared on both arms |
| 2 | done | 1 | timeout -k 30 10 python3 -c 'assert all(0 < len(b := open(p,"rb").read()) < 40000 and len(b.splitlines()) < 450 for p in __import__("sys").argv[1:])' skills/gatekeep-pr/{verification,verifier,reviewer}-brief.md; three briefs pass, maximum 28665 bytes and 263 lines; standalone payloads, baseline blocks and role links checked for both harnesses; 198 targeted tests passed and three eval targets prepared on both arms |
| 3 | done | 1 | timeout -k 30 10 python3 -c 'assert all(0 < len(b := open(p,"rb").read()) < 40000 and len(b.splitlines()) < 450 for p in __import__("sys").argv[1:])' skills/gauntlet/conformance-{check,gaps}.md skills/shape-ticket/{SKILL,reference/ac-integrity-gate,reference/roast}.md; five files pass, maximum 28480 bytes and 347 lines; moved blocks, anchors, gate sources, placement and temp paths checked; 275 targeted tests passed and five eval targets prepared on both arms, separate disposition ownership check still fails as recorded for row 7 |
| 4 | done | 1 | timeout -k 30 10 python3 -c 'assert all(0 < len(b := open(p,"rb").read()) < 40000 and len(b.splitlines()) < 450 for p in __import__("sys").argv[1:])' skills/check-delivery/{SKILL,reference/delivery-overrides,reference/descope-edits}.md; three files pass under both limits; baseline blocks, first-use links and fragments verified; 13 authoring checks passed and 24 samples prepared on both arms |
| 5 | done | 1 | timeout -k 30 10 python3 -c 'assert "### Shared selection core" in open("skills/shape-ticket/reference/tracker-ladder.md").read() and all((s := open("skills/"+k+"/SKILL.md").read()).count("../shape-ticket/reference/tracker-ladder.md#shared-selection-core")==n and "no probing for others" not in s and "load `/skill:linear`" not in s for k,n in [("check-delivery",1),("chase-bug",2)])'; three links and direct response-channel path verified; 34 tree checks, 29 replay tests and six Claude smoke checks passed; separate delivery authoring suite reports 10 stale saved eval checks outside tracker selection |
| 6 | done | 1 | timeout -k 30 10 python3 -c 'assert (lambda m,r,w: all(m.count("Read [tdd-"+f+".md]")==1 for f in ("rationalizations","when-stuck")) and all(s in r for s in ("Manual test faster","This is different because...","Add tests for the code you\x27re changing")) and "Test setup huge" in w and all((m+r+w).count(s)==1 for s in ("Excuse \x7c Reality","Problem \x7c Solution","## Red Flags","## Verification Checklist","## Debugging Integration")))(*(open(p).read() for p in __import__("sys").argv[1:]))' skills/gauntlet/implement/tdd{,-rationalizations,-when-stuck}.md; both triggers, merged rows and single owners verified; 34 tree checks passed |
| 7 | done | 1 | timeout -k 30 30 node --test scripts/ac-definition-owner.test.mjs; 7 passed, 0 failed; 72 brainstorming contract checks and 9 test_prior_delivery.py checks passed; no added persona loads or changes to prior_delivery.py |
| 8 | done | 1 | timeout -k 30 30 node --test scripts/gatekeep-{fix-loop-contract,comment-reconcile,auto-deliver,set-post}.test.mjs; 112 passed, 0 failed; persona frontmatter matches baseline byte for byte |
| 9 | open | 0 | |
| 10 | open | 0 | |

## Decisions
row 0 done | seeded 5 rows, closed 0 on baseline | row 1
row 1 done | Split delivery exits and pre-push review from the gatekeep loop and wave, retargeted callers and tests, and updated eval assemblies. | Use delivery-exit.md for exit checks and fix-wave-push.md for re-review tasks and push evidence in the role briefs.
row 2 done | Split the Gatherer, Verifier and Reviewer briefs, passed reviewer run states through the digest before Verify, and updated dispatch, tests and eval assemblies. | Use verifier-brief.md for evidence decisions and reviewer-brief.md for comment triage and approach checks.
row 3 done | Split conformance gap handling, the ticket integrity gate and roast into triggered references and updated gate sources, tests and eval assemblies. | Use conformance-gaps.md for repair and step-6 stops, ac-integrity-gate.md for sorting and splits, and roast.md for council dispatch.
row 4 done | Split delivery overrides, idempotency and descope edits into triggered references and updated batch links and both delivery eval assemblies. | Use delivery-overrides.md for slot defaults and repeat writes and descope-edits.md for strike previews and patches.
row 5 done | Centralized tracker exclusivity and Linear setup, kept caller-specific ladders local and updated the chase-bug eval and override checks. | Link to tracker-ladder.md#shared-selection-core for rung 0 without importing ticket authoring defaults.
row 6 done | Merged the TDD tables into their linked references and kept red flags, verification and debugging in the main guide. | Use tdd-rationalizations.md and tdd-when-stuck.md as the sole table owners for separator cleanup.
row 7 done | Linked spec validation to the ticket disposition table and retargeted the syntax checks to its sole skill-side owner. | Use ticket-acceptance.md#ticket-acceptance-criteria for disposition syntax and ac-definition-owner.test.mjs to check ownership.
row 8 done | Moved child execution, isolation and exact recovery results into the gatekeeper persona and kept dispatch and result routing in the parent. | Use agents/pr-gatekeeper.md for child rules and batch.md for the parent handoff.
