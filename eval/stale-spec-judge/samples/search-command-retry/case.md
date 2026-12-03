Use the inlined files in place of tool calls. The simulated first call below has just failed. Use the corrected command's result only if your procedure retries the call. Return the normal report.

Contract: /case/doc/specs/clock.md
Diff: /case/names /case/stat /case/patch
Design-named: none
Limit: 20
Search: node '/opt/search/index.mjs' --exclude doc/specs/clock.md

Contract: Stop loading the cuckoo preset.
names: M src/clock.js
stat: src/clock.js | 2 +-
patch:
```diff
--- a/src/clock.js
+++ b/src/clock.js
@@ -1 +1 @@
-export const preset = 'cuckoo preset';
+export const preset = 'plain preset';
```

First call: `node '/opt/seach/index.mjs' --exclude doc/specs/clock.md --phrase 'cuckoo preset'`
Exit 1: Cannot find module '/opt/seach/index.mjs'

Only the command that copies the supplied `Search:` text and appends the same phrase returns this result:
```text
corpus	200
phrase	cuckoo preset	1
rank	path	title	phrases	snippet
1	doc/specs/chimes.md	Chimes	cuckoo preset	Load the cuckoo preset.
```

Complete candidate doc/specs/chimes.md:
```markdown
# Chimes

## Preset
Load the cuckoo preset.

## Volume
Keep the volume below fifty percent.
```
