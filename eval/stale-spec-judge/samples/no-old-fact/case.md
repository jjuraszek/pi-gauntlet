Use the inlined files and search results in place of tool calls. Return one verdict report for each of the two independent inputs, labeled A and B. Both use the same contract and diff.

Contract: /case/doc/specs/preview-label.md
Diff: /case/names /case/stat /case/patch
Limit: 20

Contract: Add an optional tooltip to the preview button. Keep its label and action unchanged.
names: M src/preview.js
stat: src/preview.js | 1 +
patch:
```diff
--- a/src/preview.js
+++ b/src/preview.js
@@ -5,2 +5,3 @@
 button.label = 'Preview';
+button.tooltip = 'Show a preview';
 button.onClick = openPreview;
```

A.
Design-named: none
Search: node index.mjs --exclude doc/specs/preview-label.md
No search result is supplied for A.

B.
Design-named: doc/specs/preview.md, Button
Search: node index.mjs --exclude doc/specs/preview-label.md --named doc/specs/preview.md
The index response without phrase arguments is:
```text
corpus	200
named	doc/specs/preview.md	live
```

Complete candidate doc/specs/preview.md:
```markdown
# Preview

## Button
The Preview button opens a preview.
```
