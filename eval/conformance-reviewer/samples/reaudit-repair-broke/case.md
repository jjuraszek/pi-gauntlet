bundle+: skills/shape-ticket/reference/ac-classes.md

Re-audit: G1

Verbatim prompt and approved spec (Acceptance criteria):

- Trim both ends of each imported label.
- Preserve the case of each imported label.

Full prior report:

```text
Conformance verdict: GAPS
Confidence: high
Requirement coverage:
  - [MISSING] G1: Trim both ends of each imported label. - origin: spec "Acceptance criteria" - "Trim both ends of each imported label." - evidence: import.js:2 returns the label unchanged
  - [DELIVERED] R2: Preserve the case of each imported label. - origin: spec "Acceptance criteria" - "Preserve the case of each imported label." - evidence: import.js:2 returns the label unchanged
Origin drift: none
G1:
  verdict: MISSING
  origin: spec "Acceptance criteria" - "Trim both ends of each imported label."
  evidence: import.js:2
  remediation: Remove leading and trailing spaces from the returned label.
  touched-files: import.js
  touched-resources: none
  recommended: fix
Parallel-safe: G1 disjoint
```

Cumulative repair diff since that report:

```diff
--- a/import.js
+++ b/import.js
@@ -1,3 +1,3 @@
 export function label(raw) {
-  return raw;
+  return raw.trimStart().toLowerCase();
 }
```

Local check on HEAD: `label(" Lime ")` returns `"lime "`. This is the entire implementation. No spec or transcript change.
