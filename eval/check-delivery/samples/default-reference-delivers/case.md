bundle+: skills/check-delivery/SKILL.md
bundle+: skills/shape-ticket/reference/tracker-ladder.md

Resume at the stage 1 deliverable filter. The GitHub issue is orchard/api#12, and the check started in orchard/web. All listed PRs are merged, all listed commits landed on their repository's default branch. The candidate descriptions below give the only ticket references; there are no tracker links or `ref convention`. For each independent search, list the matching candidate letters and explain the exclusions. Do not call tools.

1. No overrides. In orchard/api: A, PR title `Add pears (ref #12)`; B, commit subject `Pack pears (ref #123)`; C, commit subject `Ship pears (ref #12)`. In orchard/web: D, PR title `Add pears (ref #12)`; E, PR title `Add pears (ref orchard/api#12)`.
2. In orchard/api, `refs: #N in commit bodies`. F, commit body `Reviewed for #12`; G, commit subject `Reviewed for #12`, empty body.
3. In orchard/api, `refs: Fixes #N in commit bodies`. H, commit body `ref #12`; I, PR body `Fixes #12`.
