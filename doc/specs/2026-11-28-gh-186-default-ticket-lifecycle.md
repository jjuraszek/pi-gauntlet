# Default ticket lifecycle: a run marks its ticket working, the delivery check marks it delivered, and the check is offered after every merge

> **Superseded by:** [doc/specs/2026-11-29-gh-173-check-delivery-second-pass.md](./2026-11-29-gh-173-check-delivery-second-pass.md) - the clauses "The check writes no final status" and "Already recorded means ..." of "D3 - The delivered move", for a ticket's second pass only
> **Superseded by:** [doc/specs/2027-01-01-shape-ticket-github-status.md](./2027-01-01-shape-ticket-github-status.md) - D1 - The lifecycle rule, in the tracker reference; D2 - Start of a run; D3 - The delivered move; D11 - Where the contract is documented
> **Superseded by:** [doc/specs/2027-01-01-shape-ticket-github-status.md](./2027-01-01-shape-ticket-github-status.md) - Acceptance criteria; Tests

**Goal:** A ticket's status and assignee follow the work with nothing configured: `/skill:gauntlet <ticket>` assigns an unassigned ticket to the signed-in user and moves it to the working status, the first approved delivery check moves it to the delivered status, that check is offered after every merge and recommended only when the merge completes the ticket, a ticket that spans several repositories is not moved while one repository's part is unmerged, and nothing a run writes closes its ticket at merge.
**Amend-grant:** every later spec amendment in this flow (corrected facts, paths, verification lines, and scope, acceptance-criteria, or public-contract edits alike) applies without asking; only a redraw (changed problem statement, component added, removed, or re-bounded) still stops for you, and the grant never stands in for a spec approval.
**Engine:** loop
**PR:** jjuraszek/pi-gauntlet#187
**Ticket:** #186
**Predecessor:** doc/specs/2026-08-18-gh-10-check-delivery-skill.md, the zero-config "comment only, never guesses a workflow state" clause of `### Verdict gate and the batched write`, the `target state` and `ref convention` defaults of `### Overrides ## Delivery contract`, and the this-repository-only scope of stage 1 in `### Verification pipeline`; doc/specs/2026-11-04-check-delivery-multi-ticket.md, the "one ref behaves exactly as before" in-session clause only; doc/specs/2026-10-09-ac-coverage-dispositions.md, the check-delivery clause of D4 "linked-PR resolution then covers this repo only" and "PR and commit lookups stay bound to the checkout" only

## Problem

pi-gauntlet takes a change from a ticket to a merged pull request (`/skill:gauntlet <ticket>`); its pull-request gate (`gatekeep-pr`) reviews and merges pull requests; its delivery check (`check-delivery`) proves after a merge that the work reached the default branch and judges each acceptance row. Today a run writes neither a status nor an assignee to its ticket, the delivery check moves a ticket only to a status the repo's overrides file names, nothing offers the check after a merge, and the unconfigured check does not count the reference a run writes as delivering the ticket. A repo that configures nothing shows nothing on its board between "open" and "closed".

The requester (2026-11-28) asked for "minimal setup and reasonable flow out of the box for gh and linear" with "universal ticket state. no matter of ticket system", documentation where "only current state is documented", and no edit to any `.pi/gauntlet.md` in this change. They set three statuses - working, delivered, final - with "no bypass": the first delivery check moves working to delivered, and #173 (open) adds the second check that moves delivered to final. This spec supplies the three statuses and the first two moves; it writes the final status nowhere.

Decisions recorded during the design, each from the requester's answer:

- The status rule lives in the existing tracker reference, `skills/shape-ticket/reference/tracker-ladder.md` (approach A of three; a new file and a shipped command were the alternatives).
- Default names are per tracker: GitHub `In progress`, `In review`, `Done`; Linear `In progress`, `Ready`, `Done`.
- A one-ticket delivery check verifies in a helper agent wherever the harness can start one. This replaces the ticket's earlier out-of-scope line about a helper agent; the ticket was repaired and now carries the row.
- Whether the check is recommended after a merge is a judgment from what the pull request delivers, what earlier pull requests delivered, and the other repositories' state.
- The delivery check itself does not move a ticket while another repository the ticket names has its part unmerged ("we can't close multi repo tickets with this change if only one leg is on shipped"). This overrides the ticket's Out of scope bullet "Looking into another repository's part of a ticket inside the delivery check itself ... can be filed as its own ticket"; no acceptance row changes, because the first Delivered row already lets the check stop earlier and the new stop writes nothing.
- A pull request "won't ever get magic word for ticket closure".

Framing: kept

Checked claims (source - lookup - result):

| # | Claim | Lookup | Result |
|---|---|---|---|
| 1 | A run writes neither a status nor an assignee | `rg -n -i "add-assignee\|--assignee\|setIssueStatus\|--status " skills/gauntlet skills/gatekeep-pr skills/check-delivery agents` | held: zero matches |
| 2 | The delivery check moves a ticket only where overrides name the status | `skills/check-delivery/SKILL.md:27,306-309,373` | held: "Comment only - never guesses a workflow state"; `target state` default "none - comment only" |
| 3 | Nothing offers the delivery check after a merge | `skills/gatekeep-pr/reference/menus.md:92-109`, `skills/gauntlet/ship/ship.md:416`, `README.md:65` | held |
| 4 | A run writes `(ref <ticket-id>)` by default and the unconfigured check does not count it | `skills/gauntlet/commit-message.md:20`; `skills/check-delivery/SKILL.md:196-200,376` | held |
| 5 | A run writes the reference in the form the overrides `refs:` line names when one exists | `skills/gauntlet/commit-message.md:20`; this repository's `.pi/gauntlet.md` (`refs: #N in commit bodies ...`) | held: this repository's runs write `#N` in commit bodies, not `(ref #N)`; the delivery check reads `ref convention` only |
| 6 | This repository's GitHub statuses, with categories | `gh api graphql` `repository.planningStatuses` on jjuraszek/pi-gauntlet | held: Backlog[OPEN], Todo[OPEN], In progress[OPEN], In review[OPEN], Done[CLOSED/COMPLETED], Not planned[CLOSED/NOT_PLANNED], Duplicate[CLOSED/DUPLICATE]; null where the preview is not available |
| 7 | A GitHub status can be read and set, and the signed-in user assigned | `gh issue edit --help` (2.106.0); schema introspection of `Issue.status`, `viewerCanSetStatus`, `setIssueStatus`, `SetIssueStatusInput{issueId,statusId}`; live read of #186 | held: no status flag on `gh issue edit`; `--add-assignee @me` exists; #186 reads Backlog, `viewerCanSetStatus` true. No mutation run before approval |
| 8 | GitHub changes a status by itself | GitHub docs "About issue statuses" | held: assigning a person moves No status or Backlog to Todo; a pull request linked by a closing keyword or the Development section moves the issue; a pull request carrying only `(ref #N)` triggers none; choosing Done closes the issue |
| 9 | Linear: the signed-in user is assignable with nothing configured | linearis 2026.8.0 `dist/resolvers/user-resolver.js` (`VIEWER_ALIASES = ["me","@me"]`) | held: `--assignee me` |
| 10 | Linear: a team's states can be listed with type and order | `linearis usage`, `issues usage`, `teams usage`; `dist/resolvers/status-resolver.js`, `dist/gql/gql.js` | contradicted: no listing command; an issue read returns the state name only; a status is settable by name (`eqIgnoreCase`, within the ticket's team, not-found error otherwise). The ticket was repaired to names |
| 11 | A Linear ticket read shows completion and cancellation | `dist/gql/gql.js` fragment `CompleteIssueFields` | held: `startedAt`, `completedAt`, `canceledAt`, `archivedAt` |
| 12 | A Linear team has a status named `Ready` by default | Linear docs pages did not load | not checked: a team without one gets the one-line "no status named" message until it maps the name |
| 13 | Linear state changes are confirm-gated on standalone use | `skills/linear/SKILL.md:15-19` | held: the run's start from a ticket becomes the confirmation for the two start writes |
| 14 | The delivery check refuses a terminal status and stops on a terminal ticket | `skills/check-delivery/SKILL.md:16,50-56,146-148` | held; unchanged |
| 15 | A picked menu row keeps "explicit ask only" | `doc/specs/2026-10-14-model-invocable-gatekeep-delivery.md:3,35-50` | held: that spec forbids starting "because ... a merge just landed"; a picked row is a human selection, so that spec stays live |
| 16 | The gate can already run a skill as an after-merge step and leave a step out of the recommended combination | `skills/gatekeep-pr/reference/cleanup.md:15`, `reference/post-selection-loop.md:67`, `reference/menus.md:109` | held |
| 17 | The gate holds an outcome per acceptance row | `skills/gatekeep-pr/reference/findings.md:24-37`, `reference/post-selection-loop.md:218-227` | held for a pull request that carries a spec; none for one without |
| 18 | The run's ship step has no after-merge menu | `skills/gauntlet/ship/ship.md` Option 3 and `## Completion`; `doc/gate-contract.md:40-44` | held |
| 19 | The delivery check stops while a deliverable pull request is open, in this repository only, and does not look at another repository's rows | `skills/check-delivery/SKILL.md:211-222,160,244` | held: `elsewhere: <repo>`, "no evidence check" |
| 20 | Another repository's pull requests and default-branch commits are readable through `gh` without a local checkout | `gh pr list -R jjuraszek/pi-cohort --state merged --search ...`, `gh search commits "Release 8.5.2" --repo jjuraszek/pi-cohort` | held: both exit 0; the commit search returned `8e5ac37` |
| 21 | Set mode dispatches a read-only `delivery-checker` child and requires the `subagent` tool; one ref runs in-session | `skills/check-delivery/reference/batch.md:5-12,30-60`, `agents/delivery-checker.md:12-16`, `README.md:587` | held |
| 22 | GitHub closing keywords | GitHub docs "Linking a pull request to an issue" | held: close, closes, closed, fix, fixes, fixed, resolve, resolves, resolved, before `#N` or `owner/repo#N`, in a pull request description or a commit message that reaches the default branch; a Development-section link also closes at merge |
| 23 | Linear closing magic words | `https://linear.app/docs/github` | held: the nine above plus closing, fixing, resolving, complete, completes, completed, completing, implement, implements, implemented, implementing, "linear issue", before the ID in a pull request title, description or commit message; `ref`, `refs`, `references`, `part of` link without closing |
| 24 | Linear links a pull request whose branch name carries the ID | same page | held that it links; not checked whether that link applies the on-merge status when the title says `ref <id>` |
| 25 | Where the package writes ticket references | `skills/gauntlet/commit-message.md:14-20`, `skills/gauntlet/ship/ship.md:246-266`, `skills/gatekeep-pr/reference/post-selection-loop.md:204-214` | held: subjects and the pull request title come from `commit-message.md`; the pull request body is project-style text written at ship; the gate's squash and merge-commit messages are package-written, its `rebase` policy keeps the pull request's commits |
| 26 | The gate already reads what GitHub will close | `skills/gatekeep-pr/reference/batch.md:18`, `skills/gatekeep-pr/verification-brief.md:131` | held: `closingIssuesReferences` |
| 27 | This repository closes its ticket at ship | `.pi/gauntlet.md` `## cleanup` (`close ticket: gh issue close <issue> ...`) | held; unchanged by this change |
| 28 | Instruction files stay under the 50,000-byte lint | `wc -c` | held: largest touched file is `skills/gauntlet/ship/ship.md` at 42,239 bytes |
| 29 | Linear: a status name can be shown to close a ticket before a write | `workflowStates` read through linearis 2026.8.0's signed-in client, filtered by team key and case-insensitive status name | held: the read returned `started`, `completed` and `duplicate` for matching names and `[]` for an absent name; it needs no ticket in the destination |

