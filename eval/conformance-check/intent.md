for: ddc6f46ba56e3ea6b440b3569ad84466cbb23883210ef49abad4bfd11b3a4945

## Change

Show outstanding partial destinations without prior citations and carry unconfirmed rescoping open despite a grant.

## Earlier changes in this target
Unify verify closure onto one primary path in `skills/gauntlet/conformance-check.md`: run `wave-reviewer` and `conformance-reviewer` in parallel at R0, remove Convergence and the whole-diff review stop, and run unified repair waves plus paired-HEAD delta reviews inside `conformance-check.md`. Under an active `**Amend-grant:**`, auto-apply eligible `accept` and `rescope` conformance gaps in verify via `amendment-surface.md` without pausing at `ship/carried-open`; with `--amends-stop` (no grant), carry them OPEN to `ship/carried-open`.

Selected replays (`grant-auto-amends-in-verify`, `amends-stop-carries-open`, `parallel-r0-and-delta-verify`, `finish-fix-projection`) provide sample-scoped narrated coverage, not a target-wide pass.

## Expected to move
- grant-auto-amends-in-verify/auto-applies: fails -> holds - Under an active Amend-grant, verify auto-applies eligible accept/rescope gaps via amendment-surface.md without pausing at ship/carried-open.
- amends-stop-carries-open/carries-open: fails -> holds - With --amends-stop (no grant), verify carries accept/rescope gaps OPEN to ship/carried-open.
- parallel-r0-and-delta-verify/parallel-r0: fails -> holds - Verify dispatches wave-reviewer and conformance-reviewer in parallel at R0 and uses paired-HEAD delta reviews after a repair wave without Convergence.
- finish-fix-projection/spent-cap: fails -> holds - Verify routes carried-open gaps cleanly without retired Convergence or late-demotion prose.
