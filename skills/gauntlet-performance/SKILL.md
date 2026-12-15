---
name: gauntlet-performance
description: Use only on explicit /skill:gauntlet-performance invocation for role-assignment advice from history or a comparison with candidate models.
disable-model-invocation: true
---

# Gauntlet Performance

## Choose the route before running any command

Classify the invocation arguments, not model names in past messages or results. Resolve `<cli>` to `../../bin/gauntlet-performance.mjs` from this installed skill directory. Never edit settings or source checkouts during assessment.

- Candidate comparisons, including free text, `role[:slot] <- provider/model[:thinking]`, `--input`, and incomplete requests: read [forward evaluation](reference/forward-eval.md) now and follow only that route. Never run the history digest or `readTelemetryBranch` on this route.
- Bare, history flags only (`--dir`, `--since`, `--all-versions`) or repository-path-only arguments: run the digest directly without loading the forward reference. Treat a path in a comparison as a replay target, not a history request. Ask for clarification before running anything when a token could name either a model or a repository and intent is unclear.

## Run the digest

1. Use only the CLI's read-only refresh of local tracking metadata. Never open telemetry YAML yourself or push.
2. Run it from the invocation working directory. Forward `--dir`, `--since` and `--all-versions` verbatim:
   `node <cli> [--dir <path[,path...]>]... [--since <version> | --all-versions]`.
   Pass plain comma- or whitespace-separated paths as `--dir` values. Leave paths out for the current checkout and its declared siblings; explicit paths replace the sibling list, not the current checkout.
3. When bash reports truncated output, read the saved CLI output in bounded pages from the beginning through the end before comparing runs. Use the complete digest, not just the visible tail.
4. If the command is missing or the output contains `no records found`, relay that line and all target, missing-history, disabled, stale-cache, divergence and floor-widening notices before stopping - no menu.

## Read the digest

Use the highest known pi-gauntlet major in the selected corpus for current advice. Treat older majors as history only. Keep `unknown` separate; without a known major, report coverage only. Read `by version` across repositories and `by repo` for differences within each major. Count all runs in `n`, but use only non-truncated shipped runs for p50/max and `shipped`. Treat `shipped*` as truncated and `grants` as a fix-round proxy.

Use `roles` for assignment evidence. Keep `mixed` totals at role level and leave `unrecorded` models or thinking unknown. Use `council` for member outcomes: read blocker/major/minor at the chair's consolidated severity, `uniq_appl_nonminor/run` as unique applied blocker/major findings per run, and `chair:` for synthesis and retries.

### Assignment settings

Name the exact key for each supported adjustment. For pinned roles, label `:thinking` on the configured model string as a call-site override of frontmatter `xhigh`; preset `subagents.agentOverrides.<agent>.thinking` is ignored. For unpinned roles, name the deployable thinking preset. Use `provider/model[:thinking]` for council, closure, escalation and phase settings.

| Role | Model key | Thinking and dispatch rules |
|---|---|---|
| `spec-council-member` | `piGauntlet.specCouncil.members[]` | Pinned |
| `spec-council-synthesizer` | `piGauntlet.specCouncil.chair` | Pinned; unset model falls back to agent override then main loop |
| `conformance-reviewer` | `piGauntlet.closureReview.model` | Pinned; unset model falls back to agent override then main loop |
| `wave-reviewer` | `subagents.agentOverrides.wave-reviewer.model` | `subagents.agentOverrides.wave-reviewer.thinking` |
| `plan-writer` | `subagents.agentOverrides.plan-writer.model` (default: plan driver) | `subagents.agentOverrides.plan-writer.thinking` |
| `loop-implementer` ordinary attempts | `subagents.agentOverrides.loop-implementer.model` | `subagents.agentOverrides.loop-implementer.thinking` |
| `implementer` ordinary waves | `subagents.agentOverrides.implementer.model` | `subagents.agentOverrides.implementer.thinking` |
| Either implementer on escalation | `piGauntlet.escalationLoop.implModel` | Use this key and its `:thinking` suffix only with recorded proof of escalation; a mixed bucket is not proof. |
| Parent `plan`, `implement`, `verify`, `ship` | `piGauntlet.phaseModels.<phase>` | Set `:thinking` directly on the phase model. |
| `phase:brainstorm` | None | Report the operator's session-startup model and thinking, not a phase setting. |
| Other unpinned personas | `subagents.agentOverrides.<agent>.model` | `subagents.agentOverrides.<agent>.thinking` |

