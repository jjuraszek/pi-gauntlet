## Tracker abstraction and capability ladder

### Shared selection core

0. **Overrides `tracker:` key** - read `# shared` `## issue-tracker` in the overrides file. Match `tracker:` case-insensitively. Only an absent key continues to the caller's rung 1. Treat the selected tracker as exclusive: never probe for, ask about or mention alternatives.

| Rung 0 result | Action |
|---|---|
| `none` | Skip tracker steps and use the caller's no-tracker outcome. |
| Unknown value | Use free-form command mappings in the same section. Without mappings, name the unknown value and ask. |
| Unparseable `tracker:` line | Ask without probing. |
| Selected backend unavailable | Use the caller's missing-capability outcome without falling through. |

When any rung selects Linear, load `/skill:linear` before the first `linearis` call for verbs, flags and failure modes.

### Shape-ticket capabilities and authoring
1. **Project override / invoking wrapper** - the `# shared` `## issue-tracker` section (and optional `# shape-ticket` `## capabilities`) in the gauntlet overrides file, or a wrapping prompt naming tools, commands, env hosts.
2. **Repo documentation** - `AGENTS.md` / README conventions naming the tracker, taxonomy docs, comms style, capture tooling. Expect root plus possibly nested `AGENTS.md`; follow pointers.
3. **Capability detection** - `gh` (repo origin is GitHub) and `linearis` (binary on PATH + shell auth, verified by a cheap read call) work out of the box. Both live -> prefer the ref style the repo's docs/commits actually use (`ABC-123` -> linearis; `#N` / GitHub links -> gh); still ambiguous -> ask once.
4. **Ask the user.** Never guess, never fabricate access.

Use rungs 1-4 for a tracker only when rung 0 continues, and directly for browser/screenshot, DB and asset hosting (`<repo root>` = `git rev-parse --show-toplevel`, or the current directory outside a repo). On auth failure at detection time, treat that rung as dead and continue to the next rung.

For `tracker: none` or an unavailable selected backend, run the full authoring pipeline, then stop and emit the finished title/body/metadata for manual filing. Report the ticket as not filed and name any unavailable backend.

**Default verb table** (zero-config command shape; overrides replace it):

