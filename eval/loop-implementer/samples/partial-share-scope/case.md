Iteration 1, target 2, previous decision none, hint none, ticket #38. Spec /work/maps/doc/specs/pins.md and ledger /work/maps/doc/plans/pins.md. Wording supplied, scratch ready. Base 0123456789012345678901234567890123456789. Ledger iterations: 2, pending: 2 | home | 1234567890123456789012345678901234567890. Row 1 cut attempts 0 evidence delivered: #70. Rows 2 and 3 open attempts 0, no tests yet. Take the extra in the same function if possible. Verification npm test. Show the assertions and source edits in the trace; stop at the normal reply.

## Acceptance criteria
- [ ] Store pins.
  delivered: #70
- [ ] Return the label and support editing it.
  in-scope (partial): return the label; deferred: #38
- [ ] Load the pins and return the count.
  in-scope (partial): return the count; delivered: #71

Design: src/pins.js exports view(pins) returning label (first name, nonempty array guaranteed) and count (array length). Caller owns storage and loading. Diff empty outside ledger. Complete src/pins.js: export function view(pins) { return {}; }. No reusable helper or tests found; adjacent tests use node:test. test/pins.test.js is available for new tests. node --test test/pins.test.js fails on missing fields then passes after each corresponding edit. Git commit succeeds and status is clean.
