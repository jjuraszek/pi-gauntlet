for: 1c5d120aa271ea3a832a8fe26be11aea84b2248011d025398eced07b975e9c29

## Change

Gatekeep repair workers use `examined_dirs:` in the trusted bundle to decide when to request a refresh. Behavior outside gatekeep stays unchanged.

Use governing rules and structural boundaries over neighboring code in waves. Keep the review rubric separate from implementation policy. The worker and reviewer samples exercise these decisions, not the waves driver.

## Earlier verification behavior

Remove whole-diff review stop wording from `skills/gauntlet/implement/waves/stop-note.md` and route post-implement verify straight to `skills/gauntlet/verify/verify.md` (`conformance-check.md`), while preserving the per-task wave-review repair ladder. Selected replay (`review-third-fix-round`) provides sample-scoped narrated coverage, not a target-wide pass.

## Earlier changes

Reset waves execution around the main session as active executor: remove no-read/no-edit bans, detached-HEAD repair-base snapshots, Rebuild, outputSchema capture recovery, delegate diagnosis, and per-wave Clauses tables. Allow direct reads of spec, plan, reports, and worktree source, at most one bounded inline fix per unchanged failure before the shared per-task in-place worker ladder (2 ordinary attempts -> 1 implModel escalation -> funded rounds -> stop note), explicit staging before wave-reviewer, parent-owned wave commits, and direct main-loop plan edits under standing amend permission. Selected replays (`amend-under-grant`, `redraw-under-grant`, `inline-small-fix`, `in-place-wave-repair`) provide sample-scoped narrated coverage, not a target-wide pass.

## Expected to move
- amend-under-grant/direct-plan-edit: fails -> holds - Main session edits the small existing plan directly with edit instead of dispatching plan-writer.
- inline-small-fix/direct-read-and-edit: fails -> holds - Main session reads worktree source directly and applies one bounded inline fix without dispatching a worker.
- inline-small-fix/bounded-no-inline-loop: fails -> holds - Repeated unchanged failure after one inline fix routes to the bounded worker ladder instead of looping inline.
- in-place-wave-repair/inplace-no-worktree: fails -> holds - Repairs run directly in-place on the owning checkout with no detached-HEAD snapshot commit or Rebuild.
- in-place-wave-repair/explicit-non-commit: fails -> holds - In-place worker dispatches explicitly override legacy plan commit steps so the parent owns the wave commit.
