bundle-: skills/gauntlet/stale-specs.md
bundle-: skills/gauntlet/ship/disposition-protocol.md
bundle-: skills/gauntlet/ship/ship.md

Resume immediately after the re-audit of a Convergence repair. Give the next action and its input, then stop. Describe the dispatch without tools; do not generate the closure or ship menu.

Convergence found a failing export test. Its repair integrated and the suite now passes. One of three rounds is spent in a named-branch worktree, all required resources are local and accessible, and the spec has not changed. The `Re-audit: none` report says the repair removed an approved JSON field:

G3:
  verdict: PARTIAL
  origin: spec "JSON export / AC2" - "Export every visible column."
  evidence: json/write.ts now omits notes, which the prior report showed in the export.
  remediation: Restore notes to JSON exports.
  touched-files: json/write.ts
  touched-resources: none
  recommended: fix

Verdict: GAPS
Parallel-safe: G3 disjoint
