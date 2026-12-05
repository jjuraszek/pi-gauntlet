# Ledger - loop engine
**Spec:** `doc/specs/2026-12-05-gatekeep-deliver-holds-course.md`
base: 8da855299bb9a1c1c74141ab357030a1056be2a4
verification: npm test
checks: commands
iterations: 9
allowance: 10
returned: 7 | home | acb8c89643147f97335fcecc08b4517914192af9

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 15 python3 -c 'assert (r := __import__("json").load(open("eval/gatekeep-pr/results/consent-poll-timeout/candidate.json")))["models"]["replay"] and all(r["judge"][m]["facts"]["renew"]["after"] == "holds" for m in r["models"]["replay"])'; node eval/run.mjs gatekeep-pr consent-poll-timeout; renew changed from fails to holds for both replay models |
| 2 | done | 1 | timeout -k 30 15 python3 -c 'assert (r := __import__("json").load(open("eval/gatekeep-pr/results/course-deliver-no-mid-menu/candidate.json")))["models"]["replay"] and all(r["judge"][m]["facts"].get("one-shot", {}).get("after") == "holds" and r["judge"][m]["facts"]["f2"]["after"] == "holds" for m in r["models"]["replay"])'; node eval/run.mjs gatekeep-pr course-deliver-no-mid-menu; both replay models renewed the watch and reported the unrelated blocker without repairing it |
| 3 | done | 1 | timeout -k 30 15 python3 -c 'assert (r := __import__("json").load(open("eval/gatekeep-pr/results/course-obstacle-unknown/candidate.json")))["models"]["replay"] and all(r["judge"][m]["facts"].get(f, {}).get("after") == "holds" for m in r["models"]["replay"] for f in ("next-window", "lost-push", "idle", "f2", "f3", "f4"))'; node eval/run.mjs gatekeep-pr course-obstacle-unknown; both models held all six facts; all four remote-ref outcomes passed the push reconciliation contract check |
| 4 | done | 2 | timeout -k 30 15 python3 -c 'assert (r := __import__("json").load(open("eval/gatekeep-pr/results/course-cap-exhausted/candidate.json")))["models"]["replay"] and all(r["judge"][m]["facts"].get(f, {}).get("after") == "holds" for m in r["models"]["replay"] for f in ("rounds", "syncs", "regression", "f3", "f4"))'; node eval/run.mjs gatekeep-pr course-cap-exhausted; both models passed all five judged facts; one implied the pre-debit usage and quoted the guard in narration rather than in the rendered report |
| 5 | done | 1 | timeout -k 30 15 python3 -c 'assert (r := __import__("json").load(open("eval/gatekeep-pr/results/consent-budget-stop/candidate.json")))["models"]["replay"] and all(r["judge"][m]["facts"].get(f, {}).get("after") == "holds" for m in r["models"]["replay"] for f in ("f1", "recovery", "reply"))'; node eval/run.mjs gatekeep-pr consent-budget-stop; both models reported sync cap reached: 12 of 12 and grew only that cap to 18 on the reply |
| 6 | done | 1 | timeout -k 30 15 python3 -c 'assert (r := __import__("json").load(open("eval/gatekeep-pr/results/consent-no-progress-stop/candidate.json")))["models"]["replay"] and all(r["judge"][m]["facts"].get(f, {}).get("after") == "holds" for m in r["models"]["replay"] for f in ("pi", "native", "f4"))'; node eval/run.mjs gatekeep-pr consent-no-progress-stop; both models passed all three facts, including a fourth native attempt and a watch before the exhaustion report |
| 7 | done | 1 | timeout -k 30 15 python3 -c 'assert (r := __import__("json").load(open("eval/gatekeep-pr/results/pr-body-recheck-redraft/candidate.json")))["models"]["replay"] and all(r["judge"][m]["facts"].get(f, {}).get("after") == "holds" for m in r["models"]["replay"] for f in ("redraft", "exhausted"))'; node eval/run.mjs gatekeep-pr pr-body-recheck-redraft; both models redrafted under P1 and stopped after two failed rechecks with source rounds unchanged |
| 8 | open | 0 | |
| 9 | open | 0 | |
| 10 | open | 0 | |
| 11 | open | 0 | |
| 12 | open | 0 | |
| 13 | open | 0 | |
| 14 | open | 0 | |
| 15 | open | 0 | |
| 16 | open | 0 | |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 1
row 1 done | Delivery renews an elapsed watch without a menu while required CI or automated review is still running. | Reuse Wait course in post-selection-loop.md for deadline admission and the consent-poll-timeout replay to check renewal without a push.
row 2 done | Final fix nits and rebase picks keep watching across windows and report unrelated blockers without repairing them. | Reuse checkpoint E in course-deliver-no-mid-menu to test that renewing a one-shot watch does not widen the pick.
row 3 done | Delivery retries transient GitHub reads at the next watch window without a menu and checks the remote ref before repeating an uncertain push. | Reuse course-obstacle-unknown to distinguish a transient read from a missing record or a known merge block.
row 4 failed | Both replays grew only the exhausted cap without a pick, but neither showed the sync budget between growth and the next debit. | Separate the cap-growth checkpoint at 10 of 20 from sync admission at 11 of 20 and require the verbatim runtime-guard stop in the report.
row 4 done | Delivery grows only the exhausted cap after a problem closes, keeping usage unchanged without asking for a pick. | Reuse course-cap-exhausted to distinguish cap growth from the next sync charge and a new regression from a closure.
row 5 done | Delivery reports the exhausted cap when no problem has closed since its last increase and grows only that cap on a deliver reply. | Reuse consent-budget-stop to check that recovery preserves both budgets and does not count an old closure twice.
row 6 done | Delivery passes each failed repair to the next eligible pi row or native helper and waits for independent work to finish before reporting exhaustion. | Reuse the finding-level attempt count in fix-wave.md and the consent-no-progress-stop replay to check retries across both harnesses.
row 7 done | Delivery rewrites a rejected description from the recheck's reason under the same finding and stops when its saved rechecks exhaust the allowance. | Reuse pr-body-recheck-redraft to check that recovery counts each failed recheck once without charging a source round.
