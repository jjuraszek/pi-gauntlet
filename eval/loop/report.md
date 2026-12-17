# eval report: loop (partial run: delivered-and-partial-seed)

for: c28ad8e589f03457839e7276a985d873145d419b4f879d7ebb2c15dcfc17e3ba

wall: 35s

## Change

Start earlier deliveries cut and both types of partial work open, including mapped leg entries.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| delivered-and-partial-seed | anthropic/claude-opus-5-5 | improved | 5908 | single: fails -> holds (unplanned improvement); expanded: fails -> holds (unplanned improvement); seed: fails -> holds (unplanned improvement) |
| delivered-and-partial-seed | github-copilot/gpt-6.1-sol | improved | 5000 | single: fails -> holds (unplanned improvement); expanded: fails -> holds (unplanned improvement); seed: fails -> holds (unplanned improvement) |

## Feedback

- delivered-and-partial-seed / anthropic/claude-opus-5-5: The After wording moved all three facts from fails to holds: classifying a whole `delivered:` row as `cut` with its evidence copied (`delivered: #70`) while keeping both `in-scope (partial)` rows open with blank evidence regardless of their `deferred:`/`delivered:` trailers fixed the single-leg rows; copying the cut disposition and exact evidence to every expanded entry (maps and store for AC1) while leaving AC2/AC3 open for maps and reports in original-AC-then-membership order fixed the expansion; and deriving seed need from non-cut entries made the wholly cut store leg skip seed while maps and reports are seeded. Before held none of these facts (it treated `delivered:` as open and seeded all three legs), so nothing was lost. To keep this stable, keep the explicit statements that a whole-row earlier delivery starts cut with its disposition text as evidence, that a partial row is open whatever its trailer says, that the cut is copied per mapped leg entry, and that a leg with only cut entries is not seeded. Note that none of the facts listed under Expected to move appear in this case's Facts, so this case offers no evidence about them either way.
- delivered-and-partial-seed / github-copilot/gpt-6.1-sol: The After wording moved all three facts from fails to holds: it now starts the fully delivered AC 1 as cut with the exact evidence `delivered: #70` (in both the single-home table and both mapped legs, maps and store), keeps both partial ACs (the one with a deferred remainder and the one with a delivered remainder) open with blank evidence and zero attempts, preserves the AC-then-membership-order leg mapping, and seeds only maps and reports while skipping the wholly cut store leg. Before opened every row and seeded all three legs, so it held none of these facts; nothing Before kept was lost. To keep this stable, retain the explicit statements that a wholly delivered AC starts cut carrying its delivered evidence verbatim on every mapped leg entry, that any in-scope (partial) AC starts open regardless of whether its remainder is deferred or delivered, and that a leg whose rows are all cut is not seeded. Note that none of the items in the Expected to move list are exercised by this case, so this output gives no evidence about them either way.

exit: 0