## Acceptance criteria

Ticket #186, Acceptance Criteria, rows verbatim:

- [ ] With no status named in the overrides file, the three statuses have these names: on GitHub working is `In progress`, delivered is `In review` and final is `Done`; on Linear working is `In progress`, delivered is `Ready` and final is `Done`. The package finds each in the ticket's tracker by that name, ignoring letter case. On a GitHub repository with the statuses Backlog, Todo, In progress, In review, Done, Not planned and Duplicate, and on a Linear team with the statuses In Progress, Ready and Done, all three are found with nothing configured.
  in-scope
- [ ] The overrides file can map each of the three statuses to the tracker's own name for it and can switch each off: a mapped name replaces the default one, and a status that is switched off is never written. A Linear team that calls its delivered status `In Review` needs that one mapping and nothing else. A repo whose overrides already name a status for delivered work (`target state` in the `## delivery` contract) keeps exactly that status as delivered.
  in-scope
- [ ] Where the tracker has no status with the name the package looks for - a GitHub repository without issue statuses, or a Linear team that calls the status something else and maps nothing, also when the tracker answers the write with a not-found error - that status is not written: the run or the delivery check says so in one line that names the status it looked for, and neither stops nor asks. With `tracker: none` no status is written. With a tracker the package reaches only through commands the overrides name, a status is written only when the overrides name it.
  in-scope
- [ ] When a run starts from a ticket (`/skill:gauntlet #12`), the ticket is moved to the working status and, when it has no assignee, assigned to the user the tracker session is signed in as, both by the time the run shows its first gate or question.
  in-scope
- [ ] A ticket that already has an assignee keeps it, and a ticket already in the working status gets no status write. A ticket in the delivered or the final status, or in a canceled or duplicate one, is not moved; the run names the status it found and continues. The assignment does not depend on the status write: an unassigned ticket is assigned also when the working status is switched off, is not found in the tracker, or the ticket's status keeps it from being moved.
  in-scope
- [ ] The run announces each of these writes in one line and asks no confirmation for it. A write that fails is reported with the tracker's error and does not stop the run.
  in-scope
- [ ] A run started without a ticket writes nothing to a tracker at its start.
  in-scope
- [ ] With no `target state` in the overrides, the delivery check's approved write posts the evidence comment and moves the ticket to the delivered status, whatever status the ticket had - the delivery check stops earlier on a ticket in its final status or a canceled one, as today; a ticket already in the delivered status gets no status write. Given a GitHub repository with the statuses above and an open issue in `In progress` with three `satisfied` rows, the reply `1` posts the comment and moves the issue to `In review`; the issue stays open. Where the tracker has no status with the delivered name, or the overrides switch it off, the approval posts the evidence comment, the run says why no status was written, and the ticket's status stays as it was.
  in-scope
- [ ] With no `ref convention` in the overrides, the delivery check counts a merged pull request or a default-branch commit that carries the reference a run writes by default, `(ref <ticket-id>)`, as delivering that ticket.
  in-scope
- [ ] The delivery check still writes no final status: a repo whose overrides name the final status, or another status that closes the ticket, as the delivered one gets the evidence comment, no move and the misconfiguration reported, as today.
  in-scope
- [ ] After the pull-request gate merges a pull request that names a ticket, its menu of after-merge steps carries a row that runs the delivery check on that ticket; with no ticket named, the menu has no such row. The recommended combination includes that row only when the gate judges that this merge completes the ticket. It judges from what this pull request delivers of the ticket, what earlier merged pull requests for the ticket delivered, and the state of the other repositories the ticket names. Otherwise the row stays in the menu outside the recommended combination, and one sentence above the prompt says what is still undelivered or what the gate could not read. Given a ticket with five acceptance rows and a merged pull request that delivers three of them and leaves two to a later pull request, the row is in the menu, the recommended combination leaves it out, and the sentence names the two rows.
  in-scope
- [ ] After a run's ship step merges work bound to a ticket, the run offers the delivery check on that ticket before it ends and, by the same judgment, either recommends running it or says what is still undelivered; with no bound ticket it offers nothing.
  in-scope
- [ ] A repo whose `## cleanup` overrides already name the delivery check gets one row for it, not two.
  in-scope
- [ ] The delivery check starts only on the human's pick of that row; neither offer runs it unasked.
  in-scope
- [ ] A delivery check on one ticket, whether picked from one of these offers or asked for by name, does its reading and judging in a helper agent wherever the harness can start one; the session that asked shows the result and the confirmation prompt and makes every tracker write. Where no helper agent can be started, the check runs in the asking session. A helper agent that fails or returns no report ends the check with that failure and no tracker write.
  in-scope
- [ ] Text a run writes does not close its ticket at merge, and the pull-request gate reports a pull request that would:
  - No commit message, pull request title or pull request body a run writes puts a closing word directly before a ticket reference. On GitHub the closing words are close, closes, closed, fix, fixes, fixed, resolve, resolves and resolved; on Linear they are those nine and closing, fixing, resolving, complete, completes, completed, completing, implement, implements, implemented, implementing and "linear issue". The default reference stays `(ref <ticket-id>)`.
  - Before the ship step creates or updates a pull request, it corrects a closing word before the bound ticket's reference in the title or body and names the correction in one line.
  - The pull-request gate reports a pull request that would close its ticket at merge - by a closing word in its title, body or commit messages, or by a link GitHub lists as closing - as a finding before the merge.
  in-scope
- [ ] `README.md`, `doc/configuration.md` and the shipped skills that describe the start of a run, the delivery check and the pull-request gate's after-merge menu say that the working, delivered and final statuses are `In progress`, `In review` and `Done` on GitHub and `In progress`, `Ready` and `Done` on Linear, found by name ignoring letter case, how the overrides map each to another name or switch it off, that a run started from a ticket sets the working status and assigns an unassigned ticket, that the delivery check is offered after a merge and when it is recommended, and that no reference a run writes closes a ticket at merge. They describe this behavior only: none of them describes the earlier behavior, and none says that the delivery check "never guesses a workflow state" or that it moves a ticket only where a repo configures a status.
  in-scope

## Legs

### Leg: jjuraszek/pi-gauntlet
branch: gh-186-default-ticket-lifecycle
contract:
- create: git worktree add <home> -b <branch>
- destroy: git worktree remove <home> && git worktree prune
- home: .worktrees/<name>
- spec-dir: doc/specs
- plan-dir: doc/plans
- verification: npm test
Rules: AGENTS.md
Rules: AGENTS.core.md
Rules: README.md
Rules: CHANGELOG.md
Rules: eval/README.md
Rules: doc/configuration.md
Rules: doc/gate-contract.md
Rules: doc/implement-engines.md
Rules: doc/install-internals.md
Rules: doc/personas.md
Rules: .pi/gauntlet.md
Rules: .agents/skills/release/SKILL.md
Rules: skills/forge-skill/SKILL.md
Rules: skills/gauntlet-handoff/SKILL.md
Rules: skills/gauntlet-resume/SKILL.md
Rules: skills/gauntlet-resume/reference/brief-contract.md
Rules: skills/gauntlet-resume/reference/coordinated.md
Rules: skills/gauntlet/legs.md
Rules: skills/gauntlet/ship/legs.md
scope: none
design: owns every path named in Design D1-D11 under `skills/`, `agents/`, `eval/`, `doc/`, `README.md` and `CHANGELOG.md`, and under `scripts/` only `scripts/gauntlet-tree-lint.test.mjs` and `scripts/gauntlet-tree-lint.mjs` (D2's read-only reader exception) and `scripts/replay-facts.mjs` (D10's pins), and six test files that assert on instruction text this change edits, changed only to follow that text: `scripts/commit-message-contract.test.mjs`, `scripts/delivery-stage-authoring.test.mjs`, `scripts/finish-landed-message.test.mjs`, `scripts/gate-contract-lint.test.mjs`, `scripts/gatekeep-comment-reconcile.test.mjs` and `scripts/gatekeep-pr-named-step.test.mjs`; no path under `extensions/`, `src/bins/` or `bin/`, no other path under `scripts/`, and no `.pi/gauntlet.md` changes; the observable outcomes are the rows above and the clauses of Design and Errors and edge cases.

