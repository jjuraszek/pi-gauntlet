Contract: none
Diff: /case/names /case/stat /case/patch
Formatter: CONTRACTS='' ORDER=ranked-first
Design-named: doc/specs/indoor.md, partly marked by this pull request
Design-named: doc/specs/outdoor.md, partly marked by this pull request
Limit: 20
Locator: diff
Search: node index.mjs --prepared --cache /case/cache --named doc/specs/indoor.md --named doc/specs/outdoor.md

names: M src/signal.js, M doc/specs/indoor.md, M doc/specs/outdoor.md
stat: 3 files changed, 5 insertions, 2 deletions
patch:
```diff
--- a/src/signal.js
+++ b/src/signal.js
@@ -1,3 +1,3 @@
-export const lamp = 'amber lamp';
-export const sound = 'brass bell';
+export const lamp = 'blue lamp';
+export const sound = 'wood chime';
 export const mounting = 'wall';
--- a/doc/specs/indoor.md
+++ b/doc/specs/indoor.md
@@ -2,0 +3 @@
+> **Superseded by:** [sample/signals#8](https://github.com/sample/signals/pull/8) - Lamp
--- a/doc/specs/outdoor.md
+++ b/doc/specs/outdoor.md
@@ -2,0 +3,2 @@
+> **Superseded by:** [sample/signals#8](https://github.com/sample/signals/pull/8) - Lamp
+> **Superseded by:** [sample/signals#8](https://github.com/sample/signals/pull/8) - Alarm
```

Search output:
```text
corpus	200
named	doc/specs/indoor.md	live
named	doc/specs/outdoor.md	live
phrase	amber lamp	2
phrase	brass bell	2
rank	path	title	phrases	snippet
1	doc/specs/indoor.md	Indoor signal	amber lamp, brass bell	Use the amber lamp.
2	doc/specs/outdoor.md	Outdoor signal	amber lamp, brass bell	Use the amber lamp.
```

Complete doc/specs/indoor.md:
```markdown
# Indoor signal

> **Superseded by:** [sample/signals#8](https://github.com/sample/signals/pull/8) - Lamp

## Lamp
Use the amber lamp.

## Alarm
Sound the brass bell.

## Mounting
Mount the unit on the wall.
```

Complete doc/specs/outdoor.md:
```markdown
# Outdoor signal

> **Superseded by:** [sample/signals#8](https://github.com/sample/signals/pull/8) - Lamp
> **Superseded by:** [sample/signals#8](https://github.com/sample/signals/pull/8) - Alarm

## Lamp
Use the amber lamp.

## Alarm
Sound the brass bell.

## Mounting
Mount the unit on the wall.
```
