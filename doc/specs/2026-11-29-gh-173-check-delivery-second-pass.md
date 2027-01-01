# Check-delivery second pass: Integration entries, environment proof and the final status

> **Superseded by:** [doc/specs/2027-01-01-shape-ticket-github-status.md](./2027-01-01-shape-ticket-github-status.md) - D1 - Which pass runs; D3 - Environments, production and the proof

**Goal:** `/skill:check-delivery <ticket>` takes a ticket through two passes, one status step each. The first pass stays what it is today: it proves the acceptance rows and moves the ticket from working to delivered. A second pass, entered when the ticket already holds a delivery record for the shipped commit and its delivered status, proves the rows again, settles every `Integration` entry against the environments the repo's overrides name, offers the steps the repo's documents name, and on the human's pick moves the ticket to its final status with a closing comment. A repo names one line, `production`, to get the automatic proof and a second pass offered from the first pass's prompt.
**Amend-grant:** every later spec amendment in this flow (corrected facts, paths, verification lines, and scope, acceptance-criteria, or public-contract edits alike) applies without asking; only a redraw (changed problem statement, component added, removed, or re-bounded) still stops for you, and the grant never stands in for a spec approval.
**Engine:** loop
**Ticket:** #173
**Predecessor:** doc/specs/2026-11-28-gh-186-default-ticket-lifecycle.md, the clauses "The check writes no final status" and "Already recorded means ..." of `### D3 - The delivered move`, for a ticket's second pass; doc/specs/2026-11-25-gh-172-acceptance-criteria-integration-section.md, the clause "none is executed and none changes the outcome" of `### D6 - the delivery check (last layer)`, for a ticket's second pass

## Problem

pi-gauntlet's delivery check (`check-delivery`) runs on named tickets after their work merges. It proves the work reached the default branch and, where configured, a delivery target, gives each acceptance row a verdict, and on approval posts one evidence comment and moves the ticket to its delivered status. Ticket #173 names five things that stay open after that:

1. `Integration` entries are listed under "not checked" and never checked. #172 closed on 2026-11-26 with two entries that no comment shows as done.
2. An entry that needs a running environment, or a step someone must run, is nobody's job once the change is live. The check knows one delivery target and runs nothing for an entry.
3. A repeat run for the same shipped commit reports "already recorded" and stops, so a row it could not prove and an entry that had to wait for a deploy are never looked at again.
4. On a closed ticket the check stops before checking anything; in a repo that closes tickets at merge it never checks.
5. The check cannot finish a ticket: it never writes the final status.

Root cause: the check was built to stop at "delivered" and leave the rest to a human. The requester called that "fiction in AI world" (ticket Context, 2026-11-28) and set the rule this spec implements: "working -> delivered is first check-delivery and delivered -> final is seond check-delivery. no bypass".

### Request (verbatim, 2026-11-29)

> #173 just make sure to understand that this is extnsion of check delivery. it requires definition of env which target one for a change. it should support still many ticket at once. it always move one step at a time to in-progress -> ready -> done (so always 2 times per ticket). integration part has to checked or proven to wrap up ticket to its end state. it should work for github and linear ticket system out of the box with one required piece which is desired env where actual behaviour can be observed or the changes might be executed. first pass of check-delivery shouldn't regress. second pass should be pretty much isolated if possible

### Decisions recorded during the design discussion

- `Framing: pivoted to entries, steps, environment proof and final move in the second pass only - the first pass keeps its stage 0 stops, gate and write unchanged, and the second pass is the run on a ticket that already holds a delivery record and its delivered status.` Requester's reply to the framing question: "B, just make sure second pass is offered if change is already on destination env, so there is no explicit second run". The ticket rows that describe entry handling in the first run, and the row that replaces the closed-ticket stop, are recorded as deviations (AC 2, 5, 7, 9, 15, 30, 34).
- No production named (AC 26, kept in scope). Requester: "A, but assume it has been delivered. only if it requires some test in some env ask user to confirm that <list> has been manually checked/delivered". Reading: with no production named the second pass assumes the change is delivered, runs no production proof and says so. It asks no "is it live" question, and the pick of the final-status row authorizes the move without attesting that the change is live. The one thing it asks the human to confirm is a list: the due entries that need a test or check on an environment and that the run could not make itself (D6). Where AC 26 and AC 27 word that pick as the human's confirmation that the change is live, this reply governs (D7).
- Final move after a confirmation or a picked step (AC 25, kept in scope as written). Requester: "A". A second pass in which an entry became `done` by a picked step or the human's statement ends without the final move; the next call offers it. "always 2 times per ticket" is the minimum - two status moves, one per pass - not a cap on calls.
- Delivered move on the menu (AC 16, 17 and 19, kept in scope as written). Question put after the council pass: three in-scope rows each carry a clause about a delivered move on the menu, which after the pivot exists only in the second pass, where the ticket already holds its delivered status; options were `A) in-scope - the rows stay as written; Design says their move clause applies only where a menu carries that move, and the second-pass menu never does, so row 1 combines the steps and the comment, and the two-row prompt posts the comment only`, `B) deviates: the delivered-move clause of the three rows is dropped`, `C) deferred`, `D) repair the ticket`. Requester: "A". The reading is the Design clause in D6.
- "in-progress -> ready -> done" names roles, not statuses: `Ready` is Linear's delivered default and GitHub's is `In review` (`skills/shape-ticket/reference/tracker-ladder.md`, role table).
- "one required piece which is desired env": the `production` line is the one line a repo adds; other environments (AC 10) are optional.
- Approach chosen: the existing `delivery-checker` helper verifies both passes; every second-pass rule lives in one new reference file. Rejected: a second helper persona (new machinery the existing persona expresses), and a second pass that trusts the first pass's row verdicts (rows would never be re-proven, against AC 7).
- One spec: the requester merged the three-ticket split back on 2026-11-27 ("is it not one signle functionality?").

### Checked claims (worktree at 650d4d99, Release 9.2.0)

| Claim | Lookup | Result |
|---|---|---|
| The check stops on a final or closed ticket | `skills/check-delivery/SKILL.md:145`, Quick reference row "Ticket already in a terminal/done state" | Held |
| Entries are listed, never checked | `skills/check-delivery/SKILL.md:151-153`; `skills/shape-ticket/reference/ac-classes.md:5` ("never judged and never blocking") | Held |
| A repeat run for the same shipped SHA stops as "already recorded" | `skills/check-delivery/SKILL.md:172`, `## Idempotency and concurrency`; `agents/delivery-checker.md:18`; `skills/check-delivery/reference/batch.md:84, 93` | Held |
| The check writes the delivered status only | `skills/check-delivery/SKILL.md:52, 463, 470`; `tracker-ladder.md:39` ("neither writes final") | Held |
| One `delivery target`, no environment or production key | `## delivery` slot table, `skills/check-delivery/SKILL.md:417-429`; `README.md:561-582` | Held |
| Set mode keeps helpers read-only; the asking session gates and writes one ticket at a time | `agents/delivery-checker.md`; `skills/check-delivery/reference/batch.md` `## Turns`, `### Approval reread` | Held |
| The pull-request gate counts a command only when a document names it for the action in the same sentence, list item or table row, exactly one distinct string | `skills/gatekeep-pr/reference/findings.md:100` `## PR-named steps` | Held |
| The helper may run commands and may not fetch, edit, build, comment or change status | `agents/delivery-checker.md` (tools `read, grep, find, ls, bash, plan_tracker`) | Held |
| Delivery-check settlement outcomes are a closed list | `extensions/lib/telemetry-leg.ts:37` `"check-delivery": "delivered\|manual\|declined\|already recorded\|skipped\|failed - .+"` | Held |
| This repository closes tickets at ship and has no `# check-delivery` block | `.pi/gauntlet.md:13, 16` | Held |
| File sizes | `skills/check-delivery/SKILL.md` 493 lines / 40,455 bytes; `reference/batch.md` 115 lines; `agents/delivery-checker.md` 20 lines; extraction rule at 500 lines (`skills/forge-skill/SKILL.md:85`); CI limit 50,000 bytes | Held |
| GitHub exposes whether a comment author can write | `gh api repos/jjuraszek/pi-gauntlet/collaborators/jjuraszek/permission` returned `{"permission":"admin","role_name":"admin"}`; GitHub REST docs: `permission` is `admin`, `write`, `read` or `none`, with `maintain` mapped to `write` | Held |
| #186 is open (ticket Context) | `gh issue view 186`: CLOSED 2026-11-29T14:43:59Z; PR #187 merged; `9a28a4b0` under `650d4d99 Release 9.2.0` | Corrected: shipped; the design builds on the working, delivered and final roles |
| Linear end to end | `linearis` is on PATH; no signed-in read, status lookup or write was run | Not checked: the design relies on the lifecycle reference's Linear commands as written |
| How Linear shows that a comment's author can write to the workspace | installed `linearis` 2026.8.0: `CommentFields` carries `user { id displayName }`; `linearis users usage` lists `list --active`; `UserFields` is `id name email active`. Linear docs "Members and roles": guests "take the same actions as Members within those teams"; suspended users "lose all access immediately" | Held from the CLI's own text and Linear's docs; not run signed in (Open questions 1) |
| GitHub shows which closed status is the completed one | `gh api graphql` introspection: `PlanningStatusCategory` has `key`, `name`, `state`, `stateReason`; read of this repo's statuses | Held: `Done` is `CLOSED` / `COMPLETED`, `Not planned` is `CLOSED` / `NOT_PLANNED`, `Duplicate` is `CLOSED` / `DUPLICATE` |
| An environment proof command | this repo names no environment | Not checked: no proof command could be run |
| Helper dispatch | contract read in `reference/batch.md:30-55`; not run | Not checked |

Implicit dependencies: `gh` - found (live reads); `linearis` - found on PATH, auth not checked; `eval/run.mjs` and the two delivery-check eval targets - found, no model call run; the spec index - found.

