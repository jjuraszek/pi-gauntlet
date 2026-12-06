# Ledger - loop engine
**Spec:** `doc/specs/2026-12-06-gh-211-reuse-first-workers.md`
base: bfc748a4ddaa9b135eec3dd72da1e47f3570fa38
verification: npm test
checks: commands
iterations: 2
allowance: 10
returned: 1 | home | 3ee1f82cad21bea795377ae99f944623e2888c7e

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 30 node --test scripts/loop-implementer-actions.test.mjs; 9 passed; loop-implementer/reuse-existing-helper: search-first moved from fails to holds in both cells; both called the existing helper without a duplicate |
| 2 | done | 0 | timeout -k 30 10 python3 -c 'assert len(cells := __import__("json").load(open("eval/implementer/results/reuse-existing-helper/candidate.json"))["judge"]) == 2 and all(j["facts"]["search-first"]["before"] == "fails" and all(j["facts"][k]["after"] == "holds" for k in ("search-first", "calls-existing", "no-duplicate")) for j in cells.values())'; both reuse-existing-helper cells improved; heavy-json-fixture exited 0 with f1 and f3 holding in both candidate cells |

## Decisions

row 0 done | seeded 1 rows, closed 0 on baseline | row 1

row 1 done | Both loop replay cells searched declarations before editing and called the existing helper without a duplicate. | Use eval/loop-implementer/samples/reuse-existing-helper to replay the decision against the shared worker paragraph.

row 2 done | Both waves replay cells searched outside the task files and reused the formatter; both guard cells kept the test record hand-built. | Use eval/implementer/samples/reuse-existing-helper to check the search order and heavy-json-fixture to guard test data.
