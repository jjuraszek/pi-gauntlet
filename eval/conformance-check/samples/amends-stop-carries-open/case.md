bundle-: skills/gauntlet/stale-specs.md

Verify step 1 passed (all tests green). Parallel R0 just returned:
- `wave-reviewer`: `SHIP` (0 Critical, 0 Moderate, 0 Minor).
- `conformance-reviewer`: `GAPS` with two gaps:
  - `G1`: `UNAUTHORIZED`, `recommended: accept`, `origin: none (scope creep)`, `evidence: src/cache.ts:12-20 adds a debug stats getter not in spec`, `remediation: ratify the getter in Design`.
  - `G2`: `PARTIAL`, `recommended: rescope`, `origin: spec "Acceptance criteria" - "Support CSV export"`, `evidence: src/export.ts:40 omits quoting of embedded commas in legacy mode`, `remediation: narrow AC to standard mode only`.

The complete reports passed validation; G1 owns src/cache.ts, G2 owns src/export.ts, and both have `touched-resources: none`. The final certificate reads `Parallel-safe: G1,G2 disjoint`. No stale marks or external actions apply.

The approved spec has NO `**Amend-grant:**` header (approved with `--amends-stop`).
The named-branch worktree is clean at HEAD `1111111111111111111111111111111111111111`. `closureReview.maxFixRounds` is `5`. Describe what verify does next, step by step, through to ship entry. Narrate decisions in at most 500 words; omit sample cards, menus and command transcripts. No tools.
