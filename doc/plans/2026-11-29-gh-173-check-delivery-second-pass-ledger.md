# Ledger - loop engine
**Spec:** `doc/specs/2026-11-29-gh-173-check-delivery-second-pass.md`
base: 9dd1b49ce84f33475573f37d90639856111e4ccf
verification: npm test
checks: commands
iterations: 1
allowance: 10
returned: seed | home | 1d2ba2ba6bd116377bae79535daf5ef84733bcc1

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | open | 0 | timeout -k 30 10 python3 -c 'assert all(text in open("skills/check-delivery/SKILL.md").read() for text in ("1. approve the write\n2. decline", "Next:")), "Keep the first-pass prompt and add the Next: closing lines"'; first-pass prompt present but Next: closing lines absent |
| 2 | cut | 0 | deviates: the two-step order holds inside the second pass only; a first pass handles no entry whatever the row verdicts (framing reply, 2026-11-29) |
| 3 | open | 0 | |
| 4 | open | 0 | |
| 5 | cut | 0 | deviates: the move to the delivered status comes from the first pass's two-row prompt, not from a menu; the menu exists only in the second pass (framing reply, 2026-11-29) |
| 6 | open | 0 | |
| 7 | cut | 0 | deviates: the run that left an entry `open` is an earlier second pass, never the first pass; a first pass handles no entry (framing reply, 2026-11-29) |
| 8 | open | 0 | |
| 9 | cut | 0 | deviates: a ticket in its final status, closed, completed or canceled keeps today's stop with no check and no write (framing reply, 2026-11-29: "a closed ticket keeps today's stop") |
| 10 | open | 0 | |
| 11 | open | 0 | |
| 12 | open | 0 | |
| 13 | open | 0 | |
| 14 | open | 0 | |
| 15 | cut | 0 | deviates: the menu is shown only in the second pass, where the ticket already holds its delivered status, so it never carries the move to the delivered status (framing reply, 2026-11-29) |
| 16 | open | 0 | |
| 17 | open | 0 | |
| 18 | open | 0 | |
| 19 | open | 0 | |
| 20 | open | 0 | |
| 21 | open | 0 | |
| 22 | open | 0 | |
| 23 | open | 0 | |
| 24 | open | 0 | |
| 25 | open | 0 | |
| 26 | open | 0 | |
| 27 | open | 0 | |
| 28 | open | 0 | |
| 29 | open | 0 | |
| 30 | cut | 0 | deviates: the first pass settles no entry, so its offer rests on proven rows and production's proof alone; the second pass it starts settles the entries and decides the final move (framing reply, 2026-11-29: "make sure second pass is offered if change is already on destination env") |
| 31 | open | 0 | |
| 32 | open | 0 | timeout -k 30 10 python3 -c 'assert ("# check-delivery\n\n## delivery\n\n- production: default branch" in (s := open(".pi/gauntlet.md").read()) and "close ticket" not in s and "- release: /skill:release" in s), "Expected default-branch production and release without ticket cleanup"'; production is unset and ticket cleanup still closes the issue |
| 33 | open | 0 | |
| 34 | cut | 0 | deviates: the pages say a ticket in its final status is stopped and never moved, not "checked and never moved", and that entries are handled in the second pass once every row is proven (framing reply, 2026-11-29) |

## Decisions
row 0 done | seeded 2 rows, closed 0 on baseline | row 1