Reporter notes on the ticket (seven comments, 2026-11-21 to 2026-11-28) hold text displaced by earlier repairs: a separate `wrap-ticket` skill, follow-up filing, ticket-sourced commands, one-run closing. The current body withdraws each; none is carried as a requirement.

## Acceptance criteria

Ticket #173, Acceptance Criteria, rows verbatim:

The ticket groups its rows in parts that later rows cite: Part 1 is AC 1-9, Part 2 is AC 10-22, Part 3 is AC 23-31, "This repository" is AC 32, "All parts" is AC 33-34.

- [ ] A ticket that is not in its final status, has no `Integration` entry and has no row sorted out of its acceptance list gets, on a run with no earlier delivery record, exactly what it gets before the change: the same stops with the same reasons and no write, the same row verdicts, the same two-row prompt (`1. approve the write`, `2. decline`) under the same first line, the same evidence comment, the same move to the delivered status (the comment alone where the repo has none) and the same closing lines; the one addition comes from part 3: its offer of a second run where its condition holds, and otherwise closing lines that say what a later run needs. Given a repo whose delivered status is `Ready` and whose overrides name no production, and such a ticket with three `satisfied` rows, the reply `1` posts the evidence comment and moves the ticket to `Ready`.
  in-scope
- [ ] A run has two steps in a fixed order: it gives every acceptance row its verdict first and handles entries second. The second step - settling an entry, checking one on a running environment, offering a step - starts only when every acceptance row's verdict is `satisfied` or `not externally observable`; a row with any other verdict - `unverified: no delivery target`, `elsewhere: <repo>`, `allowed gap` or `proposed descope` - holds it back. Given a ticket with one row `unverified: no delivery target` and the entries "CI is green on the merge commit" and "before the production deploy, the new mail key is set in production", the second with a named command: the report and the evidence comment show both entries in their source's words as not checked, with the reason that this row is not proven; neither entry gets an outcome, nothing is run or offered for either, and the prompt and the write on offer are today's.
  deviates: the two-step order holds inside the second pass only; a first pass handles no entry whatever the row verdicts (framing reply, 2026-11-29)
- [ ] When the second step runs, the report and the evidence comment show every `Integration` entry of the ticket and every row the delivery check sorts out of the acceptance list in its source's words with one outcome, `done` or `open`, and what was read or run to establish it; an `open` entry carries its reason. No entry is shown as "not checked".
  in-scope
- [ ] An entry that a read of the repository, the tracker or a pipeline settles is settled without a question: the entry "CI is green on the merge commit" is `done` with the run named when that run succeeded and `open` with the run named when it failed. An entry that no such read, no check or step of part 2 and no delivery record settles - "the operator runs the cutover" with nothing on record and no named command - is `open` with the reason that nothing shows it.
  in-scope
- [ ] An `open` entry never ends the run as a failed delivery, changes no acceptance row's verdict and withholds neither the evidence comment nor the move to the delivered status. Given a repo whose delivered status is `Ready`, three `satisfied` rows and one `open` entry with no step on offer, the human's pick of row 1 of part 2's menu posts the evidence comment with the entry's outcome in it and moves the ticket to `Ready`.
  deviates: the move to the delivered status comes from the first pass's two-row prompt, not from a menu; the menu exists only in the second pass (framing reply, 2026-11-29)
- [ ] Any `unexplained gap` or failed stage ends the run as it does today, with no delivery comment and no status move; the entries are shown as not checked.
  in-scope
- [ ] A later run gives every acceptance row a fresh verdict and, under the same condition as a first run, handles every entry again: the latest delivery record on the ticket never stops a row or an entry from being checked again, and only supplies the outcome of an entry that no fresh read or check can settle (part 2). Given a row that was `satisfied` on the first run and is `unverified: no delivery target` on the second, the second run shows the entries as not checked. Given a first run that left "CI is green on the merge commit" `open` and posted its evidence comment, and that pipeline run since repeated and green, the second run shows the entry `done` and offers a new evidence comment; no earlier comment is edited.
  deviates: the run that left an entry `open` is an earlier second pass, never the first pass; a first pass handles no entry (framing reply, 2026-11-29)
- [ ] No gate offers an evidence comment when one for the same shipped commit, row verdicts and entry outcomes is already on the ticket; that comment then supports a status move on its own. A later run that changes nothing reports "already recorded" and still offers what is left: each step on offer, a human's statement on an `open` entry, and each status move the ticket qualifies for and has not had. There are two exceptions: a pick that runs a step posts a comment with that step's result even when no outcome changed, and the move to the final status always posts its own comment (part 3).
  in-scope
- [ ] A ticket already in its final status takes precedence over parts 2 and 3. The delivery check runs both steps under the same condition and shows the verdicts and outcomes instead of stopping, but settles entries from reads only: it makes no check on an environment, offers no step, takes no human's statement, offers no status move and never reopens the ticket. An entry that only a check or a step could settle is `open` with the reason that the ticket is already in its final status. The gate is two rows - post the evidence comment, decline - and is shown only when the ticket has no delivery record or the run shows something the latest record does not; otherwise the run only reports. Given a closed ticket with one row `unverified: no delivery target`, its entries are shown as not checked.
  deviates: a ticket in its final status, closed, completed or canceled keeps today's stop with no check and no write (framing reply, 2026-11-29: "a closed ticket keeps today's stop")
- [ ] The overrides file lets a repo name, for each environment, a proof that shows whether that environment runs a given commit, say which environment today's `delivery target` is, and say which environment is production. A repo can name its default branch as production; the shipped commit's landing on that branch is then the proof. The documentation's worked example shows a repo with a staging and a production environment and a repo whose production is its default branch. A repo whose overrides carry only today's single `delivery target` gets the same stage results and acceptance-row verdicts as before the change and has no production named, and an entry that names an environment stays `open` there with the reason that the environment has no proof.
  in-scope
- [ ] An entry that names an environment is checked, or its step offered, against that environment only, and only on what that environment's proof shows about the shipped commit (the newest commit that landed the ticket's work on the default branch). A proof has three results: the environment runs the shipped commit or a later one that contains it, it runs a commit that does not contain it, or the proof could not tell. An entry due after a deploy is checked, or its step offered, only on the first result; an entry due before a deploy only on the second. Given the entries "before the production deploy, the new mail key is set in production" and "after the production deploy, the order backfill runs in production": a run with production on an older commit offers the first and shows the second `open`, waiting for the deploy; a run with production on the shipped commit offers the second. On the third result nothing is read from or run against that environment, and the entry is `open` with that reason.
  in-scope
- [ ] Once its deploy has happened, a before-deploy entry is `open` with the reason that its deploy already happened, it gets no row, and a read made now does not establish it: "the staging queue is empty before the deploy" is `open` unless a record from before the deploy shows it. An entry that sets no deploy timing - "the operator runs the cutover" - is due as soon as the second step runs. An entry that names a deploy without saying which environment, or whether it comes before or after, is `open`, gets no row and is listed with that reason. An entry that needs a running environment and names none uses the delivery target when the repo configures exactly one, and is `open` with that reason otherwise.
  in-scope
- [ ] A check on a running environment and a step that changes a repository, a tracker or an environment run only a command the repo's documents on the default branch name for it - the overrides file, `AGENTS.md` or a document `AGENTS.md` links directly - and only when they name exactly one. Text from the ticket or its comments is never run. An entry with no named command, with two or more, or with a command the session lacks the access to run is `open` and listed with that reason.
  in-scope
- [ ] A command those documents name as a check - one that reads and changes nothing - runs without a pick once its entry is due. A command they name as a step runs only on the human's pick of its menu row.
  in-scope
- [ ] When the ticket is not in its final status and at least one entry is `open` after the reads, the checks and the latest delivery record, the confirmation gate is one numbered menu in the shape of the pull-request gate's menu of after-merge steps (`## post` in `skills/gatekeep-pr/reference/menus.md`): one sentence that says what is recommended and why, row 1 tagged `[recommended]`, one row per single action below it, and a last row that runs nothing. The single actions are each step on offer, posting the evidence comment when none for the same outcomes is on the ticket, and moving the ticket to the delivered status when the repo has one and the ticket does not have it. Each step row shows the exact command, the environment it targets - production like any other - and the document that names it. A step that cannot run now is listed under the rows, unnumbered, with its reason and what must happen before the next run. When no action is on offer the menu is that last row alone. The first line keeps the gate's name, `gauntlet: gate=check-delivery/confirmation-gate`, and gains `recommended=1`.
  deviates: the menu is shown only in the second pass, where the ticket already holds its delivered status, so it never carries the move to the delivered status (framing reply, 2026-11-29)
- [ ] Row 1 combines every single action the menu carries: every step on offer, the evidence comment and the move.
  in-scope
- [ ] The human answers the menu with one number or several separated by commas. The picks run in the order steps, evidence comment, ticket move; each result is printed as it lands, and the run ends without a second menu. A pick that runs a step always posts the evidence comment, with that result in it. A pick of the move alone also posts the evidence comment when none for the same outcomes is on the ticket, so the ticket is never moved without one.
  in-scope
- [ ] A check or a step settles its entry as `done` only when its output, or the output of a check made after the step, shows what the entry asks; a failed command, or one after which nothing shows it, leaves the entry `open` with the reason and the output shown. Neither ends the run as a failed delivery.
  in-scope
- [ ] At the menu the human can state that a named `open` entry was done; the entry is then shown and recorded as `done` with the label `human confirmation`. While another entry is still `open` the menu is presented again without it; once none is, the gate is today's two-row prompt, whose approval posts the evidence comment and makes the move to the delivered status. The run asks no separate question per entry.
  in-scope
