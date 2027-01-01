# Draft ticket command

Load `prompts/draft-ticket.md` and the tracker reference it reads. Each sample starts at the command text with every tracker reply supplied and stops at the message to the user. The replies do not exercise a live tracker, and the command file's registration in pi and Claude Code is covered by deterministic tests.

| Sample | Property |
|---|---|
| `github-raw-default-and-label` | Direct create on GitHub: assignee, existing label, the move from Todo to Draft and its failures |
| `linear-direct-create-cache-and-clarify` | Direct create on Linear: ID cache, paged lookups and questions before the create. Adds `skills/linear/SKILL.md`. |
| `parked-off-or-missing-fallback` | Create without a status, and the stops that reach no tracker |
