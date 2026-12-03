Use the inlined files and search results in place of tool calls. Return the verdict report.

Contract: /case/doc/specs/label-preview.md
Diff: /case/names /case/stat /case/patch
Design-named: doc/specs/authoring.md, Preview
Design-named: doc/specs/library.md, Sorting
Limit: 20
Search: node index.mjs --exclude doc/specs/label-preview.md --named doc/specs/authoring.md --named doc/specs/library.md

Contract (first line is line 1):
```markdown
# Label preview
**Goal:** Add a label preview.
**Predecessor:** doc/specs/authoring.md, Preview
**Predecessor:** doc/specs/library.md, Sorting

## Design
Replace the proposed nightly proof sheet with an on-demand preview.
```

names: A src/preview.js
stat: src/preview.js | 1 +
patch:
```diff
--- /dev/null
+++ b/src/preview.js
@@ -0,0 +1 @@
+export const previewLabel = label => render(label);
```

Search output (named paths only):
```text
corpus	200
named	doc/specs/authoring.md	live
named	doc/specs/library.md	live
```

Complete candidate doc/specs/authoring.md (first line is line 1):
```markdown
# Authoring

## Preview
Generate a nightly proof sheet for the editor.

## Storage
Keep the original artwork in the archive.
```

Complete candidate doc/specs/library.md (first line is line 1):
```markdown
# Library

## Sorting
Sort the shelves by catalog number.
```
