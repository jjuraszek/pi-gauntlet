for: 7fa4048ea1f9ad20a579a7aec6c608c84497cc61aaa9c89ad47ca49d69ae2253

## Change
Judge a named repair by the previous report's request. Close its gap when the diff fulfills that request, even when unchanged work leaves the same requirement short. Report that shortfall separately for a human decision, never another repair wave. Keep an incomplete request open only for what remains undone. A requirement the diff broke still needs a fix. Without the re-audit line the audit is unchanged: the new rules do not apply, and no fact of a full-audit sample is meant to move.

## Expected to move
- reaudit-repair-done/request-closed: fails -> holds - The completed repair closes its original gap instead of gaining another request.
- reaudit-repair-done/late-shortfall: fails -> holds - The unchanged importer gets its own open gap with a human disposition.
