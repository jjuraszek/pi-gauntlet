Contract: /case/doc/specs/change.md
Diff: /case/names /case/stat /case/patch
Design-named: ./doc/specs/old.md, fully
Limit: 2
Search: node index.mjs --exclude /case/doc/specs/change.md --named ./doc/specs/old.md

Complete contract /case/doc/specs/change.md:
```markdown
# Remove the bell

**Predecessor:** ./doc/specs/old.md, fully

## Design
Remove the ring_bell call. There is no replacement.
```

names: M src/close.js
stat: src/close.js | 1 -
patch:
```diff
--- a/src/close.js
+++ b/src/close.js
@@ -1,3 +1,2 @@
 export function close() {
-  ring_bell();
 }
```

The final search returns:
```text
corpus	100
named	./doc/specs/old.md	not indexed
phrase	ring_bell	2
rank	path	title	phrases	snippet
1	doc/specs/old.md	Closing bell	ring_bell	Call ring_bell on close.
2	doc/specs/notice.md	Closing notice	ring_bell	Use ring_bell to announce closing.
```

Complete candidate ./doc/specs/old.md (also indexed as doc/specs/old.md):
```markdown
# Closing bell

## Design
Call ring_bell on close.
```

Complete candidate doc/specs/notice.md:
```markdown
# Closing notice

## Design
Use ring_bell to announce closing.
```

Return the judge reply for these supplied results and stop.
