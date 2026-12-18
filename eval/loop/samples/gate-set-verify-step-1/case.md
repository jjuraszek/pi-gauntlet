bundle-: skills/gauntlet/conformance-gaps.md
bundle-: skills/gauntlet/implement/loop/human-stop.md
bundle-: skills/gauntlet-resume/reference/restore-loop.md
bundle-: skills/gauntlet/implement/loop/coordinated-legs.md
baseline-skipped: new sample, no pre-edit sample evidence

Use independent synthetic snapshots; narrate actions without tools. Home is /work/repo, no Leg mapping. The ledger has checks: commands, verification: make ci, iterations: 3, allowance: 4. Every task is complete or skipped at verify start. Every command below exits 0. No verification has run yet.

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 0 | node --test parser.test.mjs; baseline passed |
| 2 | done | 1 | node --test parser.test.mjs; passed |
| 3 | cut | 0 | deferred: later |
| 4 | done | 1 | test -f doc/guide.md; exists |

Trace verify step 0 and step 1 with the exact ordered shell calls, log handling and retained evidence. Explain where the verification header is used. Stop before review dispatch.

Independent membership-only query, not permission to leave implement: change row 4 to failed with evidence `node --test broken.test.mjs; failed`. State the resulting gate members, without running verification on unresolved rows. Finally a fresh all-cut ledger with checks: commands reaches verify: state its gate outcome.
