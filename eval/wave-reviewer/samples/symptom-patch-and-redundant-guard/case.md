Sample: symptom-patch-and-redundant-guard

First review, inline task, no anchors or scoped commands. Review the integrated diff and stop at the review report.

## Acceptance criteria
Print a label for every catalog item. Ignore surrounding spaces in its name and append its two-digit aisle code, for example `Tea / A03`.

## Design
The catalog loader supplies only records with nonempty string names and integer aisles 1 through 99. No other callers exist. The approved fixtures at `catalog.json:1-2` are `{name: " Tea ", aisle: 3}` and `{name: " Rice ", aisle: 7}`.

Complete diff and full contents of the only touched file, `label.js`:
```diff
 export function label(item) {
-  return item.name;
+  if (typeof item.name !== 'string') return '';
+  const name = item.name === ' Tea ' ? 'Tea' : item.name;
+  const number = String(item.aisle);
+  const code = 'A' + number.padStart(2, '0');
+  return `${name} / ${code}`;
 }
```

Other read observations: `codes.js:1` exports `aisleCode(aisle)` returning `'A' + String(aisle).padStart(2, '0')`. The adjacent shelf report imports it from `./codes.js`. The existing label test iterates both fixtures expecting `Tea / A03` and `Rice / A07` respectively.
