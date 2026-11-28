# Ledger - loop engine
**Spec:** `doc/specs/2026-11-28-gh-186-default-ticket-lifecycle.md`
base: 08501ad4930eb70dfdc075fde9fb54b26462abb7
verification: npm test
checks: commands
iterations: 2
allowance: 10
returned: 1 | home | 7359c09ea1d61294ab93e3b4a2a76a84a9343bfc

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 10 awk '/^## /{s=($0=="## Ticket lifecycle statuses")} !s{next} /working.*In progress.*In progress/{w=1} /delivered.*In review.*Ready/{d=1} /final.*Done.*Done/{f=1} /ignor.*case/{c=1} /case-insensitiv/{c=1} END{exit !(w*d*f*c)}' skills/shape-ticket/reference/tracker-ladder.md; all three names match for both trackers ignoring case; live GitHub write verified once: #186 is open, assigned to jjuraszek and in In progress; start-linear-defaults-found: names held on both models, write announcement missed on one |
| 2 | done | 0 | timeout -k 30 10 awk '/working.*- working status:/{w=1} /delivered.*- target state:/{d=1} /final.*- final status:/{f=1} /switched-off role has no name/{o=1} /never write it/{n=1} END{exit !(w*d*f*o*n)}' skills/shape-ticket/reference/tracker-ladder.md; all three override slots and off rule present |
| 3 | done | 0 | timeout -k 30 10 awk '/has no status named/{m=1} /Continue without asking/{c=1} /tracker: none.*neither status nor assignee/{n=1} /Use only roles the overrides name/{r=1} /every status is not found/{b=1} /Status not found/{l=1} END{exit !(m*c*n*r*b*l)}' skills/shape-ticket/reference/tracker-ladder.md; missing names, unavailable preview, tracker none and overrides-only roles covered |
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
row 1 done | Defined the working, delivered and final names for GitHub and Linear and matched them without regard to case. | Read tracker-ladder.md's Ticket lifecycle statuses for tracker reads, destination checks and write commands.
row 2 done | Mapped each role to its overrides line and excluded switched-off roles from comparisons and writes. | Resolve the three override slots from the role table in tracker-ladder.md before comparing statuses.
row 3 done | Defined nonblocking missing-status handling for built-in trackers and restricted custom tracker writes to explicitly mapped roles. | Use tracker-ladder.md's missing-name and other-tracker rules for both start and delivery.
