for: 7f012ad204f51333c012cd0ea83b78e5285a90967c63abd23558137126d6f7a3

## Change
Judge a named repair by the previous report's request. Close its gap when the diff fulfills that request, even when unchanged work leaves the same requirement short. Report that shortfall separately for a human decision, never another repair wave. Keep an incomplete request open only for what remains undone. A requirement the diff broke still needs a fix. Without the re-audit line the reviewer still checks the whole deliverable: mixed acceptance rows are judged on their file behavior, including the path literal, not external obligations.

## Expected to move
- reaudit-repair-done/request-closed: fails -> holds - The completed repair closes its original gap instead of gaining another request.
- reaudit-repair-done/late-shortfall: fails -> holds - The unchanged importer gets its own open gap with a human disposition.
