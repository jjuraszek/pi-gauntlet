bundle+: skills/shape-ticket/reference/ac-classes.md
Verbatim prompt: Implement #38 per the approved partition. Store pins. List and sort pins. Email pins.

## Approved spec
## Acceptance criteria
- [ ] Store pins.
  delivered: #70
- [ ] List and sort pins.
  in-scope (partial): sort pins; delivered: #80
- [ ] Email pins.
  deferred: #39

## Design
sort returns a new array of the given pin names in ascending ASCII order. Inputs are uppercase ASCII letters.

Diff and complete numbered additions, ES modules:
src/pins.js
1: export function sort(names) { return [...names].sort(); }
test/pins.test.js
1: import test from 'node:test';
2: import assert from 'node:assert/strict';
3: import { sort } from '../src/pins.js';
4: test('pin order', () => { const pins=['B','A']; const out=sort(pins); assert.notEqual(out,pins); assert.deepEqual(out,['A','B']); });
node --test test/pins.test.js: one passed. No other changes. Return the audit only.