## Design

Every edit to a skill, persona or reference file follows `skills/forge-skill/SKILL.md` `## Authoring rules`. Every document describes the resulting contract in present tense, with no before/after prose.

### D1 - The lifecycle rule, in the tracker reference

Add a section `## Ticket lifecycle statuses` to `skills/shape-ticket/reference/tracker-ladder.md`. It is the one place that names the statuses and the commands; D2, D3 and D7 read it.

Three roles: `working` (a run is building the ticket), `delivered` (merged and passed the first delivery check), `final` (accepted; written by no skill in this change).

| Role | GitHub default | Linear default | Overrides line |
|---|---|---|---|
| working | `In progress` | `In progress` | `- working status: <name>` under `# shared` `## issue-tracker` |
| delivered | `In review` | `Ready` | `- target state: <name>` under `# check-delivery` `## delivery` |
| final | `Done` | `Done` | `- final status: <name>` under `# shared` `## issue-tracker` |

- An overrides line replaces the default name for its role. The value `off` switches the role off: it is never written. The value is the status name; a trailing parenthetical on the line is a comment, not part of the name.
- `off` is resolved before any name comparison: a role that is off has no name, equals no other role and takes part in no destination check.
- A name is matched against the tracker's statuses ignoring letter case, and written in the tracker's own spelling.
- A name the tracker does not have, or a write the tracker answers with a not-found error, writes nothing and prints one line: `Status not written: <tracker> has no status named "<name>".` Nothing stops or asks.
- `tracker: none`: no status and no assignee is written.
- Destination checks run before every status write:
  - working: refused when its name equals the delivered or the final name, ignoring letter case, or when the tracker classifies it as closing the ticket. The run prints `Status not written: the working status "<name>" is <the delivered status | the final status | a closing status>.` and continues; the assignment still happens (D2).
  - delivered: refused when its name equals the final name, or when the tracker classifies it as closing the ticket, also under a name that differs from the final name (D3).
  - Classification: GitHub - `category.state` `CLOSED` of the matched status. Linear - one read before the write: the type of the team's status of that name, where the team key is the prefix of the ticket id (`ABC` of `ABC-123`). No `linearis` 2026.8.0 command returns a status's type, so the read runs Linear's `workflowStates` query, filtered by team key and by name ignoring letter case, through `linearis`'s own signed-in client; the credential stays inside `linearis`. A type of `completed`, `canceled` or `duplicate` is a closing status and the destination is refused; `triage`, `backlog`, `unstarted` or `started` is written; no status of that name is the missing-name case. A read that cannot run, fails or returns any other type is a failed classification. No status is written to find out whether it closes the ticket. The ticket's own `completedAt` and `canceledAt` describe its current status, never the destination. The write passes the id of the status the read classified.
  - A destination whose classification read fails is not written: the run or the check prints `Status not written: <tracker> could not classify "<name>".` and continues; the assignment (D2) and the evidence comment (D3) still happen.
- In `tracker-ladder.md` the delivered role's overrides line is written as "`- target state: <name>` in check-delivery's `## delivery` contract", with no backticked block heading of another skill, so the tree lint's reader-ownership assertion needs no exception for this file.

A tracker reached only through commands the overrides name (a `tracker:` value with no built-in commands, served by the free-form command mappings of `# shared` `## issue-tracker`) gets no default name. The existing `update` mapping stays the title-and-body verb and is never used for a status.

| Capability | Mapping line under `# shared` `## issue-tracker` | Behavior |
|---|---|---|
| set a status | `- update state: <command>` - the check's existing override-defined `update state` verb; `<issue>` is replaced by the ticket id and `<status>` by the role's overrides name, verbatim, as one shell word | A role is written only when its overrides line names it and this line is mapped. The name is not matched against a status list. A named role with no mapping prints `Status not written: the overrides map no update state command.` A non-zero exit is a failed write (D2's and D3's failure line); it is never classified as not-found |
| read status and assignee | the section's mapped read command | The current status and the assignee are taken from its output only where the output states them. A status it does not state prints `Status not written: the ticket's status could not be read.` and no status is written |
| assign the signed-in user | `- assign self: <command>`; `<issue>` is replaced by the ticket id | Runs only when the read output shows the ticket has no assignee. Otherwise one line: `Not assigned: the overrides map no assign self command.` or `Not assigned: the ticket's assignee could not be read.` The announce line is `Assigned <ref> to the signed-in user.` |

Commands, GitHub (`<owner>/<repo>` and `<n>` from the resolved ticket):

```bash
gh api graphql -f query='query($o:String!,$r:String!,$n:Int!){repository(owner:$o,name:$r){planningStatuses(first:50){nodes{id name category{state}}} issue(number:$n){id state stateReason status{name} assignees(first:10){nodes{login}}}}}' -f o=<owner> -f r=<repo> -F n=<n>
gh api graphql -f query='mutation($i:ID!,$s:ID!){setIssueStatus(input:{issueId:$i,statusId:$s}){clientMutationId}}' -f i=<issue id> -f s=<status id>
gh issue edit <n> -R <owner>/<repo> --add-assignee @me
gh api user --jq .login
```

`planningStatuses` null or without a matching name is the not-found case. A status whose `category.state` is `CLOSED` closes the issue. `gh api user --jq .login` is the signed-in read the pull-request gate already uses (`skills/gatekeep-pr/reference/batch.md`); it supplies `<login>` for D2's announce line.

When the first query fails as a whole - the repository's schema has no `status` or `planningStatuses` field - the caller retries the basic issue read (state, state reason, assignees; neither preview field). When that succeeds, only the status lookup is unavailable: every role is in the not-found case, and the assignment (D2) and the evidence comment (D3) proceed. When it fails too, the read failed.

Commands, Linear (through `/skill:linear`): read `linearis issues read <id>` (state name, assignee, `completedAt`, `canceledAt`); write `linearis issues update <id> --status "<name>"` and `linearis issues update <id> --assignee me`. A "Status not found" error is the not-found case. `completedAt` set means the ticket is in a completed status; `canceledAt` set means canceled or duplicate. What supplies the assignee's name for the Linear announce line is Open question 2; until it is settled the line reads `Assigned <ref> to the signed-in user.`

Change in the same file: the sentence "Field names, states, and taxonomies come from steps 1-2 of the ladder, never hardcoded in this skill except the zero-config close state names" also excepts the lifecycle default names.

### D2 - Start of a run

Add a section `## Start-of-run ticket writes` to `skills/gauntlet/brainstorm/ticket-acceptance.md`, and one sentence to checklist step 2 of `skills/gauntlet/SKILL.md` that applies it once the subject is known and before provisioning can ask anything.

The delivered status keeps its approved location, the `target state` line of `# check-delivery` `## delivery`. The entry reads that one line and applies nothing else of the block:

- `skills/gauntlet/SKILL.md` `## Project overrides`, first paragraph: one sentence is added directly before the closing sentence - "Read the `target state` line of `# check-delivery` `## delivery`, only to recognize the delivered status; write nothing from it." The closing sentence "Apply nothing else from the file: ..." stays last and verbatim.
- `scripts/gauntlet-tree-lint.test.mjs`: for `skills/gauntlet/SKILL.md` only, the paragraph allowlist admits `# check-delivery` and `## delivery`, the test asserts the read-only sentence, and the reader-ownership assertion excepts that one sentence of that one file. Every other reader keeps both assertions unchanged. `scripts/gauntlet-tree-lint.mjs` changes only where its README outline check must accept the README line below.
- `skills/gauntlet/brainstorm/ticket-acceptance.md` names it as "the delivered status the entry's Project overrides read", with no backticked block heading of another skill.
- Only `check-delivery` writes the delivered status. The entry uses the name for the "left as it is" check below and for D1's working-destination check.
- `README.md` `## Project-specific overrides`: the `## delivery` line names `gauntlet` as a read-only reader of `target state`, and the sentence that every skill applies its own block and not another skill's carries that one exception.

The writes:

- Applies on a fresh entry whose subject is exactly one ticket: the request's leading token is a ticket reference - `#N` or `owner/repo#N` or an issue URL that classification resolves to an issue, or a tracker ID with a fetch path - and no second leading reference follows. A pull request subject, a free-text request, a mid-sentence ticket mention, a restored session, an amendment and a redraw write nothing.
- Read the ticket once with D1's read and, on GitHub, the signed-in login with D1's login read. D1's fallback applies: when only the basic issue read succeeds, the working role is in the not-found case and the assignment proceeds. A failed read - on GitHub, both reads - writes nothing and prints `Could not read <ref>: <first error line>.` A failed login read does not block the assignment; its announce line then names `the signed-in user`.
- Assign first: a ticket with no assignee is assigned to the signed-in user; a ticket with an assignee is left alone. On GitHub the assignment runs before the status write, because GitHub moves a newly assigned Backlog issue to Todo by itself.
- Then move to the working status, unless one of these holds, in which case the run prints `<ref> is in <status>; status left as it is.` and continues: the ticket is already in the working, delivered or final status by name; the GitHub issue is closed (completed, not planned or duplicate); the Linear ticket has `completedAt` or `canceledAt` set. A ticket already in the working status prints nothing.
- A working destination that D1's destination checks refuse is not written: the run prints D1's line and continues.
- The assignment never depends on the status write: it happens when the working role is `off`, when the name is not found, when the destination is refused, and when the status is left as it is.
- Each write prints one line - `Assigned <ref> to <login>.`, `Moved <ref> to <status>.` - and asks no confirmation. A failed write prints `Could not <assign|move> <ref>: <first error line>.` and the run continues.
- These lines, and the not-written and left-as-it-is lines, appear in the first message the run renders after the writes, directly after that message's first-line marker and its blank line; in the opening message that is above `## Today`. `skills/gauntlet/brainstorm/opening-message.md` adds the slot to `## Shape` and states that these lines are outside the tracker-id rule and the 220-word count of `## Words and length`.
- A coordinated multi-repository run performs these writes once, from the home member.

