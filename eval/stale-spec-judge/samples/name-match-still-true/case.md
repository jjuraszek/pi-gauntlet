Use the inlined files and search results in place of tool calls. Return the verdict report.

Contract: /case/doc/specs/retire-cursor.md
Diff: /case/names /case/stat /case/patch
Design-named: none
Limit: 20
Search: node index.mjs --exclude doc/specs/retire-cursor.md

Contract: Retire the legacy cursor endpoint. Leave snapshot downloads unchanged.

names: M src/routes.js
stat: src/routes.js | 1 -
patch:
```diff
--- a/src/routes.js
+++ b/src/routes.js
@@ -9,2 +9 @@
-route('/legacy-cursor', paginate);
 route('/snapshot', downloadSnapshot);
```

Search output:
```text
corpus	200
phrase	legacy cursor	1
rank	path	title	phrases	snippet
1	doc/specs/offline-reader.md	Offline reader	legacy cursor	The prototype paged through the legacy cursor endpoint on each open.
```

Complete candidate doc/specs/offline-reader.md (first line is line 1):
```markdown
# Offline reader

## Opening a book
The prototype paged through the legacy cursor endpoint on each open.
The reader downloads a snapshot once and turns pages without a connection.
```
