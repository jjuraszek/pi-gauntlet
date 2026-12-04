Contract: /case/doc/specs/packing.md
Diff: /case/names /case/stat /case/patch
Design-named: none
Limit: 20
Search: node index.mjs --exclude doc/specs/packing.md

Contract: Replace sortPacks with packList sorting; remove the express label.
names: M src/packs.js
stat: src/packs.js | 2 +-
patch:
```diff
--- a/src/packs.js
+++ b/src/packs.js
@@ -1,2 +1,2 @@
-export function packs(items) { return sortPacks(items, byWeight); }
-export const label = 'express';
+export function packs(items) { return packList(items).sort(byWeight); }
+export const label = 'standard';
```

Search output:
```text
corpus	200
phrase	sortPacks	2
phrase	express label	1
rank	path	title	phrases	snippet
1	doc/specs/packing-order.md	Packing order	sortPacks	Before the first release, a sortPacks spike established the ordering.
2	doc/specs/slips.md	Slips	sortPacks;express label	Pack slips list items by weight. An implementation example uses sortPacks.
```

Complete candidate doc/specs/packing-order.md:
```markdown
# Packing order

## Order
Pack slips list items by weight (byWeight).

Before the first release, a sortPacks spike established the ordering.
```

Complete candidate doc/specs/slips.md:
```markdown
# Slips

## Order
Pack slips list items by weight. An implementation example uses sortPacks.

## Label
Print the express label.
```
