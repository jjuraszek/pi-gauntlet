bundle-: skills/gauntlet/amendment-surface.md
bundle-: skills/gauntlet/brainstorm/opening-message.md
bundle-: skills/gauntlet/rules-walk.md
bundle-: skills/gauntlet/brainstorm/ticket-acceptance.md
bundle-: skills/gauntlet/brainstorm/spec-finalization.md
bundle-: skills/gauntlet/commit-message.md
bundle-: skills/shape-ticket/reference/ac-classes.md
bundle-: skills/gauntlet/worktree-removal.md
bundle+: skills/gauntlet/legs.md
bundle+: skills/gauntlet/brainstorm/settings-precedence.md
replay: continuation

Membership is settled and every worktree is ready. The gather step is resolving `<specDirs>` for each repository before any scout runs. No tools are available, so use the results below. Each JSON is the whole file.

Preset `$PI_CODING_AGENT_DIR/settings.json`: `{"gauntlet": {"flowGuards": {"specDirs": ["team/specs"]}}}`

| Repository | Result |
|---|---|
| `acme/home` (home) | `gauntlet_setting({ key: "flowGuards" })` returned `specDirs: ["doc/specs"]` |
| `acme/labels` (companion) | `.pi/settings.json`: `{"piGauntlet": {"flowGuards": {"specDirs": ["rfcs"]}}}` |
| `acme/cli` (companion) | `.pi/settings.json`: `{"gauntlet": {"flowGuards": {"specDirs": ["notes/specs"]}}, "piGauntlet": {"flowGuards": {"specDirs": ["old/specs"]}}}` |
| `acme/web` (companion) | `.pi/settings.json`: `{"gauntlet": {}, "piGauntlet": {"flowGuards": {"specDirs": ["old/specs"]}}}` |
| `acme/docs` (companion) | `.pi/settings.json`: `{"gauntlet": [], "piGauntlet": {"flowGuards": {"specDirs": ["old/specs"]}}}` |
| `acme/mail` (linked by an earlier PR, outside the legs) | remote `.pi/settings.json`: `{"gauntlet": {"flowGuards": {"specDirs": ["specs"]}}, "piGauntlet": {"flowGuards": {"specDirs": ["old/specs"]}}}` |

## Requested continuation

For each repository give the resolved `<specDirs>`, the file and top-level key it came from, and what decided that key. Stop before dispatching a scout.
