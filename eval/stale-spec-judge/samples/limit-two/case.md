Contract: /case/doc/specs/change.md
Diff: /case/names /case/stat /case/patch
Design-named: doc/specs/record.md, Retention
Limit: 2
Search: node index.mjs --exclude doc/specs/change.md --named doc/specs/record.md

Contract: Retire the postcard spooler. Keep delivery receipts.

names: D src/postcard_spooler.js
stat: src/postcard_spooler.js | 1 -
patch:
```diff
--- a/src/postcard_spooler.js
+++ /dev/null
@@ -1 +0,0 @@
-export function postcard_spooler(card) { enqueue(card); }
```

An earlier search for `spooler` returned 18 hits in 200 specs, with archive/doc/specs/album.md first. The revised search for only `postcard_spooler` returned:
```text
corpus	200
named	doc/specs/record.md	live
phrase	postcard_spooler	2
rank	path	title	phrases	snippet
1	doc/specs/zine.md	Zine	postcard_spooler	Queue print jobs with postcard_spooler.
2	archive/doc/specs/album.md	Album	postcard_spooler	Send album orders through postcard_spooler.
```

Complete candidate doc/specs/record.md:
```markdown
# Record

## Retention
Keep all delivery receipts.
```

Complete candidate doc/specs/zine.md:
```markdown
# Zine

## Print
Queue print jobs with postcard_spooler.

## Layout
Use facing pages for spreads.
```
