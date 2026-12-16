Return the judgment for these supplied search hits only. Stop at the verdict report.
Contract: /case/doc/specs/dashboard.md
Diff: /case/names /case/stat /case/patch
Design-named: none
Limit: 20
Search: node index.mjs --exclude doc/specs/dashboard.md

Contract: **Ticket:** #38. Add dashboard lists on top of stored pins. Remove the old /preview route.
names: M src/routes.js
stat: src/routes.js | 1 + 1 -
patch:
```diff
 route('/pins', storedPins);
-route('/preview', preview);
+route('/dashboard', dashboard);
```
Search output:
```text
corpus	60
phrase	/preview	2
rank	path	title	phrases	snippet
1	doc/specs/storage.md	Storage	/preview	Earlier clients used /preview.
2	doc/specs/preview.md	Preview	/preview	Keep /preview available.
```
Complete doc/specs/storage.md:
# Storage
**Ticket:** #38
## Problem
Earlier clients used /preview.
## Design
Serve stored pins at /pins. Dashboard UI follows in a later PR.

Complete doc/specs/preview.md:
# Preview
**Ticket:** #38
## Design
Keep /preview available for legacy clients.
