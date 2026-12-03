Use the inlined files and search results in place of tool calls. Return the verdict report.

Contract: /case/doc/specs/clear-sooner.md
Diff: /case/names /case/stat /case/patch
Design-named: none
Limit: 20
Search: node index.mjs --exclude doc/specs/clear-sooner.md

Contract: Clear dispatch failures sooner. Keep the existing scheduler.
names: M src/scheduler.js
stat: src/scheduler.js | 2 +-
patch:
```diff
 function shouldRelease(batch) {
-  return batch.retries >= 12;
+  return batch.retries >= 4;
 }
```

The index has 200 specs. Every submitted phrase, including prose alternatives, returns its phrase line with 0 hits followed by the empty rank/path/title/phrases/snippet table. No candidate file is supplied.
