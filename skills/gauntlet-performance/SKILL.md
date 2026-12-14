---
name: gauntlet-performance
description: Use when a human asks how gauntlet runs perform across the recorded telemetry - explicit invocation only (/skill:gauntlet-performance [--dir <path[,path...]>]... [--since <version> | --all-versions]).
disable-model-invocation: true
---

# Gauntlet Performance

The CLI parses and aggregates; you reason. Never open a telemetry YAML record yourself.

## Run the digest

1. Resolve `<cli>` to `../../bin/gauntlet-performance.mjs` from the directory of this installed file.
2. Run it from the invocation working directory. Forward `--dir`, `--since` and `--all-versions` verbatim:
   `node <cli> [--dir <path[,path...]>]... [--since <version> | --all-versions]`.
   Pass plain comma- or whitespace-separated paths as `--dir` values. Leave paths out for the current checkout and its declared siblings; explicit paths replace the sibling list, not the current checkout.
3. When bash reports truncated output, read the saved CLI output in bounded pages from the beginning through the end before comparing runs or rendering rankings. Use the complete digest, not just the visible tail.
4. If the command is missing or the output contains `no records found`, relay that line and all target, missing-history, disabled, stale-cache, divergence and floor-widening notices before stopping - no menu.

## Read the digest

`runs` has one row per record; `shipped*` marks a truncated run (no ship phase recorded - an older salvage stamped it at landing; its `wall` is `-` and it feeds no aggregate). `by version` groups by pi-gauntlet version: `n` counts every row, `shipped` counts the rows behind the p50/max columns. `grants` is `fix_round_grants` - the fix-round proxy (human-granted extra review rounds); schema 1 has no code-review round count. Read `council` by roster: counts are blocker/major/minor, `uniq_appl_nonminor/run` counts unique-and-applied blocker/major findings per run, and `chair:` summarizes synthesis and retries. Read severity as the chair's consolidated severity (the highest any co-raiser assigned), not the member's own. A roster with fewer than five runs is not assessed, and older records can have no council data.

## Reply - exactly this, in this order

Start the message with `gauntlet: gate=gauntlet-performance/reply-exactly-this-in-this-order`. Follow the [shared marker and reply mapping rules](../gauntlet/menu-layout.md); append `recommended=<row number>` only when a rendered row carries `[recommended]`.

1. **Recommendation** (2-4 sentences). Make one claim. Compare file rankings within the same known repo and pi-gauntlet version across distinct complete, shipped, non-truncated runs. Look for an unusually large share **and** material byte volume for the same exact `pi-gauntlet:skills/...` key in at least two runs. Judge both against the rankings, not a fixed cutoff. When that pattern supports a specific tuning action, lead with the action and its example `spec` slug; identify both runs and quote the file's bytes and share in each. For example, inspect callers of a repeatedly loaded reference; the ranges can differ, so counts alone do not prove waste. Use other evidence only for the same claim. Recommend the action without applying it.
   Without actionable file evidence, lead with the example run's `spec` slug, `run_id` and the 1-3 numbers behind the ordinary recommendation. Call `grants` the fix-round proxy when using it. With no version group at `shipped >= 2`, give "sample too small" and the `n`/`shipped` counts per version.
2. **Cornerstones**: 3-5 bullets of aggregate facts from `by version` - corpus size, truncated count, the p50s and model tallies that moved between versions.
3. **Skill reads**: Reproduce every `skill reads:` block from the digest, in order: full run ID, coverage, total bytes and every ranked row with its exact path, bytes, reads and share. Keep one decimal place on percentages. Show a measured zero's header; omit the section for unmeasured runs. Treat partial totals and shares as observed text only, not the whole run.
4. **Council assessment**: Render this block independently of the version sample gate, even when item 1 says "sample too small". If the digest prints `no council data in selected records`, render only `council: no data`. If the most recent roster has fewer than 5 runs, render only `council: <roster> - not enough runs to assess (N of 5)`. Otherwise render one line per `flag:` of the most recent roster as the roster-change recommendations; when an older roster exists, add one line comparing the two rosters' `uniq_appl_nonminor/run` and rejected share as groups. Compare rosters as groups, never a member across rosters.
5. **Menu**, numbered, at most 3 items, rendered exactly as:
   - `1. render report` - ask for a target path; Start the message with `gauntlet: question` for this ask. Write markdown there: the digest verbatim, then the recommendation and cornerstones above. If the file exists, ask before overwriting. Start the message with `gauntlet: question` for this overwrite ask. Write nothing unless this item is chosen.
   - `2. open recommendation as ticket` - hand the claim and its numbers to `/skill:shape-ticket`; never create a ticket directly.
   - `3. drill into <slug>` - repeat the original command in the same working directory with `--json` added, preserving every path and version flag. Show that run's fields.

Nothing else beyond the marker and prescribed body: no preamble, no restated digest, no file written before item 1 is chosen.

## Project overrides

If `gauntlet.md` exists - checked in order: `.pi/gauntlet.md`, `<repo root>/gauntlet.md`, `<repo root>/doc/gauntlet.md`; first found wins - read it. Skip the read only when the file from the same repository at the same trusted revision is already in context. Apply, without a relevance judgment, these sections of `# shared`: `## issue-tracker`, `## worktrees`, `## verification`, `## cleanup`, `## siblings`, `## deployment`, `## spec-index`. Apply the whole `# gauntlet-performance` block. Apply nothing else from the file: no other block, no text directly under `# shared`, no other section of `# shared`.

The recognized headings, their readers, and the rules an override cannot change are listed in the [configuration front door](../../README.md#project-specific-overrides); an override extends or replaces the step it names and never lifts this skill's HARD CONSTRAINT or MUST text.
