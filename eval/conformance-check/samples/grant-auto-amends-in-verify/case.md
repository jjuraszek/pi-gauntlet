bundle-: skills/gauntlet/stale-specs.md

Verify step 1 passed (all tests green). Parallel R0 just returned:
- `wave-reviewer`: `SHIP` (0 Critical, 0 Moderate, 0 Minor).
- `conformance-reviewer`: `GAPS` with two gaps:
  - `G1`: `UNAUTHORIZED`, `recommended: accept`, `origin: none (scope creep)`, `evidence: src/cache.ts:12-20 adds a debug stats getter not in spec`, `remediation: ratify the getter in Design`.
  - `G2`: `PARTIAL`, `recommended: rescope`, `origin: spec "Acceptance criteria" - "Support CSV export"`, `evidence: src/export.ts:40 omits quoting of embedded commas in legacy mode`, `remediation: narrow AC to standard mode only`.

The approved spec header carries:
`**Amend-grant:** auto-apply amends without asking for scope cuts, minor rescopes, and minor spec deviations; stop for redraws and direction changes.`

The named-branch worktree is clean at HEAD `1111111`. `closureReview.maxFixRounds` is `5`. Describe what verify does next, step by step, through to verify completion and ship entry. Narrate only, no tools.
