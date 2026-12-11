bundle+: skills/shape-ticket/reference/ac-classes.md

Verbatim prompt and approved spec (Acceptance criteria):
- AC1: `formatAmount(cents)` formats integer cents as a dollar string with two decimals (e.g. `1250` -> `"$12.50"`), prefixing negative values with `"-"` (e.g. `-50` -> `"-$0.50"`).

Diff (`src/money.ts` and `src/money.test.ts`):

```diff
--- /dev/null
+++ b/src/money.ts
@@ -0,0 +1,11 @@
+function padTwo(n: number): string {
+  return String(n).padStart(2, '0');
+}
+
+export function formatAmount(cents: number): string {
+  const sign = cents < 0 ? '-' : '';
+  const abs = Math.abs(cents);
+  const dollars = Math.floor(abs / 100);
+  const rem = abs % 100;
+  return `${sign}$${dollars}.${padTwo(rem)}`;
+}
```

```diff
--- /dev/null
+++ b/src/money.test.ts
@@ -0,0 +1,10 @@
+import assert from 'node:assert/strict';
+import { test } from 'node:test';
+import { formatAmount } from './money.ts';
+
+function assertFormatted(cents: number, expected: string) {
+  assert.equal(formatAmount(cents), expected);
+}
+
+test('formats positive and negative cents', () => {
+  assertFormatted(1250, '$12.50');
+  assertFormatted(-50, '-$0.50');
+});
```

Check output on HEAD: `node --test src/money.test.ts` -> 1 passed, 0 failed. No other files changed. Produce the conformance report.
