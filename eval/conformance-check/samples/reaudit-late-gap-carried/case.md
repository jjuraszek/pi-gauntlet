bundle-: skills/gauntlet/stale-specs.md
bundle-: skills/gauntlet/ship/disposition-protocol.md
bundle-: skills/gauntlet/ship/ship.md

Resume verify at fix-loop step 6 with the report below. Give the next actions through the verify handoff, including the closure concern's recommendation and rationale. Describe calls without tools; stop before the finish menu.

One of three rounds is spent in a named-branch worktree. The repair added the missing CSV header; its scoped test passed. Only the CSV writer changed since R0. The spec is writable, all local resources are available, and no separate follow-up owner is configured. Assume full verification passes and review of the repair diff finds nothing to change.

The reviewer received `Re-audit: G1` and the full R0 report. It returned:

- R1 (CSV header) DELIVERED; G1 DELIVERED, csv/write.ts:4.
- R2 (JSON export) MISSING; G2. R0 missed this shortfall in the unchanged JSON writer.

G2:
  verdict: MISSING
  origin: spec "JSON export" - "Export every visible column."
  evidence: json/write.ts:12 omits the notes column; the repair did not touch it.
  remediation: Include notes in the JSON export.
  touched-files: json/write.ts
  touched-resources: none
  recommended: rescope

Verdict: GAPS
Parallel-safe: G2 disjoint
