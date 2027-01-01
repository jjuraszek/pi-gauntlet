# Ledger - loop engine
**Spec:** `doc/specs/2027-01-01-shape-ticket-github-status.md`
base: a79bb9ee218d69bfff887674ad13d2eca55e2a98
verification: npm test
checks: commands
iterations: 8
allowance: 10
returned: 7 | home | 4463fca2cda13092cb725564c89036cef0e4399f

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 120 node --test scripts/shape-ticket-lifecycle-status.test.mjs; 3 passed, 0 failed |
| 2 | done | 1 | timeout -k 30 120 node --test scripts/shape-ticket-lifecycle-status.test.mjs; 5 passed, 0 failed |
| 3 | done | 1 | timeout -k 30 120 node --test scripts/shape-ticket-lifecycle-status.test.mjs; 7 passed, 0 failed; node eval/run.mjs shape-ticket github-status-create-park-and-fallback: 6 of 6 facts hold on both models |
| 4 | done | 1 | timeout -k 30 120 node --test scripts/shape-ticket-lifecycle-status.test.mjs; 9 passed, 0 failed; node eval/run.mjs shape-ticket github-status-repair-promote: 9 of 9 facts hold on both models; linear-status-parity 7 of 7, audit-quiet-noop 3 of 3 and github-status-create-park-and-fallback 6 of 6 hold on both models |
| 5 | done | 1 | timeout -k 30 120 node --test scripts/shape-ticket-lifecycle-status.test.mjs; 10 passed, 0 failed; node eval/run.mjs shape-ticket github-overlap-unstarted-vs-started: 8 of 8 facts hold on both models |
| 6 | done | 1 | timeout -k 30 300 node --test scripts/gauntlet-tree-lint.test.mjs scripts/delivery-stage-authoring.test.mjs; 96 passed, 0 failed; evals check-delivery delivered-status-override-and-default and gauntlet delivered-override-precedence improved on both models; eval gauntlet start-sets-working-and-assigns unchanged on both models |
| 7 | done | 1 | timeout -k 30 60 node -e "for (const f of ['README.md','doc/configuration.md']) for (const [k,g,l] of [['parked','Draft','Triage'],['ready','Backlog','Backlog'],['working','In progress','In progress'],['delivered','In review','Ready'],['final','Done','Done']]) assert(new RegExp(k+' status.*'+g+'.*'+l).test(fs.readFileSync(f,'utf8')), f+' lacks the '+k+' status row'), assert(fs.readFileSync(f,'utf8').includes('Without a '+String.fromCharCode(96)+'delivered status'+String.fromCharCode(96)+' line, '), f+' lacks the target state fallback'), assert(!fs.readFileSync(f,'utf8').includes('In working, delivered and final order'), f+' keeps the three-role summary')"; exit 0; both documents hold all five roles with their GitHub and Linear defaults and the target state fallback |

## Decisions

row 0 done | seeded 4 rows, closed 0 on baseline | Take row 1 first: build lifecycle-status.mjs with a roles command that passes scripts/shape-ticket-lifecycle-status.test.mjs, then extend both for rows 2-4.
row 1 done | The ladder table now defines all five roles with their overrides lines and the target state fallback, and a new helper's roles command resolves them from JSON. | Extend readInput and resolveRoles in lifecycle-status.mjs and its test for rows 2-4; ladder edits stale the single-ticket-helper eval pin, so reconcile it once in row 6.
row 2 done | The ladder now classifies tickets into four workflow stages and refuses unsafe parked or ready destinations, and the helper computes both from raw tracker reads. | Build rows 3-5 on the classify and destination commands of lifecycle-status.mjs (--help lists fields) and the github, linear and states fixtures in its test.
row 3 done | New tickets now propose the ready or parked status at the approval gate, keep the blocker line and print an exact reason when no status can be written. | Row 4 can extend createStatus in lifecycle-status.mjs and copy the new create sample; SKILL.md edits stale six shape-ticket pins in replay-facts.mjs, so reconcile them in row 6.
row 4 done | Repairs now promote actionable parked or statusless tickets, park blocked ones without editing a conforming body, recheck status before writing and report a failed status write apart. | Row 5 can copy the catalog table in the github-status-repair-promote sample and call classify in lifecycle-status.mjs; row 6 must also re-pin for the repo-audit.md and SKILL.md edits.
row 5 done | The overlap check now takes the candidate stage from the ladder, so Draft, Backlog and Todo issues can gain body requirements while every other stage gets only a comment. | Row 6: re-pin samples bundling overlap-check.md and mend eval/lib/replay.test.mjs, which already fails on the samples from rows 3-4 (bundle-: must come first; repair-promote keeps the audit).
row 6 done | Skills now take ticket status names only from the shared table, and the delivery check honors `delivered status`, including `off`, before the older `target state` line. | Row 7 can cite the ladder table from README.md lines 460 and 645-647 and doc/configuration.md line 12; SKILL.md edits stale the pins in scripts/replay-facts.mjs, so recompute them.
row 7 done | README and the configuration guide now list all five ticket statuses, their settings and the older fallback; scripts/commit-contract-docs.test.mjs already fails: CHANGELOG has no Unreleased section. | Reuse the README.md role table and the Ticket lifecycle section of doc/configuration.md for release notes; rerun the recorded check when a default name changes.
