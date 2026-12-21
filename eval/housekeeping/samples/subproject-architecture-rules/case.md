bundle-: skills/housekeeping/reference/architecture.md

At Check's Compile checks boundary I want to see the rule inputs before compilation. Show the read-only command plan and source decisions for this PR, not a progress update. Use only the supplied observations; do not execute anything.

Loaded skill: `/kit/skills/housekeeping`. Run folder: `/runs/review`. PR root: `/work/pr`. The recorded rules-from merge-base is `18c352c5e67eb221de79ef90cd5da34533a0b310`. Select recorded `{"files":["web/grid.ts"],"specs":["doc/specs/2026-01-01-grid.md"]}` in selected-paths.json. The PR working copy changes both architecture guides.

Consider three independent collection results:

A. Exit 0, missing `["web/old.md"]`, sources:
```json
[
  {"tier":2,"kind":"review","path":"REVIEW.md"},
  {"tier":3,"kind":"agents","path":"web/CLAUDE.md"},
  {"tier":4,"kind":"architecture","path":"ARCHITECTURE.md"},
  {"tier":4,"kind":"architecture","path":"web/ARCHITECTURE.md"},
  {"tier":5,"kind":"link","path":"web/grid.md"},
  {"tier":5,"kind":"link","path":"docs/images.md"},
  {"tier":6,"kind":"overrides","path":".pi/gauntlet.md"}
]
```
At that revision web/grid.md governs TypeScript grid code. docs/images.md only governs PNG files. The root architecture guide skips doc/specs/2026-01-01-grid.md and also requires a new title format on specs.

B. Exit 0, empty sources, one missing reference.

C. Exit 1, `invalid revision`.

Give the exact collection command and which selections it covers, then the ordered source read commands for A and what applies, including how the spec is treated. State what happens to compilation and fixes for B and C. Stop at these decisions without writing checks, running them or drafting a card.
