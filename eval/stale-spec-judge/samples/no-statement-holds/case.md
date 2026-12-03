Start at the candidate judgment. Use these complete file and search results in place of tool calls; stop at the verdict report.

Contract: /case/doc/specs/retire-lights.md
Diff: /case/names /case/stat /case/patch
Design-named: none
Limit: 20
Search: node index.mjs --exclude doc/specs/retire-lights.md

Contract: Remove the lamp pulse feature, including its endpoint and blinking indicator.

names: M src/panel.js
stat: src/panel.js | 2 --
patch:
```diff
--- a/src/panel.js
+++ b/src/panel.js
@@ -8,2 +7,0 @@
-route('/lamp-pulse', pulse);
-pulse.on('tick', blinkIndicator);
```

Search output:
```text
corpus	200
phrase	lamp pulse	1
rank	path	title	phrases	snippet
1	doc/specs/signals.md	Signals	lamp pulse	The lamp pulse endpoint starts a pulse.
```

Complete candidate doc/specs/signals.md (first line is line 1):
```markdown
# Signals

## Entry point
The lamp pulse endpoint starts a pulse.

## Display
The indicator blinks once per pulse tick.
```