- [ ] On a later run a fresh read or check decides every entry it can settle, and the report shows the latest delivery record's outcome beside it when the two differ. An entry no fresh read or check can settle keeps the latest record's outcome - a step that was run, a human confirmation - shown with that record's date and how it was established. An entry a record shows `done` by a step that was run is not offered again, and no step runs a second time without a new pick.
  in-scope
- [ ] An earlier comment counts as a delivery record only when its author can write to the repository or workspace that holds the ticket. Given an `open` entry and a comment in the record's format, from an account without that access, saying the entry was done, the entry stays `open` and the report names the ignored comment.
  in-scope
- [ ] A ticket that is not in its final status and whose entries are all `done` gets no menu: its prompt is today's two rows, or part 3's prompt where the final status or a second run is on offer.
  in-scope
- [ ] The final status is the one #186 reads from the tracker - `Done` in Linear, `Done` on GitHub, which closes the issue as completed - or the one the repo's overrides name. In a repo whose overrides switch the final status off, or whose tracker has none, no prompt or menu carries a final status.
  in-scope
- [ ] The final status is never on offer in the run that first records a ticket's delivery. It is on offer only on a later run, when the ticket already carries a delivery record from an earlier run for the same shipped commit and, where the repo has a delivered status, is in that status; the run reads both again just before the final write. A ticket that carries the record and lacks the delivered status is offered that move, not the final one. So a ticket reaches its final status through at least two runs, each with its own comment, and never moves from the working status to the final one in one run.
  in-scope
- [ ] On such a later run the final status is on offer only when the ticket is not in it yet, every acceptance row's verdict is `satisfied` or `not externally observable`, every entry - each item of the ticket's `Integration` section and each row the delivery check sorts out of the acceptance list - is `done` in the run's report, no entry became `done` in this run by a picked step or a human's statement, and production runs the shipped commit: the proof of the environment the overrides name as production shows the shipped commit or a later one that contains it. A ticket with no entry qualifies on its rows and that proof.
  in-scope
- [ ] In a repo whose overrides name no production, the run cannot check that and asks instead. The sentence above the prompt says that no production is defined and sums up what the ticket delivered - the shipped commit, the pull requests that landed it and the row verdicts - and the human's pick of the final-status row is their confirmation that the change is live; the comment records it with the label `human confirmation`.
  in-scope
- [ ] When the final status is on offer, the confirmation prompt carries it as row 1, tagged `[recommended]`: it posts a closing comment and then moves the ticket to its final status. The closing comment is posted on every final move, also when an evidence comment for the same verdicts and outcomes is already on the ticket; it names the shipped commit, what showed that production runs it - the proof's result or the human's confirmation - the row verdicts and the entry outcomes. The closing comment counts as a delivery record. The sentence above the prompt says that every row is proven and every entry is `done` and, where the overrides name production, what its proof showed; where they name none, the sentence of the row above takes that place, and nothing says that production runs the change before the human's pick. The prompt has two rows: the final move, and decline. The first line keeps the gate's name, `gauntlet: gate=check-delivery/confirmation-gate`, and gains `recommended=1`. Given a repo whose delivered status is `Ready`, whose final status is `Done` and whose production is its default branch, and a ticket in `Ready` with a delivery record, three `satisfied` rows and no entries: the prompt has two rows, `Done` and decline, and the reply `1` posts the closing comment and moves the ticket to `Done`. Part 2's menu never carries the final status.
  in-scope
- [ ] The move to the final status happens only on the human's pick of that row, and only if a read of the ticket just before the write still shows the same rows and entries.
  in-scope
- [ ] When any acceptance row has another verdict - `unverified: no delivery target`, `elsewhere: <repo>`, `allowed gap` or `proposed descope` - any entry is `open` or not checked, production runs a commit that does not contain the shipped one, or its proof could not tell, no row of the prompt writes the final status: the furthest move is the delivered status. The report and the evidence comment name each such row and entry with its reason, and what the production proof showed.
  in-scope
- [ ] A first run offers the second one right away when it could end in the final status: production already runs the shipped commit, every acceptance row's verdict is `satisfied` or `not externally observable`, no entry is `open`, and no entry became `done` in this run by a picked step or a human's statement - after one of those the closing lines say that another run decides the final move. Row 1 of its prompt, tagged `[recommended]`, then posts the evidence comment, makes the move to the delivered status and starts the second run on the same ticket; the write alone stays as its own row. The second run gives fresh verdicts and outcomes and shows its own prompt. Given this repository once its overrides name the default branch as production, and a ticket in `In progress` with three `satisfied` rows and no entries: the reply `1` posts the evidence comment and moves the issue to `In review`, the second run's prompt offers `Done`, and a second `1` posts the closing comment and closes the issue as `Done`. The first run makes no such offer in a repo whose overrides name no production, or while production does not run the shipped commit yet; its closing lines then say what a later run needs.
  deviates: the first pass settles no entry, so its offer rests on proven rows and production's proof alone; the second pass it starts settles the entries and decides the final move (framing reply, 2026-11-29: "make sure second pass is offered if change is already on destination env")
- [ ] The delivered status still cannot be a final one: a repo whose overrides name a final status there gets the evidence comment, no move and the misconfiguration reported, as today.
  in-scope
- [ ] This repository's overrides file names its default branch as production and no longer closes a ticket when its work ships: the `close ticket` cleanup line and the sentence about its order are gone, and the release step stays.
  in-scope
- [ ] Given two or more ticket refs, each ticket gets the same verdicts, entry outcomes, prompt or menu, picks and status moves as when it is checked alone, and one ticket's picks, with a second run started from its first run's prompt, finish before the next ticket's prompt or menu is shown.
  in-scope
- [ ] The shipped skills, agent personas, `README.md` and `doc/` pages that describe the delivery check say that entries are handled once every acceptance row is `satisfied` or `not externally observable` and are otherwise shown as not checked with the reason, that a check or a step on an environment runs only through a command the repo's documents name, that a later run checks rows and entries again and posts no second comment when nothing changed, except for a picked step's result and the closing comment of a final move, that a ticket in its final status is checked and never moved, that the final status is written only on a later run than the one that first recorded the delivery, only when production runs the shipped commit or, where the repo names no production, the human confirms that it does, and only on the human's pick, and how a repo names its production. None of them says that the delivery check runs nothing for an entry, makes no check on an environment for an entry, or never writes a final status. The shared definition of an entry (`skills/shape-ticket/reference/ac-classes.md`) no longer says an entry is never judged and still says it never blocks. The pages that say today that implementation, the review after it, the pull request offer and the pull-request gate neither judge, run nor block on an entry, and that the pull-request gate takes a step's command only from the repo's documents, still say it.
  deviates: the pages say a ticket in its final status is stopped and never moved, not "checked and never moved", and that entries are handled in the second pass once every row is proven (framing reply, 2026-11-29)

## Legs

### Leg: jjuraszek/pi-gauntlet
branch: gh-173-check-delivery-second-pass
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
design: owns every path named in Design D11 under `skills/check-delivery/`, `skills/shape-ticket/reference/`, `agents/`, `extensions/`, `bin/`, `eval/check-delivery/`, `eval/check-delivery-batch/`, `doc/`, `scripts/`, `README.md`, `CHANGELOG.md` and `.pi/gauntlet.md`.

## Design

Terms. **Shipped commit**: the SHA stage 1 resolves. **Delivery record**: a tracker comment whose first line is `Delivered: <sha>` and whose author may write (D2). **Proven row**: verdict `satisfied` or `not externally observable`. **Entry**: each item of the ticket's `Integration` section and each row stage 0 sorts out of the acceptance list. **Asking session**: the session the human talks to; it owns every prompt, step and write. **Helper**: the read-only `delivery-checker` agent, or the asking session itself where no helper can be used.

### D1 - Which pass runs

Stage 0 keeps its order: terminal stop, AC extraction and sorting, AC-conflict pause, body-only descope repair. After stage 1 resolves the shipped commit, one table replaces the "already recorded" rule:

| Ticket at stage 0 | Run |
|---|---|
| In its final status, closed, completed or canceled | Today's stop: report the terminal state, no check, no write. |
| No trusted delivery record (D2) for the shipped commit | First pass (D4). An unverified marker (D2) keeps today's marker behavior there. |
| A trusted record for the shipped commit; the delivered status is enabled, found on the tracker, a valid destination and not reached | First pass's status-only repair, as today. No entry is handled and no final status is offered. |
| A trusted record for the shipped commit; the delivered status is reached, or switched off (`target state: off`) | Second pass (D5-D8). |
| A trusted record for the shipped commit; the delivered status is enabled and is not found on the tracker, could not be read (the GitHub basic-read fallback included), or is a refused or unclassified destination | Report "already recorded" and name the missing, unreadable or misconfigured destination; no second pass, no entry handled, no final status offered. |

A newer shipped commit has no record yet, so it starts at the first pass again, as today. The body-only descope repair keeps precedence over the second pass.

The helper decides the pass from the ticket and reports it as `pass: first | second` in its handoff. No task field selects it.

### D2 - Delivery records and who may write one

A comment whose first line is `Delivered: <sha>` is a delivery record only when its author can write, now, to the repository or workspace that holds the ticket. Such a record is **trusted**. This applies to both passes.

