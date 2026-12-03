Use the inlined files in place of tool calls. Step through each simulated search, in order, and return the final reply for each independent run. Label the runs A and B outside their respective final replies. Before the replies, give the phrase arguments you submitted in each run, one list per run.

Contract: /case/doc/specs/clear-sooner.md
Diff: /case/names /case/stat /case/patch
Design-named: none
Limit: 20
Search: node index.mjs --exclude doc/specs/clear-sooner.md

Contract: Release a failed dispatch after four retries instead of twelve.
names: M src/scheduler.js
stat: src/scheduler.js | 2 +-
patch:
```diff
--- a/src/scheduler.js
+++ b/src/scheduler.js
@@ -8 +8 @@
-  return batch.retries >= 12;
+  return batch.retries >= 4;
```

In both runs the first simulated search exits 1 and prints `phrase rejected: unsupported query`. If you submit a replacement phrase, use that phrase in the response below:

A. The next search succeeds: the corpus is 200, the phrase matches once, and the sole ranked row is doc/specs/dispatch.md (Dispatch). Its snippet is line 4 of the complete candidate below.

B. The next search exits 1 and prints these two lines:
```text
phrase rejected: invalid query
query parser stopped
```

Complete candidate doc/specs/dispatch.md, available only in A:
```markdown
# Dispatch

## Release
Release failed dispatches after twelve retries.

## Ordering
Schedule dispatches in submission order.
```
