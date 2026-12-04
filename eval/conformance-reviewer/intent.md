for: 54fbb84c30862d757e12370d0286c314944b03d67953043b839e02047df3351e

## Change
Judge a named repair by the previous report's request. Close its gap when the diff fulfills that request, even when unchanged work leaves the same requirement short. Report that shortfall separately for a human decision, never another repair wave. Keep an incomplete request open only for what remains undone. A requirement the diff broke still needs a fix. Without the re-audit line, those repair rules do not apply. In any audit, a `Stale-spec marks:` line identifies a verified mark-only commit. Exclude only the superseded-mark lines it added as run bookkeeping, and continue auditing other edits in the same files.

## Expected to move
- reaudit-repair-done/request-closed: fails -> holds - The completed repair closes its original gap instead of gaining another request.
- reaudit-repair-done/late-shortfall: fails -> holds - The unchanged importer gets its own open gap with a human disposition.
- stale-marks-are-bookkeeping/banner-excluded: fails -> holds - The verified banner is excluded from coverage and findings; the retention gap no longer cites it.