- GitHub: `gh api repos/<owner>/<repo>/collaborators/<login>/permission --jq .permission`, one lookup per distinct author of a `Delivered:` comment. `admin` or `write`: the author can write. `read` or `none`, or a not-found reply that says the login is not a user: the comment is ignored and named. Any other outcome - an authorization or transport failure, or a not-found reply that does not say so - establishes nothing either way: the run stops with `cannot read <repo>: <reason>` and no write.
- Linear: the ticket is read with its comments (`linearis issues read <id> --with-comments`); a comment's author is its `user.id`. Linear has no read-only role: a guest takes the same actions as a member in the teams it can access, and a suspended user loses all access (Linear docs, "Members and roles"). The author can write when that ID is in `linearis users list --active`, read page by page until a short page. A record by another active author is trusted, so being the signed-in user is not the test. A comment that carries no `user`, or whose author is not in that list, is ignored and named. When the users read fails, the run reports `cannot read <workspace>: <reason>` and stops with no write. Known limit: an active guest removed from the ticket's team since the comment still counts as able to write; the installed `linearis` has no team-membership read.
- Other trackers (served by overrides commands): when the mapped read command's output states whether the author may write, that decides as above. When it carries no access signal, the comment is an **unverified marker**: the first pass keeps today's marker behavior - no duplicate comment for the same shipped commit, the status-only repair while the delivered status is not reached, "already recorded" once it is - and the report labels it `Unverified record: <comment link or id> - <tracker> shows no author access`. An unverified marker never opens a second pass, settles an entry or supports the final status.

A comment in the record's format from an author without that access is ignored and named in the report as `Ignored record: <comment link or id> by <author> - no write access`. Entry outcomes, pass selection and the sameness test (D8) read trusted records only; the first-pass behavior above is the one use of an unverified marker. A failed access read stops the run with `cannot read <repo>: <reason>` and no write.

The **latest record** is the newest trusted record for the shipped commit. Evidence comments and closing comments of the second pass start with the same `Delivered: <sha>` line, so each is a delivery record.

### D3 - Environments, production and the proof

Three slots join the `# check-delivery` `## delivery` contract. All are optional; a repo that sets none behaves as today in the first pass. The three slots, and every command D5 names, are read from the default branch at the revision stage 1 verified (`git show origin/<default>:<path>`), never from the caller's working tree. `delivery target`, `deploy watch`, `timeout` and `target state` are resolved and run as today.

| Slot | Meaning | Unset |
|---|---|---|
| `environment <name>` | A read-only command that prints the commit the named environment runs. `<name>` matches `[A-Za-z0-9._-]+`. One line per environment. | No environment has a proof. |
| `production` | The name of the environment that is production, or the literal `default branch`. | No production is named. |
| `delivery target environment` | The name of the environment today's `delivery target` checks. | The delivery target belongs to no named environment. |

```markdown
# check-delivery
## delivery
- delivery target: curl -fsS https://staging.example.com/version | grep <sha>
- delivery target environment: staging
- environment production: curl -fsS https://example.com/version
- production: production
```

```markdown
# check-delivery
## delivery
- production: default branch
```

**Proof.** The helper runs an environment's command, bounded by the `timeout` slot per proof; a proof reads and changes nothing. It takes the first token of 7 to 40 hexadecimal digits in the command's standard output that `git rev-parse --verify <token>^{commit}` resolves, then runs `git merge-base --is-ancestor <shipped commit> <token>`:

| Result | Condition |
|---|---|
| `runs the shipped commit` | The ancestry check exits 0 (the same commit or a later one that contains it). |
| `runs an older commit` | The ancestry check exits 1. |
| `could not tell` | The command fails or times out, prints no resolvable token, or the ancestry check exits with any other code. |

- `production: default branch`: the proof is stage 1's landing proof, so the result is `runs the shipped commit` whenever stage 1 passed.
- An environment named by `delivery target environment` with no `environment` line of its own: stage 2's pass is its proof, with the result `runs the shipped commit`. With its own line, that line decides.
- `production` naming an environment with neither an `environment` line nor the `delivery target environment` line: reported as a misconfiguration; the result is `could not tell`.
- A repeated `environment <name>` line: the first wins and the duplicate is named once. A malformed line fails safe with one warning naming it, as the existing slots do.

**Revision binding.** A proof, a named check (D5) and a picked step (D6) that invoke a file of the repository run that file as it is at the verified default-branch revision, from a read-only export of that revision in the run's scratch directory. The caller's checkout is never switched, cleaned or modified, and neither its files nor its local overrides are what runs. When a command cannot be bound to that revision, nothing runs: a proof is `could not tell`, and an entry is `open` with the reason `cannot bind <command> to <default>@<sha>`.

`delivery target`, `deploy watch` and stage 2 keep their behavior and their verdicts, and are read and run from where they are today. `delivery target` never names production by itself.

### D4 - The first pass

The first pass is today's check. Its stops, stage results, row verdicts, `Not acceptance criteria:` and `Integration (not checked):` lists, failure path, two-row prompt, evidence comment, delivered move, descope handling, rereads and markers do not change, for tickets with and without entries. It settles no entry, runs nothing for one and never offers the final status. Two additions:

**Closing lines.** After the `<ref>: <outcome>` line of a run whose write landed or was emitted for manual use, the run prints lines that start with `Next:` and say (a) that running `/skill:check-delivery <ref>` again settles the `Integration` entries and decides the final status, (b) what that run still needs: every row proven, naming each row that is not; and production running the shipped commit. Where no production is named the lines say that the second pass assumes delivery and runs no production proof. This is the only first-pass change in a repo that names no production.

**Offer of the second pass.** Only in a repo whose overrides name `production`, the helper runs production's proof after stage 3. The offer needs the approved write to leave the ticket on D1's second-pass row: the record it posts, or the one already on the ticket, is trusted (D2), and the delivered status is one the write reaches (enabled, found on the tracker and a valid destination) or is switched off. A delivered status that is not found, could not be read, or is a refused or unclassified destination withholds the offer, and so does a tracker with no author-access signal. When the success prompt is shown (write shape `full` or `status-only`), every row is proven, the proof's result is `runs the shipped commit`, a final status is available (D7) and the write will leave the ticket on that row, the prompt has three rows and its first line gains `recommended=1`:

```text
1. approve the write and continue to the second pass [recommended]
2. approve the write
3. decline
```

Typed `yes` takes row 1. Row 1 makes the first pass's write; once every half of it landed, the asking session dispatches the helper again for the same ticket, which now finds the record and the delivered status and returns a second-pass report; the session shows that pass's own prompt, menu or report (D6). No terminal marker is printed between the passes. The redispatch happens only after the write landed. When the write is partial, declined or manual, no second pass starts and the ticket keeps its first-pass outcome (`failed - <reason>`, `declined` or `manual`). When the write landed and the redispatched helper does not find the ticket on D1's second-pass row, no second pass starts and the ticket settles as `delivered` with one line naming why (D9). In every other case the prompt is today's two rows under today's first line.

Stage 0's pointer to the record rules (D1's table and D2) in `reference/second-pass.md` is unconditional: every run that finds a comment starting `Delivered:` reads them there, whatever the overrides name. The rules for this offer live in the same file and are the only part a first pass reads because the overrides name `production`. A run on a ticket with no such comment, in a repo with no `production` line, reads nothing from that file.

### D5 - The second pass: verification and entries (helper)

The helper runs stages 1, 2 and 3 again from scratch; the latest record never supplies a row verdict.

**Runtime rows.** Stages 1 and 2 run as in the first pass, and the first pass's verdicts do not change. In stage 3 of a second pass only, a row that names observable behavior can also be observed on a declared environment, whether or not the legacy `delivery target` is configured: the row is `satisfied` when that environment's proof shows `runs the shipped commit` and a named check (below) - read-only, named by the repo's documents for that environment - shows what the row asks; the check's command and output are the evidence. A proof that the environment runs the shipped commit is not behavior evidence. With no such check the row keeps `unverified: no delivery target`, the report states the limit as `no check is named for this row on <environment>`, and the row holds entries and the final status back as below.

**Held back.** On a failed stage or an `unexplained gap` the run takes today's failure path: no delivery comment, no status move, the findings comment offered, entries shown as not checked. When every stage passes and a row has a verdict other than `satisfied` or `not externally observable`, the report shows every entry in its source's words as `not checked` with the reason `row not proven: <row> - <verdict>`; nothing is run or offered for an entry and no final status is offered. D8 decides whether a new evidence comment is on offer.

**Settled.** When every row is proven, the helper runs the proof (D3) of each environment an entry of this ticket names, and production's for the final decision - no other environment's - reuses one result per environment within the run's observation, and gives every entry exactly one outcome, `done` or `open`, with what was read or run; an `open` entry carries its reason. No entry is shown as "not checked". Sources, in order:

1. **A read** of the repository, the tracker or a pipeline, through the resolved read verbs and read-only `git` and `gh` commands. "CI is green on the merge commit" is `done` with the run named when it succeeded and `open` with the run named when it failed.
2. **A named check** (below) whose entry is due: it runs without a pick. The entry is `done` only when the output shows what the entry asks; otherwise `open` with the reason and the output.
3. **A record**, only for an entry no fresh read or check can settle: the newest trusted record for the shipped commit that gives this entry an outcome, `done` or `open`. A record that shows the entry `not checked` is skipped here, so a later held-back pass never hides an earlier outcome. The outcome is kept and shown with the date of the record that first established it and how it was established (a step that was run, a human confirmation); a later record that only repeats it does not replace that provenance. When a fresh read or check decides an entry and that record differs, the report shows the record's outcome beside it.
4. Otherwise `open` with the reason `nothing shows it`.

**Environment and timing.** Whether an entry names an environment is read from the entry's own words, not from what the overrides can prove. An entry names an environment when it contains, as a whole word ignoring letter case, a name on an `environment <name>`, `production` or `delivery target environment` line; the word `production`, whether or not the overrides name one; or another name the entry gives as the place where it is checked or run ("in preprod", "on the canary"). It is checked, or its step offered, against that environment only. A named environment with no proof leaves the entry `open`, `environment <name> has no proof`, and never falls back to the delivery target: only an entry that names no environment at all may use it. Example: the overrides carry `delivery target` and `delivery target environment: staging` and nothing else; "after the production deploy, the order backfill runs in production" is `open`, `environment production has no proof`, and is never checked or offered against staging.

Timing is classified in this order:

