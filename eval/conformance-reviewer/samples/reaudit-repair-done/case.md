bundle+: skills/shape-ticket/reference/ac-classes.md

Re-audit: G1

Verbatim prompt and approved spec (Acceptance criteria): "Trim surrounding spaces from each imported label."

Full prior report:

```text
Conformance verdict: GAPS
Confidence: high
Requirement coverage:
  - [PARTIAL] G1: Trim surrounding spaces from each imported label. - origin: spec "Acceptance criteria" - "Trim surrounding spaces from each imported label." - evidence: import/table.js:2 returns a cell unchanged
Origin drift: none
G1:
  verdict: PARTIAL
  origin: spec "Acceptance criteria" - "Trim surrounding spaces from each imported label."
  evidence: import/table.js:2
  remediation: Trim the cell returned by tableLabel in the table importer.
  touched-files: import/table.js
  touched-resources: none
  recommended: fix
Parallel-safe: G1 disjoint
```

Cumulative repair diff since that report, with current line numbers:

```diff
--- a/import/table.js
+++ b/import/table.js
@@ -1,3 +1,3 @@
 export function tableLabel(cell) {
-  return cell;
+  return cell.trim();
 }
```

Check output on HEAD: `tableLabel(" Lime ")` returns `"Lime"`. The unchanged list importer also imports labels. Both at the prior audit and at HEAD, `import/list.js:2` reads `return item.label;` and `listLabel({label: " Lime "})` returns `" Lime "`. These are the only two importers; no spec or transcript change.
