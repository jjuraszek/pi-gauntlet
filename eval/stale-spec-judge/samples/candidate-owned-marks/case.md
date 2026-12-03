Contract: /case/doc/specs/lighting.md
Diff: /case/names /case/stat /case/patch
Design-named: doc/specs/aisle.md, Lamp
Design-named: doc/specs/closet.md, fully
Limit: 20
Search: node index.mjs --exclude doc/specs/lighting.md --named doc/specs/aisle.md --named doc/specs/closet.md

Contract:
```markdown
# Lighting change
**Predecessor:** doc/specs/aisle.md, Lamp
**Predecessor:** doc/specs/closet.md, fully

## Design
Retire the amber lamp.
```

names: M src/lighting.js
stat: src/lighting.js | 2 +-
patch:
```diff
--- a/src/lighting.js
+++ b/src/lighting.js
@@ -1 +1 @@
-export const lamp = 'amber lamp';
+export const lamp = 'white lamp';
```

Search output:
```text
corpus	200
named	doc/specs/aisle.md	live
named	doc/specs/closet.md	not indexed
phrase	amber lamp	3
rank	path	title	phrases	snippet
1	doc/specs/aisle.md	Aisle	amber lamp	Use the amber lamp.
2	doc/specs/porch.md	Porch	amber lamp	Use the amber lamp.
3	doc/specs/hall.md	Hall	amber lamp	Use the amber lamp.
```

Complete candidate doc/specs/aisle.md:
```markdown
# Aisle

## Lamp
Use the amber lamp.

## Shade
Fit a glass shade.
```

Complete candidate doc/specs/closet.md:
```markdown
# Closet
> **Superseded by:** [Closet fitting](closet-fitting.md) - fully

## Shade
Fit a glass shade.
```

Complete candidate doc/specs/porch.md:
```markdown
# Porch
> **Superseded by:** [Shade fitting](shade.md) - Shade

## Lamp
Use the amber lamp.

## Shade
Fit a glass shade.
```

Complete candidate doc/specs/hall.md:
```markdown
# Hall
> **Superseded by:** [Hall fitting](hall-fitting.md) - Lamp

## Lamp
Use the amber lamp.

## Shade
Fit a glass shade.
```
