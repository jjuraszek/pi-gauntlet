for: 2d6532a6379400cc20ebe8a273d39bf54f79bbb46349e688e9f68c62366a8dd7

## Change
Name settings under the `gauntlet` key when recommending models, because that is the key the settings files now use. Select role-history-assessment and forward-verdict-and-keys to check the keys each final reply tells the user to edit. A text check proves the table holds the new keys, not that a recommendation copies the right one for each role. Roles, evidence rules, menus and `subagents.agentOverrides` keys stay the same.

## Expected to move
- role-history-assessment/pool: fails -> holds - Revisit the council entry at gauntlet.specCouncil.members.
- role-history-assessment/pins: fails -> holds - Name gauntlet.closureReview.model for the conformance reviewer.
- role-history-assessment/escalation: fails -> holds - Name gauntlet.escalationLoop.implModel for the repeated escalations.
- role-history-assessment/phase: fails -> holds - Name gauntlet.phaseModels.verify for the verify driver.
- forward-verdict-and-keys/pinned: fails -> holds - Put the council and conformance winners under gauntlet keys.
- forward-verdict-and-keys/escalation: fails -> holds - Put the escalation winner at gauntlet.escalationLoop.implModel.
