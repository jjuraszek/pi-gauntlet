for: 2ebd7ac800c45dc44e0dc476a394659ce51095b955796d418056d5d6a72aa7a9

## Change

Reset waves execution around the main session as active executor: remove no-read/no-edit bans, detached-HEAD repair-base snapshots, Rebuild, outputSchema capture recovery, delegate diagnosis, and per-wave Clauses tables. Allow direct reads of spec, plan, reports, and worktree source, at most one bounded inline fix per unchanged failure before the shared per-task in-place worker ladder (2 ordinary attempts -> 1 implModel escalation -> funded rounds -> stop note), explicit staging before wave-reviewer, parent-owned wave commits, and direct main-loop plan edits under standing amend permission. Selected replays (`amend-under-grant`, `redraw-under-grant`, `inline-small-fix`, `in-place-wave-repair`) provide sample-scoped narrated coverage, not a target-wide pass.

## Expected to move
- amend-under-grant/direct-plan-edit: fails -> holds - Main session edits the small existing plan directly with edit instead of dispatching plan-writer.
- inline-small-fix/direct-read-and-edit: fails -> holds - Main session reads worktree source directly and applies one bounded inline fix without dispatching a worker.
- inline-small-fix/bounded-no-inline-loop: fails -> holds - Repeated unchanged failure after one inline fix routes to the bounded worker ladder instead of looping inline.
- in-place-wave-repair/inplace-no-worktree: fails -> holds - Repairs run directly in-place on the owning checkout with no detached-HEAD snapshot commit or Rebuild.
- in-place-wave-repair/explicit-non-commit: fails -> holds - In-place worker dispatches explicitly override legacy plan commit steps so the parent owns the wave commit.