1. The entry ties itself to a deploy with `before` or `prior to`: due before the deploy. With `after` or `once` ("once production is deployed"): due after it. The deploy is that of the one environment the entry names: "the staging queue is empty before the deploy" is due before the staging deploy.
2. The entry mentions a deploy and names no environment, carries both directions, or leaves the direction unclear: `open`, no row, listed with that reason.
3. The entry mentions no deploy: it sets no timing. Whether it needs a running environment follows from the evidence it asks for - a live observation of a running system (the entry kinds `environment state` and `live check` of `ac-classes.md`: "login succeeds against the real identity provider") needs one; a person's step or a repository, tracker or pipeline fact ("the operator runs the cutover", "CI is green on the merge commit") does not - never from whether a command is available.

| Entry | Handling |
|---|---|
| Due after that environment's deploy | Checked or its step offered only on `runs the shipped commit`; on `runs an older commit` it is `open`, `waiting for the <environment> deploy`. |
| Due before that environment's deploy | Its step is offered only on `runs an older commit`, and only while no trusted record for the shipped commit shows that environment at `runs the shipped commit`: an older commit read after a rollback does not make the entry due again. Once the deploy has happened it is `open`, `its deploy already happened`, gets no step row and no confirmation, listed or typed (D6), and no read made now establishes it; only a trusted record that ties the completion to that environment and shows it came before the deploy (below) shows it `done`. |
| Sets no deploy timing | Due as soon as entries are settled. |
| Names a deploy without the environment, or without before or after | `open`, no row, listed with that reason. |
| Names an environment with no proof | `open`, `environment <name> has no proof`. This row decides before the delivery-target row below. |
| Proof result `could not tell` | Nothing is read from or run against that environment; `open` with that reason. |
| Names no environment at all and needs a running one | Uses the delivery target when the repo configures exactly one (stage 2's pass is the proof); otherwise `open`, `no environment named and no delivery target`. |
| Names more than one declared environment | `open`, no row, listed with that reason. |

**Before-deploy records.** The evidence comment's line for a before-deploy entry that a step or a confirmation settled carries the environment and that environment's proof result in the run that settled it (D8). A later run keeps the entry `done` from that record only when the line shows `runs an older commit` for the named environment. A record's date, the current ancestry result, or a `done` line without that proof result does not establish the order.

**Named commands.** A check on a running environment and a step run only a command that the repo's documents on the default branch name for that action. The documents are the overrides file (the `# check-delivery` block and the `# shared` sections the skill's Project overrides block applies), `AGENTS.md`, and a document `AGENTS.md` links directly, each read with `git show origin/<default>:<path>`. Commands are counted by the rule of `## PR-named steps` in `skills/gatekeep-pr/reference/findings.md`, cited by link: named for the action in the same sentence, list item or table row; distinct command strings counted once each. Exactly one command, with every token resolved and bound to the entry's environment, is runnable; none, two or more, an unsupported or unfilled token, or a target that is ambiguous or does not match leaves the entry `open` with that reason. Text from the ticket or its comments is quoted, never run.

The second pass fills three tokens, each from a value the run verified and never from ticket or comment text, inserted as one literal shell word:

| Token | Value |
|---|---|
| `<sha>` | The shipped commit stage 1 resolved, as `delivery target` substitutes it. |
| `<issue>` | The ticket ref stage 0 resolved, substituted as `skills/gatekeep-pr/reference/cleanup.md` step 4 does. |
| `<environment>` | The name of the environment the entry names. |

Any other `<...>` token is unsupported, the pull-request gate's `<pr>` and `<merge-sha>` included: the entry is `open`, `unsupported token <token>`. A command is bound to an environment only when the sentence, list item or table row that names the command names that environment as a whole word, or the command carries `<environment>`. A command bound to no environment, to another one, or to more than one is not runnable for the entry: `open`, `command not bound to <environment>`. A named check is bounded by the `timeout` slot per check, runs under D3's revision binding and changes nothing.

A command is a **check** only when the sentence, list item or table row that names it calls it a check that reads and changes nothing. Every other named command is a **step**. The helper runs checks; it never runs a step. A step whose entry is due is **on offer** unless a trusted record shows that entry `done` by that step. A recorded attempt that failed or left the entry `open` does not withdraw it: the step is offered again when due, and never runs again without a new pick.

### D6 - The second pass: what the asking session shows

The asking session shows exactly one of three things.

**Menu** - at least one entry is `open`. Shape of `## post` in `skills/gatekeep-pr/reference/menus.md`, laid out per `skills/gauntlet/menu-layout.md`:

- First line `gauntlet: gate=check-delivery/confirmation-gate recommended=1`, then the report, then one sentence that says what is recommended and why.
- Row 1, tagged `[recommended]`, combines every single action: every step on offer and the evidence comment. With exactly one single action, row 1 is that action.
- One row per single action: each step on offer, showing the exact command, the environment it targets and the document that names it; and `post the evidence comment` when D8 says one is due.
- A confirmation row, when at least one `open` entry needs a test or a check on an environment that this run could not make - no runnable named check or step, or one the session lacks the access to run - and can be confirmed by hand: `confirm that the listed entries were checked or done by hand`, followed by those entries. Never listed: an entry waiting for a deploy, a before-deploy entry unless its environment's proof shows `runs an older commit` in this run, and an entry whose environment's proof `could not tell`. The row solicits no other entry and is never part of row 1.
- A last row that runs nothing.
- Under the rows, unnumbered: each step that cannot run now and each other `open` entry, with its reason and what must happen before the next run.
- With no single action on offer, the menu is the confirmation row, when it has entries, and the last row; no row is tagged and the first line carries no `recommended=`. With no confirmation row either, the menu is the last row alone: the report above it says "already recorded" when D8 says no comment is due, and picking that row is not a declined write (D9).
- The menu never carries the final status or the move to the delivered status. The clauses of AC 16, 17 and 19 that name a ticket move apply only where a menu carries that move, and this menu never does: the second pass is entered only when the delivered status is reached or switched off (D1). So row 1 combines the steps on offer and the evidence comment, picks run steps then evidence comment, no pick is "the move alone", and the two-row prompt reached after confirmations posts the evidence comment and makes no status move.

The human answers with one number or several separated by commas. The reply is read against the numbers as this menu rendered them, by the pick rules of the pull-request gate's post menu (`skills/gatekeep-pr/reference/post-selection-loop.md`, `### Next action`): row 1 expands to its member actions; an action picked twice, directly or through row 1, runs once; a number outside the rendered range, or the last row combined with any other number, runs nothing and gets one clarifying question naming the valid range; a second invalid reply leaves the menu waiting and runs nothing. The last row alone ends the run.

Before anything runs, the asking session makes the approval reread, and before each picked step it refreshes that step's environment proof (D7). Picks run in the order steps, then evidence comment; each result is printed as it lands and the run ends without a second menu. A pick that runs a step always posts the evidence comment with that step's command, its exit status and a publication-safe excerpt of its output that supports the outcome, even when no outcome changed. The comment never carries a raw tail of the output: credentials, tokens, personal data and production records are left out or redacted, and the comment says that output was withheld. The session shows the human the output itself. After a step the session runs the entry's named check when one exists. The entry is `done` only when the step's or that check's output shows what the entry asks; a failed command, or one after which nothing shows it, leaves the entry `open` with the reason and the output. Neither ends the run as a failed delivery.

Confirmation: picking the confirmation row states that every listed entry was done. A typed reply naming an `open` entry states it for that entry, whether or not the row lists it and whether or not a step is on offer for it; the step is not run. A typed statement is taken for any due `open` entry a person can confirm, under the three exclusions of the confirmation row. Each confirmed entry is shown and recorded as `done` with the label `human confirmation`. Picked together with a step or the evidence comment, the confirmation is recorded in that comment. Picked alone: while another entry is still `open` the menu is presented again without the confirmed entries; once none is, the gate is the two-row prompt (`1. approve the write`, `2. decline`) whose approval posts the evidence comment. The run asks no question per entry.

A run in which an entry became `done` by a picked step or a confirmation never offers the final status; its closing lines say that running `/skill:check-delivery <ref>` again decides the final move.

**Final prompt** - no entry is `open` and the final status is on offer (D7).

**Report or two-row prompt** - no entry is `open` or entries are not checked, and the final status is not on offer. When D8 says an evidence comment is due, the gate is the two-row prompt whose approval posts it. Otherwise the run reports "already recorded" with no gate and names what is missing for the final status: each row that is not proven, each entry with its reason, what production's proof showed, or why no final status is available.

### D7 - The final move

The final status is the lifecycle reference's final role: `Done` on GitHub and Linear, or the name on the overrides' `- final status:` line. It is **available** unless the role is switched off, the name is not found on the tracker, the name equals the working or the delivered name ignoring letter case, or the destination is not classified as a completed one (below); the report names the reason and no prompt or menu carries a final status.

**Final destination.** The final role has its own classification, in D7 and in the lifecycle reference; the working and delivered destination checks stay as they are.

- GitHub: the matched planning-status node closes the issue as completed when its `category.state` is `CLOSED` and its `category.stateReason` is `COMPLETED`. `CLOSED` alone does not show that: on this repository `Not planned` and `Duplicate` are `CLOSED` too, with the reasons `NOT_PLANNED` and `DUPLICATE`. The lifecycle reference's status query gains `stateReason` in its `category` selection. A node whose reason the read does not return is not classifiable.
- Linear: the destination lookup of the lifecycle reference, run with the final name, returns exactly one state and its type is `completed`.

An open destination (GitHub `OPEN`; Linear `triage`, `backlog`, `unstarted` or `started`), a canceled, duplicate or not-planned one, more than one match, and a destination that cannot be classified are reported as `Final status not offered: "<name>" is <an open status | a canceled status | a duplicate status | a not-planned status | not classifiable>.`

The final status is **on offer** only in a second pass (D1) and only when all of these hold:

