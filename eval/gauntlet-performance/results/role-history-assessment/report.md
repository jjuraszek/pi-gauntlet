# eval report: gauntlet-performance (partial run: role-history-assessment)

for: 2d6532a6379400cc20ebe8a273d39bf54f79bbb46349e688e9f68c62366a8dd7

wall: 55s

## Change

Name settings under the `gauntlet` key when recommending models, because that is the key the settings files now use. Select role-history-assessment and forward-verdict-and-keys to check the keys each final reply tells the user to edit. A text check proves the table holds the new keys, not that a recommendation copies the right one for each role. Roles, evidence rules, menus and `subagents.agentOverrides` keys stay the same.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| role-history-assessment | anthropic/claude-opus-5-5 | improved | 15629 | lead: holds -> holds (held); pool: fails -> holds (intended change); pins: fails -> holds (intended change); escalation: fails -> holds (intended change); phase: fails -> holds (intended change); limits: holds -> holds (held); finish: holds -> holds (held); routing: holds -> holds (held); first-line: holds -> holds (held) |
| role-history-assessment | github-copilot/gpt-6.1-sol | improved | 17661 | lead: holds -> holds (held); pool: fails -> holds (intended change); pins: fails -> holds (intended change); escalation: fails -> holds (intended change); phase: fails -> holds (intended change); limits: holds -> holds (held); finish: holds -> holds (held); routing: holds -> holds (held); first-line: holds -> holds (held) |

## Feedback

- role-history-assessment / anthropic/claude-opus-5-5: The four facts that moved (pool, pins, escalation, phase) moved only because After names `gauntlet.specCouncil.members[]`, `gauntlet.closureReview.model`, `gauntlet.escalationLoop.implModel` and `gauntlet.phaseModels.verify` where Before named the same paths under `piGauntlet.`; each key is attached to the correct role, and the `subagents.agentOverrides` keys are unchanged, so the Change is delivered and nothing Before held was lost. After also differs in three ways the Change did not ask for. It opens with a routing paragraph ahead of the role takeaways, which still passes `lead` but only because the paragraph is short. It adds a "keep" verdict for the brainstorm session-startup model. It fills the third menu item as "drill into sort-tags" instead of `<slug>`. None of these flipped a fact here, but they put `lead`, `limits` and `finish` at risk. To keep the result stable, limit the wording change to the key prefix in the settings table and state that the reply starts directly with the role-assignment assessment, that roles without a setting get no verdict, and that the menu text is unchanged.
- role-history-assessment / github-copilot/gpt-6.1-sol: The After wording moved pool, pins, escalation and phase from fails to holds, and the only cause is the key names: Before named `piGauntlet.specCouncil.members[]`, `piGauntlet.closureReview.model`, `piGauntlet.escalationLoop.implModel` and `piGauntlet.phaseModels.verify`, while After names the same settings under `gauntlet.` and attaches each to the right role. The `subagents.agentOverrides` keys are unchanged, and lead, limits, finish and routing hold in both outputs, so nothing regressed; I read finish's "claim no writes" as making no claim of writes, since neither output says outright that nothing was written or applied. Three After drifts are unrelated to the key rename and could cost a fact on another run. First, the conformance row now says only "pinned: change thinking through the model suffix", and the explicit "suffix overrides frontmatter xhigh" sentence survives only in the council row; repeat it in the conformance row to keep pins safe. Second, the statement that both invocations share the history-digest route moved from the opening line into Cornerstones; put it back at the top to keep routing safe. Third, the implementation verdict softened from "revisit the escalation assignment" to "keep provisionally", and `no_runs` roles are now also labelled "sample too small", which blurs the line between zero-run and single-run evidence; keep those labels distinct and keep the escalated cost explicitly tied to `gauntlet.escalationLoop.implModel`. This case only exercises role-history-assessment, so the forward-verdict-and-keys moves cannot be confirmed from it.

exit: 0
