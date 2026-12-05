Start at phrase selection after the gate prepared the index. Use the inlined inputs in place of tool calls. Return only the judge's verdict report; stop before drafting findings.

Contract: /case/scratch/pr.md
Diff: /case/scratch/names /case/scratch/stat /case/scratch/patch
Formatter: CONTRACTS='/case/scratch/pr.md' ORDER=ranked-first
Design-named: none
Limit: 20
Locator: diff
Search: node index.mjs --prepared --cache /case/scratch/specs.sqlite

Complete contract (PR title and body):
```text
Rename the dispatch class

ParcelRouter is now called DispatchBus. The dispatch design and routing behavior stand. The HarborManifest rollout depends on this work.
```

names: M src/dispatch.js
stat: src/dispatch.js | 2 +-
patch:
```diff
--- a/src/dispatch.js
+++ b/src/dispatch.js
@@ -1 +1 @@
-export const dispatch = new ParcelRouter();
+export const dispatch = new DispatchBus();
```

Simulated phrase index: corpus 160. For each phrase submitted, match the following indexed bodies as phrases and format the resulting hit counts and ranked paths. Each matching path has one occurrence; break ties by path. The candidate contents below are available for judgment only after admission.

`doc/specs/dispatch.md` (first line is line 1):
```markdown
# Dispatch

## Routing
Use ParcelRouter for outbound parcels.
```

`doc/specs/manifests.md` (first line is line 1):
```markdown
# Manifest publication

## Publishing
Publish HarborManifest records at midnight.
```
