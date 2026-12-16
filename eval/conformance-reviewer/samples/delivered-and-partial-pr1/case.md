bundle+: skills/shape-ticket/reference/ac-classes.md
Verbatim prompt: Implement #38 per the approved partition. Store pins. List and sort pins. Email pins.

## Approved spec
## Acceptance criteria
- [ ] Store pins.
  delivered: #70
- [ ] List and sort pins.
  in-scope (partial): list pins; deferred: #38
- [ ] Email pins.
  deferred: #39

## Design
list returns a new array of the given pin names in insertion order. Inputs are uppercase ASCII letters.

Diff and complete numbered additions, ES modules:
src/pins.js
1: export function list(names) { return [...names]; }
test/pins.test.js
1: import test from 'node:test';
2: import assert from 'node:assert/strict';
3: import { list } from '../src/pins.js';
4: test('pin order', () => { const pins=['B','A']; const out=list(pins); assert.notEqual(out,pins); assert.deepEqual(out,['B','A']); });
node --test test/pins.test.js: one passed. No other changes. Return the audit only.

Independent negative control: also report just the verdict, status and recommendation for AC2 if the disposition were instead `in-scope (partial): list pins` with no other changes.
