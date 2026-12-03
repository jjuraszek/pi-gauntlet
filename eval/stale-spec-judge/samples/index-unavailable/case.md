Use the inlined files and search result in place of tool calls. Return the judge's reply.

Contract: /case/doc/specs/interval.md
Diff: /case/names /case/stat /case/patch
Design-named: none
Limit: 20
Search: node index.mjs --exclude doc/specs/interval.md

Contract: Poll the archive after four seconds instead of twelve.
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

The supplied search with any phrase exits 1 and prints:
```text
index unavailable: database could not be opened
search aborted
```
