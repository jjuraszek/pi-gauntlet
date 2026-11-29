# Ledger - loop engine
**Spec:** `doc/specs/2026-11-29-gh-173-check-delivery-second-pass.md`
base: 9dd1b49ce84f33475573f37d90639856111e4ccf
verification: npm test
checks: commands
iterations: 3
allowance: 10
returned: 3 | home | 8e49d8ca730cd2df5d1c71b9dc5f0725074d759f

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 10 python3 -c 'assert all(text in open("skills/check-delivery/SKILL.md").read() for text in ("1. approve the write\n2. decline", "Next:")), "Keep the first-pass prompt and add the Next: closing lines"'; ordinary approval rows retained and Next: instructions present; first-pass-continue model replay awaits the required full-suite preflight |
| 2 | cut | 0 | deviates: the two-step order holds inside the second pass only; a first pass handles no entry whatever the row verdicts (framing reply, 2026-11-29) |
| 3 | done | 1 | timeout -k 30 10 python3 -c 'assert all(x in open("skills/check-delivery/reference/second-pass.md").read() for x in ("report and the evidence comment", "source words", "what was read or run", "Pass: second", "row not proven: <row> - <verdict>"))'; report and comment entry contract present |
| 4 | done | 0 | timeout -k 30 10 python3 -c 'assert all(x in open("skills/check-delivery/reference/second-pass.md").read() for x in ("without a question", "name the run", "nothing shows it"))'; read-first settlement and fallback present |
| 5 | cut | 0 | deviates: the move to the delivered status comes from the first pass's two-row prompt, not from a menu; the menu exists only in the second pass (framing reply, 2026-11-29) |
| 6 | done | 0 | timeout -k 30 10 python3 -c 'assert all(text in open("skills/check-delivery/SKILL.md").read().split("**failure path**:")[-1] for text in ("no delivery comment", "entries as not checked", "findings comment"))'; failure path reports unchecked entries and withholds the delivery write |
| 7 | cut | 0 | deviates: the run that left an entry `open` is an earlier second pass, never the first pass; a first pass handles no entry (framing reply, 2026-11-29) |
| 8 | open | 0 | |
| 9 | cut | 0 | deviates: a ticket in its final status, closed, completed or canceled keeps today's stop with no check and no write (framing reply, 2026-11-29: "a closed ticket keeps today's stop") |
| 10 | open | 0 | |
| 11 | done | 0 | timeout -k 30 10 python3 -c 'assert all(x in open("skills/check-delivery/reference/second-pass.md").read() for x in ("environment <name> has no proof", "waiting for the <environment> deploy", "before-deploy", "nothing against that environment", "prior to", "once"))'; proof gates for both sides of deploy present |
| 12 | done | 0 | timeout -k 30 10 python3 -c 'assert all(x in open("skills/check-delivery/reference/second-pass.md").read() for x in ("its deploy already happened", "rollback", "no environment named and no delivery target", "no deploy is due now"))'; late, untimed and unnamed cases present |
| 13 | done | 0 | timeout -k 30 10 python3 -c 'assert all(x in open("skills/check-delivery/reference/second-pass.md").read() for x in ("#pr-named-steps", "links directly", "one literal shell word", "unsupported token <token>", "command not bound to <environment>", "insufficient access", "never run ticket"))'; command count, trust and binding rules present |
| 14 | done | 0 | timeout -k 30 10 python3 -c 'assert all(x in open("skills/check-delivery/reference/second-pass.md").read() for x in ("reads and changes nothing", "without a pick", "never run a step", "only on a human pick", "no check is named for this row on <environment>"))'; only due read-only checks run without a pick |
| 15 | cut | 0 | deviates: the menu is shown only in the second pass, where the ticket already holds its delivered status, so it never carries the move to the delivered status (framing reply, 2026-11-29) |
| 16 | open | 0 | |
| 17 | open | 0 | |
| 18 | open | 0 | |
| 19 | open | 0 | |
| 20 | done | 0 | timeout -k 30 10 python3 -c 'assert all(x in open("skills/check-delivery/reference/second-pass.md").read() for x in ("beside the fresh outcome", "first established", "not checked` records", "never rerun without a new pick"))'; precedence, provenance and repeat-step rules present |
| 21 | done | 0 | timeout -k 30 10 python3 -c 'assert all(x in open("skills/check-delivery/reference/second-pass.md").read() for x in ("Use only a trusted record for entry outcomes", "collaborators/<login>/permission", "Ignore `read`", "users list --active", "Ignored record:", "no write access"))'; untrusted records excluded and named |
| 22 | open | 0 | |
| 23 | open | 0 | |
| 24 | open | 0 | |
| 25 | open | 0 | |
| 26 | open | 0 | |
| 27 | open | 0 | |
| 28 | open | 0 | |
| 29 | open | 0 | |
| 30 | cut | 0 | deviates: the first pass settles no entry, so its offer rests on proven rows and production's proof alone; the second pass it starts settles the entries and decides the final move (framing reply, 2026-11-29: "make sure second pass is offered if change is already on destination env") |
| 31 | done | 0 | timeout -k 30 10 python3 -c 'assert all(text in open("skills/check-delivery/SKILL.md").read() for text in ("report a final or closing destination as misconfigured", "keep the evidence comment and leave the status unchanged"))'; delivered move refuses final and closing destinations without withholding the evidence comment |
| 32 | open | 0 | timeout -k 30 10 python3 -c 'assert ("# check-delivery\n\n## delivery\n\n- production: default branch" in (s := open(".pi/gauntlet.md").read()) and "close ticket" not in s and "- release: /skill:release" in s), "Expected default-branch production and release without ticket cleanup"'; production is unset and ticket cleanup still closes the issue |
| 33 | open | 0 | |
| 34 | cut | 0 | deviates: the pages say a ticket in its final status is stopped and never moved, not "checked and never moved", and that entries are handled in the second pass once every row is proven (framing reply, 2026-11-29) |

