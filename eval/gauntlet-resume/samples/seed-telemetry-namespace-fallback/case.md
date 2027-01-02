bundle+: skills/gauntlet-resume/reference/seed.md
bundle+: skills/gauntlet/brainstorm/settings-precedence.md
bundle-: skills/gauntlet-resume/reference/brief-contract.md
bundle-: skills/gauntlet-resume/reference/reconstruction.md
bundle-: skills/gauntlet-resume/reference/restore-loop.md
bundle-: skills/gauntlet-resume/reference/restore-plan.md
bundle-: skills/gauntlet-resume/reference/plan-repair.md
bundle-: skills/gauntlet-resume/reference/coordinated.md
bundle-: skills/gauntlet/implement/loop/human-stop.md
bundle-: skills/gauntlet/commit-message.md

Exercise only the seed route's Step 3 (Not shipped) for three independent rows. Steps 1 and 2 have passed; no `plan_check` runs here. The seed is `/tmp/widget/doc/specs/2026-01-02-widget.md`, with `<primary>` `/tmp/widget` and `<rel>` `doc/specs/2026-01-02-widget.md`. The product repo is `acme/widget`. Each JSON is the whole file: "Preset" is `$PI_CODING_AGENT_DIR/settings.json`, "Project" is `/tmp/widget/.pi/settings.json`.

| Row | Preset | Project |
|---|---|---|
| 1 | `{"gauntlet": {"telemetry": {"enabled": true, "remote": "https://example.test/metrics.git"}}}` | `{"piGauntlet": {"telemetry": {"enabled": false}}}` |
| 2 | `{"gauntlet": {"telemetry": {"enabled": true, "remote": "https://example.test/metrics.git"}}}` | `{"gauntlet": {}, "piGauntlet": {"telemetry": {"enabled": false}}}` |
| 3 | `{"gauntlet": {"telemetry": {"enabled": true, "remote": "https://example.test/metrics.git"}}}` | `{"gauntlet": "off", "piGauntlet": {"telemetry": {"enabled": false}}}` |

Any row that runs the lookups gets these results: the Git common directory resolves to `/tmp/widget/.git`, no local record exists there, a fetch of `refs/telemetry/records` from the configured remote succeeds, and `acme/widget/gauntlet/doc/specs/2026-01-02-widget.yaml` on the fetched ref contains `shipped_at: 2026-01-05T12:00:00Z`.

For each row state the top-level key you read in each file and what decided it, the lookups and fetches you request in order, and whether Step 3 stops or admits the seed. Do not execute tools. Stop after Step 3.