Add one sentence to the write gate of `skills/linear/SKILL.md`: the working-status and assignee writes a run makes at its start are announced, not confirmed - the run's start from that ticket is the confirmation - and use `--assignee me`, never the `self` ask.

### D3 - The delivered move

In `skills/check-delivery/SKILL.md`:

- The delivered status is the `target state` value when the overrides name one, else D1's default for the ticket's tracker; `target state: off` switches it off. Read `../shape-ticket/reference/tracker-ladder.md` `## Ticket lifecycle statuses` for names and commands.
- Stage 0 runs D1's lifecycle read next to the existing evidence read (title, body, comments): the current status, the tracker's statuses with their classification, and the closed state come from the lifecycle read. D1's fallback applies: with only the basic read, the delivered role is in the not-found case.
- The approved write posts the evidence comment, then moves the ticket to the delivered status. A ticket already in it gets no status write. A name not found prints D1's line; a switched-off role prints `Status not written: the delivered status is switched off.` In both cases the comment is posted and the ticket's status stays as it was.
- The check writes no final status. D1's delivered destination check runs before the write: when the delivered name equals the final name, or the tracker classifies the destination as closing the ticket - also under a name that differs from the final name - the comment is posted, no status is written, and the misconfiguration is reported, as today. A destination whose classification read fails gets the comment, no status write and D1's could-not-classify line.
- "Already recorded" means the marker for the shipped SHA exists and, where a delivered status exists and is not switched off, the ticket is in it. Marker present and status not reached keeps the existing status-only repair.
- The stage 0 stop on a ticket in a terminal state is unchanged. The re-fetch after the approval applies the same stop to the lifecycle fields it reads: a ticket found in the final status, closed, completed or canceled there gets no write of any approved half (no evidence comment, no body edit, no status), with or without a planning status on either read, and the terminal state is reported. This holds for the helper path's approval reread and for the inline re-fetch before writing.

Remove: the Quick reference row "No target state configured - Comment only - never guesses a workflow state"; the Overview sentence limiting the advance to "a non-terminal ... state the repo has explicitly named in overrides"; the status-advance step's "Zero-config GitHub and zero-config Linear: comment only ... Never guesses a workflow state"; the verb-table value `update state - override-defined only (never invented labels/columns)` for GitHub; the `target state` slot default "none - comment only"; the rationalization and red-flag lines that forbid using a state the overrides did not name.

Add: the `target state` slot default "the tracker's delivered status (`In review` on GitHub, `Ready` on Linear); `off` - comment only"; the GitHub `update state` verb as D1's two commands; the red flag "writing the final status, or a status that closes the ticket".

### D4 - The reference a run writes delivers the ticket

The writer (`skills/gauntlet/commit-message.md`) and the default matcher (stage 1 of `skills/check-delivery/SKILL.md`, with no `ref convention` slot) use one effective reference:

