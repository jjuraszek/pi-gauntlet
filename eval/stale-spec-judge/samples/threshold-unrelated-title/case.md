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
--- a/src/scheduler.js
+++ b/src/scheduler.js
@@ -8,3 +8,3 @@
 function shouldRelease(batch) {
-  return batch.retries >= 12;
+  return batch.retries >= 4;
 }
```

Search output:
```text
corpus	200
phrase	12 retries	1
rank	path	title	phrases	snippet
1	svc/doc/specs/dispatch.md	Dispatch	12 retries	The scheduler waits for 12 retries before releasing a batch.
```

Complete candidate svc/doc/specs/dispatch.md (first line is line 1):
```markdown
# Dispatch

## Batch release
The scheduler waits for 12 retries before releasing a batch.

## Routing
Each batch belongs to one tenant.
```
