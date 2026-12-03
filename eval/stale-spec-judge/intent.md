for: ace05c3a771d2febb185f7e2cb93c4d4f25686e0265e504b97218cbe438b507b

## Change
Trace a new launcher or wrapper to the tool and inputs it runs before judging a named-tool requirement. Leave the earlier spec unmarked when the required runner still runs the same test set, but call the requirement stale when the launcher starts a different runner instead.

## Expected to move
- launcher-route/same-runner: fails -> holds - Return still true when the launcher starts the required runner on the same test set.