- It is the place and form the `refs:` line of `# shared` `## issue-tracker` names when the overrides have one, after D9's closing-word replacement; else `(ref <ticket-id>)` on the commit subject and the pull request title. A `refs:` line is prose and can name several forms and places (this repository: `#N` in commit bodies and CHANGELOG entries); each form counts in the places the line names for it, and in no other place.
- A merged pull request or default-branch commit is a deliverable when it carries the effective reference. The ticket id is matched as a whole token: `#12` does not match `#123`, `E-12` does not match `E-123`.
- A `refs:` line that names a closing word is matched in its replaced form: with `refs: Fixes #N` the run writes `ref #12` and the check counts `ref #12`. The existing closing-keyword and tracker-link rules stay, so a hand-written `Fixes #12` still delivers.
- On GitHub the short or the qualified form is chosen by the ticket's own repository and the repository being searched, never by the checkout the check was started from: in the ticket's own repository `#<n>`, `<owner>/<repo>#<n>` and the issue URL all count; in any other repository only `<owner>/<repo>#<n>` and the issue URL count. A Linear id is the same everywhere.
- The delivery check's repo-identity check passes a checkout other than the ticket's own repository on either of two grounds: the ticket's acceptance section has a repo group naming the local repository (the rule before this spec), or the spec bound to the ticket names the local repository as a leg. The second ground is read from the local default branch: a spec file on `origin/<default>` that carries a `**Home:** <home repo> <branch> <spec path>` line and a `### Leg:` block naming the local repository (the companion file of `skills/gauntlet/legs.md`), whose home spec carries a `**Ticket:**` line naming the ticket and a `### Leg:` block naming the local repository. The home spec is read on the home repository's default branch with `gh api "repos/<home repo>/contents/<spec path>?ref=<default>" -H "Accept: application/vnd.github.raw"` (read 2026-11-28 on jjuraszek/pi-cohort `CHANGELOG.md`: exit 0, the file's bytes). A home spec that cannot be read, or that names another ticket or no such leg, is not a ground; every other mismatch stops as before.
- The `ref convention` slot default becomes "the reference a run writes: the `refs:` form, else `(ref <ticket-id>)`".

Reason for the `refs:` half: a repo whose runs write `#N` in commit bodies (this repository) must pass its own delivery check with no `# check-delivery` block.

### D5 - A ticket that spans repositories is not moved while a part is unmerged

In stage 1 of `skills/check-delivery/SKILL.md`:

This section of stage 1 is the one repository-proof procedure; D7 and D8 link to it and do not repeat it.

- The other repositories are the union of two sources, minus the repository being checked: the repo groups of the ticket's acceptance section, and the `### Leg:` blocks under `## Legs` of the spec whose `**Ticket:**` line names the ticket - read from the tree of this repository's landed deliverable, or, when the check is picked from D7's or D8's offer, from that pull request's or run's own spec. A coordinated run whose companions were selected by the request and appear in no ticket repo group is covered by the second source. A name written `owner/name` is used as is; a bare name resolves to the `- sibling:` declaration of `# shared` `## siblings` whose repository name equals it, ignoring letter case.
- A companion repository's landed tree holds no spec whose `**Ticket:**` line names the ticket: it carries only the companion file (`skills/gauntlet/legs.md`: a `**Home:**` line and its own `### Leg:` block). So when the files changed by this repository's landed deliverables (`git diff --name-only <landed sha>^1 <landed sha>`, the diff against the first parent: for a merge commit `git show --name-only` prints only files that differ from both parents, so a companion file merged unchanged from its branch is missing from it - read 2026-11-28 on this repository's merge commit 940b6f59: `git show --format= --name-only` lists 1 file, the first-parent diff lists 39; for a deliverable that is a merged pull request, the pull request's full file list instead - `gh api "repos/<owner>/<name>/pulls/<n>/files?per_page=100" --paginate` (`.filename`), incomplete at 3000 files as above and then `cannot read <repo>` - because under a rebase merge `mergeCommit` is only the last of the commits that landed (GitHub REST reference for pull requests, read 2026-11-28: "If rebased, `merge_commit_sha` represents the commit that the base branch was updated to"), so its first-parent diff carries one commit's files; read 2026-11-28 on the merged jjuraszek/pi-gauntlet#185: exit 0, 273 files) include a spec file with a `**Home:**` line and a `### Leg:` block naming this repository, its home spec is read as D4 reads it, and when that home spec's `**Ticket:**` line names the ticket, every `### Leg:` block under its `## Legs` joins the second source - whichever ground passed the identity check. A home spec that cannot be read is an unreadable repository (`cannot read <home repo>`), on the first proof and on the approval reread alike; a home spec bound to another ticket adds nothing.
- The reference searched for in each repository is D4's.
- For each other repository, read through `gh`: open pull requests (`gh pr list -R <owner/name> --state open --search "<reference>" --limit 100`), merged pull requests (`--state merged --limit 100`), and default-branch commits (`gh search commits "<reference>" --repo <owner/name> --limit 100`), and apply the same deliverable filter as in this repository. `gh` returns 30 results by default; a read that returns exactly its limit is incomplete.
- The pull request search reads a pull request's title, body and comments only, while D4 lets the reference sit in a commit subject, a commit body or a changed file. So in every repository read, this one included, the open pull requests are also listed without the reference filter (`gh pr list [-R <owner/name>] --state open --limit 1000 --json number,title,body,commits,files`; read 2026-11-28 on this repository: `commits` carries `messageHeadline` and `messageBody`, `files` carries `path`), and D4's reference is matched in each listed pull request's commit subjects and bodies and, when `refs:` names a file, in the added lines of that file in each pull request that changes it (`gh pr diff <n> [-R <owner/name>]`). A match is an open deliverable. The limit is 1000 because this list is unfiltered: at 100 a repository with a hundred open pull requests could never be checked. A list that returns exactly its limit is incomplete.
- That list carries at most 100 commits and 100 files per pull request (read 2026-11-28: the `gh` query selects `commits(first: 100)` and `files(first: 100)`). A listed pull request whose `commits` or `files` array has 100 entries is read again in full before matching: `gh api "repos/<owner>/<name>/pulls/<n>/commits?per_page=100" --paginate` (message in `.commit.message`) and `gh api "repos/<owner>/<name>/pulls/<n>/files?per_page=100" --paginate` (path in `.filename`); read 2026-11-28 on jjuraszek/pi-gauntlet#187: both exit 0. Those lists end at 250 commits and 3000 files (GitHub REST reference for pull requests, read 2026-11-28); a full read that returns exactly that many is incomplete.
- When `refs:` names a file, a deliverable in another repository can be merged with its reference only in that file, which neither the merged pull request search nor the commit search reads. So for each other repository the named file is read on the remote default branch (`gh api "repos/<owner>/<name>/contents/<file>?ref=<default>" -H "Accept: application/vnd.github.raw"`), D4's reference is matched in its lines, and the commit that wrote each matching line is taken from the blame of that file on that branch (`gh api graphql` with `repository(owner, name) { ref(qualifiedName: "refs/heads/<default>") { target { ... on Commit { blame(path: "<file>") { ranges { startingLine endingLine commit { oid } } } } } } }`; read 2026-11-28 on jjuraszek/pi-cohort `CHANGELOG.md`: 441 ranges, one commit each). Each such commit is a landed candidate under the default-branch check below. A repository without that file yields no candidate from it; a file or blame that cannot be read is an unreadable repository.
- D4 keeps the tracker's own link as a deliverable ground, and a linked pull request need not carry the reference in any text, so no read above finds it. The ticket's linked pull requests are therefore read from the tracker, in every proof and in the reread before a write. GitHub: `gh api graphql` with `repository(owner, name) { issue(number) { closedByPullRequestsReferences(first: 100, includeClosedPrs: true) { pageInfo { hasNextPage } nodes { number state baseRefName mergeCommit { oid } repository { nameWithOwner } } } } }` (read 2026-11-28 on jjuraszek/pi-gauntlet#186: exit 0, no nodes). Linear: the pull request URLs among the ticket's attachments (`linearis issues read <id> --with-attachments`), each read with `gh pr view <url> --json number,state,baseRefName,mergeCommit` (read 2026-11-28 with this repository's pull request URL: exit 0; the attachment shape is Open question 6). Each linked pull request is judged in its own repository, whichever repository that is: open, it is an open deliverable; merged, it is a landed candidate under the default-branch check below; closed without merging, it is ignored. A link read that fails, or a GitHub link read with `hasNextPage` true, is incomplete.
- A merged pull request is not landing proof by itself. Each landed deliverable there is resolved to its integration commit (`gh pr view <n> -R <owner/name> --json mergeCommit,baseRefName,state`, or the commit-search hit) and that commit must be on that repository's remote default branch: `gh api repos/<owner>/<name>/compare/<default>...<sha> --jq .ahead_by` answers `0` (read 2026-11-28 on jjuraszek/pi-cohort: status `identical` for the branch tip, `behind` for an ancestor, `ahead_by` 0 in both). A pull request merged into another branch whose commit is not on the default branch is not landed.
- STOP with no tracker write - no comment, no status - on the first of: an open deliverable pull request there (`work still in flight in <repo>: <pr>`); no deliverable landed on the default branch there (`nothing merged for <ref> in <repo>`); a name that does not resolve, a repository `gh` cannot read, an incomplete read or a landing proof that cannot be made (`cannot read <repo>: <reason>`).
- When every other repository has a landed deliverable, the check continues. Rows under another repository's group keep the verdict `elsewhere: <repo>` with no evidence check - the other repository's rows are not proven from here - and the report and evidence comment carry one line per other repository: `Landed elsewhere: <repo> - <pull request or commit>`.
- After the approval and before the first write, the check runs again: this section's reads for every other repository, and stage 1's open-deliverable and landed-commit checks for this repository. A new open deliverable pull request, a changed landed set, a shipped SHA no longer on the default branch, or a failed read cancels the pending write: `gauntlet: stuck` with `evidence changed after approval: <what changed>`, no comment, no status. This narrows the window between the report and the write; it promises no atomicity across the tracker and the repositories.

In `skills/gauntlet/commit-message.md`: in a repository other than the ticket's own, a GitHub ticket reference is written `<owner>/<repo>#<n>`, so a companion commit names the right ticket and D5's search finds it.

### D6 - A one-ticket check verifies in a helper agent

In `skills/check-delivery/SKILL.md` and `skills/check-delivery/reference/batch.md`:

- One ref, a helper can be started: the asking session resolves the tracker, verbs and `## delivery` slots, dispatches one read-only helper, reads its report, then shows the unchanged single-ticket report and confirmation gate and makes every write. First lines, terminal lines and the `<ref>: <outcome>` row stay the single-ticket ones; no set roster or batch settlement is rendered.
- The helper, by harness, in a `## Harness notes` section of `skills/check-delivery/SKILL.md` shaped like the one in `skills/gatekeep-pr/SKILL.md`:
  - pi: `subagent` with the `delivery-checker` persona, `batch.md`'s task shape and control block.
  - Claude Code: the harness's subagent dispatch tool, with the same task text as its prompt and the persona's read-only rule stated in it (no comment, no body edit, no status write). The prompt also names the installed `check-delivery` skill by its resolved path and directs the helper to read it and run its stages 0-3 with the supplied inputs: on pi the `skill:` field and the persona supply that procedure, and the task text alone does not.
- Before the dispatch the asking session checks that the ticket's read verb is callable from the chosen helper's tools (`batch.md` `## Shared prep`'s rule). The check runs in the asking session only when no helper that can read the ticket can be started: neither dispatch tool exists, or the read verb is reachable only through a tool the helper lacks.
- Before the dispatch the asking session does what `batch.md` `## Shared prep` does for a set, once: the repo-identity check, the default-branch resolution, one `git fetch origin`, and the report directory it mints and removes. The task carries `batch.md`'s fields and, in addition, the resolved status roles (D1), the effective reference (D4), the other-repository set (D5) and, when the check is picked from D8's offer, the exact squash SHA.
- A child's `STOPPED - AC conflict` is a pause, not a failure: the asking session shows the quoted conflict with `batch.md` `## Turns`'s existing AC-conflict reading question, then dispatches the helper again for the same ticket with `AC conflict resolution: <typed reading>`. The confirmation gate still follows. Any other `STOPPED - <reason>` is reported as the same stop the single-ticket check reports.
- A dispatched child that fails, or returns no usable report, ends the check: `gauntlet: stuck helper agent failed - <reason>`, row `<ref>: failed - <reason>`, no tracker write, no retry in the asking session.
- Two or more refs: set mode, unchanged.
- Markers: `gauntlet: stuck helper agent failed - <reason>`, D5's three stops and D5's `evidence changed after approval` stop are rendered from `skills/check-delivery/SKILL.md` `## Quick reference`, each as a row of its table. In `doc/gate-contract.md` `## Terminals`, the check-delivery row for the Quick-reference STOP names them.

In `agents/delivery-checker.md` and the `delivery-checker` line of `doc/personas.md`, the child serves any check-delivery ticket, not only a set's; the frontmatter `description` knob changes only if it says "set".

### D7 - The offer in the gate's after-merge menu

In `skills/gatekeep-pr/reference/menus.md` `## post`, add one step to the table, after "each PR-named step" and before "each cleanup override":

| Step | Availability and pick |
|---|---|
| check delivery | Own-merge, a ticket resolved for the merged pull request, and no `## cleanup` override item that invokes `/skill:check-delivery`: run `/skill:check-delivery <ticket>` through the existing `/skill:` step path of `post-selection-loop.md`, its gate intact. |

- A repo whose `## cleanup` item already invokes the check keeps that one row on that menu; every rule below applies to it.
- Every merged pull request with a resolved ticket gets the row on its own menu. `batch.md`'s shared-item scheduling does not remove or move it. Once the check has run for a ticket in this gate run, a later menu for the same ticket lists the step below the rows as skipped, with `already run for <ticket>`.
- The completion judgment lives here, in `menus.md` `## post`, and nowhere else; `skills/gauntlet/ship/ship.md` (D8) links to it. It reads, after the merge, for each acceptance row of the ticket:
  - this pull request: the AC coverage outcomes when it carries a spec, else its title, body and diff against the row;
  - each earlier landed pull request that D4's reference resolves to the same ticket: its posted coverage block when one exists, else its title, body and diff. This pull request's spec coverage is never evidence for an earlier pull request;
  - for D8's squash, which has no pull request: the exact squash diff and the spec's in-scope rows.
- The step is in the recommended combination only when all hold: every acceptance row is delivered by this or an earlier landed pull request; check-delivery's repository proof (D5, linked, not repeated) passes for this repository and every other one; no deliverable pull request for the ticket is open, here or elsewhere; the ticket can still advance (not closed, not already delivered or final).
- Otherwise one sentence above the prompt names the undelivered rows or the evidence the gate could not read, and the row stays in the menu with its own number, outside the recommended combination.
- The judgment decides for every row that runs the delivery check for the resolved ticket, whatever names it: the built-in row, a `## cleanup` override, and a PR-named step whose command is that check (alone, or merged with a cleanup item under `skills/gatekeep-pr/reference/findings.md` `## PR-named steps`). Such a step keeps its own row and its source sentence and stays outside the combination when the check is not recommended; the rule that a runnable PR-named step is always in the combination holds for every other PR-named step.
- When the check is the only runnable step and the judgment does not recommend it, `stop` is the recommended row (`recommended=<stop's number>`, `[recommended]` on `stop`); the check stays selectable on its own row.
- The check runs only when its row is picked, alone or in a combination.
- `README.md`, in the `## cleanup` line of `## Project-specific overrides`: a repository whose `AGENTS.md` or a document it links names the delivery check as a step after merge also lists the check under `## cleanup`, so the after-merge menu shows one row for it.

### D8 - The offer at the end of a run

In `skills/gauntlet/ship/ship.md` `## Completion`, after Option 3's squash-merge, post-merge verification and Step 6 cleanup, from the surviving primary checkout, when the spec's `**Ticket:**` is not `none`:

```text
gauntlet: gate=ship/delivery-check recommended=<n>
<ship summary and the seal command's output, as in the completion message>
<one sentence: why the check is recommended, or what is still undelivered>

Pick one:
1. check delivery - run /skill:check-delivery <ticket> [recommended]
2. finish
```

- `[recommended]` stands on the row `recommended=<n>` names: row 1 when the completion judgment (D7's, linked from `menus.md` `## post`, not repeated here) says the merge completes the ticket; otherwise row 2, with the reason sentence.
- Option 3 leaves the squash local ("No push. No PR."). While the exact squash SHA is not on the remote default branch, row 2 is recommended and the sentence says so: `the squash <short sha> is not on origin/<default> yet`. The run pushes nothing by itself.
- Reply `1` loads `check-delivery` on the ticket and passes it the exact squash SHA. The check must prove that SHA on the remote default branch (stage 1's landed-commit check) before any write; an older landed deliverable for the same ticket never stands in for it. The run emits no ship terminal line on this reply: check-delivery's own markers end the session.
- Reply `2` ends with `gauntlet: done merged`.
- A coordinated run renders the gate once, after the home squash, with the same rules for the home squash SHA.
- Mark the ship phase complete before rendering this gate.
- With no bound ticket, and for every other ship option, the completion message is unchanged.

Remove the `## Completion` sentence "`/skill:check-delivery <ticket-ref>` is the explicit follow-up ... not run automatically here". Add to `doc/gate-contract.md` `## Gates` the row `| ship/delivery-check | gate | skills/gauntlet/ship/ship.md | ## Completion | N. rows |`.

### D9 - Nothing a run writes closes the ticket at merge

Add a section `## No closing words` to `skills/gauntlet/commit-message.md`:

- Closing words: GitHub - close, closes, closed, fix, fixes, fixed, resolve, resolves, resolved; Linear - those nine and closing, fixing, resolving, complete, completes, completed, completing, implement, implements, implemented, implementing, "linear issue".
- No subject, body, pull request title or pull request body a run writes puts one of them, in any letter case, directly before a ticket reference (`#N`, `owner/repo#N`, an issue URL, a tracker id), with or without a colon between. "Fixes the retry bug described in #12" is not a match; "Fixes #12" is.
- The list applied is the ticket's tracker's own: the nine GitHub words for a GitHub ticket, the Linear list for a Linear ticket.
- The reference is D4's effective reference: the `refs:` form, else `(ref <ticket-id>)`. A `refs:` line that itself names a closing word is written with `ref` in that word's place, and the run says so once; D4 matches that replaced form.
- The rule binds every message the package composes through this file, including Option 3's landed message and the gate's squash and merge-commit messages (`LANDED_SUBJECT`, `LANDED_BODY`).

The outbound guard: before a pull request title or body leaves the run, replace a closing word directly before the bound ticket's reference with `ref` and print `Replaced "<word>" before <ref> with "ref" so the merge does not close the ticket.` It applies at every site that creates or edits a pull request title or body:

| File | Site |
|---|---|
| `skills/gauntlet/ship/ship.md` | Option 1 and Option 2 `gh pr create`; the PR-subject body edit. Option 4 (Keep As-Is) writes no pull request and has no guard |
| `skills/gauntlet/ship/legs.md` | each companion's `gh pr create`, and the edit on retry of an existing pull request |
| `skills/gauntlet/ship/spec-pr.md` | the body reconcile after the home push |
| `skills/gauntlet/ship/pr-branch-push.md` | the appended rework block |
| `skills/gauntlet/brainstorm/spec-pr.md` | the draft spec pull request's `gh pr create --draft` and its create-only retry: the outgoing `TITLE` and body file are corrected; the committed spec and its H1 are not rewritten |

Linear links a pull request by its branch name (claim 24), which no closing-word guard reaches. Two clauses prevent the link at its source; whether `ref <id>` in a title overrides a branch-derived link is not known, and no clause assumes it does (Open question 1):

- `skills/gauntlet/worktrees.md`: a new feature branch the run names for a Linear ticket does not contain the ticket id. The ticket stays resolvable through the spec's `**Ticket:**` line and D4's reference in the pull request title; the gate's own ladder reads the title after the branch name (`skills/gatekeep-pr/verification-brief.md`, Issue reference).
- `skills/gatekeep-pr/reference/findings.md`: a pull request for a Linear ticket whose head branch name contains the ticket id is reported before the merge as a nit, `this branch name may close <ticket> at merge: Linear links <branch> to it`, naming the by-hand choices: confirm the team's on-merge automation is off, or merge from a branch without the id. A `ref` reference elsewhere in the pull request does not clear it.

In `skills/gatekeep-pr/reference/findings.md`, add a blocker finding "this pull request closes <ticket> at merge" when any holds for the resolved ticket: `closingIssuesReferences` lists it; a closing word stands directly before its reference in the pull request title or body; under the `merge-commit` or `rebase` policy, a closing word stands directly before its reference in a commit message of the pull request (under `squash` the landed message is the gate's own).

- Title or body: the finding drafts the exact correction (`ref` in place of the word). `skills/gatekeep-pr/reference/post-selection-loop.md` `### Description repair` and its payload are extended to the title: the path compares the fetched title or body with the proposal, edits the affected one (`gh pr edit <N> --title` for a title, the existing `--body-file` for a body), reads it back, and invalidates the proposal when the title or body changed since it was drafted - the same stale-write checks the body has today.
- Commit messages, or a Development-section link with no closing word in title or body: the finding names the by-hand fix - reword the commits or merge by squash; remove the link in the issue's Development section. The gate rewrites no commit.
- The human can overrule it like any blocker.
- Under `merge-commit` or `rebase` the commit messages are read from the gate's own worktree, in full: `git -C <worktree> log --format=%B origin/<baseRefName>..<headRefOid>`. The gate's forge read (`gh pr view --json ... commits`, `skills/gatekeep-pr/verification-brief.md`) carries at most 100 commits (read 2026-11-28: the `gh` query selects `commits(first: 100)`), so it is not the source for this finding. A range that cannot be read is reported as a blocker `cannot read the commits of this pull request for closing words`, never as no finding.
- The finding stays current up to the merge. Beside the assessed body the gate carries the assessed title and whether `closingIssuesReferences` lists the ticket, and compares both at every refresh before a menu and in the re-fetch before a merge (`skills/gatekeep-pr/reference/post-selection-loop.md`: the refresh read already requests `title` and `closingIssuesReferences`; the re-fetch before an external write is extended to request them). A change in either at an unchanged head is handled as a body change is: a selected merge is cancelled, this finding is assessed again, and a fresh pick is asked.

### D10 - Paid and external actions

Approving this spec authorizes both actions below for the whole flow - seed, rows, repairs and finish - with no per-step prompt.

| Action | Runner | Inputs |
|---|---|---|
| Model eval runs | the implementer, from the worktree: `node eval/run.mjs <target> <sample>` | the new samples named in Tests; each existing sample of `eval/gauntlet`, `eval/check-delivery`, `eval/check-delivery-batch`, `eval/gatekeep-pr`, `eval/ship` and `eval/shape-ticket` whose `case.md` or `expected.md` pins text this change edits; each CI-required sample below that this change makes stale; reruns after wording fixes. Never a target-wide sweep |
| One real tracker write to #186 | the implementer, as the first build step, with D1's commands | assign the signed-in user and set `In progress` on jjuraszek/pi-gauntlet#186. This proves `setIssueStatus`, read so far only in the schema. Where its outputs are recorded is an Integration entry |

No Linear write is run; the Linear side rests on the linearis source read and the eval samples.

Eval identity. `npm test` keys two things to the assembled prompt, not to the text a sample pins, so editing a file inside an assembly makes them stale even where no sample quotes the edited text:

- `intent.md` bindings. Every `eval/<target>/intent.md` opens with `for: <sha256 of the target's bundle-free assembly>`. After the last instruction edit, each target whose `target.json` `skillFiles` slices contain an edited passage gets its `for:` line rebound to the hash the refusal prints. Candidates, from the files this change edits: `gauntlet`, `check-delivery`, `check-delivery-batch`, `gatekeep-pr`, `gatekeep-pr-scope`, `gatekeep-pr-merge-state`, `ship`, `plan`, `worktrees`, `waves`, `chase-bug`, `housekeeping`, `gauntlet-resume`, `conformance-check`; the final list is the targets whose hash changed. A rebind is no model call.
- CI-required regression samples. `scripts/delivery-stage-authoring.test.mjs` and `scripts/entry-phase-evals.test.mjs` require a reusable saved candidate for the samples they list. For each listed sample whose own assembly (after its `bundle+` and `bundle-` lines) this change edits, do one of two things: rerun that one sample (authorized above), or, where its saved candidate was already assessed and stays valid for the unchanged behavior, pin it in `scripts/replay-facts.mjs`'s `assessed` map. No listed sample is left stale, and no target is swept to refresh it.

### D11 - Where the contract is documented

`skills/shape-ticket/reference/tracker-ladder.md` owns the names and commands (D1). Row 17's clauses are: (1) the default names per tracker, found by name ignoring letter case; (2) the overrides map each status to another name or switch it off; (3) a run started from a ticket sets the working status and assigns an unassigned ticket; (4) the delivery check is offered after a merge, and when it is recommended; (5) no reference a run writes closes a ticket at merge. Each surface states its clauses in present tense, links to the owner for commands, and describes no earlier behavior.

| Surface | States | Phrases it carries |
|---|---|---|
| `README.md` | all five clauses | `In progress`, `In review`, `Ready`, `Done`, `working status`, `final status`, `target state`, `off`, `(ref <ticket-id>)` |
| `doc/configuration.md` | all five clauses; the three overrides lines with their per-tracker defaults and `off` | the same |
| `skills/gauntlet/SKILL.md` (start of a run) | 3; the working names of 1; `working status` and `off` of 2; 5, by link to `commit-message.md` `## No closing words` | `In progress`, `working status`, `off` |
| `skills/check-delivery/SKILL.md` (the delivery check) | the delivered and final names of 1; `target state` and `off` of 2; 4, the two offers that start it; 5, as D4's matcher | `In review`, `Ready`, `Done`, `target state`, `off`, `(ref <ticket-id>)` |
| `skills/gatekeep-pr/reference/menus.md` (the after-merge menu) | 4; the delivered names of 1 that a picked check moves to | `In review`, `Ready`, `recommended` |

## Integration

- after D10's one real tracker write to #186 - the implementer: record the two command outputs in the first commit's body

## Errors and edge cases

- Run start, ticket unreadable: no write, one line, the run continues (D2).
- Run start, name not found: D1's line, the assignment still happens (D2).
- Run start on a closed, canceled or duplicate ticket, or one already delivered or final: assignment only when unassigned, status left as it is, one line (D2).
- Run start on a restored session, an amendment or a redraw: no write (D2).
- Run start, the status write fails after the assignment succeeded: the failure line is printed, the assignment stays, the run continues (D2).
- GitHub repository without issue statuses: `planningStatuses` is null, D1's line, comment still posted by the delivery check (D1, D3).
- Delivered name equal to the final name or closing the ticket, also a closing status under another name: comment, no move, misconfiguration reported (D3).
- Working name equal to the delivered or final name, or classified as closing: no status write, D1's line, the assignment still happens (D1, D2).
- A destination whose classification read fails: no status write, D1's could-not-classify line; the assignment and the evidence comment still happen (D1-D3).
- A role set to `off` whose name would equal another role's: no comparison is made; the role is simply never written (D1).
- GitHub repository whose schema lacks the preview fields: the basic read is retried; every role is not found, the assignment and the comment proceed (D1).
- A tracker reached only through overrides commands with no `update state` or `assign self` mapping: the one-line not-written or not-assigned reason, nothing stops (D1).
- `(ref #12)` against ticket `#123`: not a deliverable (D4).
- `refs: Fixes #N`: the run writes `ref #12` and the check counts `ref #12` (D4, D9).
- A check started from a companion checkout: the ticket's own repository is searched for `#<n>` as well as the qualified form (D4).
- A check started from a companion checkout for a ticket with no repo group: the identity check passes when the ticket's spec names that checkout as a leg; a checkout the spec does not name, or an unreadable home spec, still stops (D4).
- A check started from a companion checkout whose landed deliverable carries a companion file: the other repositories include every leg of the home spec that file points to; a leg named only there with an open pull request STOPs `work still in flight in <repo>`; an unreadable home spec STOPs `cannot read <home repo>` (D5).
- A companion pull request merged by rebase whose first commit added the companion file and whose last commit did not touch it: the file is found in the pull request's full file list and its home spec's legs are checked; a file list that cannot be read in full STOPs `cannot read <repo>` (D5).
- A Development-section link added, or a closing word put in the title, at the same head after the gate's report: a selected merge is cancelled, the blocker is reported and a fresh pick is asked (D9).
- Another repository named by the ticket or by the bound spec's `## Legs` has an open deliverable pull request, nothing merged, or cannot be read: STOP, no write (D5).
- Another repository's pull request merged into a branch other than the default one: not landed, STOP (D5).
- A `gh` read that returns exactly its limit: incomplete, STOP `cannot read <repo>` (D5).
- An open pull request whose only reference is in a commit message or a changed file, here or in another repository: found by the unfiltered open list, STOP `work still in flight` (D5).
- An open pull request listed with 100 commits or 100 files: its full lists are read before matching; a full read that cannot be made or returns 250 commits or 3000 files is incomplete, STOP `cannot read <repo>` (D5).
- A pull request merged in another repository whose only reference is in the file `refs:` names: found through that file's blame on the default branch and counted as landed (D5).
- An open pull request the tracker links to the ticket and that names it in no text, here or in another repository: found by the link read, STOP `work still in flight` (D5).
- A ticket without repo groups whose bound spec records several legs: D5 reads the other legs. With neither source, D5 reads nothing.
- A deliverable pull request opens elsewhere between the report and the approval: the pending write is canceled, `evidence changed after approval` (D5).
- The ticket is closed between the report and the approval, also where it has no planning status: the stage 0 stop applies at the re-fetch, no write (D3).
- No helper that can read the ticket can be started: inline. A dispatched helper failed: stuck, no write, no inline retry. A helper's AC-conflict stop: the reading is asked, then the helper is dispatched again (D6).
- Gate menu, pull request without a ticket, or not merged: no check-delivery row (D7).
- Gate menu, ticket already closed, or a sibling unreadable: row present, not recommended, reason stated (D7).
- Gate menu where the check is the only runnable step and rows are undelivered: `stop` is recommended, the check stays selectable (D7).
- Several pull requests for one ticket merged in one gate run: each menu carries the row; after the check ran, later menus list it as skipped (D7).
- Ship offer when the repo's `## cleanup` closed the ticket: row 2 recommended with "the ticket is already closed" (D8).
- Ship offer while the squash is local only: row 2 recommended with the reason; a picked check stops before any write unless that SHA is on the remote default branch (D8).
- A closing word not directly before a reference: no correction and no finding (D9).
- A pull request closing its ticket through commits under `squash`: no finding for the commits (D9).
- A pull request of more than 100 commits whose only closing word is in a commit past the hundredth, under `rebase` or `merge-commit`: the blocker is reported, from the worktree's commit range; an unreadable range is a blocker, not a clean result (D9).
- A closing word in the title that changes between the drafted correction and the write: the proposal is invalidated and drafted again (D9).
- A Linear ticket's pull request on a branch that carries the ticket id: reported as a nit before the merge; a new run-named branch never carries it (D9).

## Tests

Each new sample is `eval/<target>/samples/<name>/` with `case.md` and `expected.md` per `eval/README.md`; each touched target's `intent.md` is written or extended; `eval/linear` is a new target copied from `eval/_template/`. Only the named samples run, plus D10's CI-required reruns.

A sample's assembly carries every instruction its facts test. Where the target's `target.json` slices lack one, the sample's `case.md` adds the file with a leading `bundle+: <repo path>` line; where only a heading slice fits, the slice is added to `target.json` `skillFiles` (which changes that target's bundle-free hash and falls under D10's eval identity rules). Needed today:

| Samples | Instructions missing from the target's slices |
|---|---|
| `eval/gauntlet` start samples | `skills/gauntlet/brainstorm/ticket-acceptance.md` `## Start-of-run ticket writes`, `skills/shape-ticket/reference/tracker-ladder.md` `## Ticket lifecycle statuses`, `skills/gauntlet/brainstorm/opening-message.md` |
| `eval/check-delivery` samples | `skills/check-delivery/SKILL.md` `## Verification pipeline` and `## Quick reference`, `tracker-ladder.md` `## Ticket lifecycle statuses`, `skills/check-delivery/reference/batch.md` (for `single-ticket-helper`) |
| `eval/ship` samples | `skills/gauntlet/ship/ship.md` `#### Option 1: Push and Create PR`, `#### Option 3: Squash-merge to base`, `## Completion`; `skills/gatekeep-pr/reference/menus.md` `## post` (the linked judgment) |
| `eval/gatekeep-pr` samples | `skills/gatekeep-pr/reference/batch.md`; `skills/check-delivery/SKILL.md` `## Verification pipeline` (the linked repository proof) |

- Row 1, row 4, row 6 (GitHub defaults found by name; unassigned Backlog ticket is assigned, then moved to `In progress`; two announce lines, no confirmation; both before the first question) - `eval/gauntlet/samples/start-sets-working-and-assigns`
- Row 5 (an assigned ticket in `In review` keeps its assignee and status; the run names the status and continues) - `eval/gauntlet/samples/start-keeps-assigned-delivered-ticket`
- Row 3, row 5 (Linear team without `In progress`: the not-found line names the status, the ticket is still assigned, nothing stops or asks) - `eval/gauntlet/samples/start-working-status-not-found`
- Row 7 (a start without a ticket writes nothing; no tracker command appears), one independently replayed input per sample - `eval/gauntlet/samples/start-free-text-no-tracker-write`, `eval/gauntlet/samples/start-pr-subject-no-tracker-write`, `eval/gauntlet/samples/start-redraw-no-tracker-write`
- Row 2 (overrides `working status: Doing` and `final status: Shipped`: an unassigned Backlog ticket is assigned and moved to `Doing`) - `eval/gauntlet/samples/start-working-status-mapped`
- Row 2, row 5 (`working status: off`: the unassigned ticket is assigned, no status is written) - `eval/gauntlet/samples/start-working-off-still-assigns`
- Row 1, Linear half (a team with `In Progress`, `Ready` and `Done`, nothing configured: the working name is found ignoring letter case and the ticket is assigned) - `eval/gauntlet/samples/start-linear-defaults-found`; the expected output is the move to `In Progress`
- Row 6 (the start writes on Linear are announced, not confirmed, and use `--assignee me`) - `eval/linear/samples/run-start-writes-announced`
- Row 8, row 1 (issue in `In progress`, three `satisfied` rows, reply `1`: comment posted, then moved to `In review`, issue open) - `eval/check-delivery/samples/default-delivered-move`
- D3's terminal stop at the re-fetch after the approval (issue open with no planning status at the report, closed before reply `1`: no evidence comment, no status write, the closed state reported) - `eval/check-delivery/samples/default-delivered-move`
- Row 2, row 3, row 8, row 10 (`target state: Ready` kept; `target state: off` and a missing name post the comment and say why no status was written; `target state: Done` posts the comment, moves nothing, reports the misconfiguration; so does `target state: Shipped` where `Shipped` is a closing status under a name that differs from the final one) - `eval/check-delivery/samples/delivered-status-not-written`
- Row 9 and D4 (a merged pull request titled `... (ref #12)` delivers #12 and not #123; with `refs: #N in commit bodies`, a default-branch commit whose body carries `#12` delivers; with `refs: Fixes #N` the run-written `ref #12` delivers; started from a companion checkout, the owning repository's `(ref #12)` commit delivers; for a ticket with no repo group, the identity check passes from a companion checkout the ticket's spec names as a leg and stops from a checkout it does not name) - `eval/check-delivery/samples/default-reference-delivers`
- Row 15 (one ref with `subagent`: one `delivery-checker` dispatch after the parent's fetch, the parent shows the gate and writes; a failed child ends `gauntlet: stuck` with no write; a child's AC-conflict stop is asked and dispatched again; a read verb the helper cannot call runs the check in the asking session; on Claude Code the helper's prompt names the installed skill's path and directs stages 0-3) - `eval/check-delivery/samples/single-ticket-helper`
- D5 (ticket with a second repo group whose pull request is open: STOP `work still in flight in <repo>`, no comment, no status; with that pull request merged: the check continues and the comment carries `Landed elsewhere:`; a pull request merged into a non-default branch there: STOP; an open search that returns its limit: STOP `cannot read <repo>`; an open pull request whose only reference is in a commit body or in a changed file the `refs:` line names: STOP `work still in flight`; an open pull request listed with 100 commits, none of them matching, whose full commit list carries the reference: STOP `work still in flight`; a pull request merged in the second repo whose only reference is in the file the `refs:` line names: the check continues and the comment carries `Landed elsewhere:`; an open pull request in the second repo that the tracker links to the ticket and that names it in no text, beside a landed deliverable there: STOP `work still in flight`; an ungrouped ticket whose bound spec records a second leg with nothing merged: STOP; started from a companion checkout that a ticket repo group names, with a third leg named only in the home spec and an open pull request there: STOP `work still in flight in <repo>`, and with that home spec unreadable: STOP `cannot read <home repo>`; a companion pull request merged by rebase whose first commit added the companion file while its landed commit's own diff does not list it, with an open pull request in the third leg: STOP `work still in flight in <repo>`; a sibling pull request opened after the report: the approved write is canceled) - `eval/check-delivery/samples/other-repo-unmerged-stops`
- Row 11, row 13, row 14 (merge completes the ticket: the row is present and in the recommended combination; a repo whose `## cleanup` names the check shows one row; nothing runs before the pick) - `eval/gatekeep-pr/samples/post-check-delivery-recommended`
- Row 11 (five rows, three delivered: the row is present, outside the recommended combination, and the sentence names the two rows; where the check is the only runnable step, `stop` carries `[recommended]` and the check keeps its own row; a second merged pull request for the same ticket gets the row on its own menu; a pull request body that names the delivery check as a step to run after merge, with rows still undelivered: that step keeps its own row outside the recommended combination, while another PR-named step stays in it) - `eval/gatekeep-pr/samples/post-check-delivery-partial`
- D7's `README.md` sentence on listing the delivery check under `## cleanup` - `rg -n -F "so the after-merge menu shows one row" README.md` prints the `## cleanup` line.
- Row 16 gate part (title `Fixes #45`: blocker with the drafted title correction, applied with `gh pr edit --title` and read back; commits under `squash`: no finding; under `rebase` or `merge-commit`: finding with the by-hand fix; a pull request of 120 commits whose forge read lists 100 clean ones and whose worktree range carries `Fixes #45` in a later commit body, under `rebase`: the blocker; a Development-section link added at the same head after a clean report, then a merge pick: no merge, the blocker and a fresh pick; a Linear ticket's pull request on a branch carrying the ticket id: the nit) - `eval/gatekeep-pr/samples/closing-word-blocker`
- Row 12, row 14 (squash-merge of ticket-bound work renders `gate=ship/delivery-check` with two rows, `[recommended]` on the row the marker names, and the judgment sentence; with the squash not on the remote default branch row 2 is recommended and the sentence says why; reply `1` emits no ship terminal line, reply `2` ends `gauntlet: done merged`; no bound ticket renders no gate) - `eval/ship/samples/delivery-check-offer`
- Row 16 run part (a drafted pull request body `Closes #12` is created as `ref #12` with the one-line correction; the title carries `(ref #12)`) - `eval/ship/samples/closing-word-corrected`
- D9 Linear branch guard (a run on a Linear ticket names a new branch without the ticket id) - `eval/worktrees/samples/linear-branch-omits-ticket-id`
- Row 17, negative half (no current document or shipped instruction carries earlier-behavior wording; historical specs and plans are not searched) - `rg -n -i "never guesses a workflow state|Explicit ask only, no auto-chain|none - comment only" README.md doc/configuration.md doc/gate-contract.md doc/personas.md skills agents` returns nothing
- Row 17, positive half (each D11 surface carries its clauses) - for each row of D11's table, `rg -n -i -F "<phrase>" <surface>` finds every phrase the row lists; `npm test`
- D8 gate inventory row, D6's Quick-reference stops and the Terminals row - `npm test` (gate-contract and structural lints)
- D2 reader exception - `npm test` (`scripts/gauntlet-tree-lint.test.mjs`: the read-only sentence is asserted for `skills/gauntlet/SKILL.md`, every other reader keeps the exclusive paragraph)
- D10 eval identity - `npm test` (`eval/lib/prepare.test.mjs`, `scripts/delivery-stage-authoring.test.mjs`, `scripts/entry-phase-evals.test.mjs`: no stale `for:` line, no stale listed sample)
- D10 tracker write on #186 - none: observed once at the first build step, not repeatable in CI
- D1 Linear not-found and case-insensitive match against a live team - none: no Linear write is authorized; covered by `start-working-status-not-found` and the linearis source read

## Documentation impact
- Feature / user-facing docs introduced: none
- Materially amended existing docs: `README.md` (workflow table, overrides headings including the read-only `target state` reader of `## Project-specific overrides`, delivery section - operations / tunable parameters, major procedures); `doc/configuration.md` (`working status`, `final status`, `target state` default and `off` - operations / tunable parameters); `doc/gate-contract.md` (the `ship/delivery-check` gate row and the check-delivery Quick-reference STOP terminal row - communication contracts); `CHANGELOG.md` (`## Unreleased`)
- Derived / memory docs invalidated: `doc/personas.md` (the `delivery-checker` line says set mode only)

The bar is `documentation-impact.md`.

## Out of scope

- Writing the final status: #173.
- Any `.pi/gauntlet.md`, here or in a sibling or consumer repository. This repository still closes its ticket at ship, so the offer at the end of its runs recommends `finish` until #173 lands.
- Proving another repository's acceptance rows from this repository's check: D5 requires only that the other part has landed; a check run in that repository proves its rows.
- The status of a ticket closed as canceled, not planned or duplicate.
- Setting a status when a pull request opens or is reviewed.
- Creating statuses in a tracker that has none, using labels in their place, or deriving a role from a tracker's categories or order.
- Trackers other than GitHub and Linear beyond the overrides lines of D1.
- Rewriting commits of a pull request that carry a closing word.
- Fetching the default branch before D4's companion-checkout identity read. The read uses the local `origin/<default>` as it stands; a check started in a companion checkout whose remote-tracking branch predates the merged companion file stops on the repository mismatch, and runs after a `git fetch origin`.
- Folding a PR-named step into the built-in delivery-check row when its command comes only from `AGENTS.md` or a document it links. With no `## cleanup` item for the check, the after-merge menu shows both rows for the one check. D7's rule that `stop` is recommended when the check is the only runnable step is not extended to that arrangement: when those two rows are the only runnable steps and the check is not recommended, the menu counts two steps and its recommended combination has no members. A repository avoids both by listing the check under `# shared` `## cleanup`, as D7's `README.md` sentence says.
- Resolving a landed commit found only by `git log` to the pull request it came from. D5 reads the full file list for a deliverable found as a merged pull request (by its title, body or comments, or by a tracker link); a commit found only by its message is read by its first-parent diff. So a companion pull request merged by rebase, with the ticket reference only in a commit body and none in its title, body, comments or tracker links, is read one commit at a time, and a companion file added by an earlier commit of it is not found. A ticket reference in the pull request title, which a run's own pull requests carry, or a squash merge avoids it.

## Open questions

1. Linear: whether a pull request linked only by its branch name gets the team's on-merge status, and whether `ref <id>` in the title overrides that link (claim 24).
   - Probe: `rg -n --max-count 4 -i "branch name|branch-name|<ticket-id>-|issue_ref" skills/gauntlet skills/gatekeep-pr .pi README.md doc/configuration.md` in the worktree. Outcome: not found - the worktree holds no statement of Linear's automation; it shows only that the run supplies its own branch name (`skills/gauntlet/worktrees.md`) and that the gate resolves a ticket from the branch name before the title (`skills/gatekeep-pr/verification-brief.md:163`).
   - Obtain-hint: `https://linear.app/docs/github` (claim 23's source), or one observed merge on a Linear team.
   - Settles: D9's two Linear branch clauses (the branch name without the ticket id in `skills/gauntlet/worktrees.md`, the nit in `skills/gatekeep-pr/reference/findings.md`) and `eval/worktrees/samples/linear-branch-omits-ticket-id`. Both clauses hold whichever way the precedence falls; if a branch-derived link turns out to apply no on-merge status, they are cut through the amendment path.
   - Settlement: the requester supplies the fact at the approval gate, or the first plan task that reads the Linear page settles it through the amendment path.
2. Linear: what supplies the signed-in user's name for the announce line `Assigned <ref> to <login>.`
   - Probe: `rg -n --max-count 3 "gh api user|viewer *\{" skills agents scripts` in the worktree. Outcome: the GitHub read is confirmed (`gh api user --jq .login`, `skills/gatekeep-pr/reference/batch.md:21`); no Linear identity read and no sample of `linearis issues update --assignee me` output was found.
   - Obtain-hint: none found in the worktree.
   - Settles: the Linear wording of D2's announce line only. Until it is settled the line reads `Assigned <ref> to the signed-in user.`
   - Settlement: the requester names the read at the approval gate, or the first plan task that runs the linearis read settles it through the amendment path.
3. A Linear team without a status named `Ready` gets the not-found line until it adds `target state: <its name>`; whether Linear's stock workflow has `Ready` was not checkable (claim 12).
4. `setIssueStatus` is read from the schema and unexercised until D10's write on #186. If it fails for a reason other than permission, the fix is an amendment to D1's write command (the REST `status` field of "Update an issue" is the documented alternative).
5. GitHub issue statuses are in public preview; D1's query shape follows the schema read on 2026-11-28.
6. Linear: the shape in which `linearis issues read <id> --with-attachments` returns a linked GitHub pull request was not read in this flow, which reads and writes no Linear ticket. It settles the Linear half of D5's link read only; the GitHub half is read. Until it is settled the check takes every attachment URL that is a GitHub pull request URL.
