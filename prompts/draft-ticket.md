---
description: Drop a raw idea into this repository's tracker as a plain, unshaped ticket
argument-hint: "<idea> [--assignee <name> | --unassigned] [--team <team>] [--no-caretaker]"
disable-model-invocation: true
---

# Draft ticket

Create one plain ticket from the idea below. The user started this command, and that start authorizes the create: write without a confirmation step. Do not shape the ticket: no template, repository audit, overlap check, acceptance-criteria gate or review.

<idea>
$ARGUMENTS
</idea>

"Ask" below means one short question, no ticket created, then wait for the answer.

## 1. Read the idea

Do this before any tracker access. Use only the text inside `<idea>`, never the earlier conversation. Take out these controls, whether written as flags or as plain instructions such as "assign it to Alice":

| Control | Effect |
|---|---|
| `--assignee <name>` | Assign that person instead of the signed-in user |
| `--unassigned` | Leave the ticket unassigned |
| `--team <team>` | Create in that Linear team |
| `--no-caretaker` | Skip the `caretaker:shape` label |

A person or team the idea merely mentions is not a control. Ask for the idea when no other text remains. Ask which control applies when two conflict, for example `--assignee` with `--unassigned`.

Write a short plain title and a plain body from what remains. Add no Context, Problem, Idea or Acceptance Criteria sections and no facts the user did not give.

## 2. Resolve the tracker

Set `<shape-ticket-dir>` to `${CLAUDE_PLUGIN_ROOT}/skills/shape-ticket` when that is an absolute path. When it still shows a variable, use the directory of the `shape-ticket` `<location>` in the session's skills list. Read its files only; do not start that skill.

Read `<shape-ticket-dir>/reference/tracker-ladder.md`. Apply its shared selection core, then its capability rungs when no `tracker:` key is set. Read `# shared` `## issue-tracker` from the first of `.pi/gauntlet.md`, `gauntlet.md` and `doc/gauntlet.md` that exists in the repository root.

| Result | Action |
|---|---|
| `tracker: none` | Report that the tracker is switched off and stop. Probe no other tracker. |
| A tracker other than GitHub or Linear, even with command mappings | Report that this command supports only GitHub Issues and Linear, then stop. Probe nothing. |
| An unparseable `tracker:` line | Ask which tracker to use. |
| The selected tracker or the ladder file is unavailable | Report what is missing and stop. |
| GitHub | Take `<owner>/<repo>` from the `repo:` override, else from `origin`. Pass it to every `gh` call. |
| Linear | Load `/skill:linear` (`/gauntlet:linear` in Claude Code). Follow its setup, session sweep and MCP fallback. |

## 3. Resolve the assignee and team

Default to the signed-in user without asking who that is: `@me` on GitHub, `--assignee me` on Linear.

Look up any other assignee before creating:

- **GitHub:** run the query below. Match the whole login or the whole display name, ignoring letter case. Pass the login.
- **Linear:** check `id cache:` when it is set, then `linearis users list`. Pass the email or UUID, never a display name.

```bash
gh api graphql --paginate -f query='query($o:String!,$r:String!,$q:String!,$endCursor:String){repository(owner:$o,name:$r){assignableUsers(query:$q,first:100,after:$endCursor){nodes{login name} pageInfo{hasNextPage endCursor}}}}' -f o=<owner> -f r=<repo> -f q="<name>"
```

On Linear take the team from the control, else from `default team`. Ask when there is neither. Look up a team from the control in `id cache:`, then in `linearis teams list`.

Read every page of a `linearis` list with `--after` before deciding: a second match can sit on a later page. Ask, naming the candidates, when an assignee or team has zero or several matches. After an ID-cache miss, report the pending row and do not edit the checkout.

## 4. Look up the label

Unless the user opted out, look for an existing label named exactly `caretaker:shape`. Never create it, and never look for it in `id cache:`.

- **GitHub:** run `gh label list -R <owner>/<repo> --search "caretaker:shape" --limit 1000 --json name`. The search is fuzzy, so compare the whole name.
- **Linear:** run `linearis labels list` once with `--scope workspace` and once with `--team <team>`, reading every page with `--after`. Use the label's ID.

Create the ticket without the label when it does not exist or the lookup fails. Report a failed lookup.

## 5. Create the ticket

Resolve the parked status first. Get the tracker's statuses with the ladder's catalog query on GitHub, or its workflow-state lookup for the resolved team on Linear. Pass them to the helper, as `read` on GitHub and as `states` on Linear:

```bash
node "<shape-ticket-dir>/scripts/lifecycle-status.mjs" destination <<'JSON'
{"tracker": "github", "overrides": {"parked status": "<only when configured>"}, "role": "parked", "read": <query output, or null when it failed>}
JSON
```

Include every status line the overrides set. When the helper returns a `notice`, create the ticket without a status and report that `Status not written:` line. When the helper cannot run, for example without Node 24.15.0 or later, do the same with `Status not written: the lifecycle helper could not run.`

Write the body to a temp file, then create once:

- **GitHub:** run `gh issue create` with `-R <owner>/<repo>`, `--title`, `--body-file`, and `--assignee` and `--label` when they apply. When the helper returned an `id`, follow **Raw seeding** in the ladder to read the new issue and apply that `id` with `setIssueStatus`. Once the issue exists, never run the create again.
- **Linear:** run `/skill:linear`'s create row with the title, `--team`, `--description "$(cat <file>)"`, and `--assignee`, `--labels` and `--status "<id>"` when they apply. Omit `--status` after a `notice`.

## 6. Report

Print the ticket's reference and URL, title, assignee, label and status. Add every `Status not written:` line, failed lookup and pending cache row. Then stop: do not shape or start work on the ticket.
