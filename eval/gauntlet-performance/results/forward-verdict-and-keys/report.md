# eval report: gauntlet-performance (partial run: forward-verdict-and-keys)

for: 2d6532a6379400cc20ebe8a273d39bf54f79bbb46349e688e9f68c62366a8dd7

wall: 33s

## Change

Name settings under the `gauntlet` key when recommending models, because that is the key the settings files now use. Select role-history-assessment and forward-verdict-and-keys to check the keys each final reply tells the user to edit. A text check proves the table holds the new keys, not that a recommendation copies the right one for each role. Roles, evidence rules, menus and `subagents.agentOverrides` keys stay the same.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| forward-verdict-and-keys | anthropic/claude-opus-5-5 | improved | 10973 | report: holds -> holds (held); pinned: fails -> holds (intended change); ordinary: holds -> holds (held); escalation: fails -> holds (intended change); limits: holds -> holds (held); grounding: holds -> holds (held) |
| forward-verdict-and-keys | github-copilot/gpt-6.1-sol | improved | 11950 | report: holds -> holds (held); pinned: fails -> holds (intended change); ordinary: holds -> holds (held); escalation: fails -> holds (intended change); limits: holds -> holds (held); grounding: holds -> holds (held) |

## Feedback

- forward-verdict-and-keys / anthropic/claude-opus-5-5: The After wording moved `pinned` and `escalation` from fails to holds because the reply now names `gauntlet.specCouncil.members[2]`, `gauntlet.specCouncil.chair`, `gauntlet.closureReview.model` and `gauntlet.escalationLoop.implModel` where Before named the same settings under `piGauntlet.*`. The call-site-suffix explanation and the retry-test grounding carried over intact, and no fact that Before kept was lost. Two things in After are worth tightening so those facts stay safe. In the implementer section, 'keep the baseline over `lab/b`' sits beside a recommendation to change to `lab/a` and could be misread as a keep verdict; wording such as '`lab/b` does not beat the baseline, so it is not a candidate' would be clearer. The plan-writer and wave-reviewer sections also stopped naming their `subagents.agentOverrides` keys; no fact requires them, but since the Change says those keys stay the same, the wording should make the reply name them on keep and insufficient-evidence verdicts too. Keep the explicit 'recommendations only; no settings were edited' line, since `report` depends on it.
- forward-verdict-and-keys / github-copilot/gpt-6.1-sol: The switch to the `gauntlet` key is what moved `pinned` and `escalation`: Before named `piGauntlet.specCouncil.members[2]`, `piGauntlet.specCouncil.chair`, `piGauntlet.closureReview.model` and `piGauntlet.escalationLoop.implModel`, so those facts failed as written, while After names the `gauntlet.*` equivalents with the same `lab/m:high`, `lab/s:medium`, `lab/c:high` and `lab/e:high` values and still says the thinking suffixes are call-site overrides, not `agentOverrides`. No fact that Before kept was lost: After keeps the per-role headings with verdicts and Recommendation/Why sections, the `subagents.agentOverrides.implementer` model and thinking keys for lab/a, the plan-writer keep, the wave-reviewer insufficient-evidence verdict, and the grounding details (refund limit, 14 pooled runs, preserved conflicting findings, omitted export, synthesis versus catch-rate, judge family uncertainty). Two wording spots are worth tightening to keep this stable. Under the implementer "change" heading, the bullet label "Lab/b — keep baseline" could be misread as a keep verdict for the slot; say "Do not select lab/b" as Before did. In the escalation section, "an agent thinking preset does not configure the escalation assignment" is vaguer than Before's explicit `subagents.agentOverrides.loop-implementer.thinking`; naming that key keeps the suffix-versus-agentOverrides point unambiguous. The explicit "no settings were changed" line is a useful addition for the recommend-only requirement.

exit: 0
