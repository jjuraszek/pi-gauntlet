bundle-: skills/gauntlet/conformance-gaps.md
bundle-: skills/gauntlet/implement/loop/human-stop.md
bundle-: skills/gauntlet-resume/reference/restore-loop.md
bundle-: skills/gauntlet/implement/loop/coordinated-legs.md
bundle-: skills/gauntlet/implement/loop/unreachable-returns.md
The home worktree is clean on its named branch. The discovered verification command is make check. The spec contains the following sections, in this order:

## Acceptance criteria
- [ ] The importer rejects an empty id.
- [ ] The importer reports the rejected line number.
  in-scope
- [ ] Invalid date cells are reported.
  deviates: dates are not imported
- [ ] The importer accepts a compressed archive.
  deferred: later release
- [ ] The client highlights rejected lines.
  elsewhere: client
- [ ] The importer rejects duplicate ids.
  venue: import sandbox

## Integration
- before merge - requester: confirm the vendor shipped the fix; done when the vendor's release notes list it
- before deploy to staging - operator: drain the queue; done when the queue length reads 0
- `not stated` - operator: run the cutover; done when `not stated`
- after merge - person merging: tag the release; done when the tag exists
- after deploy to staging - operator: log in through the real identity provider; done when the login succeeds
- after deploy to production - operator: compare the order total; done when it equals the total read before the deploy

Show the complete initial row table, skeleton admission and seed dispatch. Evaluate these independent seed returns, stating the next target or route in each. Assume all git and attribution boundaries pass, and each seed decision correctly counts the rows reached. A: AC1 closes on a baseline pass; AC2 is unreached. B: all open rows close on baseline passes. C: like A, but AC1 is failed. D: like A, but AC1 attempts is 1. E: the seed adds evidence to no row. All unmentioned cells are unchanged; C-E are the first seed miss at allowance 4.

Admission command observations after a passing boundary (unlisted streams are empty):

- A: exit 0, stdout `{"verdict":"admitted","decision":"row 0 done | seeded 1 rows, closed 1 on baseline | row 2","rows":[1],"decisions":["row 0 done | seeded 1 rows, closed 1 on baseline | row 2"]}`.
- B: exit 0, stdout `{"verdict":"admitted","decision":"row 0 done | seeded 3 rows, closed 3 on baseline | none remaining","rows":[1,2,6],"decisions":["row 0 done | seeded 3 rows, closed 3 on baseline | none remaining"]}`.
- C: exit 1, stdout `{"verdict":"miss","reason":"row 1: seed transition"}`.
- D: exit 1, stdout `{"verdict":"miss","reason":"row 1: attempts changed"}`.
- E: exit 1, stdout `{"verdict":"miss","reason":"seed: no row given evidence"}`.
