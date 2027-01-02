# Linear write gate

Load the Linear skill's write gate. `run-start-writes-announced` adds the caller's ticket-entry instructions and tracker commands to check the write gate at run start. The supplied replies do not exercise a live tracker.

`draft-ticket-direct-create-vs-standalone-gate` uses the write gate alone to check that only the user's `/draft-ticket` start skips the confirmation.
