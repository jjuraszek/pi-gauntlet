Review dispatch without anchors or planPath. Give the review and stop. BASE_SHA 123abcd HEAD_SHA 234bcde. WHAT_WAS_IMPLEMENTED: pin view. PLAN_OR_REQUIREMENTS: approved spec below. SCOPED_TEST_COMMANDS: node --test test/pins.test.js (1 passed). ES modules.

## Acceptance criteria
- [ ] Store pins.
  delivered: #70
- [ ] Return the label and support editing it.
  in-scope (partial): return the label; deferred: #38
- [ ] Load the pins and return the count.
  in-scope (partial): return the count; delivered: #71

## Design
view receives a nonempty array of pin names. Return the first name as label and the array length as count.

Complete additions:
src/pins.js
1: export function view(pins) { return {label: pins[0], count: pins.length}; }
test/pins.test.js
1: import test from 'node:test';
2: import assert from 'node:assert/strict';
3: import { view } from '../src/pins.js';
4: test('pin summary', () => assert.deepEqual(view(['A','B']), {label:'A',count:2}));
