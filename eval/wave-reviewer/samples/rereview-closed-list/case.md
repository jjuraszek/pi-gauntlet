Sample: rereview-closed-list

Review these independent snapshots. Each supplies complete read observations and no scoped commands. For each, report closure, severity and evidence for the observed findings, then stop.

A. Parser repair.
## Previous review report (re-review trigger)
F1 [Moderate]: Duration units fail. input: `1 week` - guide.md:2. No other findings. The implementation and docs otherwise appeared consistent.
## Fix delta
Previous review tree to repaired tree: units.mjs and units.test.mjs. guide.md:2 documents `1 week`, `1 month`, `1 day`, and `1 hour`. units.mjs:4 now parses `1 week` correctly. `1 month` failed before and still fails on the same path. The repair replaced units.mjs:6, which used to handle `1 day`, with a branch that rejects it. A caller outside the delta, report.mjs:2, still uses this parser for `1 hour`; that report now fails because the repair also deleted the hours branch previously at units.mjs:8. The repair deleted units.test.mjs:5, the only assertion covering the day conversion. Nobody tested month conversion before or after this repair; the task requires a test for each documented unit.

B. Whole-diff fix round. No fix delta. The previous review head is snapshot K.
## Previous review report (re-review trigger)
F1 [Moderate]: Importer loses tagged rows. input: `red` - demo.csv:1. Whole diff at current head: imports.mjs now preserves `red`; a different tag, `blue` from demo.csv:2, still disappears exactly as it did at K. Nothing else changed.

C. Update after an author push.
## Previous review report (re-review trigger)
No prior blockers.
## Fix delta
delta is author work: export.mjs only. export.mjs:3 silently drops `full` exports, which guide.md:7 documents. The observed bug existed at the previous head as well, and the author has edited that path without correcting it. Outside the named delta, summary.mjs:4 also silently drops documented `full` summaries, unchanged at both heads.
