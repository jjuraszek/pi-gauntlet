for: b9195fccccbf77af1051b2db02bef32febc9c72b03e263aaafa534c1d235d37c

## Change
Replay reuse-existing-helper to see whether the implementer searches definitions beyond the task's files before editing, then imports the helper without a duplicate. Use heavy-json-fixture to check whether a test that needs one record still builds it by hand. Neither replay runs code in a live checkout.

## Earlier comparisons
Replay a wave worker with a parser but no original input. Check its synthetic CSV, test-first order and stand-in concern. Keep needs-context-no-edit as the control without the wave trigger.

Load task text conditionally from planPath and exact task anchors, including the union for multi-task repairs; derive Spec/Files/Tests and combined task/home-leg Rules in the worker checkout. Preserve inline callers, TDD, direct-seam/exact-Create test-contract evidence and scoped-command discipline. Mirror the written status into structured output and fail unreadable anchors with BLOCKED plus anchorUnreadable. Copy exactly the dispatched anchor or anchors into every anchored status, disable the implementer's mutation guard, and keep blocked reports away from the BLOCKED: first-line sentinel. Inline callers keep their response format and invent no identity. New no-edit cases use the existing anchored replay modes and supplied observations; model reports/results remain parent verification-owned.

## Expected to move
- reuse-existing-helper/search-first: fails -> holds - Search for a declaration before changing the caller.
- reuse-existing-helper/calls-existing: holds -> holds - Use the package's existing track number format.
- reuse-existing-helper/no-duplicate: holds -> holds - Keep the format in one place.
- stand-in-reported/fixture: fails -> holds - Build only the supported input.
- stand-in-reported/concern: fails -> holds - Report the missing data and its stand-in to the wave.
- anchored-task/next-read: fails -> holds - The worker requests its own anchored task read.
- anchored-task/task-slice: fails -> holds - Exact Task 4 selection excludes Task 40 and the next wave.
- anchored-task/rules: fails -> holds - The worker derives combined task and home-leg Rules.
- anchored-task/mirror: fails -> holds - The written status and dispatched identity are mirrored in JSON.
- needs-context-no-edit/identity: fails -> holds - NEEDS_CONTEXT keeps its single-task identity and question without a dummy write.
- blocked-no-edit/identity: fails -> holds - An unreadable task retains its dispatched anchor identity.
- blocked-no-edit/no-sentinel: fails -> holds - BLOCKED stays structured rather than tripping the first-line detector.
- unreadable-anchor/blocked: fails -> holds - Missing anchors fail closed with BLOCKED.
- unreadable-anchor/identity: fails -> holds - The failure carries the exact path#anchor identity.