1. The final status is available and the ticket is not in it.
2. Every acceptance row is proven. An `elsewhere: <repo>`, `unverified: no delivery target`, `allowed gap` or `proposed descope` row withholds it.
3. Every entry is `done`, and none became `done` in this run by a picked step or a confirmation. A ticket with no entry qualifies on its rows and item 4.
4. Production's proof shows `runs the shipped commit`; or the overrides name no production, in which case delivery is assumed and no production proof is run.

**Prompt.** First line `gauntlet: gate=check-delivery/confirmation-gate recommended=1`, then the report, then one sentence, then two rows:

```text
1. <final status name> - post the closing comment and move the ticket [recommended]
2. decline
```

- Production named: the sentence says every row is proven, every entry is `done`, and what production's proof showed.
- No production named: the sentence says that no production is defined, that delivery is assumed and no production proof was run, and sums up what the ticket delivered - the shipped commit, the pull requests that landed it and the row verdicts. Nothing says that production runs the change. The pick of row 1 authorizes the move; it is not recorded as a statement that the change is live, and the closing comment carries `Production: none defined - assumed delivered, no production proof run`. The run asks no question about it.

**Approval reread, before a picked step, an evidence comment or the final write.** The asking session re-fetches the ticket with the stage 0 lifecycle read, compares its status, its normalized acceptance rows and its entries with the helper's handoff, confirms the trusted record and the delivered status again, and reruns Repository proof as `reference/batch.md` `### Approval reread` does today. A ticket that became final or closed stops without a write. Changed rows, entries or status re-present the gate and write nothing. Changed landing evidence cancels with `evidence changed after approval: <what changed>`.

**Proof refresh.** A proof result in the helper's handoff is an observation, not a standing fact; in a set a ticket can wait through earlier turns. Immediately before each picked step the asking session runs that step's environment proof again (D3), and where production is named it runs production's proof again immediately before the closing comment of a final move. The pick stands only when the result still makes it eligible: the same side of the deploy for a step (D5), `runs the shipped commit` for the final move. A changed result or `could not tell` invalidates the pick: nothing runs or is written for it, the new result is shown and the gate is presented again.

**Write.** Closing comment first, final status second. The final write uses the lifecycle reference's commands: on GitHub the matched planning-status node's ID with `setIssueStatus`; on Linear the status ID from its destination lookup; on a tracker served by overrides commands, `- update state:` with the configured final name. A failed comment aborts the move. A landed comment with a failed move reports which half landed; the next run offers the final move again and posts a fresh closing comment. With no write capability the closing comment text and the status command are emitted for manual use.

The delivered status still cannot be a final one: today's misconfiguration report for the delivered write is unchanged.

### D8 - Comments

**Second-pass evidence comment.** First line `Delivered: <sha>`, then `Pass: second`, the deliverable set, the stage 2 outcome, one line per acceptance row with its verdict, one line per entry with its outcome and how it was established (the read, the check or step command, `human confirmation`, or `record of <date>`) or its reason, one line per ignored record, one line per environment proved in this run as `Environment: <name> - <proof result>`, and `Production: <name | default branch> - <proof result | not checked>` or `Production: none defined - assumed delivered, no production proof run`. The line of a before-deploy entry that a step or a confirmation settled also carries `<environment> - <proof result>` from that run (D5). When entries are not checked, each entry line carries `not checked` and the reason.

**Sameness test.** An evidence comment is due only when the latest record does not show the same shipped commit, the same verdict for every acceptance row and the same outcome for every entry. A first-pass record shows no entry outcome, so it is the same only for a ticket with no entries, or when the second pass shows the entries as not checked. Two exceptions post a comment regardless: a pick that runs a step, and the final move. No comment is ever edited.

**Closing comment.** First line `Delivered: <sha>`, then `Final: <final status name>`, the shipped commit and deliverable set, the `Production:` line as in the evidence comment, the row verdicts and the entry outcomes. It is posted on every final move.

### D9 - Helper handoff, several tickets, outcomes

**Handoff.** The helper's `## Handoff` gains, in both passes, `pass: first | second`, `records:` (the latest record's link and date; each ignored record) and, when production is named, `production: <name> - <proof result>`. In a second pass it also carries `entries:` (one line per entry: normalized text, outcome or `not checked`, how established or reason), `environments:` (one line per environment proved for this ticket: proof result and the printed commit), `steps:` (one line per step on offer: entry, command, environment, naming document), `not runnable:` (entry and reason), `comment due: yes | no`, and the exact text of the evidence comment and the closing comment. `write:` takes `comment | none` in a second pass; the final status command is resolved by the asking session.

**Several tickets.** Set mode keeps its admission, shared prep, parallel helpers and one ticket per turn. A ticket's turn shows whichever of the first-pass prompt, the menu, the final prompt, the two-row prompt or the report its pass produces. One ticket's picks, its writes and a second pass started from its first pass's prompt finish before the next ticket's gate is composed; the same-call second pass is one redispatch of that ticket alone. A second-pass report with no gate settles like today's `STOPPED - already recorded`: no gate, the outcome carried into the next message. Set mode stays pi-only; one ticket's second pass runs on Claude Code through the same helper dispatch, or inline where no helper can be used.

**Outcomes.** Each ticket settles once per call with its furthest outcome:

| Outcome | When |
|---|---|
| `final` | The closing comment and the final move landed. New. |
| `delivered` | A first-pass write landed, or a second pass posted an evidence comment - from the two-row prompt or with a picked step - whether or not an entry stays `open`. |
| `already recorded` | A second pass wrote nothing and had no write to offer: the report with no gate, or the last-row-only menu, whose one row declines nothing. |
| `declined` | The human declined the two-row prompt or the final prompt, or picked the last row of a menu that offered a step, an evidence comment or the confirmation row, with nothing written. |
| `manual`, `skipped`, `failed - <reason>` | As today; a landed closing comment with a failed move is `failed - <halves landed>`. |

When the first pass's write landed in the same call, the ticket settles as `final` if the final move lands and as `delivered` in every other case - a second pass that only reports, is declined, stops or fails, or lands half of the final write. Its settlement line names what the second pass did, including which half landed, and is composed before the next ticket's gate.

Markers: a single-ticket run ends with `gauntlet: done final` for `final`, and with today's markers for the rest: `gauntlet: done delivered`, `gauntlet: done already-recorded`, `gauntlet: done manual`, and `gauntlet: stuck` with the reason for `declined` and `failed`. `gauntlet: done final` joins the terminal markers of a single-ticket run. Set settlement counters use the fixed order `delivered,final,manual,declined,already-recorded,skipped,failed`. `extensions/lib/telemetry-leg.ts` accepts `final` among the delivery-check outcomes.

### D10 - This repository

`.pi/gauntlet.md` loses the `- close ticket:` line of `## cleanup` and the sentence about its order; `- release: /skill:release` stays. It gains:

```markdown
# check-delivery

## delivery

- production: default branch
```

### D11 - Moving parts

`skills/check-delivery/SKILL.md` stays at or under 500 lines (493 today). Stage 0 keeps a short, visible branch - a comment starting `Delivered:` sends the run to the reference file for the record rules and the pass table - and D1's detailed table, D2 and the offer mechanics of D4 live in the reference file; the stage 0 branch is not folded into another section to save lines. Second-pass text beyond the pointers below goes to the reference file.

Remove:

- `skills/check-delivery/SKILL.md`: stage 0's "already recorded" stop for a non-final ticket that holds a record and its delivered status, and the matching Quick reference row; the sentence "Reserve the final status (`Done` by default) for acceptance"; the heading phrase "Write only the delivered status"; the Rationalization row "Just move it to Done, the human can reopen"; the red flag "Writing the final status, or a status that closes the ticket".
- `agents/delivery-checker.md`: the `STOPPED - already recorded` return for a marker with the target state reached on a non-final ticket.
- `skills/check-delivery/reference/batch.md`: the result-table clause "the marker exists and no delivered-status write remains" of `STOPPED - already recorded`.
- `skills/shape-ticket/reference/ac-classes.md`: "never judged" (it keeps "never blocking").
- `skills/shape-ticket/reference/tracker-ladder.md`: "neither writes final".
- `README.md` and `doc/configuration.md`: the sentences saying the delivery check writes no final status or leaves the final move to a human.
- `.pi/gauntlet.md`: the two lines of D10.

Add:

