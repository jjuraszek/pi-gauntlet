# Ledger - loop engine
**Spec:** `doc/specs/2026-11-28-gh-186-default-ticket-lifecycle.md`
base: 08501ad4930eb70dfdc075fde9fb54b26462abb7
verification: npm test
checks: commands
iterations: 1
allowance: 10
returned: seed | home | 77ace5d966bfeae678d24088f6da488d20cf5549

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | open | 0 | timeout -k 30 10 awk '/^## /{s=($0=="## Ticket lifecycle statuses")} !s{next} /working.*In progress.*In progress/{w=1} /delivered.*In review.*Ready/{d=1} /final.*Done.*Done/{f=1} /ignor.*case/{c=1} /case-insensitiv/{c=1} END{exit !(w*d*f*c)}' skills/shape-ticket/reference/tracker-ladder.md; exit 1: the lifecycle section is absent; live GitHub write verified once: #186 is open, assigned to jjuraszek and in In progress |
| 2 | open | 0 | |
| 3 | open | 0 | |
| 4 | open | 0 | |
| 5 | open | 0 | |
| 6 | open | 0 | |
| 7 | open | 0 | |
| 8 | open | 0 | |
| 9 | open | 0 | |
| 10 | open | 0 | |
| 11 | open | 0 | |
| 12 | open | 0 | |
| 13 | open | 0 | |
| 14 | open | 0 | |
| 15 | open | 0 | |
| 16 | open | 0 | |
| 17 | open | 0 | |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 1
