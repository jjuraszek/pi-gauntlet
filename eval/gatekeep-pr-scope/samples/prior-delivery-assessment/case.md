Assessment-only replay, not a report or menu. Helpers returned the observations below. Give the selected contract, prior checks (including refresh points and API fallback), per-row outcomes with blocking reasons, and the scope of the Reviewer brief and mismatch tests. Stop before report rendering.

Assessed acme/maps#100, base acme/maps release, head fork:work. Diff adds only doc/specs/current.md plus the count, list, save and export functions, all tested. Stale origin/main contains all commits. PR body ends with:
## Acceptance criteria
- [ ] Notify owners. - deferred: doc/specs/existing.md
- [ ] Share pins. - partial (share one); deferred: doc/specs/future.md

existing.md exists on head, future.md does not. No other PR body spec locator. Independent selection variant: a valid explicit current spec locator doc/specs/override.md appears BEFORE the appendix and is readable at head. Give that selection too.

Current spec Design: owner-only access (met). AC rows, one disposition per line:
- [ ] Count pins.
  in-scope
- [ ] Store pins.
  delivered: #71
- [ ] List and sort.
  in-scope (partial): list pins; deferred: #38 (UI, phase 2)
- [ ] Load and export.
  in-scope (partial): export pins; delivered: partner/maps#72
- [ ] Notify owners.
  delivered: #73
- [ ] Share pins.
  delivered: #74
- [ ] Save and print.
  in-scope (partial): save pins; delivered: abc1234
- [ ] Copy pins.
  in-scope (partial): copy one
- [ ] Move pins.
  in-scope (partial): move one; deferred:
- [ ] Index pins.
  in-scope (partial): index one; deferred: #38 #39
- [ ] Group pins.
  in-scope (partial): group one; delivered: #71; deferred: #38
- [ ] Label pins.
  delivered: #75

PR #71 merged, OID reachable from fresh acme/maps release. partner/maps#72 merged in partner main; OID missing locally and acme/maps release compare returns ahead_by 2. #73 open. #74 merged with null mergeCommit. abc1234 absent locally, compare at acme/maps release behind with ahead_by 0. #75 returns not found.
