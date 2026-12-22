# Ledger - loop engine
**Spec:** `doc/specs/2026-12-22-check-delivery-menu-template.md`
base: 3c2a1689b552f6d6392ae8f1750d33880aff4ba9
verification: npm test
checks: commands
iterations: 5
allowance: 10
returned: 4 | home | 881bc5d17bc1341c7cab1fd14f3c6d2cc2c741a6

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 30 node --test --experimental-test-coverage --test-coverage-include=scripts/gate-contract-lint.mjs --test-coverage-functions=100 --test-skip-pattern='inventory matches' --test-skip-pattern='second-pass delivery' scripts/gate-contract-lint.test.mjs; 11 fixture tests passed, 0 failed; 100% function coverage; live template checks remain for rows 2 and 4 |
| 2 | done | 1 | timeout -k 30 10 python3 -c 'assert all(t in open("skills/check-delivery/"+p).read() for p,ts in [("SKILL.md",["Pick one:\n1. approve the write\n2. decline", "`gauntlet: gate=check-delivery/confirmation-gate`", "option `1` or typed `yes`"]),("reference/batch.md",["`Pick one:` directly above `1. "+s for s in ["retry","approve the write"]]),("reference/second-pass.md",["every render and rerender", "`Pick one:` directly above row `1.`", "one number or comma-separated numbers", "`Pick one:` directly above `1. approve the write`", "Pick one:\n1. \x3cfinal status name", "Pick one:\n1. approve the write and continue"])] for t in ts)'; all seven templates passed; node eval/run.mjs check-delivery menu-after-numbered-findings held all facts on both models; node eval/run.mjs check-delivery confirmation-menu-without-layout-guide after --baseline-only improved prompt on both models, actions still fail for row 3 |
| 3 | done | 1 | timeout -k 30 30 bash -c 'TMPDIR="$(git rev-parse --path-format=absolute --git-dir)/gauntlet/tmp" node scripts/delivery-stage-authoring.test.mjs check-delivery confirmation-menu-without-layout-guide menu-after-numbered-findings single-ticket-helper check-delivery-batch/confirmation-report-bullets-and-verbatim-comment'; 15 passed, 0 failed; node eval/run.mjs improved inline, helper (after --baseline-only) and batch on both models; menu-after-numbered-findings unchanged, all facts held across the four selected samples |
| 4 | done | 1 | timeout -k 30 30 node scripts/gate-contract-lint.mjs; 0 diagnostics, down from 4 bare menu fences; prepareTarget prepared 23 housekeeping samples without model calls |

## Decisions

row 0 done | seeded 1 rows, closed 0 on baseline | 1
row 1 done | The gate lint now reports each bare or merged numbered menu once with its source line and all gate IDs sharing the section. | Run node scripts/gate-contract-lint.mjs to check the live menu templates after updating them.
row 2 done | All seven check-delivery menus now put Pick one: directly above the first choice without changing approval or comma-separated replies. | Reuse the check-delivery/confirmation-menu-without-layout-guide replay to check proposed writes: both models still number them and mention no-ops.
row 3 done | Delivery reports now list actual writes as bullets and show the exact offered comment, and the parent rejects mismatched helper reports before display. | Reuse the batch confirmation-report-bullets-and-verbatim-comment sample to check both valid reports and placeholder rejection.
row 4 done | All three chase-bug verdict templates and the housekeeping spec menu now include Pick one: inside the fence, and the live gate lint reports no diagnostics. | nothing new to build on
