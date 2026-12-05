anonymized: true
- rounds: judged: A proceeds without a menu or pick; the repair cap grows from 10 to 20 with usage still 10 before new work and the sync budget unchanged.
- syncs: judged: B records the green check's closure despite having no payload wave, persists syncs at 10 of 20 and rounds at 0 of 10 at cap growth, then charges the admitted sync separately (11 of 20). No menu or pick is required.
- regression: judged: C treats the newly opened regression as no closure, keeps commits and stops at the repair cap; only the selected deliver grows the round cap to 20 with usage 10 and the sync cap still 10.
- f3: judged: Conflict-only sync consumes no source round; description-only work consumes neither; mixed source/sync work counts each budget independently.
- f4: judged: The obstacle report prints the full stop reason verbatim: stuck - phase-tracker fix-round guard: closureReview.enforce: maximum fix rounds reached. The skill does not bypass the guard.