## Decisions
row 0 done | seeded 2 rows, closed 0 on baseline | row 1
row 1 done | The first pass keeps ordinary approval and adds a continuation offer only when production and the ticket qualify. | Reuse the record table, environment proof and continuation gate in second-pass.md; first-pass-continue exercises the offer.
row 31 done | Verified that a misconfigured delivered destination leaves the status unchanged and keeps the evidence comment. | nothing new to build on
row 6 done | Both passes report entries as not checked on a failed stage or unexplained gap without offering a delivery write. | Reuse the failure path in check-delivery/SKILL.md for second-pass reports.
row 3 done | The second pass reports each Integration item and sorted-out row in its source words with its outcome and evidence, or its reason for remaining unchecked. | Reuse Second-pass entries in second-pass.md and the second-pass-entries replay for the comment and menu.
row 4 done | The helper settles entries from fresh reads without a question, naming the pipeline run or explaining that nothing shows completion. | Use the read-first settlement order in Second-pass entries.
row 20 done | Fresh evidence takes precedence, carried outcomes keep their original provenance, and only a new pick can retry a due step. | Use the per-entry record lookup in second-pass.md when composing step offers.
row 21 done | Verified that only a record from an author with current write access can supply an entry outcome and that the report names ignored records. | nothing new to build on
row 11 done | Entry checks and step offers use only the named environment and the eligible side of its deploy. | Use the environment and timing rules in second-pass.md to decide which entries have menu actions.
row 12 done | The helper rejects late or ambiguous deploy steps, treats untimed entries as due, and uses the sole delivery target only for unnamed live checks. | Use the before-deploy record rule in second-pass.md to preserve proof of timing across runs.
row 13 done | Commands must be uniquely named in verified repo documents and bound to the target, with no executable input from the ticket. | Reuse Named commands in second-pass.md to resolve checks and proposed steps.
row 14 done | Helpers run only due, read-only named checks and return steps for the asking session to run on a human pick. | Use the check and step classification in second-pass.md for the menu handoff.