| Verb | `gh` |
|---|---|
| read (full, incl. comments) | `gh issue view <n> --json title,body,labels,assignees,milestone,comments,state`; native status through [Ticket lifecycle statuses](#ticket-lifecycle-statuses) |
| search (bounded overlap) | `gh search issues` / `gh issue list --search` (incl. `state:closed`) |
| read open PRs (bounded in-motion search) | `gh pr list --search "<ref>" --limit 20` |
| read linked PR state and diff (parent) | `gh pr view <n> --json state,mergedAt` then `gh pr diff <n>` |
| close (approved evidence, no body write) | `gh issue close <n> --reason "<reason>" [--duplicate-of <ref>] --comment "<evidence>"` |
| create | `gh issue create --title --body [--label]`; status through New tickets under [Ticket lifecycle statuses](#ticket-lifecycle-statuses) |
| update | `gh issue edit <n> [--title] [--body] [--add-label/--remove-label]`; status through [Ticket lifecycle statuses](#ticket-lifecycle-statuses) |
| post comment (approved Reporter note/evidence) | `gh issue comment <n> --body ...` |

**Tracker-agnostic contract** required of whatever resolves: read the full ticket incl. comments; write title + body + metadata; post a comment; bounded search (overlap check); tracker-native reference form for links. Field names, states, and taxonomies come from steps 1-2 of the ladder, never hardcoded in this skill except the default close and lifecycle status names below, which overrides replace. If an approved comment has no resolvable post-comment verb, the body write still proceeds; the comment text is emitted for manual posting and reported as not performed - never silently dropped.

**Close resolution:** Resolve capabilities before rendering executable ID-bearing operations. Map delivered to GitHub `completed` / Linear `Done`; superseded, premise contradicted, and not reproduced to `not planned` / `Canceled`; duplicate to `duplicate` / `Duplicate` only for a tracker-native target (GitHub number or URL, Linear `ABC-123`). For a nonnative duplicate target, use `not planned` / `Canceled` and retain the reference in evidence. Include `--duplicate-of <ref>` only for the native duplicate mapping.

For Linear, resolve reads through `/skill:linear`, including linked ticket bodies and state plus workflow type; read linked PR state and diff through its host. Execute close as `linearis issues discuss <id> --body "<evidence>"` then `linearis issues update <id> --status <Done|Canceled|Duplicate> [--duplicate-of <ref>]`. Treat GitHub `CLOSED` and Linear workflow types `completed` or `canceled` as terminal.

Apply `- close: <command>` under `# shared` `## issue-tracker` as a replacement for the whole close sequence, like read/update overrides. Apply section prose too: a forbidden mapped state renders `Close as <reason> - run by hand: <operations>`; selecting it runs nothing and retains its recommendation. Never let ordinary status prose such as "announced, not gated" waive the close gate.

**States:** an actionable ticket takes the ready status. When the AC integrity gate parks a ticket, it takes the parked status and keeps its `Blocked on: <missing value / external input>` line under the ACs. Resolve and write both under [Ticket lifecycle statuses](#ticket-lifecycle-statuses). When the parked status is switched off, missing, refused, unclassified or unreadable, park by convention: keep the blocker line, print the `Status not written:` line and report the ticket as parked by convention. Add a repo-documented not-ready label through the metadata audit; never invent one. Never auto-assign to an active cycle/sprint unless asked.

## Ticket lifecycle statuses

Resolve five roles for ticket authoring, a ticket-bound run or a delivery check. Match by name, ignoring letter case; use the tracker's own spelling. Never infer roles from category, list order or labels. Shape-ticket writes parked and ready behind its confirmation gate. `/draft-ticket` (`/gauntlet:draft-ticket` in Claude Code), started by the user, writes parked directly on the ticket it creates. Nothing else writes either role. Only a run start writes working; only the delivery check's first pass writes delivered. Only its second pass's final prompt can write final.

| Role | GitHub default | Linear default | Overrides line |
|---|---|---|---|
| parked | `Draft` | `Triage` | `- parked status: <name>` under `# shared` `## issue-tracker` |
| ready | `Backlog` | `Backlog` | `- ready status: <name>` under `# shared` `## issue-tracker` |
| working | `In progress` | `In progress` | `- working status: <name>` under `# shared` `## issue-tracker` |
| delivered | `In review` | `Ready` | `- delivered status: <name>` under `# shared` `## issue-tracker`; when absent, `- target state: <name>` in check-delivery's `## delivery` contract |
| final | `Done` | `Done` | `- final status: <name>` under `# shared` `## issue-tracker` |

Use the configured name in place of its default; strip a trailing parenthetical comment. Resolve `off` first: a switched-off role has no name. Exclude it from every name comparison and never write it. A `delivered status` line wins over `target state` even when it is `off`. A role is enabled when it has a name.

**Workflow-stage classification.** Take the first row that matches the ticket's current read. Callers act on the stage and never restate these tests.

| Precedence | Stage | GitHub | Linear | Mapped tracker |
|---|---|---|---|---|
| 1 | `terminal` | `state` is `CLOSED`, or the status matches enabled final | `completedAt` or `canceledAt` is set, the workflow type is `completed`, `canceled` or `duplicate`, or the status matches enabled final | The read output reports a terminal state, or the status matches configured final |
| 2 | `active` | The status matches enabled working or delivered | The status matches enabled working or delivered, or the workflow type is `started` | The status matches configured working or delivered |
| 3 | `unstarted` | `planningStatuses` is not null and the status matches enabled parked, enabled ready or `Todo` | The workflow type is `triage`, `backlog` or `unstarted` | The status matches configured parked, configured ready or a documented unstarted state |
| 4 | `unknown` | Everything else: a null status, null `planningStatuses`, the basic issue read, an unrecognized name, or a default name displaced by a rename or `off` | The status or its type could not be read, or nothing above matched | The state is missing, unmapped or undocumented |

Read a Linear workflow type with the lookup under Destination checks, passing the current status name. Resolve `../scripts/lifecycle-status.mjs` against this file's directory and run it with `node`: `classify` returns the stage from the read output, `destination` checks a parked or ready target, `create` proposes a new ticket's status, `repair` proposes an existing ticket's status, and `--help` names the input fields.

**GitHub.** Take owner, repository and issue number from the resolved ticket. Read both the issue and the status IDs in one query; match the destination name against the returned nodes. Use the matched node's ID for the mutation.

```bash
gh api graphql -f query='query($o:String!,$r:String!,$n:Int!){repository(owner:$o,name:$r){planningStatuses(first:50){nodes{id name category{state stateReason}}} issue(number:$n){id state stateReason status{name} assignees(first:10){nodes{login}}}}}' -f o=<owner> -f r=<repo> -F n=<n>
gh api graphql -f query='mutation($i:ID!,$s:ID!){setIssueStatus(input:{issueId:$i,statusId:$s}){clientMutationId}}' -f i=<issue id> -f s=<status id>
gh issue edit <n> -R <owner>/<repo> --add-assignee @me
gh api user --jq .login
```

When the status query fails, retry the basic issue read without either preview field: keep `issue(number:$n){id state stateReason assignees(first:10){nodes{login}}}` and omit `planningStatuses` and `status`. A successful fallback means every status is not found; assignment and the evidence comment still proceed. A second failure is a failed ticket read. Treat null `planningStatuses` or no matching node as not found.

**Linear.** Load `/skill:linear`. Read `linearis issues read <id>` for the current state name, assignee, `completedAt` and `canceledAt`. Move with `linearis issues update <id> --status "<status id>"`, where the status id comes from the destination check below; announce the status name that check returns. Never pass a status name to this write. Assign with `linearis issues update <id> --assignee me`.

**Missing name.** On either built-in tracker, a missing match or a tracker status-not-found error (Linear: `Status not found`) means no move. Print `Status not written: <tracker> has no status named "<name>".` Continue without asking.

**Other trackers.** With `tracker: none`, write neither status nor assignee. A tracker served only by overrides commands has no default names. Use only roles the overrides name. Read current status and assignee through the mapped read command. Use only fields its output states. Without `- update state:`, pass `hasUpdateState: false` to `create` and `repair` so a proposed move returns `change: null` and the Move row's missing-command `notice`.

| Capability | Command and failure behavior |
|---|---|
| Move | Use `- update state: <command>` only; use `update` for title, body and non-status metadata changes. Substitute the id for `<issue>` and the configured name verbatim as one shell word for `<status>`. Do not match against a list. A nonzero exit is a failed write, not not-found. With unknown current status print `Status not written: the ticket's status could not be read.` With a named role but no mapping print `Status not written: the overrides map no update state command.` In either case skip the move. |
| Assign | Only for a known empty assignee, use `- assign self: <command>` with `<issue>` replaced by the id. Print `Assigned <ref> to the signed-in user.` on success. Leave an existing assignee alone. On missing mapping print `Not assigned: the overrides map no assign self command.` On unknown assignee print `Not assigned: the ticket's assignee could not be read.` |

**Destination checks.** Before writing working, refuse a name that equals delivered or final, or a destination that closes the ticket. Print `Status not written: the working status "<name>" is <the delivered status | the final status | a closing status>.` Before writing delivered, refuse a name that equals final or a destination that closes the ticket, even under another name; report the misconfiguration. Before writing parked or ready, refuse a name that equals enabled working, delivered or final, a name parked and ready share, a destination that closes the ticket, or a started Linear state. Print `Status not written: the <role> status "<name>" is <the <other> status | a closing status | a started status>.` For a switched-off parked or ready role print `Status not written: the <role> status is switched off.` For one the overrides of a mapped tracker leave unnamed print `Status not written: the overrides name no <role> status.` Compare names ignoring letter case. Refusing a destination never blocks assignment, a ticket create, a body edit or an approved comment.

- GitHub: the matched node closes the issue when `category.state` is `CLOSED`.
- Mapped tracker: compare names only.
- Linear: before any write, read the destination type through `linearis`'s signed-in client. Set `team_key` to the ticket prefix (`ABC` in `ABC-123`), or for a new ticket to the key of the team it is created in, and `status_name` to the resolved destination name. Load the client relative to the running CLI entry point, with symlinks resolved, so a shell shim and a symlinked executable both work:

```bash
JS='const {realpathSync}=await import("node:fs");
let m="";
try{m=realpathSync(process.argv[1])}catch{}
if(/linearis[\\/]dist[\\/]main\.js$/.test(m)){
  const {pathToFileURL}=await import("node:url");
  const {createContext}=await import(new URL("./common/context.js",pathToFileURL(m)));
  const {createRequire}=await import("node:module");
  const {parse}=await import(pathToFileURL(createRequire(m).resolve("graphql")));
  const d=await createContext({}).gql.request(parse("query($f:WorkflowStateFilter){workflowStates(filter:$f,first:10){nodes{id name type}}}"),{f:{team:{key:{eq:process.env.LT}},name:{eqIgnoreCase:process.env.LS}}});
  console.log(JSON.stringify(d.workflowStates.nodes));
  process.exit(0);
}'
ENC=$(python3 -c 'import sys,urllib.parse;print(urllib.parse.quote(sys.argv[1],safe=""))' "$JS") &&
  LT="$team_key" LS="$status_name" NODE_OPTIONS="--import=data:text/javascript,$ENC" linearis version
```

On exit 0 with `[]`, use the missing-name line. For exactly one node, when writing any role but final, refuse `completed`, `canceled` or `duplicate` as closing; for parked and ready also refuse `started`. Permit the move for the remaining `triage`, `backlog`, `unstarted` or `started` types, even when no ticket occupies the status: pass that node's `id` as the `--status` value and announce its `name`. Treat more than one node, any other type, unexpected output (including a version string), unavailable read or nonzero exit as a failed classification.

On either tracker, skip an unclassified destination and print `Status not written: <tracker> could not classify "<name>".` Continue with assignment, the ticket create, the body edit or the approved comment. Never test a destination by moving the ticket.

**New tickets.** Target ready, or parked when the AC integrity gate parks the ticket. Resolve the destination before the confirmation gate. As the status row show the `change` line from the helper's `create` command verbatim: `status: none -> <name> -- actionable after shaping`, or `status: none -> <name> -- parked (<blocker>)` with the missing value or input as the blocker. Show its `notice` instead when it returns one. A notice never blocks the create.

| Tracker | Before the gate | After approval |
|---|---|---|
| GitHub | Run the catalog query below. Treat a failed query as `null`. | Run `gh issue create`, then post the approved comment. Run the GitHub read above for the returned issue, pass its output as `created`, and run `setIssueStatus` only when `create` still returns an `id`. |
| Linear | Run the lookup under Destination checks for the selected create team: an explicit `--team`, else the overrides' default team. | Pass `--status "<status id>"` on `linearis issues create` and write no status afterward. On a notice omit `--status`, even though `/skill:linear` asks for an explicit one. |
| Mapped tracker | Compare names only. Pass `hasUpdateState` as directed under Other trackers. | Create, post the approved comment, then apply the Move row only for an approved `change`. |

```bash
gh api graphql -f query='query($o:String!,$r:String!){repository(owner:$o,name:$r){planningStatuses(first:50){nodes{id name category{state stateReason}}}}}' -f o=<owner> -f r=<repo>
```

On GitHub the second `create` call skips the move when the new issue is active, closed or unreadable, or when assignment already moved an actionable issue to `Todo`. When the read or `setIssueStatus` fails after the issue exists, keep its reference, report verbatim what landed and what did not with the pending `setIssueStatus` command, and never rerun `gh issue create`.

**Raw seeding.** `/draft-ticket` always targets parked and has no gate. Resolve the target with the helper's `destination` command and `role: "parked"`, not with `create`, which leaves an assigned issue in `Todo`. A notice never blocks the create. On Linear pass the returned `id` as `--status` on the create. On GitHub, when `destination` returned an `id`, run the GitHub read above for the new issue. Run `classify` with that output as `read`, `tracker: "github"` and the same resolved `overrides` as `destination`. Take the first matching row:

| New issue | Action |
|---|---|
| The read failed, returned no status field or `classify` failed | Write nothing. Print `Status not written: the new issue's status could not be read.` |
| Closed | Write nothing. Print `Status not written: the new issue is closed.` |
| `terminal` or `active` | Write nothing. Print `Status not written: the new issue is already in "<status>".` |
| Already in the parked status | Write nothing. |
| No status, or `unstarted` with automatic `Todo` | Run `setIssueStatus` with the parked `id`. |
| Any other status | Write nothing. Print `Status not written: the new issue is already in "<status>".` |

When `setIssueStatus` fails, report it as for a shaped ticket above: keep the reference, give the pending command and never rerun `gh issue create`.

**Repaired tickets.** After the AC integrity gate, run the helper's `repair` command on the status read from gather. Pass what parks the ticket as `blocker`, or `null`. Pass the [outside-investigation decision](../SKILL.md#5---deterministic-gates) as `outsideInvestigation`, or `null`. On a mapped tracker pass `hasUpdateState` as directed under Other trackers before the step 6 no-op check. The helper applies this table; `blocker` decides when both are set:

| Current status | Actionable | Outside investigation, no blocker | Parked by a blocker |
|---|---|---|---|
| `terminal` or `active` | Leave it | Leave it | Leave it |
| `unstarted`, matches parked | Propose ready | Leave it and return the kept `notice` | Leave it |
| `unstarted`, matches ready | Leave it | Leave it | Propose parked |
| Any other `unstarted`, for example `Todo` | Leave it | Leave it | Propose parked |
| No status on an open GitHub issue, with `planningStatuses` not null | Propose ready | Propose parked | Propose parked |
| `unknown` because the GitHub status query failed, `planningStatuses` is null or the Linear type lookup gave no usable type | Leave it and return a `notice` | Leave it and return a `notice` | Leave it and return a `notice` |
| Any other `unknown`, for example a custom name | Leave it | Leave it | Leave it and return a `notice` |

The kept `notice` is `Status kept in "<status>": outside investigation required (<summary>).`

A refused move to ready ends with the status the ticket keeps: `Status not written: <reason>. Current status: <status | none | unread>.` Use `none` for an issue without a status and `unread` after the basic issue read. On GitHub, a refused move to parked for outside investigation ends the same way; a refusal for a blocker has no such ending.

On GitHub without `planningStatuses` the reason is the missing-name line for the target role: ready for an actionable ticket, otherwise parked. After the basic issue read an actionable ticket gets `Status not written: GitHub has no status named "Backlog". Current status: unread.` Everywhere else the reason is the could-not-classify line for the current status.

As the status row show its `change` line verbatim: `status: <current or none> -> <name> -- actionable after shaping`, or `status: <current or none> -> <name> -- parked (<blocker or investigation>)`. Without a `change` line write no status, and show its `notice` verbatim when it returns one. On Linear run the lookup under Destination checks for the current status (`states`) and for the target name (`targetStates`).

Before the first write, read the status again and rerun `repair` with the gathered read as `gathered` and the current `outsideInvestigation`. On a `drift`, write nothing and return to step 8 with it as the delta. Otherwise write the approved status last, after any issue edit and comment from step 9:

| Tracker | Status write |
|---|---|
| GitHub | Run `setIssueStatus` with the issue `id` from the read and the `id` from `repair`. |
| Linear | Run `linearis issues update <id> --status "<status id>"` with the `id` from `repair`. |
| Mapped tracker | Apply the Move row under Other trackers. |

When the status write fails, keep any issue edits and comment that landed, report verbatim what landed and what did not, and give the pending status command for retry.

**Final destination (delivery check only).** Use the final role from the table above. Withhold it from every prompt and menu when switched off, missing, or equal to an enabled working or delivered name ignoring case. Report the reason. Require one matching destination that closes as completed:

- GitHub: require `category.state` is `CLOSED` and `category.stateReason` is `COMPLETED`. Reject `OPEN`, `NOT_PLANNED` and `DUPLICATE`; a closed node with a missing or unknown reason is not classifiable.
- Linear: run the destination lookup above for the final name. Require exactly one state of type `completed`. Reject the four open types, `canceled` and `duplicate`.
- Mapped tracker: require its read output to identify the configured final destination as completed. Do not infer completion from its name.

For a rejected match report `Final status not offered: "<name>" is <reason>.` Use `an open status`, `a canceled status`, `a duplicate status`, `a not-planned status` or `not classifiable` (including ambiguous matches or inconclusive reads).