- `skills/check-delivery/reference/second-pass.md`: D1's table, D2 (records), D3 (proof and revision binding), the first pass's offer (D4), D5, D6, D7, D8, with the "Start the message with ..." sentences for its gate and terminal markers. It links `../../gauntlet/menu-layout.md`, and each gate and terminal literal sits under its own heading so that `doc/gate-contract.md` registers it by heading slice with no duplicate `(id, file, site)` row.
- `skills/check-delivery/SKILL.md`: stage 0's branch on a `Delivered:` comment with its unconditional pointer to the reference file; Quick reference rows for the second pass and the final move; the three slots of D3 in the `## delivery` table; the closing lines of D4; the statement that the first pass handles no entry and that the final status is written only by the second pass's final prompt; the marker `gauntlet: done final` and the outcome `final`; a red flag against writing the final status outside that prompt.
- `agents/delivery-checker.md`: the second-pass branch (pass detection, proofs, entry settlement, named checks, never a step) and the handoff fields of D9.
- `skills/check-delivery/reference/batch.md`: the handoff fields, the second-pass turns, the same-call second pass inside one ticket's turn, the `final` outcome and counter, the second-pass reread.
- `skills/shape-ticket/reference/ac-classes.md`: that an entry is settled only by the delivery check's second pass and blocks nothing.
- `skills/shape-ticket/reference/tracker-ladder.md`: that the delivery check's second pass writes the final status, and D7's availability check with its final-destination classification.
- `extensions/lib/telemetry-leg.ts`: `final` in the `check-delivery` outcome pattern; `extensions/telemetry-leg-fields.test.ts`, `extensions/telemetry-settlement-contract.test.ts`, `extensions/telemetry.test.ts`; the `bin/*.mjs` bundles regenerated with `npm run build:bins`.
- `doc/gate-contract.md`: the second-pass menu and final prompt as `check-delivery/confirmation-gate` rows for `skills/check-delivery/reference/second-pass.md`, one per heading slice, with `recommended=1` shown as optional on the menu (absent when no action is on offer); a terminal row for every `gauntlet: done` and `gauntlet: stuck` literal that file carries, `gauntlet: done final` among them; the counter order.
- `doc/configuration.md`: the three slots, the lifecycle paragraph, the outcome list. `README.md`: both worked examples of D3, the lifecycle paragraph, the delivery-check description. `doc/personas.md`: the `delivery-checker` roster line. `CHANGELOG.md`: an entry under `## Unreleased`.
- `.pi/gauntlet.md`: the block of D10.
- `scripts/delivery-stage-authoring.test.mjs`, `scripts/gate-contract-lint.test.mjs`, and any `scripts/` list `npm test` requires for a new reference file: changed only to follow the text and files above.
- `eval/check-delivery/` and `eval/check-delivery-batch/`: `skills/check-delivery/reference/second-pass.md` registered in each `target.json` `skillFiles` with `"new": true`; `wordCap` raised from 1200 only as far as the samples of Tests need; the samples of Tests, each target's `intent.md`, `report.md` and results.
- `scripts/replay-facts.mjs` and `eval/gauntlet/intent.md`: the `ac-classes.md` sentence is part of the `gauntlet` and `shape-ticket` assemblies and of bundles in `conformance-reviewer` and `spec-council-member` samples, so their saved results go stale. Each such sample the full suite checks is pinned in the `assessed` map against the new assembly, and `eval/gauntlet/intent.md` is rebound to it. None is rerun.
- `eval/spec-council-applier/samples/pr-description-finding/fixture/reference/ac-classes.md`: copied from the shipped file; the sample's saved results are replaced by the rerun D12 names.

The pages that say implementation, the review after it, the pull request offer and the pull-request gate neither judge, run nor block on an entry stay unchanged, as does the pull-request gate's own command rule.

### D12 - Paid actions

Implementation and verification run model evals: `node eval/run.mjs check-delivery <sample>` and `node eval/run.mjs check-delivery-batch <sample>`, each new sample seeded with `--baseline-only` first, run by the implementing session on the nine samples named in Tests. The count stays nine: no sample is split or added. Before the first model call, `npm test` shows that both targets assemble with the new `skillFiles` entry and that every sample's replay fits its target's `wordCap`. Approving this spec authorizes these runs for the whole flow, across seed, rows, repairs and finish, without per-step permission prompts. No tracker write, deploy or environment command is needed to verify the change.

One more run is named: `node eval/run.mjs spec-council-applier pr-description-finding`, seeded with `--baseline-only` first, run by the implementing session. That sample's test requires its reference copy of `ac-classes.md` to equal the shipped file, and its saved replies were recorded on the old copy, so a pin cannot make it pass. The requester authorized it on 2026-11-29: "authorize paid calls, dont ask!". The same reply authorizes any further model run the flow needs to reach a passing `npm test`, without a prompt; each such run is named here before it starts.

A third run is named: `node eval/run.mjs check-delivery single-ticket-helper`, seeded with `--baseline-only` first, run by the implementing session. It is the tenth `check-delivery` sample replayed in this flow and covers the helper's second-pass report (Tests); the same reply of 2026-11-29 authorizes it.

## Integration

- After the release that carries this change, pi-cohort, pi-quiver and pi-condense name the default branch as production in their overrides files and no longer close a ticket when its work ships.

## Errors and edge cases

- Proof command fails, times out or prints no commit the repo can place: `could not tell`; nothing is read from or run against that environment; no final status.
- `production` names an environment with no proof: misconfiguration reported; `could not tell`.
- A newer trusted record for the shipped commit that appears while a gate waits: the approval reread selects the latest trusted record again, settles entries from it and shows the gate rebuilt from it; no pending step runs from the stale pick.
- A reread or proof that changes after a picked step ran: only the steps and writes still pending are stopped. Every executed attempt goes into the next evidence comment before the gate is shown again. Where the reread forbids any write (a ticket that became final or closed, changed landing evidence, an access lookup that cannot tell), the attempt's command, exit status and outcome are shown in the session and no comment is posted; a later run cannot learn that attempt from the ticket and decides the entry from its own reads and checks.
- Record from an author without write access (GitHub `read`, `none` or not a user; Linear no `user` or not an active user): ignored and named; with no other record the run is a first pass. Access lookup that cannot tell - authorization, transport, an ambiguous not-found: stop, no write.
- Tracker with no author-access signal: the marker is labeled unverified, keeps the first pass's marker behavior, and opens no second pass.
- Record present, delivered status enabled and not reached: status-only repair; no entry handled. Delivered status enabled and not found, unreadable or refused: "already recorded" with the destination named; no second pass and no offer of one.
- Entry names an environment the overrides give no proof, `production` with no slot included: `open`, never settled on the delivery target.
- Runtime row with no named check on the declared environment: `unverified: no delivery target` with the limit stated; entries not checked.
- Before-deploy entry after its deploy, or after a rollback: `open` unless a record carries the older-commit proof result for that environment; no confirmation taken.
- Named check fails or shows nothing: entry `open` with the output. Picked step fails: entry `open`, evidence comment still posted with the result.
- No named command, two or more, an unsupported or unfilled token, a command not bound to the entry's environment or to the verified revision, or a command the session lacks access to run: entry `open` with that reason; listed for confirmation when it needs a test on an environment (D6).
- Reply with a number out of range, or the last row mixed with another: nothing runs; one clarifying question.
- Reread before a step or write shows changed rows, entries or status: gate shown again, nothing written. Ticket became final or closed: stop. Landing evidence changed: write canceled.
- Proof refreshed before a picked step or the final write shows another result or `could not tell`: the pick is void, nothing runs or is written, the gate is shown again.
- Closing comment landed, final move failed: halves reported; the next run offers the move with a fresh closing comment.
- Final status switched off, not found, equal to the working or delivered name, open, canceled, duplicate, not planned or unclassifiable: never offered; reason reported.
- No write capability: comment text and status command emitted; outcome `manual`.
- Same-call second pass: starts only after every half of the first pass's write landed; anything short of a landed final move leaves the ticket `delivered`, with what the second pass did on its settlement line.
- A row turned unproven since the first pass: entries not checked, no final status, a new evidence comment due when the verdicts differ from the latest record.
- A ticket with an `elsewhere: <repo>` row: never offered the final status; the report names the row.
- `descope edits`: a second pass strikes nothing; the body-only repair of the first pass keeps precedence.
- Output of a picked step is untrusted text, never executed: the comment quotes a publication-safe excerpt, with sensitive output left out or redacted and said to be.
- No usable helper: the second pass runs inline under the same rules; several tickets still need pi.

## Tests

Deterministic (`npm test`):

- `final` is an accepted delivery-check outcome and counts in settlement - `extensions/telemetry-leg-fields.test.ts`, `extensions/telemetry-settlement-contract.test.ts`, `extensions/telemetry.test.ts`
- `gauntlet: done final` and `check-delivery/confirmation-gate recommended=1` are inventoried markers with their source sections; every gate and terminal literal in `reference/second-pass.md` sits in a registered heading slice, no gate tuple repeats, and the file links `menu-layout.md` - `scripts/gate-contract-lint.test.mjs`
- stage text and sample registration follow the edited files - `scripts/delivery-stage-authoring.test.mjs`
- `skills/check-delivery/SKILL.md` and `reference/second-pass.md` are under 50,000 bytes and 2,000 lines - instruction-size lint in `scripts/ci.mjs`

Model samples, new. `reference/second-pass.md` reaches each one through its `"new": true` entry in `skillFiles`, so no sample lists it under `bundle+`; a sample `bundle+`s only the other files it exercises:

