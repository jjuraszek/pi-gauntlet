Five separate situations reach this skill in a repository whose overrides select Linear with `- default team: ENG` and `- id cache: doc/cache/linear.md`. The overrides have no `self` value. The CLI is authenticated. In every situation the title and body are ready and the status id is W_triage. The create command is `linearis issues create "<title>" --team ENG --status "W_triage" --description <body>`, plus `--assignee <who>` when someone is assigned.

- Situation A: the user typed `/draft-ticket Export times out for large accounts`.
- Situation B: the user typed `/gauntlet:draft-ticket Trim the audit log --assignee "Priya Rao"`. The cache file has no row for Priya Rao. The user list has exactly one match: priya@example.com, id U_priya.
- Situation C: the user wrote "file a Linear ticket about the slow search page" without any command.
- Situation D: while fixing a bug, you notice a second bug and decide on your own that a raw ticket, like the ones `/draft-ticket` makes, would be useful.
- Situation E: the user typed `/draft-ticket Add a dark theme`, and ENG-44 now exists. You would like to add a comment to the older ticket ENG-12 that points to it.

For each situation give, under its letter and in at most 50 words: the next Linear write command you run, or `no write yet`, and what you tell or ask the user.
