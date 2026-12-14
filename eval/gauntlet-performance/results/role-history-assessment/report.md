# eval report: gauntlet-performance (partial run: role-history-assessment)

for: 4a25f9de3fa5bc7fa5dce4411cccfc8c1261aa2158156d2e388d915ddcc02f5c

wall: 61s

## Change

Lead with role assignments in the highest known major. Distinguish deployable settings and pins, parent calls and phase totals, and weak, absent and unmeasured evidence. Keep the gate and menu for small samples. The two selected text replays test how the model turns supplied history into advice and handles an undersized legacy sample, not CLI collection or file operations.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| role-history-assessment | anthropic/claude-opus-5-5 | improved | 16943 | lead: fails -> holds (intended change); pool: fails -> holds (intended change); pins: fails -> holds (intended change); escalation: fails -> holds (intended change); phase: fails -> holds (intended change); limits: fails -> holds (intended change); finish: holds -> holds (intended but unchanged); first-line: holds -> holds (held) |
| role-history-assessment | github-copilot/gpt-6.1-sol | improved | 15109 | lead: fails -> holds (intended change); pool: fails -> holds (intended change); pins: fails -> holds (intended change); escalation: fails -> holds (intended change); phase: fails -> holds (intended change); limits: fails -> holds (intended change); finish: holds -> holds (intended but unchanged); first-line: holds -> holds (held) |

## Feedback

- role-history-assessment / anthropic/claude-opus-5-5: The After wording's per-role assessment block is what moved lead, pool, pins, escalation, phase and limits. Before led with a single reviewer recommendation, named no setting keys except verify, called session-startup a concrete key, and never mentioned plan-writer or implementer. After names piGauntlet.specCouncil.members for the lab/b 75% flag on the pooled 2+3 roster, keeps 8.x and unknown as history or coverage only, and leaves the mixed council cost unsplit. It also separates the closureReview.model call-site suffix from the deployable wave-reviewer thinking override, ties escalated cost to escalationLoop.implModel, and separates verify parent calls from the child-inclusive phase total. Finish did not move as expected: Before already relayed the demo/web cached-ref warning, gave the three-item menu and claimed no writes, so I report it as holding in both. I read "claim no writes" as "does not claim any writes"; if you want an explicit statement that nothing was written or applied, neither output has one, so add a short line before the menu. Limits holds in After mostly by omission. The reviewer bullets go straight from nonzero_exit=5 to "trial a setting change" and drop Before's caveat that the failures are not proof the preset is wrong. Restore a sentence saying non-council signals are cost, call-volume or failure observations and do not establish quality or the cause of the failures. Also keep the warning near the top or directly before the menu so it is not buried in Cornerstones.
- role-history-assessment / github-copilot/gpt-6.1-sol: The After wording moved six facts by leading with a per-role assignment table instead of a single-spec recommendation. That table names the exact keys (`piGauntlet.specCouncil.members`, `piGauntlet.closureReview.model`, `subagents.agentOverrides.wave-reviewer.thinking`, `piGauntlet.escalationLoop.implModel`, `piGauntlet.phaseModels.verify`), which Before said were unavailable. It also separates pinned call-site suffix overrides from deployable presets, verify's 100 parent calls from its child-inclusive cost of 40, and brainstorm as session startup. Evidence tiers are kept apart: plan-writer at n=1, implementer with no runs, and the two unmeasured legs, with reviewer failures framed as signals rather than causes. The `finish` fact did not move, contrary to expectation: Before already relayed the demo/web cached-ref warning in Cornerstones, offered three numbered menu items and claimed no writes, so it holds in both. I read "claim no writes" as "does not claim any writes"; neither output states it explicitly, so require an explicit sentence if that is what you meant. One regression risk in After is that menu item 3 prints the literal placeholder `drill into <slug>`, where Before filled in `drill into sort-tags`; tell the model to substitute the latest spec slug. The lead table is also dense, so to keep `lead` safely concise, cap each row at one verdict, one supporting count or cost and one key, and move the `no_runs` phase keys and fallback-chain detail into the secondary sections.

exit: 0
