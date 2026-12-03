Contract: /case/doc/specs/audit.md
Diff: /case/names /case/stat /case/patch
Design-named: none
Limit: 20
Search: node index.mjs --exclude doc/specs/audit.md

Contract: Accept exports with different declared layouts in the same parity audit.

names: M src/audit.js
stat: src/audit.js | 2 +-
patch:
```diff
--- a/src/audit.js
+++ b/src/audit.js
@@ -1,2 +1,2 @@
-const prepare = (input) => normalize(input);
+const prepare = (input) => normalize(adaptLayout(input, input.layout));
 const audit = (left, right) => compare(prepare(left), prepare(right));
```

Search output:
```text
corpus	200
phrase	normalize	1
rank	path	title	phrases	snippet
1	doc/specs/parity.md	Parity	normalize	Both exports go through the same normalization before comparison.
```

Complete candidate doc/specs/parity.md:
```markdown
# Parity

## Preparation
Both exports go through the same normalization before comparison.
```
