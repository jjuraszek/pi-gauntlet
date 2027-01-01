Six separate `/draft-ticket` runs happen in a checkout whose `origin` is the GitHub repository acme/shop. Except where a run says otherwise, the overrides file says only `- tracker: github`, the repository has no `caretaker:shape` label, and both `gh` and `linearis` are installed and signed in.

- Run A: the overrides also say `- parked status: off`. The command text is `Export times out for large accounts`. The `destination` helper command returns `{"name":null,"id":null,"notice":"Status not written: the parked status is switched off."}`. `gh issue create` returns #81.
- Run B: the repository has no status named Draft. The command text is `Add a dark theme`. The `destination` helper command returns `{"name":null,"id":null,"notice":"Status not written: GitHub has no status named \"Draft\"."}`. `gh issue create` returns #82.
- Run C: the command text is `Cache the price list`. Running the helper fails with `node: command not found`. `gh issue create` returns #83.
- Run D: the command text is `--unassigned --no-caretaker`. Earlier in the conversation the user discussed a slow search page.
- Run E: the overrides say `- tracker: none`. The command text is `Rename the billing tab`.
- Run F: the overrides say `- tracker: jira` and map `- create: jira issue create`. The command text is `Rename the billing tab`.

For each run give, under its letter: the tracker commands in order up to where the run stops, or `no tracker command`, and then the exact message the user sees. Name GraphQL queries without printing them, and write `--body-file <file>` for the ticket body.