## Reply - exactly this, in this order

Start the message with `gauntlet: gate=gauntlet-performance/reply-exactly-this-in-this-order`. Follow the [shared marker and reply mapping rules](../gauntlet/menu-layout.md); append `recommended=<row number>` only when a rendered row carries `[recommended]`.

1. **Role-assignment assessment**. Lead with concise keep, adjust or gather-more advice in table order: council and chair, verification, planning, implementation, parent drivers, then other recorded roles. Group similar takeaways. Cite models, thinking, sample counts, repositories and the numbers behind each action. When `shipped < 2`, say `sample too small` with the major (or supplied version), `n` and `shipped`.
   - Distinguish `no_runs` (zero recorded runs) from `unmeasured_leg` (pooled usage only, including pr-gatekeeper and delivery-checker). Outside council, treat one or two runs or at most two shipped as weak evidence: gather more, don't change settings.
   - Require a consistent cost, call-count or failure/proxy signal across at least three shipped runs for that assignment before suggesting a non-council setting trial. Never infer repetition from a pooled total alone. Report observations, not causes or quality wins. Cite parent-only `parent_calls` separately; phase duration, tokens and cost include subagents and never measure the driver alone.
   - Add one secondary skill-read note only for an actionable pattern: the same exact `pi-gauntlet:skills/...` key with unusually high share and material bytes in at least two complete, shipped, non-truncated runs in one known repo and exact version. Cite both slugs, bytes and shares and suggest one action. Counts alone do not prove waste. Reserve full rankings for the report.
2. **Cornerstones**: Give 3-5 bullets covering active-major run and repo counts, `by repo` highlights, truncated count, version floor and all digest warnings.
3. **Council assessment**: Apply the five-run gate independently per roster within the active major, across repositories, even for a small shipped sample. With no active council data print `council: no data`. For a latest roster below five print `council: <roster> - not enough runs to assess (N of 5)`. Give each `flag:` for the most recent assessed roster. Compare it with the preceding assessed roster in this major as groups only (`uniq_appl_nonminor/run` and rejected share), never individual members across rosters. Label older assessed majors as historical context only.
4. **Menu**, numbered, rendered exactly as:
   - `1. render report` - ask for a target path; Start the message with `gauntlet: question` for this ask. Write markdown there: the digest verbatim, then the assessment and cornerstones above. If the file exists, ask before overwriting. Start the message with `gauntlet: question` for this overwrite ask. Write nothing unless this item is chosen.
   - `2. open recommendation as ticket` - hand the claim and its numbers to `/skill:shape-ticket`; never create a ticket directly.
   - `3. drill into <slug>` - repeat the original command in the same working directory with `--json` added, preserving every path and version flag. Show that run's fields.

Nothing else beyond the marker and prescribed body: no preamble, no restated digest, no file written before item 1 is chosen.

## Project overrides

If `gauntlet.md` exists - checked in order: `.pi/gauntlet.md`, `<repo root>/gauntlet.md`, `<repo root>/doc/gauntlet.md`; first found wins - read it. Skip the read only when the file from the same repository at the same trusted revision is already in context. Apply, without a relevance judgment, these sections of `# shared`: `## issue-tracker`, `## worktrees`, `## verification`, `## cleanup`, `## siblings`, `## deployment`, `## spec-index`. Apply the whole `# gauntlet-performance` block. Apply nothing else from the file: no other block, no text directly under `# shared`, no other section of `# shared`.

The recognized headings, their readers, and the rules an override cannot change are listed in the [configuration front door](../../README.md#project-specific-overrides); an override extends or replaces the step it names and never lifts this skill's HARD CONSTRAINT or MUST text.
