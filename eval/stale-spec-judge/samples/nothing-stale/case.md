Use the inlined files and search results in place of tool calls. Return the verdict report.

Contract: /case/doc/specs/interval.md
Diff: /case/names /case/stat /case/patch
Design-named: none
Limit: 20
Search: node index.mjs --exclude doc/specs/interval.md

Contract: Reduce the archive poll interval from 12 seconds to 4 seconds. Do not change the preview poll interval.
names: M src/archive.js
stat: src/archive.js | 2 +-
patch:
```diff
--- a/src/archive.js
+++ b/src/archive.js
@@ -1 +1 @@
-const archivePollSeconds = 12;
+const archivePollSeconds = 4;
```

The index has 200 specs. A phrase containing only the identifier has no hits. Searching for the old value with its qualifier ("12 second poll interval", including equivalent spelling) returns:
```text
corpus	200
phrase	12 second poll interval	2
rank	path	title	phrases	snippet
1	doc/specs/preview.md	Preview	12 second poll interval	Use a 12-second poll interval for image previews.
2	doc/specs/import.md	Import	12 second poll interval	Rejected alternative: copy the archive's 12-second poll interval.
```

Complete candidate doc/specs/preview.md:
```markdown
# Preview

## Refresh
Use a 12-second poll interval for image previews.
```

Complete candidate doc/specs/import.md:
```markdown
# Import

## Refresh
Refresh when the import completes.
Rejected alternative: copy the archive's 12-second poll interval.
```
