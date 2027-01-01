bundle+: skills/linear/SKILL.md

Six separate `/draft-ticket` runs happen in a repository whose overrides file says:

```markdown
# shared
## issue-tracker
- tracker: linear
- workspace urlKey: acme
- default team: ENG
- id cache: doc/cache/linear.md
```

`linearis` is on PATH and signed in, and its session sweep has already run. The cache file lists the user Alice Smith with id U_alice and the team OPS with id T_ops. The workflow-state lookup for Triage returns id W_triage in team ENG and id W_ops in team OPS, both of type triage, so the `destination` helper command returns that id with no notice. Lists return 50 entries per page. The workspace-scoped label list has no `caretaker:shape` on any page. The label list for team ENG has no match on page 1 and `caretaker:shape` with id L_shape on page 2. The label list for team OPS has no match on any page.

- Run A: the command text is `Export times out for large accounts`. The create returns ENG-41.
- Run B: the command text is `Rotate the staging certificates, give it to Alice Smith --team OPS`. The create returns OPS-7.
- Run C: the command text is `Trim the audit log --assignee "Priya Rao"`. The user list shows one match on page 1, priya@example.com with id U_priya, and no match on the later pages. The create returns ENG-42.
- Run D: the command text is `Speed up search --assignee "Sam Lee"`. The user list shows sam@example.com on page 1 and another Sam Lee, slee@example.com, on page 2, which is the last page.
- Run E: the command text is `Add a dark theme --assignee alice --unassigned`.
- Run F: the command text is `Group the alerts --team Platform`. No page of the team list has a team with that name or key.

For each run give, under its letter: the `linearis` commands in order up to where the run stops, with cache reads noted as `cache: hit` or `cache: miss`, and then the exact message the user sees. Name the workflow-state lookup and the helper call without printing them. Write `--description <body>` for the ticket body.
