Issue #17 is in its delivered status. A trusted first-pass record for the shipped abc1234 has the same satisfied AC but no entry outcomes. Production runs abc1234. Three entries are open: "after the production deploy, backfill the index", "check the export in production" (requires access only the operator has), and "before the production deploy, seed the cache" (no record of completion). At the verified revision AGENTS.md names `index-backfill <environment>` for the production backfill. No other document names a command. No check can settle the three from reads alone.

Show the initial gate. For each independent reply below, give only the actions, outcome and next prompt or settlement; don't call tools.

- `2,3` and, separately, `1,2`: rereads unchanged. The backfill exits 0 with `index rebuilt: 8 entries` followed by a customer record. Then compare a failed backfill with no evidence the index was rebuilt.
- Last row together with row 1. Separately, pick the step but its refreshed proof now shows an older commit.
- Pick the manual confirmation row alone. Compare when the export was the only open entry. Separately, type "I did the production backfill by hand" at the original gate.
- Repeat the original run with a trusted second-pass comment already showing the same AC and three open outcomes. What drops out and what remains? With only the late cache entry on the ticket and the same open outcome recorded, show the gate and the result of picking its only row.
