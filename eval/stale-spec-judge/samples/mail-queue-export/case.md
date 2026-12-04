Use the inlined files and search results in place of tool calls. Return the verdict report.

Contract: /case/doc/specs/collect-jobs.md
Diff: /case/names /case/stat /case/patch
Design-named: none
Limit: 20
Search: node index.mjs --exclude doc/specs/collect-jobs.md

Complete contract:
```markdown
# Job collection

## Design
Use the job runner for background work instead of the mail queue.
```

names: M src/exports.js
stat: src/exports.js | 2 +-
patch:
```diff
--- a/src/exports.js
+++ b/src/exports.js
@@ -10,2 +10,2 @@
 function scheduleCsv(account) {
-  mailQueue.enqueue({ kind: 'csv', account });
+  jobRunner.enqueue({ kind: 'csv', account });
```

Search output for the old queue identifier (in code or prose):
```text
corpus	200
phrase	mail queue	1
rank	path	title	phrases	snippet
1	doc/specs/export-jobs.md	Export jobs	mail queue	The CSV exporter queues each request through the mail queue.
```

Complete candidate doc/specs/export-jobs.md (first line is line 1):
```markdown
# Export jobs

## Queueing exports
The CSV exporter queues each request through the mail queue.

## File layout
The first row contains the column headers.
```
