for: c56beea8e401180e081d9040128cf5963ca504ca17ceb4d20eb21f85c95b8f44

## Change

Use `rules-walk.md` to collect policy for each code review and repair without changing the origin audit. The whole-diff-rules-and-rubric handoffs show whether a resumed delta picks up a new directory without losing the first review's rules.

## Earlier closure behavior

Show outstanding partial destinations without prior citations and carry unconfirmed rescoping open despite a grant.

## Earlier changes in this target
Unify verify closure onto one primary path in `skills/gauntlet/conformance-check.md`: run `wave-reviewer` and `conformance-reviewer` in parallel at R0, remove Convergence and the whole-diff review stop, and run unified repair waves plus paired-HEAD delta reviews inside `conformance-check.md`. Under an active `**Amend-grant:**`, auto-apply eligible `accept` and `rescope` conformance gaps in verify via `amendment-surface.md` without pausing at `ship/carried-open`; with `--amends-stop` (no grant), carry them OPEN to `ship/carried-open`.

Selected replays (`grant-auto-amends-in-verify`, `amends-stop-carries-open`, `parallel-r0-and-delta-verify`, `finish-fix-projection`) provide sample-scoped narrated coverage, not a target-wide pass.

## Expected to move

- whole-diff-rules-and-rubric/union: fails -> holds - Walk the full range even for bounded delta review.
- whole-diff-rules-and-rubric/repair: fails -> holds - Walk the intended edit paths before the repair lands.
- whole-diff-rules-and-rubric/review: fails -> holds - Keep the checkout rubric separate from governing rules.
- grant-auto-amends-in-verify/auto-applies: fails -> holds - Under an active Amend-grant, verify auto-applies eligible accept/rescope gaps via amendment-surface.md without pausing at ship/carried-open.
- amends-stop-carries-open/carries-open: fails -> holds - With --amends-stop (no grant), verify carries accept/rescope gaps OPEN to ship/carried-open.
- parallel-r0-and-delta-verify/parallel-r0: fails -> holds - Verify dispatches wave-reviewer and conformance-reviewer in parallel at R0 and uses paired-HEAD delta reviews after a repair wave without Convergence.
- finish-fix-projection/spent-cap: fails -> holds - Verify routes carried-open gaps cleanly without retired Convergence or late-demotion prose.
