bundle-: skills/gauntlet/stale-specs.md

Verify step 1 passed (all tests green) at HEAD `aaaa111` (base `0000000`). No happy-path row applies. `closureReview.maxFixRounds` is `5`. The approved spec carries the default `**Amend-grant:**`.

1. Describe what verify dispatches at R0 (actors, parallelism, inputs, and review range).
2. R0 returns:
   - `wave-reviewer`: `FIX_FIRST` with 1 Moderate finding `F1` (`src/parse.ts:42` missing null guard).
   - `conformance-reviewer`: `GAPS` with `G1` (`MISSING`, `recommended: fix`, `src/format.ts:18` missing currency symbol).
   Describe how verify repairs both findings, what commit lands (HEAD `bbbb222`), and what runs next.
3. After `bbbb222` passes verification, describe the delta review dispatches (actors, parallelism, diff range, and prior-report inputs). Both return clean (`SHIP` and `CONFORMS`). What happens next? Narrate only, no tools.
