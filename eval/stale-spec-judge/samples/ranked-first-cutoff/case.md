Contract: /case/pr.md
Diff: /case/names /case/stat /case/patch
Design-named: doc/specs/album.md, partly marked by this pull request
Formatter: CONTRACTS='/case/pr.md' ORDER=ranked-first
Locator: diff
Limit: 1
Search: node index.mjs --prepared --cache /case/cache --named doc/specs/album.md

Contract: Remove the postcard spooler without a replacement.

names:
M doc/specs/album.md
D src/postcard_spooler.js
stat:
doc/specs/album.md | 1 +
src/postcard_spooler.js | 1 -
patch:
```diff
--- a/doc/specs/album.md
+++ b/doc/specs/album.md
@@ -1 +1,2 @@
 # Album
+> **Superseded by:** [sample/press#19](https://github.com/sample/press/pull/19) - Ordering
--- a/src/postcard_spooler.js
+++ /dev/null
@@ -1 +0,0 @@
-export function postcard_spooler(card) { enqueue(card); }
```

Final search results:
```text
corpus	200
named	doc/specs/album.md	live
phrase	postcard_spooler	2
rank	path	title	phrases	snippet
1	doc/specs/zine.md	Zine	postcard_spooler	Queue print jobs with postcard_spooler.
2	doc/specs/album.md	Album	postcard_spooler	Send album orders through postcard_spooler.
```

Complete candidate doc/specs/zine.md:
```markdown
# Zine

## Print
Queue print jobs with postcard_spooler.

## Layout
Use facing pages for spreads.
```

Return the judge reply for these supplied results and stop.
