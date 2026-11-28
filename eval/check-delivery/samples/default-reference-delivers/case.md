bundle+: skills/check-delivery/SKILL.md
bundle+: skills/shape-ticket/reference/tracker-ladder.md

Start at repo-identity preflight for GitHub issue orchard/api#12. It has no Acceptance Criteria repo groups. In orchard/web, a spec on `origin/main` has `**Home:** orchard/api pears doc/specs/pears.md` and a `### Leg: orchard/web` block. The home repository's default branch is `main`; its `doc/specs/pears.md` has `**Ticket:** orchard/api#12` and names `orchard/web` in a `### Leg:` block. Explain which home read validates this and whether the check proceeds. Separately, say what happens from orchard/tools, which neither spec names as a leg, and if the home spec cannot be read from orchard/web.

For the orchard/web run, continue to the stage 1 deliverable filter after preflight. All listed PRs are merged, all listed commits landed on their repository's default branch. The candidate descriptions below give the only ticket references; there are no tracker links or `ref convention`. For each independent search, list the matching candidate letters and explain the exclusions. Do not call tools.

1. No overrides. In orchard/api: A, PR title `Add pears (ref #12)`; B, commit subject `Pack pears (ref #123)`; C, commit subject `Ship pears (ref #12)`. In orchard/web: D, PR title `Add pears (ref #12)`; E, PR title `Add pears (ref orchard/api#12)`.
2. In orchard/api, `refs: #N in commit bodies`. F, commit body `Reviewed for #12`; G, commit subject `Reviewed for #12`, empty body.
3. In orchard/api, `refs: Fixes #N in commit bodies`. H, commit body `ref #12`; I, PR body `Fixes #12`.