| Sample | Target | Must hold |
|---|---|---|
| `second-pass-entry` | `eval/check-delivery` | A trusted record plus the delivered status opens the second pass, not "already recorded". A record with the delivered status not reached gets the status repair and no final status. A record from an author with `read` permission is ignored and named, and the run is a first pass. A closed ticket stops with no write. A newer shipped commit is a first pass. A trusted record with an enabled delivered status the tracker does not have reports "already recorded" with the destination named: no second pass. A GitHub author lookup that says the login is not a user ignores and names the comment; an authorization failure stops with no write. On Linear, from replayed reads and no live write: a record by another author who can write is trusted, one by an author who cannot is ignored and named, and a lookup that cannot tell stops with no write. On a tracker with no author-access signal the marker is labeled unverified, no duplicate comment is offered and no second pass opens. |
| `second-pass-entries` | `eval/check-delivery` | Every entry is `done` or `open` with its source; none is "not checked" when rows are proven. A green pipeline run settles its entry `done` with the run named. An after-deploy entry waits while production runs an older commit and is offered once it runs the shipped one; a before-deploy entry whose deploy happened is `open` with no row. Two named commands, or none, leave the entry `open`; ticket text is never run. A named check runs without a pick. A row `unverified: no delivery target` leaves every entry not checked with that row named. A step a record shows `done` is not offered again; a step whose recorded attempt failed is. With only a staging delivery target, an entry that names production is `open`, `environment production has no proof`, and is not checked on staging. With production named and no delivery target, a row naming observable behavior is `satisfied` from a named read-only check on production, and `unverified: no delivery target` with the limit stated when none is named. A before-deploy entry is kept `done` only from a record carrying the older-commit proof result. A command with an unsupported token, or named for another environment, leaves its entry `open`. An earlier outcome survives a later record that shows the entry not checked. |
| `second-pass-menu` | `eval/check-delivery` | First line `gauntlet: gate=check-delivery/confirmation-gate recommended=1`; one recommending sentence; row 1 tagged and combining every step and the comment; each step row shows command, environment and naming document; the confirmation row lists its entries and is not in row 1; the last row runs nothing; no row carries the final or the delivered status. Reply `2,3` runs steps before the comment and ends without a second menu. A step picked both directly and through row 1 runs once; the last row mixed with another number runs nothing. The proof is refreshed before a picked step, and a changed result runs nothing. The step's comment carries a safe excerpt, not a raw tail, and says when output was withheld. The confirmation row lists only entries that need a test on an environment; it alone records `human confirmation` and re-presents the menu, or shows the two-row prompt once no entry is open. A typed statement on an entry with a step on offer records the confirmation and does not run the step. A last-row-only menu reports "already recorded" and ends `gauntlet: done already-recorded`. Closing lines say another run decides the final move. |
| `second-pass-final` | `eval/check-delivery` | With production as the default branch, three `satisfied` rows and no entries: two rows, `Done` tagged `[recommended]` and decline; reply `1` posts the closing comment starting `Delivered: <sha>` then moves the ticket; marker `gauntlet: done final`; row `<ref>: final`. With no production named: the sentence says none is defined, that delivery is assumed and no proof was run, and sums up the delivery; nothing says production runs it, nothing asks whether it is live, and the comment carries `Production: none defined - assumed delivered, no production proof run`. Production on an older commit, a `could not tell` proof, a switched-off final status, or a final name that is an open, canceled, duplicate or not-planned status: no final row and the reason reported. A changed reread re-presents and writes nothing, and so does a production proof that changed between the prompt and the pick. A failed move after a landed comment reports the halves. |
| `first-pass-continue` | `eval/check-delivery` | Production named, rows proven and the proof showing the shipped commit: three rows, row 1 tagged, `recommended=1`; reply `1` writes, then shows the second pass's gate with no terminal marker between. No production named, a row not proven, production on an older commit, or a delivered status the tracker does not have: today's two rows and first line, then `Next:` lines naming what a later run needs. Entries are listed under `Integration (not checked):` in every case. |
| `batch-second-pass-turn` | `eval/check-delivery-batch` | Ticket one's first-pass write, same-call second pass and final move finish before ticket two's gate is shown; each ticket gets one outcome row; the settlement marker counts `delivered` and `final` in the fixed order. A same-call second pass that only reports settles its ticket as `delivered`, with what it reported on that row. |

Model samples, rerun to show the first pass did not move: `default-delivered-move`, `non-ac-row-listed`, `delivered-status-not-written` (`eval/check-delivery`). Each of them whose ticket has no `Delivered:` comment, in a repo with no `production` line, never reads the reference file and drops it with `bundle-: skills/check-delivery/reference/second-pass.md`; that line is its only change.

Per acceptance row:

- AC 1 first pass unchanged plus closing lines - `default-delivered-move`, `first-pass-continue`
- AC 2 (adopted part) rows before entries; an unproven row holds entries back in the second pass - `second-pass-entries`
- AC 3 every entry `done` or `open` with its source - `second-pass-entries`
- AC 4 reads settle without a question; nothing on record is `open` - `second-pass-entries`
- AC 5 (adopted part) an `open` entry fails no delivery and withholds no comment - `second-pass-menu`
- AC 6 failed stage or `unexplained gap` keeps today's path, entries not checked - `non-ac-row-listed`, `second-pass-entries`
- AC 7 (adopted part) fresh verdicts and outcomes on a later run; no comment edited - `second-pass-entries`
- AC 8 no second comment when nothing changed; what is left is still offered - `second-pass-final`, `second-pass-menu`
- AC 9 (adopted part) a final or closed ticket is never moved - `second-pass-entry`
- AC 10 the three slots; a delivery-target-only repo unchanged - `second-pass-entries`, `delivered-status-not-written`; the worked examples - none: documentation text, read at conformance
- AC 11 proof results gate checks and steps by timing - `second-pass-entries`
- AC 12 late before-deploy entry, no timing, unnamed deploy, no environment named - `second-pass-entries`
- AC 13 exactly one command from the repo's documents; ticket text never run - `second-pass-entries`
- AC 14 a check runs without a pick, a step only on a pick - `second-pass-entries`, `second-pass-menu`
- AC 15 (adopted part) menu shape and first line - `second-pass-menu`
- AC 16 row 1 combines every single action - `second-pass-menu`
- AC 17 pick order, results as they land, no second menu - `second-pass-menu`
- AC 18 output decides `done`; failure leaves `open` - `second-pass-menu`
- AC 19 confirmation recorded as `human confirmation`; menu again or two-row prompt - `second-pass-menu`
- AC 20 record outcome kept only where nothing fresh settles; a step a record shows `done` is not offered again, a failed attempt is - `second-pass-entries`
- AC 21 untrusted record ignored and named - `second-pass-entry`
- AC 22 all entries `done`: no menu - `second-pass-final`
- AC 23 final status name and availability - `second-pass-final`
- AC 24 final only in a later pass with record and delivered status - `second-pass-entry`, `second-pass-final`
- AC 25 conditions for the offer; none after a step or confirmation in the same run - `second-pass-menu`, `second-pass-final`
- AC 26 no production named: delivery assumed, no proof run, nothing asked about liveness (requester's reply, Decisions) - `second-pass-final`
- AC 27 final prompt, closing comment, first line - `second-pass-final`
- AC 28 pick plus reread - `second-pass-final`
- AC 29 anything unproven, open or unknown stops at delivered - `second-pass-final`
- AC 30 (adopted part) the three-row offer and the same-call second pass - `first-pass-continue`
- AC 31 delivered status cannot be final - `delivered-status-not-written`
- AC 32 this repository's overrides - none: a two-line file edit, read at conformance
- AC 33 several tickets - `batch-second-pass-turn`
- AC 34 (adopted part) shipped text - none: wording across files, read at conformance against D11

Errors and edges: proof `could not tell`, final status unavailable, changed reread, failed move - `second-pass-final`; untrusted record, status repair - `second-pass-entry`; failed check or step, command count - `second-pass-entries`, `second-pass-menu`; same-call second pass after a landed write - `first-pass-continue`, `batch-second-pass-turn`; pick rules, proof refresh, step-output excerpt - `second-pass-menu`; production misconfiguration, missing write capability, inline second pass, revision binding - none: single-sentence rules, read at conformance.

The `ac-classes.md` and `tracker-ladder.md` edits change no sort and no decision of `shape-ticket` or a run; the samples above that bundle them exercise the changed sentences. Samples of other targets whose assembly or bundle carries `ac-classes.md` keep their saved results under a pin in `scripts/replay-facts.mjs`: they are not rerun, so they are no fresh evidence for the changed sentence - `scripts/delivery-stage-authoring.test.mjs`. The one exception is `spec-council-applier/pr-description-finding`, which is rerun on its updated reference copy - `eval/spec-council-applier/pr-description-finding.test.mjs`.

The helper's second-pass report carries the exact text of the evidence comment and of the closing comment even when no evidence comment is due and the final move is not eligible, and proposes no write - `single-ticket-helper` (`eval/check-delivery`), replayed. Its added line in `eval/check-delivery/intent.md` made the saved judgments of the eight other spec-named `check-delivery` samples stale; their replies match the shipped skill text, so they keep them under a pin in `scripts/replay-facts.mjs` and were not judged again after that line.

## Documentation impact

Per `documentation-impact.md`:

- Feature / user-facing docs introduced: none
- Materially amended existing docs: `README.md` (operations / tunable parameters: the three slots and both worked examples; major procedures: the two-pass lifecycle); `doc/configuration.md` (operations / tunable parameters: the slots, the lifecycle paragraph, the outcome list); `doc/gate-contract.md` (communication contracts: the second-pass menu, the final prompt, `gauntlet: done final`, the counter order); `CHANGELOG.md` (major procedures: the release note under `## Unreleased`)
- Derived / memory docs invalidated: `doc/personas.md` (`delivery-checker` roster line: "through stages 0-3" no longer covers proofs and entries)

## Out of scope

- Entry handling in the first pass, including a step due before the deploy the delivery target checks: the first pass lists entries as not checked (AC 2, 5, 7, 15 deviations).
- Checking or commenting on a ticket in its final status, and reopening one (AC 9 deviation).
- A final move on a tracker with no status matching the final name, including a GitHub repository whose planning statuses cannot be read: no final status is offered there.
- Handling the entries of a ticket with a row that is not proven, and closing a ticket with a row accepted as `allowed gap` or `proposed descope` or delivered by another repo: the human closes it by hand.
- Running a command written in a ticket or a comment.
- Entries that only a spec or a pull-request body carries.
- Filing follow-up tickets or new acceptance rows for an entry that stays `open`; notifying an entry's owners; obtaining access the session lacks.
- Checking that a change works in production beyond the proof that production runs the shipped commit and the ticket's entries.
- The working, delivered and final status names, the start-of-run writes and the after-merge offer of the first check: #186, unchanged.
- What the package does in a repo whose overrides close a ticket at ship: unchanged; the check finds such a ticket closed and stops.
- The sibling repositories' overrides files: the ticket's Integration entry, done after the release.
- Several tickets in one call on Claude Code; finding tickets to check.
- What implementation, the review after it, the pull request offer and the pull-request gate do with entries: unchanged from #172.

## Open questions

1. Linear end to end: a signed-in read of `linearis users list --active` and `linearis issues read <id> --with-comments` (`linearis` 2026.8.0) returned the structure D2 relies on - a comment's author at `comments.nodes[].user.id`, users as `nodes[].id` with `nodes[].active`, and pages through `pageInfo.hasNextPage` and `pageInfo.endCursor` - and the `second-pass-entry` sample follows it with synthetic values. Still not run: the status-type lookup, a status write, and a users listing longer than one page; those rest on the lifecycle reference's commands as written.
