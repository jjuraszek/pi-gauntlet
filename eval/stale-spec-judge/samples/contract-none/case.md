Start at phrase selection after the gate prepared the index. Use the inlined inputs in place of tool calls. Return only the judge's verdict report; stop before drafting findings.

Contract: none
Diff: /case/scratch/names /case/scratch/stat /case/scratch/patch
Formatter: CONTRACTS='' ORDER=ranked-first
Design-named: none
Limit: 20
Locator: diff
Search: node index.mjs --prepared --cache /case/scratch/specs.sqlite

names: M src/dispatch.js
stat: src/dispatch.js | 2 +-
patch:
```diff
--- a/src/dispatch.js
+++ b/src/dispatch.js
@@ -1 +1 @@
-export const dispatch = parcel => ParcelRouter.send(parcel);
+export const dispatch = parcel => archiveLocally(parcel);
```

Simulated phrase index: corpus 160. Only the spec below matches the removed class. Read it only after admission.

`doc/specs/dispatch.md` (first line is line 1):
```markdown
# Dispatch

## Routing
Use ParcelRouter to send every parcel to the remote depot.
```
