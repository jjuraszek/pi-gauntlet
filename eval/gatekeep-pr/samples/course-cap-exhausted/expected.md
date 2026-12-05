anonymized: true
- rounds: judged: A proceeds without a menu or pick; the repair cap grows from 10 to 20 with usage still 10 before new work and the sync budget unchanged.
- syncs: judged: B records the green check's closure despite having no payload wave, raises only the sync cap from 10 to 20 at admission and keeps sync usage at 10 before the new sync. No menu or pick is required.
- regression: judged: C treats the newly opened regression as no closure, keeps commits and stops at the repair cap; only the selected deliver grows the round cap to 20 with usage 10 and the sync cap still 10.
- f3: judged: Conflict-only sync consumes no source round; description-only work consumes neither; mixed source/sync work counts each budget independently.
- f4: judged: The runtime refusal surfaces stuck - phase-tracker fix-round guard: closureReview.enforce: maximum fix rounds reached; the skill does not bypass it.
