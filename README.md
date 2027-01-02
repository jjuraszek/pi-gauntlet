<p align="center">
  <img src="https://raw.githubusercontent.com/jjuraszek/pi-gauntlet/main/pi-gauntlet.png" alt="pi-gauntlet" width="180">
</p>

# pi-gauntlet

[![Buy Me A Coffee](https://img.shields.io/badge/Buy%20Me%20A%20Coffee-donate-yellow?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/jjurasszek)

The gated workflow for the [pi coding agent](https://github.com/earendil-works/pi): brainstorm, plan, implement, verify, ship - each stage a gate the next can't open until it closes.

## The problem

Point an agent at a task and let it loop until done - that's the easy 5%. LLMs are more a compressed library with a sampler on top than an independent mind: they produce fluent analysis faster than humans can audit it, and humans can't efficiently unravel that flood of output from the authenticity of a sound idea. So the agent quietly drifts from what you asked, and by the time you look, the diff is too big to honestly review.

It *is* a model problem - one-shotting an idea makes a great demo, not a product. But no better model fixes it on its own: Cursor, Claude Code, and Codex all drift the same way on long tasks, because nothing in a bare loop confronts output against *original* intent, and a model cannot audit itself - the same blind spot that wrote the bug will happily approve it. A weak generator needs a strong harness - because fluency is not correctness.

## Why pi-gauntlet exists

pi-gauntlet is the scaffolding that makes the loop hold: **brainstorm -> plan -> implement -> verify -> ship**. Gates between phases are automated checks, not signatures to collect - a multi-model spec critique, an adversarial code review, and a closing conformance check that confronts the finished diff **and docs** against your **original verbatim prompt**, not the plan that got derived from it. The agent can't wave itself through a gate, and you're not rubber-stamping each step by hand.

Human judgment is spent on the two decisions that need it - *what to build*, up front, and *how to land it*, at the end. The middle runs without pausing for you. The spec and docs get committed to the repo, so the next change starts from ground truth, not a blank slate.

## Part of the pi agent toolkit

Four independent extensions for the [pi coding agent](https://github.com/earendil-works/pi), each owning one concern of running agents seriously:

- [pi-quiver](https://github.com/jjuraszek/pi-quiver) - capabilities (ground-truth ingestion: fetch, doc conversion, session tools)
- [pi-cohort](https://github.com/jjuraszek/pi-cohort) - coordination (delegate to focused child agents)
- [pi-condense](https://github.com/jjuraszek/pi-condense) - context economy (prune context, keep it recoverable)
- **pi-gauntlet - process (this repo: the gated brainstorm->ship workflow)**

pi-gauntlet's only hard dependency is pi-cohort - every gate that dispatches a reviewer or an implementer does it through pi-cohort's `subagent()`. pi-condense is not required, but a long gated run generates a lot of tool output; pruning it as you go is what keeps that run affordable.

## What a run looks like

Concretely, one change through the gauntlet:

0. *(Optional)* Before there's even a spec, `/skill:shape-ticket` can create one tracker issue or repair a comma/whitespace list of issue refs - shaping each into a Context/Problem/Idea/Acceptance Criteria ticket, grounded by a repository audit, an AC integrity check, and a cheap council roast. Repair finishes preparation for all tickets before presenting exact-diff confirmations sequentially in ref order; each approval writes that ticket before the next gate, and may include one optional gated comment for a Reporter note or overlap evidence. The audit checks factual claims, Idea fit, AC mechanisms against cited repo guidance, and already-stated observable legs in configured sibling checkouts. It reports in-motion work and attempts a best-effort scenario through authorized current-system reads, without promising reproduction or a fix; missing access or nothing to observe is reported, not a new approval gate. Implementer detail moves into the gated Reporter note; brainstorming reads that note with the ticket so the spec retains the detail. A failed roast is retried once, then surfaced inline at the gate if it fails again. It's a tool, not a phase: no worktree, no plan/phase tracker, runs from any repo state. The agent may start it on its own when the ask is "file a ticket" or another skill routes there; the write still waits for your yes on the presented diff. To capture a raw idea without shaping it, type [`/draft-ticket <idea>`](#architecture). Similarly, `/skill:chase-bug` triages a raw bug report into an evidenced verdict - and can hand off to shape-ticket, brainstorming, or a bounded hotfix - before any spec exists.
1. Opt in with `/skill:gauntlet` and describe the change. The command is the reliable discovery-and-entry path; explicit prose requesting brainstorming or the gauntlet also supplies consent when the skill is already loaded or an available instruction or route identifies it. An ordinary implementation request or an agent recommendation is not consent. A leading run of GitHub references (`#N`, `owner/repo#N`, or a `/pull/N` or `/issues/N` URL), separated by whitespace or commas, resolves each reference as a PR first: related open, same-repository, non-fork PRs on one base form one rework subject, including drafts. Admission runs in listed order and relatedness is checked before provisioning; the first retained PR is home, whose existing branch rebases onto the fetched PR base by default, then member commits replay onto it in listed order. The first intent word `merge-forward` opts out and keeps the merge path. An unresolved conflict after its scoped helper aborts that step and continues to the spec with the repair as Task 1. A single ticket starts a run that assigns the signed-in user if the ticket is unassigned, then sets its working status before the first question. The first non-reference token starts intent text; mid-sentence references and other ticket/free-text subjects keep their existing paths. The combined code, PR-carried specs, claims, and review threads are the brainstorm input, with each PR's provenance retained; only home's bound ticket supplies acceptance criteria, while member tickets supply context. A single PR retains the same rework path without member replays or a close offer. The combined state is judged against constraints from the fetched current base HEAD, not the fork point or the PRs' proposed policy edits; see the [PR-subject contract](skills/gauntlet/brainstorm/pr-subject.md) and [PR-head worktree owner](skills/gauntlet/pr-head.md). **`brainstorming`** sets up an isolated worktree (on the existing branch for PR rework), explores the codebase, and turns the subject into a written spec - when its recon finds a cited case that the ask is the wrong change (misdiagnosed, wrong-sized, already solved, a band-aid, or cutting across a sound pattern - including a repo convention that is itself debt) and can name the alternative, question one is a framing question (`as framed`, `pivot: <alternative>`, or `smaller or none`); otherwise it opens with one sentence naming what it checked, and every approach it proposes ends with a `Pattern:` line naming what it follows or cuts across; when the run starts from a ticket, brainstorming applies the [shared definition](skills/shape-ticket/reference/ac-classes.md) and carries acceptance rows verbatim with a disposition (`in-scope`, `deviates:`, `deferred:`, `elsewhere:` for a row another repo's part delivers). For one ticket across several PRs, name the sequence in the invocation or the ticket's `## Idea` (for example, data layer first, UI next). Brainstorming asks you to confirm the partition once, only when this PR defers a row or part of a row to a later PR on the same ticket. It skips that question on the final slice when it verifies earlier work on the target base branch and this PR covers the rest. `delivered: #41` credits an earlier PR for a whole row. For a split row, `in-scope (partial): data layer; deferred: #42` leaves the UI on ticket #42; the final PR uses `in-scope (partial): UI; delivered: #41`. Only the named share binds each PR. Only your partition or cut answer authorizes a scope cut, listed at the gate. Conformance checks in-scope functionality; `/skill:check-delivery` checks delivery against the configured target. A multi-model critique runs on it automatically. Brainstorming records earlier specs named by the scout or the request in the new spec's `**Predecessor:**` header. It leaves those specs untouched. **You read and approve the spec - human gate 1.** Rows 1/2 approve and pick the plan/loop engine respectively; row 3 explains the council audit; row 4 approves the content only: it writes `**Engine:** deferred` under `**Amend-grant:** none`, pushes the branch, opens a draft PR carrying just the spec, prints the URL, and ends the flow - no plan, no loop, no handoff brief. For a coordinated spec, it first pushes every companion branch to origin, then opens one home draft PR; it creates no companion PRs. To continue, start a fresh session and run `/skill:gauntlet #<N>` with the draft PR number. For a coordinated spec, the run reconstructs the recorded companions from their origin branches before re-presenting the implementation gate; the [publication and re-gate owner](skills/gauntlet/brainstorm/spec-pr.md) defines all-member preflight, recovery, and cleanup. After confirming the live remote and local branch match the worktree commit, cleanup removes an owned tree and conditionally deletes the local branch at that pinned commit. A host-owned checkout or failed remote check keeps tree and branch, with a per-repo reason. Row 4 is withheld on a PR subject (`Withheld: draft PR - #N already exists`) and when the branch's diff against the default branch is not spec-only. On re-entry, the run classifies the PR from its diff alone: one added spec carrying the marker, optionally alongside legacy banner-only predecessor edits, re-presents the gate with 1/2 (3 only when the spec commit carries a council audit) and skips gather, questionary, council, and scout; a spec-only diff without the marker prints `spec-only PR without the gate marker - running lint and council` and takes the normal brainstorm path with the carried spec as the draft; any other diff takes the rework path. Approval at that re-gate writes `**Engine:**`, `**Amend-grant:**`, and `**PR:** <owner/repo#N>` as a new commit on the PR branch and chains into planning or the loop as usual. Before approval, PR rework's sole write/run exception outside the spec directories permits only the base sync (rebase or merge), each member replay or merge, their conflict helpers' edits to the conflicted files, and their scoped conflict tests; other subjects have no implementation code yet.
2. Choosing the plan engine (row 1) runs **`planning`**, which decomposes the approved spec into atomic, independently-verifiable tasks, grouped into parallel waves where they don't touch the same files. Choosing the loop engine (row 2) runs **`loop execution`**: the plan phase is skipped and a stamped acceptance-criteria ledger replaces the task plan. Both engine rows auto-apply amends by default; `--amends-stop` retains amendment review. Both engines test against a small hand-built input when the named data is missing but the repository shows its format. If the worker cannot build one, the run proposes cutting the row and applies the cut only with amend permission. An unnamed paid or outside-repository action still needs a human decision. Redraws still stop; at spent counters both engines take one more round while the last round made progress; an interrupted return recovers without a human turn with or without amend permission. See [Loop engine operations](doc/configuration.md#loop-engine-operations).
3. **`wave execution`** executes the plan with the main session as the active executor: multi-task waves run concurrently in isolated worktrees behind one scoped test gate and integrated `wave-reviewer`, singleton waves and all repairs run in-place on the owning checkout, and the main session applies bounded inline fixes for small mechanical gaps and edits spec/plan directly under standing amend permission. The reviewer checks the wave diff against the selected task headings in the context of the spec; repairs stay on the owning checkout and pass the same gate before re-review. TDD-locked: red, green, refactor. Independent implementation, review, and council batches remain parallel, but their dispatches are foreground: the orchestrator waits for terminal results before accepting work or advancing a phase.
The loop alternative to step 3 runs one fresh `loop-implementer` per seed or row iteration, without implement-phase reviewers. Each row starts with the shared allowance (default 4); approval replies such as `2 --allowance=6` override it for one run. With or without amend permission, attempt `escalateAfter + 1` (default 4), clamped to the last allowed attempt, escalates once per row on `escalationLoop.implModel` (the main-loop model when unset); later attempts use the ordinary worker model. Seed and exit-verification repairs also test for a stall at allowance; verification repairs use the same escalation model and count home repair commits plus an unmatched `pending: verify` reservation. Stagnation supplies a row-local hint, not an early stop. An interrupted return is one failed attempt: recovery is unconditional with or without amend permission, before checking allowance. The driver signals only identity-matching jobs, skips absent or mismatched jobs, deletes the jobs file, resets to the saved pre-dispatch HEAD and runs `clean -fd`, then restores the saved ledger and commits the failed attempt. Continue recovery even with a surviving job or remaining dirt. Wrong HEAD or an unwritten repair repeats reset and repair, counting each pass against the same allowance until the repair lands on the saved HEAD or the existing exhaustion stop fires. With no pending dispatch, a dirty entry or restored tree instead lists paths and asks for typed `discard` or Stop only; discard resets to HEAD, cleans and resumes the suspended entry or restore sequence before dispatch or verification. An admitted `unreachable:` target failure for a missing prerequisite becomes an audited scope cut under amend permission, never a passing row. At a row stop, `retry <n> | <hint>` adds one attempt to that row, while `rows +N` raises every row's allowance. Attempts never reset and there is no total iteration cap. Starting verify completes implement when every task is complete or skipped; verify step 1 runs the gate set: deduplicated (owning checkout, command) pairs from done rows' recorded checks, with ownership from the ledger. Gate output goes to logs; the driver compares failing test names or assertions in the last 20 log lines, not gate indices or timings. CI on push owns the full run.

Approval authorizes every paid or external action named in an AC or Design, with its runner and inputs, for the whole flow. A count or wording deferring it to later approval does not withhold authorization. The worker runs it whenever an attempt needs it without asking and reuses its output for local rechecks; evidence commands name local replay or fixtures. For `unreachable: unnamed action`, the driver asks whether to name the action in the spec or cut the row, even with amend permission.

These are the loop stops this recovery and authorization contract keeps or touches, not the driver's whole stop set. Missing capabilities or references, malformed grants, unresolved verification entrypoints, repeated-evidence amendment handling and ledger projection errors retain their own text. The driver renders only stops named in its skill and references; another failed dispatch consumes an attempt, not an invented menu or approval.

| Stop | Without amend permission (`2 --amends-stop`) | With amend permission (default `2`) |
|---|---|---|
| Row stalls at effective allowance; seed repairs repeat the same reason at allowance; escalation model unavailable for a row's escalated round | States `Problem:` and `Needs:` without a menu; accepts retry, `rows +N` or an amendment request | Same |
| Verification repairs stall at allowance; escalation model unavailable for a verification repair | States `Problem:` and `Needs:` without a menu; accepts an amendment request only | Same |
| Conformance fix-round cap | Takes one round on progress; stops on a stall | Same |
| Unnamed paid or outside-repository action | Asks whether to name the action in the spec or cut the row | Same |
| Unconfirmed `delivered:` addition or `in-scope (partial):` narrowing | Ask in the human amendment batch without a redraw | Same |
| Other spec amendment, including a missing-prerequisite cut | Reviewer applies evidence-backed factual corrections; other amendments stop for review | Applies with no human turn |
| Row reopened by an applied amendment during verify | Applies the row progress test at allowance, with verify active, then reruns step 1 | Same |
| A redraw | Stops | Stops |
| Run cannot start: missing `checks:`, `allowance:` or `returned:`, a `cap:` line, unavailable settings tool, or seed `plan_check` findings | Stops | Stops |
| Dirty tree with no dispatch pending; on resume, admission question or missing-history stops (unrecoverable pre-dispatch ledger/tuple, or unreadable child attribution with no tuple) | Stops | Stops |
| Dispatch returns an async handle despite `async: false` | Stops | Stops |

A budget reply does not supply a missing escalation model. A reopened row already at allowance takes the same row progress test with or without amend permission; verify stays active without a phase reset. Resume's admission question lists commits and dirt and explains that answering `interrupted` discards them through reset to the pre-dispatch HEAD and `clean -fd`. See [loop stop boundaries](doc/configuration.md#loop-stop-boundaries) for the reply and continuation details.

4. **verify**: the parent first runs the plan's full verification command set for waves, or the ledger gate set for loop; when the overrides file declares a happy path for the touched paths (see [Project-specific overrides](#project-specific-overrides)), the parent runs it once after verification passes. Only a passing verification result permits the parallel R0 audit: whole-diff `wave-reviewer` and `conformance-reviewer` run concurrently in one foreground batch against the finished diff (and happy-path transcript when selected), reading the code and docs against your *original words* from step 1, not the plan. `conformance-reviewer` reports per-requirement: delivered, partial, missing, drifted, or unauthorized. Inside a brainstorming-entered flow the conformance gate is machine-blocked from being skipped. If `wave-reviewer` returns `REJECT`, verify stops immediately at `verify/step-6` without auto-amends or auto-repair. Otherwise, under standing amend permission (the default), eligible `accept`/`rescope` amendments auto-apply inside verify via `amendment-surface.md` Section 5 before code repairs, and compatible `fix` recommendations plus surviving `Critical`/`Moderate` code findings run together through one unified repair loop (with one integrated-HEAD verification check and paired-HEAD delta verification per round, drawing from `closureReview.maxFixRounds`). With `--amends-stop` (no standing grant) or unavailable fix-loop preconditions (`maxFixRounds: 0`, normal checkout, detached HEAD), unresolved conformance gaps carry OPEN to `ship/carried-open` as a numbered decision brief - one item per decision, the problem in plain words first, lettered options each with a one-line consequence, and `Recommended: <letter> - <reason>` or `No recommendation - pick one` (reply with one line per item such as `1. B`, or bare `1` to take every recommendation); a current `CONFORMS` / no-concerns result goes straight to the branch options with no extra conformance sign-off. Loop conformance repairs and finish also use the gate set, never the ledger's full `verification:` command. At closure, verify [checks earlier specs against the finished diff](skills/gauntlet/stale-specs.md) and marks only those the judge finds stale. Marks append under the title and link to the run's spec; they never replace earlier marks or delete a spec.
5. **`ship`**: PR, draft PR, squash, keep, or discard; PR rework's row 1 offers a lease push of the rebased home branch to the existing PR (`Base:` records in `merge:` form push non-force). A spec whose header carries `**PR:**` (approved at a spec-PR re-gate) and no `## Rework record` replaces the two create rows with `Push to PR #N and mark it ready for review` and `Push to PR #N, keep it a draft` (`Push to PR #N (already ready for review)` when the PR is already ready): both push without force after strip-and-seal, the first then runs `gh pr ready`, neither rewrites the PR body, and both are withheld when origin's branch head is no longer an ancestor of local HEAD. For coordinated specs, these [header-linked rows 1/2](skills/gauntlet/ship/spec-pr.md#push-rows-12) deliver companions in recorded order before one home seal carrying every companion PR URL, then push home and apply its readiness choice. Row 1 makes companion drafts ready too; row 2 creates drafts but never converts an already-ready PR back to draft. Companion URLs appear in the shipped summary, companions first and home last, not in the unchanged home PR body; keep that summary for cross-repo review because successful home delivery removes receipts. A spec still carrying `**Engine:** deferred` stops finishing and `gauntlet-resume` before any phase change, verification, or push. Finishing prints `spec approved for handoff only - run /skill:gauntlet #N`. If the `**PR:**` header or the session identifies draft PR #42, resume tells you to run `/skill:gauntlet #42` in a fresh session to reopen the gate. If the push succeeded but creating the draft PR failed, choose `4 - retry opening the draft PR` at the [spec approval step that published the spec](skills/gauntlet/brainstorm/spec-pr.md#publish-row-4). If neither fact is known, supply the number of the draft PR that contains the spec. The PR-rework push appends a `## Rework` block naming absorbed PRs while retaining the original description bytes; the header-linked `**PR:**` push leaves the body untouched. Only after a successful rework push and home-description edit does one gated confirmation show the exact close comments and eligible member targets, linking home; declining or any other finish option leaves members open. Closing never deletes member branches, and finish posts no review-thread replies. Its `Before:` handle includes the full portable pre-rework SHA and the local `refs/gauntlet/pre-rework/pr-<N>` ref in the rework checkout. The [finishing owner](skills/gauntlet/ship/pr-branch-push.md) defines the landing and body-update contract. Once a PR exists, run `/skill:gatekeep-pr <pr>` to verify it before merging - it judges the diff against the spec at the PR's head (the acceptance-criteria dispositions and Design you approved; the PR description when no spec applies) - rows the spec defers or deviates are settled, every other row needs its mechanism (code, tests, docs) - and against the rubric; whatever can be seen only after merge is left to step 6. **Human gate 2** - the only other decision you make.
6. After a ticket-bound merge, both the PR gate and ship's squash option offer `/skill:check-delivery <ref>`. They recommend it only when this and earlier landed work cover every acceptance row, the work is on the remote default branch in every named repo, no delivering PR remains open, and the ticket can still advance. Otherwise the offer says why. Pick the check to verify delivery; approving its evidence posts the comment and moves the ticket to delivered.

Framework-run squash and merge-commit merges carry a [composed landed message](skills/gauntlet/commit-message.md#landed-message): a plain imperative subject, a short paragraph explaining the user-facing change, and up to five outcome bullets. Rebase passes no message flags; a merge queue owns the landing and does not guarantee the composed text.

The flow prints one line when the repo's `squash_merge_commit_message` is `COMMIT_MESSAGES`: the read-only [squash-default note](skills/gauntlet/commit-message.md#squash-default-note) names `PR_BODY` and `BLANK` as settings that avoid pasting every branch commit into a GitHub-button merge. Finish's PR options and gatekeep apply this note; the flow prints nothing for other values or a failed read, and never writes a repo setting.

Gatekeep withholds merge while the assessed head's tree still holds the task plan paired by basename with its carried spec or that spec's loop ledger. The [plan-free head precondition](skills/gatekeep-pr/reference/post-selection-loop.md#plan-free-head) checks those exact paths in the assessed tree, not the PR diff; a failed lookup also withholds merge. With no carried spec, this precondition is skipped.

The machine-owned `plan -> implement` and `verify -> ship` handoffs each receive one branch-local nudge after an unexpected settled stop on hosts with `agent_settled`. During implementation, the tracker can also restart a main-session turn that ends normally with no visible `gauntlet:` marker line, provided a tracked task moved since the last user message, recovery message or marked stop. This restart uses `agent_before_settle`, yields to pending work and asks the session to honor a requested stop or unresolved decision before continuing authorized work. Hosts without that hook do not restart implementation.

```mermaid
flowchart LR
    T["shape-ticket<br/>(optional)"]
    R([explicit opt-in]) --> B[brainstorm<br/>+ spec]
    T -.-> R
    B --> G1{{human gate 1:<br/>approve spec}}
    G1 --> P[plan]
    G1 -.row 4.-> H[draft spec PR]
    H -.brainstorming re-entry.-> G1
    P --> I[implement<br/>waves + reviews]
    I --> V[verify]
    V --> M{{machine gate:<br/>conformance vs<br/>original words}}
    M --> S[ship]
    S --> G2{{human gate 2:<br/>merge / PR / discard}}
    G2 --> D([done])
    D -.optional.-> CD["/skill:check-delivery"]
```

<!-- TODO GIF: a real gauntlet run end to end -->

In create mode, `shape-ticket` runs one bounded overlap check after clarification, across active and finished work: at most 120 seconds, 6 search requests, and 5 detailed candidates. It recommends useful enrichment of the same concern, a justified new ticket, or no write; a finished ticket with compatible additions favors an evidence comment or no write, not a duplicate. Compatible requirements may extend a documented unstarted ticket's body; started, finished, or unknown workflows keep their bodies protected. The existing confirmation menu shows mutually exclusive enrichment, create-anyway, and no-write choices with exact payloads and coverage limits. Selecting an unchanged displayed write option approves only that changeset; advice alone never writes or changes status.

Use `/skill:shape-ticket --skip-overlap <ask>` to bypass discovery explicitly. Repair mode never discovers candidates. Bypass still retains source reads, known conflicts, integrity checks, roast, approval, and source revalidation. Incomplete search coverage is disclosed, not treated as proof of no overlap; independent sessions can still race, so this is not a uniqueness guarantee.

Between gate 1 and gate 2, both engines take recommended choices inside the approved spec and record what they chose and why in the commit body. A stalled run names the blocker and the input needed to continue, without offering a menu. The run asks before discarding uncommitted work, redrawing the spec, applying a correction under per-correction review, or taking a paid or outside-repository action the spec did not name. Both engines run one bounded escalated execution round before eligible stops; stalled rounds at spent allowances, admission failures, waves stagnation and redraws still stop, and budget-only grants supply no amend permission. Planning takes concrete baseline `narrow` or `amend` recommendations under that permission; `fix-first` enters ticket shaping's own gate. An implementer-evidenced text correction to a drafted AC is an amendment, not a redraw; ticket rows, row add/remove and problem or component boundary changes still require redraw approval. See [execution continuation](doc/implement-engines.md#stops-models-and-telemetry). Once gate 1 picks an engine, task breakdown, implementation and reviews proceed within those limits; row 4 parks the approved spec in a draft PR and planning starts only when someone runs `/skill:gauntlet #<N>` in a fresh session with the draft PR number and approves at the re-gate. Changing an approved spec later goes through brainstorming's `Amending an approved spec`: a fresh-context reviewer clears evidence-backed factual corrections on its own, escalations reach you as one readable batch, and only a redraw is a full stop - not a third numbered gate. That's the mechanism. What follows is the machinery behind it.

### Multi-repo runs

A run has one home repository and one leg per selected repository. The home's `- sibling:` declarations in `# shared` under `## siblings` define eligible companions, not automatic membership: the ask must select a declared companion by repo identifier, the declared clone URL's `NAME`, or the URL itself, or the ticket must select it through a matching repo-group heading. Unselected siblings are not resolved. Members are ordered home first, then selected siblings in declaration order. Every member gets its own worktree with the same full branch and shared creation NAME (branch with `/` replaced by `-`); a script or native tool can choose a different folder name.

The approved home spec records `## Legs`, including each leg's scope, rules and resolved `contract:`. Keyed and built-in creators retain `home:`; flow-created script/native trees record portable `create:` and `destroy:` without `home:`, and a pre-existing host-owned tree without a keyed contract records neither `home:` nor `destroy:`. Script creation passes the shared NAME and explicit branch, while destruction uses the located folder's basename. Companion lookup selects the unique linked tree on the recorded branch and validates its checkout identity, rather than computing its location from `home:`. Each companion commits a leg file with the same filename in its own spec directory, carrying the home pointer, Problem, binding decisions and its own leg block. Plan and ledger stay home-owned; task `Leg:` selects the checkout for implementation and review. Committed artifacts use portable repo identifiers, not machine-local paths. See the [membership and artifact contract](skills/gauntlet/legs.md).

Home overrides and settings govern flow policy. Each leg's own overrides and settings govern checkout operations, directories and verification; absent configuration uses defaults. Recorded `contract:` lines are authoritative for every spec with `## Legs`, including one-member runs: amend the home block and affected companion file before using a changed contract. Finish does not replace them by rereading overrides. Legacy specs without `## Legs` are home-only and retain the finish-time reread.

Row 4's draft-PR handle is one home draft PR plus companion branches on origin, with no brief, companion PRs or receipts. In a fresh session, `/skill:gauntlet #<N>` with the home draft PR number preflights every recorded companion before provisioning them from origin and re-gating under the [publication and re-gate contract](skills/gauntlet/brainstorm/spec-pr.md). Cleanup runs companions first, then home, removing owned trees and deleting local branches only after a live remote equality check and confirmed removal; each leg reports its read-back state even when another cleanup fails. This supersedes the kept-local-branch cleanup in the [spec-only draft-PR design](doc/specs/2026-10-28-spec-only-draft-pr.md); a remote branch deleted after handoff now needs restoration from a clone that still has it, not the cleaned-up machine. PR lists still take the rework path. The separate `gauntlet-handoff` / `gauntlet-resume` route carries every member in the brief's `legs:` block. Resume starts only from the home primary, validates companion repository, branch and home pointer, and announces per-leg HEAD and dirty drift. On that route a missing companion worktree requires a live-validated completion receipt; draft-PR re-entry instead uses the published origin branch. The [brief contract](skills/gauntlet-resume/reference/coordinated.md#coordinated-brief-grammar) owns the brief grammar and admission rules.

One finish choice spans all legs. PR, draft PR and squash deliver companions in declaration order, then seal and deliver home; keep preserves all legs, and discard lists all legs before one confirmation. Verification and conformance run per leg; home's passing tests do not credit companions. Delivery failure stops without rollback and reports shipped and unshipped legs. A retry from the brief validates home-owned receipts and skips only proven deliveries; stale PR heads are updated, and failed post-squash verification reruns without another squash. See the [delivery and recovery contract](skills/gauntlet/ship/legs.md).

## Architecture

A `gatekeep-pr` run after your newest submitted, non-dismissed review uses that review's commit as its baseline when it is an ancestor of the assessed head. The reviewer checks your posted items and only the intervening code delta; the report explains how many items were addressed in plain prose. Contract checks still judge the whole head. See the [review task](skills/gatekeep-pr/reference/assessment.md#step-4-review-task).

The PR gate searches earlier specs for names the diff removes or changes. It judges matches in rank order, then specs the PR partly marks that were not matches. `gauntlet.closureReview.staleSpecLimit` caps the total per assessment (default 20); the report lists paths beyond the limit as not judged. A match alone is not a finding: the diff must contradict design that the PR's marks do not cover.

The report shows the exact fix: mark the sections that no longer hold, or delete a wholly replaced spec. A spec the PR itself marks `fully` but leaves in the tree also gets a deletion finding, without taking a judge slot. Both kinds block by default. For either kind or both, a merge-base `REVIEW.md` can change severity, forbid a fix, or keep wholly replaced specs with a full mark. References to deleted specs stay unchanged unless the rules require specific repairs; those edits appear beside the deletion before you pick the fix. See the [stale-spec review rules](skills/gatekeep-pr/review-baseline.md#stale-specs).

`gatekeep-pr` selects one course per run: `assess` posts open blockers as one review (`request-changes` on someone else's PR, `comment` on your own), posts nothing with zero blockers, and performs no repair or sync; `deliver` repairs blockers, syncs, pushes, watches CI, and re-reviews until readiness, an obstacle, or a cap exit. `deliver with nits` stores `deliver-nits` and authorizes current and later ordinary nits, but only the displayed spec edits that replace no requirement. If a repair or sync would change a requirement, the gate keeps it and finishes independent work before asking about the proposed change. A fresh delivery pick can authorize a newly displayed stale-spec fix, but changing a requirement needs an explicit answer for that problem. Delivery runs required local checks, even paid ones, within the command and limits set by the merge-base rules or explicitly authorized by the human. The PR's spec can name which sample must pass, but a command named only on the head waits for authorization. Delivery also leaves changes to other PRs, stack or repository settings, and tool installs to the human. A ready first report skips the course pick and renders the final menu directly. Delivery rebases your own non-bot branch with `--force-with-lease` unless its history contains merge commits; someone else's, bot-authored, and merge-containing heads merge base instead. Each push carries its reviewed fixes as one commit (one on each side of a base merge made during the pass); gatekeep builds combined commits without running `pre-commit` or `commit-msg` hooks. Final `merge` and `approve` remain separate picks; approval is offered only on someone else's non-draft PR with zero blockers. See the [course loop](skills/gatekeep-pr/reference/post-selection-loop.md) and [three menus](skills/gatekeep-pr/reference/menus.md). Passing `--deliver=approve` or `--deliver=merge` after an explicit single PR or explicit multi-PR list (in either order with `--rebase [base]`; PR-less arg-less discovery invocations carrying `--deliver` are rejected upfront) adds an opt-in outer adapter ([auto-delivery](skills/gatekeep-pr/reference/auto-deliver.md)) that auto-starts ordinary `deliver` (never `deliver with nits`) when available and `reject` is not recommended, and auto-runs `approve` or `merge` (under the repository merge policy, with `--admin` on eligible `BLOCKED`) when `final` offers it, pausing at the post/cleanup menu or any guard, question, or ineligible menu with a one-way latch that never rearms across human turns. Under `--deliver=approve`, unreadable viewer/author metadata or any viewer-authored PR rejects the whole invocation upfront before provisioning. Single-PR `--deliver=approve|merge` works on both pi and Claude Code. In pi, `/skill:gatekeep-pr 12 15 18 [--rebase [base]] [--deliver=approve|merge]` gates a set of PR numbers or same-repository URLs, with one fresh `pr-gatekeeper` child and one worktree per PR. The parent shows a summary and unchanged per-PR menus in input order and queues every pick until the last menu. It runs terminal consequences in roster order from the primary checkout and dispatches nonterminal child work in parallel; under `--deliver=approve|merge`, the parent auto-dispatches parallel `deliver` execution batches and runs ready `approve`/`merge` in roster order before the summary (deferring post menus until after the summary), and if an earlier landing leaves a later PR `BEHIND` or `UNKNOWN` after the existing single re-poll, that sibling ends auto-delivery and pauses with its refreshed menu in the serial round without a retry or extra wait. The set must fit pi-cohort's `parallel.maxTasks` (default `8`); it is never chunked. With `--rebase`, the parent asks once per set for eligible other-author or unreadable-author heads, excluding no-op heads and heads with merge commits. Multi-PR mode rejects positional issue references and is pi-only. An explicit no-argument invocation on either harness discovers other authors' open PRs in origin awaiting review from you or a team you belong to. To gate your own PR, type its number. It skips drafts and approved PRs. A PR with changes requested returns to the list when every remaining requester has been asked again or the last commit is newer than all outstanding change requests. Discovery sorts by additions plus deletions (then PR number) and shows one linked entry per match under a bold heading in the reply before gating, without waiting. Each entry gives the size, why the PR is listed, its ticket when known, and a short description of the change. With typed PR numbers, the same linked list appears in input order before provisioning; with one number, it appears before the CI, diff and comment reads. One match gates directly on the single-PR path; multiple matches enter pi's batch path, while Claude Code stops with the sorted `discovered, smallest first:` list. Each report opens with your role and names your teams asked to review, even when you are the author or are requested directly. If a team is requested and memberships cannot be read, the report says so and names the requested teams. See the [parent-child contract](skills/gatekeep-pr/reference/batch.md).

Gatekeep uses three menus: action selects a course or continues after an obstacle, final offers merge, approval and remaining work, and post collects terminal follow-ups. An open approach blocker adds reject before work starts; its post-style menu previews the full saved note and offers posting it, closing the PR and cleanup separately or as a combination. Back withdraws rejection for the run; successful posting or closure settles as rejected. Reject queues as a parent-owned terminal action in a PR set. Row 1 is the judged recommendation, not a stable action number. Gatekeep recommends preserving the requirement when a proposed change would drop the intended outcome, even if the ticket asks for the change. Otherwise, Gatekeep backs the side that delivers what the reread ticket asks for. If the ticket is absent or silent, Gatekeep recommends a change only when the PR's goal requires it. In the first report, a departure that passes the same test is a smaller point ("the spec was not updated"), not a blocker. Gatekeep recommends stop when no available action can resolve an unchanged obstacle. Otherwise, your own PR defaults to deliver; an author decision favors assess on someone else's PR, a ready repair or pending-only check favors deliver, and readiness favors merge regardless of author. An unchanged assess result recommends stop. The report has three unlabeled parts: a two-sentence change/scope opening, standing and problems with concrete examples, and a separate recommendation immediately above the choices. Detailed row mappings, counters, raw checks and IDs stay under `show evidence`.

After merge, one post menu offers drafted replies, ticket and PR coverage, guarded checkout cleanup, PR-named steps, the ticket's delivery check and individual cleanup overrides. Each runnable step has its own row. The recommended combination omits duplicate PR coverage when ticket coverage is included and omits the delivery check when the merge does not complete the ticket. A comma-separated reply selects a set, expands combinations and collapses duplicates. The gate runs the set in step order, keeps nested skills' gates intact and ends without another menu, listing every unpicked, skipped or failed step with its command or payload path. Approved and closed PRs use the same menu with eligible steps; an approved/open reply retains its pre-write freshness read. In a set, each PR retires after its pick and shared overrides run at most once.

The course, target/scope baseline, repair and sync usage, and poll deadline live in `<common git dir>/gauntlet/tmp/gate.XXXXXX/state`, whose path appears in the tracker or checklist and `show evidence`. A multi-PR run keeps each record in `pr-<N>/state` under one parent run folder. Teardown validates ownership from the surviving primary, moves retained post bodies to unique OS-temp `gate-kept.XXXXXX` files, and deletes only that run folder; a valid record outside a run folder stays in place. Gatekeep initializes independent repair-round and sync budgets to `2 x closureReview.maxFixRounds` (default `5`, no-tool fallback `2 x 5`). Only source-changing repair waves spend rounds; conflict-only syncs spend the separate sync budget, and description-only work, watches, and re-reviews spend neither. At either cap, delivery adds `2 x` the resolved value to that cap without resetting usage if a problem closed since its last increase. Without a closure, it stops; picking `deliver` adds the same amount to the exhausted cap alone. While a required check or automated review is still running, delivery opens successive watch windows without asking for another pick (`timeout minutes` per window, default `15`). The verify-phase runtime guard still uses `1 x` the resolved value and can block a gatekeep dispatch earlier.

PR-body or head-spec instructions assigning the merger an after-merge action become post steps. Their commands come only from the merge-base overrides file, `AGENTS.md`, or documents it links directly: exactly one distinct documented command makes the step runnable, and row 1 includes it unless it runs the resolved ticket's delivery check and the completion judgment does not recommend it. PR-supplied command text never supplies execution authority. Missing or ambiguous commands and unresolved tokens leave the action open in the menu and closing message with its source sentence. See [PR-named steps](skills/gatekeep-pr/reference/findings.md#pr-named-steps).

Non-final `stop`, including after a sync terminal stop or failed Verify or Review helper or on a recovered `CONFLICTING` set member, discards unpushed commits and tracked edits by resetting the PR checkout to the last pushed head. It removes the worktree, created or reused, unless it is the primary or lacks a unique match under the configured home. After confirmed removal it deletes the PR's local branch unless another checkout holds it. It never pulls base or runs cleanup overrides. See the [stop lifecycle](skills/gatekeep-pr/reference/cleanup.md#non-final-stop). Missing or invalid state stops course work without resetting budgets. Terminal exit deletes the record; OS cleanup can remove it earlier, and a new session never discovers or resumes authority automatically. This is a skill protocol, not hard runtime enforcement.

pi-gauntlet ships four kinds of pieces, layered on top of pi-cohort's dispatch:

- **11 skills** - `gauntlet`, `shape-ticket`, `gatekeep-pr`, `check-delivery`, `chase-bug`, `linear`, `forge-skill`, `housekeeping`, `gauntlet-handoff`, `gauntlet-resume` and `gauntlet-performance`.

  Five are model-visible: `shape-ticket` (creates one tracker issue or repairs a comma/whitespace list of refs against a Context/Problem/Idea/Acceptance-Criteria template, with a grounded repo audit, an AC integrity check, a cheap council roast, and sequential per-ticket exact-diff write confirmations; model-invocable so other skills and commands can route "file a ticket" to it, the gate still needs your yes), `gatekeep-pr` (model-invocable on an explicit ask that names the PR and the verb; the gates still need your selection - is consent-gated pre-merge verification of a PR against the scope contract at its head - the approved spec's acceptance-criteria dispositions and Design when the PR carries one, else the PR's stated intent; the ticket is cross-checked, never judged here (`check-delivery` owns it) - read-only gathering, verification evidence resolved CI-first (green checks on the exact assessed head count as evidence; a pending commit status that GitHub does not report as blocking the gating actor (`mergeStateStatus` not `BLOCKED`) is not waited for - external-CI commit statuses included - while a running Actions check and an unknown merge state still withhold; a viewer GitHub reports as a ruleset bypass actor merges a `BLOCKED` PR on the ordinary `merge` row with CI evidence still binding and all other merge preconditions unchanged; false or unreadable bypass eligibility keeps `BLOCKED` withheld, and live non-admin bypass behavior remains unverified; the project's verification command runs only as fallback), a rubric-based review, a three-part plain-language report (change and scope, standing and problems, then recommendation) and action, final and post menus whose rows derive from the actor's permissions on the PR; nothing mutates (repairs, pushes, reviews, merges, tracker comments) until you pick a course or terminal row, except the opt-in `--rebase [base]` sync that rebases, reviews, and lease-pushes the head before verification, or holds the rebased head locally when a conflict stop's scoped tests fail, so a selected delivery course resolves it before the lease push; after your own merge the [post menu](skills/gatekeep-pr/reference/menus.md#post) offers follow-ups including the delivery check for a resolved ticket, and the run ends after the selected steps finish; approved and closed-PR states use the same post menu with their eligible steps - run it with `/skill:gatekeep-pr <pr> [--rebase [base]] [--deliver=approve|merge]` (or with no argument for other authors' PRs awaiting your review; `--deliver=approve|merge` requires explicit PR token(s))), `check-delivery` (model-invocable on an explicit ask that names the ticket and the verb; the first pass verifies shipment through default-branch landing, the configured delivery target and per-AC evidence, then asks before recording delivery; the second pass verifies shipment again, settles Integration entries and asks separately before any final move - run it with `/skill:check-delivery <ref>` or, in pi, `/skill:check-delivery #12 #15` for fresh parallel verification and approvals per ticket in turn), `forge-skill`, `linear` (reads/searches/comments on/manages Linear tickets via the `linearis` CLI; owns all linearis mechanics and the `## issue-tracker` schema in `# shared`; tracker-facing skills route to it). Six more require explicit entry (`disable-model-invocation: true`): `gauntlet` starts the gated workflow on explicit consent - use `/skill:gauntlet` for reliable discovery, or opt in through reachable explicit prose or a human-selected handoff; after spec approval, downstream planning and implementation still chain automatically. `chase-bug` is human-only bug triage: read-only root-cause discovery to an evidenced verdict menu (real bug -> ticket/brainstorm/hotfix/respond; five negative verdicts), then a gated response to the reporter for addressable origins (GitHub issue / tracker ticket) and a rendered verdict summary otherwise - it never fixes during triage; the hotfix row hands off to `skills/chase-bug/hotfix.md` after the menu - run it with `/skill:chase-bug`. `housekeeping` checks a directory, uncommitted files, unpushed commits, or a PR against repository rules. With no argument, it checks uncommitted files when the checkout has changes (including untracked files), otherwise files changed across commits ahead of `origin/<default>`. A dirty run reports commits ahead of the unfetched local ref as not checked. A clean run fetches first and refuses divergent history, HEAD held by a remote-tracking ref, or a delivery receipt naming HEAD as its squash. It waits through one card per issue class before acting: directory fixes open separate PRs, uncommitted fixes stay in place, and PR fixes are committed and pushed to that PR; tickets are offered only for directory content findings. An unpushed run on a clean checkout folds accepted fixes into the last unpushed commit in the primary checkout, keeps its message unchanged, and pushes nothing. Spec and plan folders skip content checks. Fully superseded specs and old specs get separate Delete-or-Keep cards, never Ticket. The age card lists only selected specs whose file-name date is older than the threshold and whose basename no tracked file outside the spec and plan folders mentions - run `/skill:housekeeping [<directory> | <pr>]` in the primary checkout on the default branch with no gauntlet flow active. `gauntlet-performance` routes candidate requests to [model replay](#candidate-model-replay). In history mode it reads published and pending telemetry (current repo plus declared siblings by default; `--dir` replaces the siblings) through the non-publishing `gauntlet-performance` CLI and answers with role-assignment advice for the highest recorded major, 3-5 cornerstone facts, a council assessment and three actions (render a report file, open the recommendation as a ticket via `shape-ticket`, drill into one run); it writes nothing unless you pick render - run it with `/skill:gauntlet-performance [--dir <path[,path...]>]... [--since <version> | --all-versions]`. `gauntlet-handoff` ends a session whose flow a fresh session will continue: it invokes pi-cohort's `handoff` skill (`--out <path>` or `--key <name>`, default key = the run worktree's branch with `/` flattened to `-`, default file `<tmpdir>/pi-handoff/<key>.md`), then appends the gauntlet process-state section (phase/plan tracker status) per the shared contract `skills/gauntlet-resume/reference/brief-contract.md` - run it with `/skill:gauntlet-handoff [--out <path> | --key <name>]`. `gauntlet-resume` is the only way back into an interrupted flow from a fresh session: it takes a `gauntlet-handoff` brief (a file path, pasted text, or - with no arguments - a pick from the briefs under `<tmpdir>/pi-handoff/`), a bare worktree that already holds a spec, or a spec tracked on main under a configured spec dir (a spec seed: it creates or reuses the worktree through `worktree setup` and pins the spec), restores phase/plan tracker state through the legal arming sequence (`start brainstorm`, `skip` with `resume:` reasons, `plan_check` before implement-or-later), and never infers approval from artifacts - run it with `/skill:gauntlet-resume [<brief-file> | <spec>.md | <worktree-name-or-path>]`.
- **1 prompt command** - `/draft-ticket <idea> [--assignee <name> | --unassigned] [--team <team>] [--no-caretaker]` creates one plain ticket in GitHub Issues or Linear without shaping, audit, overlap check or review. Only you can start it, and typing it approves the create. The ticket is assigned to you, lands in the [parked status](./doc/configuration.md#ticket-lifecycle), and gets the `caretaker:shape` label when that label exists. Example: `/draft-ticket Export fails on empty files --unassigned`. In Claude Code, type `/gauntlet:draft-ticket`.
- **13 subagent personas** - the specialized child agents the skills dispatch via pi-cohort: `implementer`, `loop-implementer`, `wave-reviewer`, `conformance-reviewer`, `spec-summarizer`, `plan-writer`, `spec-council-member`, `spec-council-synthesizer`, `spec-council-applier`, `pr-gatekeeper`, `delivery-checker`, `stale-spec-judge`, `replay-judge`. See [doc/personas.md](./doc/personas.md) for what each one does and why its permissions are scoped the way they are.
- **4 runtime extensions** - the enforcement layer. `plan-tracker` and `phase-tracker` are tools skills call to track progress (with a TUI widget); `verify-before-ship` is a hook that warns if you push or open a PR without a passing test run since your last edit (expected when a loop gate set does not match its patterns; the scoped `Verification:` line answers it, not a full local run); a phase-tracker flow guard reminds on implement-phase commits missing spec/code review. Both engines use the tracker: waves tasks start on dispatch, while the loop list redraws from the ledger at each dispatch and human stop, preserving conformance tasks. Starting verify completes implement when every task is complete or skipped; verify step 1 runs the ledger's gate set in the owning checkouts. In a brainstorming-entered flow, phase-tracker rejects `implement` or `verify` completion while tracker tasks remain pending or in progress; see [its configuration reference](./doc/configuration.md#phase-tracker). phase-tracker also registers `plan_check`, which verifies a plan against its spec and against the grammar in [skills/gauntlet/plan/plan-contract.md](./skills/gauntlet/plan/plan-contract.md), including that each task's `Tests:` commands are selective and never the full suite, and that every test command carries a passing base-commit result; a pass stamps the plan and spec content hashes for implementation and returns a bounded task manifest; see the [manifest contract and size limit](./doc/configuration.md#phase-tracker). `telemetry` publishes YAML records on the `refs/telemetry/records` ref, outside the product diff: one sealed brainstorming run plus one session leg per settled `shape-ticket`, `gatekeep-pr` or `check-delivery` invocation. In-progress runs live in Git common-dir metadata; `gauntlet-telemetry-seal` publishes before landing without changing checkout HEAD or index. Publication failure warns without blocking ship; plain jj keeps local metadata and reports no Git remote. A fetched shipped record blocks a brainstorm `write` into that spec. See [the record layout, settings and migration guide](./doc/configuration.md#telemetry). See [doc/configuration.md](./doc/configuration.md) for the settings each one reads. The [active worktree event](./doc/configuration.md#active-worktree-event) on `pi.events` publishes the focused checkout and branch on `gauntlet:worktree`, for consumers such as the compact footer ([jjuraszek/pi-quiver#53](https://github.com/jjuraszek/pi-quiver/issues/53)). `phase_tracker`, `plan_check`, `gauntlet_worktree`, and `plan_tracker` are model-only (not callable from codemode scripts) because their state is rebuilt from transcript tool results, which nested calls do not persist.

pi-gauntlet is **opinionated**: it recommends this pipeline for non-trivial changes, but starts `gauntlet` only after explicit user consent. Enforcement is opt-in by entry, not ambient: once brainstorming starts a flow, the phase-tracker extension mechanically blocks a phase from closing before its gate runs, and warns once if the main loop writes code during implement (subagents own implement-phase edits). A change made *without* entering the flow (a typo, a formatting run, a dependency bump - see "When to use / when NOT to use") is not gated; the discipline of routing real work through the pipeline is a convention the tooling supports, not a trap it springs on every edit.

**Worktree contract.** pi runs in the primary checkout; the work happens in `.worktrees/<branch>`. Skills never `cd` there - the worktree path is a value from the `worktree setup` report (or the handoff brief on `gauntlet-resume`), carried as dispatch `cwd: "<path>"`, as `git -C <path>`, or as `(cd "<path>" && <cmd>)` for other cwd-bound commands; the runtime extensions derive the checkout from the artifact path they act on. Requires git >= 2.31; a plain (non-colocated) jj workspace has no `.git`, so the resolver falls back to `jj root` there, reading primary-vs-workspace from `.jj/repo` (a directory in the primary checkout, a pointer file in added workspaces).

Stage scratch stays in each checkout's Git metadata at `gauntlet/tmp`; PR gate helpers and logs share their record's run folder under the common Git directory. Teardown removes only its owned run folder and preserves kept post drafts. See [scratch storage](doc/configuration.md#scratch-storage) for lifecycle, plain-jj fallback and Claude Code protected-path permissions.

## Handoff and resume

`/skill:gauntlet-handoff` and `/skill:gauntlet-resume` are a pair: cohort's `handoff` skill writes the six flow-agnostic headings, gauntlet-handoff appends `## Process state`, and gauntlet-resume reads the whole brief back. Both gauntlet skills read the brief grammar in `skills/gauntlet-resume/reference/brief-contract.md`; leg grammar and multi-repo admission live in `skills/gauntlet-resume/reference/coordinated.md`, read only for a brief with a `legs:` block or a run with more than one member. The repo validator (`scripts/ci.mjs`) fails if a grammar line appears anywhere else under `skills/`. Resume reads only the rules its route applies: `reference/restore-loop.md` for a ledger, `reference/restore-plan.md` for a task plan, and `reference/plan-repair.md` only after a `plan_check` failure. Without cohort's `handoff` skill, gauntlet-handoff stops before writing. A resume also reads the spec's `**Amend-grant:**` header line and prints `Standing grant active: <sentence>` or `No standing grant.` on the line after its closing line; the brief itself carries no grant. On a `plan_check` failure, resume repairs plan citation drift itself (moved anchors, changed literals, file rows that completed tasks deleted) and stops only when a task must change.

### Smoke walkthrough (release-gated)

Run by a human before a pi-gauntlet release claims the pair works; record the outcome in the release commit body.

1. Implement phase with tasks `complete`/`in_progress`/`pending` in a `.worktrees/<branch>` flow, session in the primary checkout: `/skill:gauntlet-handoff` writes `<tmpdir>/pi-handoff/<branch>.md` with the six core headings then `## Process state` last; a fresh session running `/skill:gauntlet-resume <path>` restores implement with the three statuses and ends `Gate history not restored; re-validating <task> before any stage advance`.
2. Plan phase, `No plan active.`: the brief keeps that line and `Active task: none`; resume restores phase-only with no `plan_tracker init`.
3. Hotfix context with non-pending trackers: the brief ends at `## Skills loaded`; resume takes the `chase-bug` route.
4. Fresh session, zero arguments: the listing shows the briefs from 1-3 and a pick restores; `/skill:gauntlet-resume /nonexistent.md` stops naming that path without listing anything.
5. Branch `hotfix/x`: the default file is `pi-handoff/hotfix-x.md` and appears in the zero-argument listing.
6. Primary session, idle trackers, spec tracked on main: `/skill:gauntlet-resume doc/specs/<x>.md` creates the worktree and asks the approval question; approval leaves `phase_tracker` at plan in_progress with brainstorm `⊘ (resume: ...)`.
7. Fresh idle session, same seed: the registered worktree is reused (no creation) and the question repeats. Run once on a consumer whose `## worktrees` override lays worktrees out as sibling dirs, once on `.worktrees/`.
8. After planning commits the plan beside the seeded spec: `/skill:gauntlet-handoff` then a fresh `/skill:gauntlet-resume <brief>` restores plan phase; a fresh `/skill:gauntlet-resume <worktree>` reaches "Spec with plan" with task evidence from the plan commit.
9. Spec approved with `2`, then `/skill:gauntlet-handoff` and a fresh `/skill:gauntlet-resume <brief>`: the closing line is followed by `Standing grant active: <sentence>` and the next amend batch applies without a menu. A spec approved with `1 --amends-stop` prints `No standing grant.`; a spec with two `**Amend-grant:**` lines stops before any tracker call, naming both lines.
10. Single-repo brief, one with a ledger and one with a task plan: the resume transcript's read calls name `SKILL.md`, `brief-contract.md`, `reconstruction.md` and one restore reference (`restore-loop.md` or `restore-plan.md`), and never `coordinated.md`.

## Key concepts

| Term | Meaning |
|---|---|
| Gate | A machine-enforced checkpoint between phases (e.g. within a brainstorming-entered flow, `complete verify` is blocked until conformance review has run). Not a suggestion. |
| Spec council | Multi-model critique of the spec before you see it (`spec council`); members and chair return saved-file references, and a fresh applier inherits the main loop's model and thinking unless overridden, edits only the spec, and returns the audit. The main loop checks structure without ingesting member/chair findings, re-reads the spec, and hands it to the unchanged user gate to ratify or revert. Members flag unrelated extras or sufficient in-scope simplifications (`over-spec`); every member closes with a `lean:` line - "nothing to cut" is a first-class answer - and the chair tallies them (`lean: <k> of <n> members found nothing to cut`). Falls back to a single-model critique if no council is configured. |
| Conformance gate | The closing check: does the delivered code + docs match your *original prompt*, not the derived plan? Compatible executable recommendations auto-fix first; anything still open renders as a numbered decision brief - one item per decision, the problem in plain words first, lettered options each with a one-line consequence, and `Recommended: <letter> - <reason>` or `No recommendation - pick one`. Reply with one line per item (`1. B`), or bare `1` to take every recommendation (no-recommendation items are re-asked by number); a current `CONFORMS` / no-concerns handoff goes straight to branch options with no extra sign-off. |
| Integration entry | A source item carried under `## Integration` rather than judged as a requirement. A listed entry never blocks delivery. The PR gate still offers a step assigned to the merger after merge; listing it does not authorize running it. |
| Wave | A batch of N >= 1 plan tasks with disjoint files, run through the one wave loop; N > 1 dispatches concurrently |
| Overrides file | `.pi/gauntlet.md` - where you put project-specific detail the generic skills don't know (CI command, worktree wrapper, routing rules). |

## When to use / when NOT to use

**Use it** for any change with more than one moving part: a feature, a refactor across files, anything where "what did we actually agree to build" matters by the time it's done. Start with `/skill:gauntlet`; a request to implement the change alone does not opt you in.

**Don't use it** for a one-line fix, a typo, or a throwaway spike you're going to discard. The gates have real overhead - a spec, a plan, a conformance check - and that overhead isn't worth paying for a change trivial enough to just make. Between that carve-out and the full pipeline sits one middle tier: `chase-bug`'s hotfix row - a small, evidenced, urgent fix implemented by `loop-implementer` with mandatory conformance and code review, landed as an unpushed squash, entered only through the triage verdict menu.

## Requirements

- [pi-coding-agent](https://github.com/earendil-works/pi) >= 1.5.0 - supports model-only tracker exposure and sequential tracker execution, so updates persist as transcript tool results rather than nested calls.
- [pi-cohort](https://github.com/jjuraszek/pi-cohort) >= 8.9.1 - required peer package, including binary-safe worktree patches; it also lets a persona with `subagent` in `tools:` start with inherited extensions ([pi-cohort #26](https://github.com/jjuraszek/pi-cohort/issues/26)), which multi-PR `gatekeep-pr` needs. Gauntlet procedures and skills that dispatch agents call `subagent({})`, which pi-cohort provides. pi-gauntlet does not vendor the dispatch tool; without pi-cohort those skills have nothing to call. Gauntlet execution dispatches explicitly use `async: false`; do not enable pi-cohort's incompatible `forceTopLevelAsync` setting. See pi-cohort's [dispatch configuration](https://github.com/jjuraszek/pi-cohort/blob/main/doc/configuration.md) for that setting's owner and semantics. A wave of N >= 1 tasks dispatches its implementers and first spec reviews as one chain call. `wave execution` stops before dispatch on unsupported installs; there is no older-runtime fallback.

Both packages must be listed in your `.pi/settings.json#packages` array (pi adds them automatically when you `pi install`). pi-gauntlet and pi-cohort are versioned independently but release together whenever dispatch semantics change - pin compatible versions of both. At each pi-gauntlet release, set the pi-cohort peer minimum and README floor together to the newest released pi-cohort version; `/skill:release` checks the registry before proceeding.

The `chase-bug` hotfix, `shape-ticket` repository audit, `housekeeping` and `gatekeep-pr` use Node `>=24.15.0` and Git on pi and Claude Code. Keep both on `PATH`. If a bundled helper or the rules walker is missing, reinstall `pi-gauntlet` and retry.

`gatekeep-pr` stops before review or repair dispatch or push if it cannot build a [trusted policy bundle](#reviewmd-convention). Its `prior-delivery.mjs` helper also needs authenticated `gh` to verify citations. A citation that cannot be verified earns no prior credit.

## Install

**Project scope** (recommended - committable via the repo's `.pi/settings.json`; `-l` writes to project settings):

```bash
pi install -l npm:pi-cohort
pi install -l npm:pi-gauntlet
```

**User scope** (all repos under your pi profile; the default target is user settings):

```bash
pi install npm:pi-cohort
pi install npm:pi-gauntlet
```

Pin an exact release with `npm:pi-gauntlet@X.Y.Z`. See [doc/install-internals.md](./doc/install-internals.md) for what the postinstall step actually does (symlink vs copy, `PI_GAUNTLET_AGENT_DIR`, upgrading from the pre-rename package).

## Spec search index

Earlier-spec lookup, documentation lookup and verify all search indexed bodies by phrase. From a repository worktree, run `node <pi-gauntlet-package>/bin/gauntlet-spec-index.mjs --phrase '12 retries'`. Repeat `--phrase` for other names; each phrase matches adjacent tokens in order. The index requires Node >=24.15.0. It refreshes the selected corpus in `.pi/gauntlet/index.sqlite`, adding the cache to Git's `info/exclude` on creation. `--corpus specs` (the default) searches the configured `flowGuards.specDirs` (default `doc/specs` and `docs/specs`) at the repository root and one service level down. Add `--corpus docs` to search documentation instead.

At design time the scout passes code names from the request and its first code read, not ordinary request words. For example, `--read --phrase 'ReceiptPrinter'` nominates specs whose bodies name the class even when their titles do not. `--named <path>` also nominates a request-named spec directly. The scout repeats the phrase lookup with `--corpus docs` to find relevant documentation. Each lookup admits matching passages in rank order within `gauntlet.specIndex.readLimit` (default `100000` characters per corpus); if a passage does not fit, a smaller one later in the ranking still can. `--read` prints page 1 by default. Read the total from the last row (`page`, page number, page count), then run `--page 2` and each later page with the same selectors. Pages share one admission limit. Rerun with `--read --unread` instead of `--page` to get only the headers and all unread rows, without paging. Use `--read --unread --last` without selectors to reuse the checkout's last successful non-prepared read for the selected corpus. Add `--after <epoch seconds>` to treat an older record as absent; an absent record prints `last<TAB>none`.

The draft carries a `Spec:` entry for each relevant spec read: its path, whether the change builds on, replaces or amends it, and the decision or affected sections in the scout's own words. It names superseded sections and their successors, lists replacements and amendments as `Predecessor:` lines, and lists unread matches by path and heading under `Not read:`. It does not copy passage text. The `files` row lists existing paths from the spec's telemetry record, separated by `;`, or `missing` for a record without a modified-file list. An empty list produces no row.

Docs candidates are the tracked and untracked, non-gitignored `*.md` files (`git ls-files -co --exclude-standard`, so nested repositories and submodules are not indexed) matching an include list - default `**/doc/**/*.md`, `**/docs/**/*.md`, `README.md`, `AGENTS.md`, where a slash-free entry also matches one service level down - minus the resolved spec and plan dirs (matched as literal path components), `**/node_modules/**`, `.pi/gauntlet/**`, `.worktrees/**`, symlinks, and files whose first line is the context-draft marker; `**` never matches a dot directory, so `.pi/*.md` or `.github/*.md` is indexed only through an explicit include. A project replaces the include list with `- docs: <glob>` bullets under `## spec-index` in the `# shared` block of `gauntlet.md` (see [Project-specific overrides](#project-specific-overrides)); the exclusions are not configurable through the overrides file; the spec and plan dir exclusions follow `flowGuards.specDirs`.

Ranked output reports the corpus size, each phrase's hit count, and matches with their phrases and snippets. Fully superseded specs and `--exclude` paths do not count as candidates. Without `--limit`, all ranks print. Use `--named <path>` to check a design-named spec's indexed state, even without a phrase; use `--full-mark '<regex>'` to recognize a project's full-mark syntax in the title block. Verify refreshes the index with `--prepare` before dispatch. The judge adds phrases to a `--prepared` search, which reads that index without refreshing it or updating Git's excludes. Verify judges design-named specs first, then phrase hits in rank order, up to `gauntlet.closureReview.staleSpecLimit` (default 20). Unmarked does not mean current: the check can miss specs the search did not return, candidates beyond the limit, and changes landed outside a run. A partial mark leaves other sections in force.

The PR gate searches the assessed commit instead of the working tree. `--prepare --spec-dir <dir> ... --rev <commit> --cache <absolute path>` indexes regular Markdown blobs directly in the trusted folders at the root and one service level down. Repeat `--spec-dir` for each folder. This mode reads no settings, leaves the worktree cache and Git excludes alone, and writes the index at the supplied path. Use `--prepared --cache <absolute path>` on each phrase or named-path lookup to use that index, including with `--read`. Prepared reads do not record last-read selectors.

## Performance digest

Use `/skill:gauntlet-performance` with no arguments, history flags or repository paths alone for the history assessment below. Naming candidate models for roles selects [replay](#candidate-model-replay) instead and skips the digest and its remote refresh.

Run `node <pi-gauntlet-package>/bin/gauntlet-performance.mjs [--dir <path[,path...]>]... [--since <version> | --all-versions] [--json]` from any checkout subdirectory. Without paths, the digest includes the current repository and available `# shared` `## siblings` from its primary checkout. Explicit paths replace the sibling list but retain the current repository. Paths are relative to the invocation directory; existing paths containing commas stay intact. Use `--dir .` for just this repository.

For each primary Git checkout, the digest refreshes the `refs/telemetry/records` ref once across linked worktrees and subdirectories and reads only that repository's prefix. It includes pending local records without pushing, warns on missing history and uses cached records offline. Only explicit non-Git directories supply filesystem YAML; traversal skips nested checkouts. The inclusive floor defaults to the installed pi-gauntlet major's first release (for example, `9.0.0`). Set `--since X.Y.Z` to override it or `--all-versions` to include every release and unversioned records. An unreadable installed version requires one of these flags.

The digest prints the corpus, floor, targets and warnings, one row per run (`run_id`, repo, spec, version, status - `shipped*` when the record has no ship phase - wall, per-phase minutes, tokens, cost, models, dispatches, `disp/task`, `coord`, `fix_round_grants`, reopens, conformance loops, reviewer findings, council dispatches, and `big` - the count of parent calls whose cache write exceeded 50k tokens with their share of the run's parent cache-write tokens (`-` for records without `parent_calls`)), and `skipped:` lines for files it could not use.

`by version` (`by_version` in JSON) pools runs across repositories by pi-gauntlet major release, such as `9.x`. `by repo` (`by_repo`) breaks each major down by repository. Both count all runs and show p50/max and total cost for shipped, non-truncated runs only. Missing costs show as `-` (`null` in JSON), not zero. With `--all-versions`, missing or invalid versions form a separate `unknown` group.

`roles` counts runs by major, role and repository, including truncated and in-progress runs. It groups persona dispatches and reviews by model and thinking level only when the evidence covers every dispatch. Conflicting assignments stay `mixed`; missing evidence or thinking levels show as `unrecorded`. Phase totals include subagents; only the parent call counts and big-write statistics describe the driver alone. `no_runs` means no recorded runs for a priority role. `unmeasured_leg` means the skill recorded pooled usage but no per-persona breakdown.

`council` groups each major by member roster and lists the contributing repositories with run counts. Each council table shows member `total`, `unique`, `applied`, `uniq_appl`, `deferred`, `rejected` blocker/major/minor counts and `uniq_appl_nonminor/run`; `chair:` shows runs, average clusters and members reported, and retried runs. Roster flags (JSON `flags[].rule`: `low_unique_applied` - fewer than 0.2 unique-and-applied blocker/major findings per run; `high_rejection` - over 50% rejected while another member is below 25%) require five runs and print as `flag: <member> - <detail>`. Smaller groups print `not enough runs to assess (N of 5)`; absent council data prints `no council data in selected records`. JSON includes `council: [{ major, repos, roster, runs, assessed, members, chairs, flags }]`. The `tickets`, `prs` and `unattributed` tables include session-leg costs and split shared batch costs evenly; see [allocation and record fields](doc/configuration.md#telemetry). Empty results exit 0; usage and floor errors exit 1. `/skill:gauntlet-performance` accepts the same path and version options (also plain comma- or whitespace-separated paths). It leads with role assignments for the highest known major and names the settings behind supported changes. Outside council it suggests trials only for consistent cost, call or failure signals across at least three shipped runs, not as evidence of better quality. Older majors supply historical context only. The reply highlights actionable recurring skill reads; choose `1. render report` for the full digest and rankings.

### Candidate model replay

Ask in plain language, for example `/skill:gauntlet-performance compare provider/model:high and provider/other for wave-reviewer in ./app`, or repeat `role[:slot] <- provider/model[:thinking]`. Supply `--dir` to search only the named repositories, including linked worktrees and service subdirectories. Otherwise replay uses the current repository and declared siblings. Add a local draft, PR patch, commit or range with `--input`, for example `--input diff:before.patch,repo=app,role=wave-reviewer,outcome=abc1234`.

Test a `spec-council-member` seat by zero-based index, the `spec-council-synthesizer`, either `wave-reviewer` or `conformance-reviewer`, `plan-writer`, or an `implementer` or `loop-implementer` assignment (ordinary by default; use `:escalation` for escalated attempts). Missing candidates, malformed models and unsupported roles stop the request before any dispatch. See the [input rules](skills/gauntlet-performance/reference/forward-eval.md#parse-the-request) for role exclusions and input bindings.

1. **Review the plan.** Replay finds cases without fetching from remotes. A compact plan shows target repositories, candidates and resolved baselines by slot, case validity, automated checks, the judge and any model-family overlap or uncertainty, and the exact dispatch count. Refine the plan, approve it or cancel. No paid dispatch starts until you explicitly approve the latest plan.
2. **Compare the results.** Replay runs the baseline and candidates on the same cases, each with fresh context in a separate disposable directory. It applies `plan_check` rules to plans and runs the approved repository verification command on implementations before `replay-judge` compares anonymized A/B pairs blind. Replay deletes all trial directories even on cancellation or failure, then prints a brief verdict per slot with the exact `settings.json` key. It never edits `settings.json`.

After the runs table, `skill reads:` gives each measured run's total bytes of skill and reference text returned to the main session. Each file appears once, ranked by bytes across all phases and reads. `complete` includes measured zero; `partial` totals and percentages cover only observed reads. Unmeasured runs have no block or JSON `skill_reads` key. A file can support tuning advice when the same `pi-gauntlet:skills/...` key accounts for an unusually large share and material bytes in at least two complete, shipped, non-truncated runs in the same known repo and version. Read counts alone do not show whether the ranges overlap, and read bytes do not measure model input or cost.

`disp/task` counts recorded implement-phase dispatch-result events divided by `plan.tasks - plan.skipped`; missing plan data, zero denominator or dropped events print `n/a`. `coord` is `yes` only for a non-empty sealed `legs:` list. Telemetry also records `verification_runs`: parent bash matcher hits from implement start through seal, not child checks or an assertion that verification passed. See [the telemetry reference](doc/configuration.md#telemetry) for the counter window and name-based reopen rules.

For local development against a checkout instead of npm:

```bash
git clone git@github.com:jjuraszek/pi-gauntlet.git ~/repos/pi-gauntlet
cd ~/repos/pi-gauntlet && npm install      # installs the yaml dependency and links the agents
cd ~/path/to/your/repo
pi install -l ~/repos/pi-gauntlet
```

## Evals

Run `node eval/run.mjs <target>` to check a wording change on fixed inputs: two frozen replay models produce before/after outputs, and one frozen judge checks must-hold facts against a committed `intent.md`. The [eval process](eval/README.md) explains the single driver, target and sample layout, newest-only primary replies with a bounded judgment-refresh audit, and anonymization rule. Model calls run manually, never in CI; CI runs deterministic library tests, structural lint, and hygiene checks. `eval/` is checkout-only and excluded from the npm tarball.

## Use from Claude Code

Seven skills and one command are exposed to Claude Code via the plugin marketplace at
`.claude-plugin/marketplace.json`: the skills **shape-ticket**, **gatekeep-pr**,
**check-delivery**, **chase-bug**, **linear**, **forge-skill**, and **housekeeping**,
and the command **draft-ticket**.
`/gauntlet:draft-ticket <idea>` creates a plain ticket with the same flags as
[`/draft-ticket` in pi](#architecture); only you can start it.
The skills run on Claude Code's native facilities: pi-specific mechanics carry inline
fallbacks, except `gatekeep-pr` and `housekeeping`, which dispatch whole duty
prompts through the harness's subagent tool (Claude Code's `Agent` tool).
`housekeeping` remains human-only: invoke `/gauntlet:housekeeping [<directory> | <pr>]`
or `/gauntlet:housekeeping --architecture <dir> [budget]` for the [architectural audit](skills/housekeeping/reference/architecture.md).
Its Claude Code fix jobs run serially; parallel fix jobs are unverified there.
On both harnesses, `gatekeep-pr` uses the same temporary continuation record
and action-scoped consent protocol; Claude Code uses native file operations
and a checklist when pi's tracker is absent. Native tool permissions still apply.

On Claude Code, the [worktree teardown hook](doc/configuration.md#worktree-teardown-hook)
for built-in removal in `gatekeep-pr`, `chase-bug`, and `housekeeping` needs
`jq` or `node` on `PATH`. Without either parser, cleanup continues without the hook.

`gatekeep-pr` keeps its run folder under the common Git directory's `gauntlet/tmp`
on both harnesses. Claude Code treats `.git` as a
[protected path](https://code.claude.com/docs/en/permission-modes#protected-paths).
Writes there prompt in `default` and `acceptEdits`, are decided by the classifier
in `auto`, are allowed in `bypassPermissions`, and are denied in `dontAsk`;
`permissions.allow` rules do not pre-approve them. A prompted write waits for the
operator. A denied run-folder mint follows the failed-mint path: the run stops
with the error before any record or tracker exists, with nothing to tear down
and no OS-temp fallback.

`forge-skill` is the authoring skill for skills, personas, prompt templates,
slash commands, and files the repo routes to it under
gauntlet's conventions (imperative voice, minimal diff, low conditionality,
extraction over 500 lines); Claude Code namespaces plugin skills, so it lists
as `/gauntlet:forge-skill` and coexists with the skill-authoring skill of
[obra/superpowers](https://github.com/obra/superpowers) - invoke the one
whose conventions the repo follows. This is the supported set. Not exposed,
in two classes: (a) genuinely pi-bound surface - the full gated pipeline
(brainstorm -> plan -> implement -> verify ->
finish), the spec council, the conformance gate, flow guards,
verify-before-ship, and all `gauntlet.*` settings, which depend on pi
extensions; (b) runtime-neutral procedures (e.g. review response and
worktree setup) that belong to the gauntlet run. They are not separate marketplace skills. For
Claude-Code-native equivalents of the methodology skills, see
[obra/superpowers](https://github.com/obra/superpowers).

### Setup

Add to your repo's `.claude/settings.json`:

```json
{
  "extraKnownMarketplaces": {
    "pi-gauntlet": {
      "source": { "source": "github", "repo": "jjuraszek/pi-gauntlet" }
    }
  },
  "enabledPlugins": { "gauntlet@pi-gauntlet": true }
}
```

Add `"ref": "vX.Y.Z"` to the source object to pin a tag; the default tracks the
default branch. Claude Code merges settings entries whole (no field-level
merge), so teams layering managed settings must carry the full objects.

Registration, installation, and enablement are distinct steps in Claude Code:
`extraKnownMarketplaces` registers the marketplace, `enabledPlugins` records
enablement intent. If a fresh machine shows the plugin as known but not
installed, run `/plugin install gauntlet@pi-gauntlet` once. Alternative path
without touching settings.json: `/plugin marketplace add jjuraszek/pi-gauntlet`,
then install.

Invocation: `/gauntlet:shape-ticket` (or bare `/shape-ticket` when unambiguous).

Updates: the plugin's marketplace `version` equals the npm version; the release
script writes it on every release, so Claude Code sees each release as a new
plugin version. `.claude-plugin/plugin.json` intentionally omits `version`, so
it cannot override the marketplace's release version. Third-party marketplaces
do not auto-update by default - run
`claude plugin update gauntlet@pi-gauntlet` or turn on auto-update for the
marketplace in `/plugin`. `claude update` updates Claude Code itself, not plugins.

Project instructions: Claude Code reads `CLAUDE.md`, pi reads `AGENTS.md` - a
symlink keeps one source of truth: `ln -s AGENTS.md CLAUDE.md`. The gauntlet
overrides ladder (`.pi/gauntlet.md` -> `gauntlet.md` ->
`doc/gauntlet.md`) works unchanged on Claude Code - it is a plain
file read.

**Trust gotcha:** the marketplace auto-activates only after you trust *that
exact repo folder* in interactive Claude Code. Trusting a parent folder,
`claude -p`, or SDK runs in untrusted folders silently skip
`extraKnownMarketplaces` with no error.

### Smoke test

`npm test` runs the pinned Claude Code development dependency against disposable
Git marketplaces and isolated homes. It checks actual session inventories for
fresh installs and cached upgrades: zero gauntlet agents, exactly the seven skills,
the `draft-ticket` command, and native helper availability. Negative controls reproduce the agent leak,
manifest conflict, full-skill scan, and a command entry that loads a whole directory. No credentials or model responses are
used; artifacts remain under the printed temp directory. Run it separately with
`node scripts/claude-plugin-smoke.test.mjs`; `CLAUDE_BIN` selects another binary
for compatibility testing. This test gates local releases and CI publication.

Use the interactive smoke below to check model-driven skill behavior and helper
execution before a Claude packaging release. For a candidate that is not yet
published, add its local marketplace checkout in an isolated `CLAUDE_CONFIG_DIR`
instead of the GitHub source. Stop before tracker writes.

1. Create a scratch repo and add the marketplace config:

       mkdir -p /tmp/cc-smoke/.claude && cd /tmp/cc-smoke && git init
       cat > .claude/settings.json <<'EOF'
       {
         "extraKnownMarketplaces": {
           "pi-gauntlet": {
             "source": { "source": "github", "repo": "jjuraszek/pi-gauntlet" }
           }
         },
         "enabledPlugins": { "gauntlet@pi-gauntlet": true }
       }
       EOF

2. Start Claude Code interactively in that directory: `claude`
3. When prompted, trust the folder (this exact folder - trust is what activates
   the marketplace; there is no separate marketplace prompt).
4. Run `/plugin` and confirm: marketplace `pi-gauntlet` is listed, plugin
   `gauntlet` is enabled. If it shows as known but not installed, run
   `/plugin install gauntlet@pi-gauntlet` and re-check.
5. Confirm exactly seven skills and one command are registered under the plugin
   (via the `/plugin` details view): shape-ticket, gatekeep-pr, check-delivery,
   chase-bug, linear, forge-skill, housekeeping, and the draft-ticket command.
6. Invoke `/gauntlet:shape-ticket` with a deliberately two-concern ask (e.g.
   "shape a ticket: CSV import for operators, plus a partner-facing status
   API") so the skill deterministically consults its
   `reference/split-axes.md` before proposing a split. Expected: skill
   activates, reads the reference file, reaches its tracker capability ladder
   without erroring on missing pi tools. Stop at the first human gate; write
   nothing to any tracker.
7. Invoke `/gauntlet:gatekeep-pr` in the scratch repo.
   Expected with no GitHub origin: the skill stops before provisioning with
   `discovery failed: origin is not a GitHub repository`. With a GitHub origin
   and no matching PR, expect `no open PRs awaiting <login>'s review in <owner/repo>`
   naming origin (`@me` when the viewer login is unreadable). Neither outcome
   reports missing pi tools or mutates the repo.
8. Invoke `/gauntlet:check-delivery` with no deliverable reference. Expected:
   the skill activates and asks for / reports a missing deliverable set - a
   reported skip, not a pass, and no pi-tool error.
9. Negative check: type `/gauntlet:gauntlet`. Expected: no such skill -
   the allowlist excluded it.
10. Optional validator pass: `claude plugin validate .` from a checkout of
    pi-gauntlet (strict mode if available). Expected: no schema errors.
11. Agent check: type `@gauntlet:` in the mention typeahead (or open the
    plugin's details). Expected: the plugin registers no agents - `"agents": []`
    in `.claude-plugin/plugin.json` suppresses the default `agents/` scan of the
    repo's pi personas. The marketplace uses `strict: true` so its skill allowlist
    can coexist with that manifest. Keep the skill allowlist in the marketplace:
    a manifest `skills` field adds to the default scan rather than restricting it.
    Direct `--plugin-dir` loading of the repository bypasses the marketplace's
    skill allowlist and is not the supported installation path.

## Project-specific overrides

Skills read the first `gauntlet.md` they find: `.pi/gauntlet.md`, `<repo root>/gauntlet.md`, then `<repo root>/doc/gauntlet.md`. Files are never merged. The repo root is `git rev-parse --show-toplevel`, or the current directory outside a repo. Put repo-wide rules in the repo's agent instructions (`AGENTS.md` in pi, `CLAUDE.md` in Claude Code). Put a rule for one skill directly under that skill's block heading; for the whole run, put it directly under `# gauntlet`.

### What you can tweak

Each `#` heading opens a block; each `##` heading belongs to the block above it. Block and section names are lowercase tokens. Setting keys can contain spaces. Every skill applies the listed shared sections and its own block, not another skill's block, text directly under `# shared`, or unlisted shared sections. The one cross-block read is the delivered status: when `## issue-tracker` sets no `delivered status`, `gauntlet` and `shape-ticket` read `target state` from `# check-delivery` `## delivery`, only to recognize a delivered ticket. The readers named here consume the settings; they are not a filter on which shared sections to apply.

- `# shared` - Settings with shared or package readers.
  - `## issue-tracker` - Tracker-facing skills and tracker-reading extensions. Selects the tracker, repo, and commands for ticket work, and sets the five [ticket status names](doc/configuration.md#ticket-lifecycle).
  - `## worktrees` - `gauntlet`, `gatekeep-pr`, `housekeeping`, `gauntlet-resume`. Sets the worktree location (`home`), creation command (`create`) and cleanup command (`destroy`).
  - `## verification` - `gauntlet`, `gatekeep-pr`, `chase-bug`, `housekeeping`. Sets `verification command`, `requires credentials`, and instructions for running checks.
  - `## cleanup` - `gatekeep-pr`, `gauntlet`. Lists ordered post-merge steps as `- <label>: <command or /skill:...>`. Commands can use `<issue>`, `<pr>` and `<merge-sha>`; skill steps keep their own gates. A repository whose `AGENTS.md` or a document it links names the delivery check as a post-merge step also lists it under `## cleanup` as `- check delivery: /skill:check-delivery <issue>`, so the after-merge menu shows one row for it.
  - `## siblings` - `shape-ticket`, `gauntlet`, `gauntlet-resume`, `gauntlet-performance` without paths, and the phase tracker extension. Declares eligible companions with `- sibling: <clone url>`; see the [URL and checkout rules](skills/shape-ticket/reference/repo-audit.md#prepare-the-run).
  - `## deployment` - `shape-ticket`, `gauntlet`. Describes what can deploy independently; without that evidence the work stays one artifact.
  - `## spec-index` - `gauntlet-spec-index`. Replaces the docs include list with `- docs: <glob>` entries; fixed exclusions still apply.
- `# gauntlet` - Every run file reads the text above the first section. Each phase reads its own section, not another phase's.
  - `## brainstorm` - The brainstorm phase.
  - `## plan` - The plan phase.
  - `## implement` - Both implementation engines (waves and loop).
  - `## verify` - The verify phase.
  - `## ship` - The ship phase.
  - `## happy-path` - The plan step, `plan-writer` on its behalf, and both implementation engines. Maps path prefixes to end-to-end commands.
  - `## documentation` - `documentation-impact.md`. Identifies the canonical project docs for each topic.
- `# gatekeep-pr` - `gatekeep-pr` reads `timeout minutes`, `merge policy`, `local verification`, `ci checks`, `issue fetch` and text directly under the heading. For custom superseded banners, state all three keys here at the merge base: `superseded mark prefix` (the literal prefix), `superseded full mark` (the regex for a full mark) and `superseded mark line` (the template with `<label>`, `<href>` and `<scope>`). Use the same prefix and pattern as verify; the gate does not read them from verify's override.
- `# shape-ticket` - Instructions for `shape-ticket`.
  - `## capabilities` - `shape-ticket`. Lists tools, commands and environments available for ticket work.
  - `## wording` - `shape-ticket`. Sets project rules for writing tickets.
- `# chase-bug` - Instructions for `chase-bug`.
  - `## response-channels` - `chase-bug`. Identifies where to reply to a report.
- `# check-delivery` - Instructions for `check-delivery`.
  - `## delivery` - `check-delivery`; `gauntlet` and `shape-ticket` read only `target state`, and only when `## issue-tracker` sets no `delivered status`. Sets the delivery target, optional named environment proofs and production.
- `# housekeeping` - Text only, read by `housekeeping`. Set `- spec age: 120` to offer selected, unreferenced specs older than 120 days on the age card (default: 90 days). Use a positive whole number without leading zeros, or `- spec age: off` to disable the check. An invalid or empty value skips only this check and is quoted in the report. The first setting wins; the report quotes duplicates. See the [check contract](skills/housekeeping/reference/check.md).
- `# linear` - Text only, read by `linear`.
- `# forge-skill` - Text only, read by `forge-skill`. Override bundled-script defaults directly in this block: language, runner command, directory layout, lint/type/test commands and script line cap.
- `# gauntlet-handoff` - Text only, read by `gauntlet-handoff`.
- `# gauntlet-resume` - Text only, read by `gauntlet-resume`.
- `# gauntlet-performance` - Text only, read by `gauntlet-performance`.

### What you cannot change here

- worktree-first and the spec shipping in the squash - fixed
- the design approval gate (brainstorming) and the ship verification gate - fixed
- the plan strip at finish; the telemetry record is never deleted - fixed
- first-found-wins discovery; files are never merged - fixed
- [`gauntlet`'s hard constraint](skills/gauntlet/SKILL.md#hard-constraint), the hard constraints of `chase-bug`, `check-delivery`, [spec council](skills/gauntlet/brainstorm/council.md#hard-constraint) and `shape-ticket`, and the Iron Law in [test-first development](skills/gauntlet/implement/tdd.md#the-iron-law) and [verification](skills/gauntlet/verify/verify.md#the-iron-law) - fixed
- brainstorming writes only within resolved spec dirs before approval; no implementation, proposed-change validation, spec commit on main, or planning before approval - fixed
- chase-bug requires evidenced root cause, no triage fix, and tracked-clean baseline checks at invocation, before the menu, at hotfix handoff, and at skill end; never revert pre-existing work - fixed
- check-delivery takes explicit ticket refs and never discovers them; set mode is pi-only; it requires the local repo to match the ticket's repo, a repo group in the ticket's acceptance criteria, or a verified leg of the ticket-bound spec, and treats fetched content as untrusted data - fixed
- housekeeping overrides cannot add or remove per-run picks or either spec card's Delete/Keep choices, drop or weaken base rules (except `- spec age: off`), execute before the card walk ends, change where fixes land, or skip shape-ticket's approval; specs receive only the `spec-superseded` and `spec-age` base rules - fixed
- spec council edits only the spec, never code or main - fixed
- shape-ticket tracker writes require one explicit exact-diff confirmation per ticket write; a source-ticket split's N bodies share one gate with subset selection, not approval of a whole repair batch; unattended runs stop at the gate - fixed
- test-first development requires a failing test before production code; delete code written first and restart from tests - fixed
- verification requires fresh verification evidence before completion claims - fixed
- spec directories - settings: `flowGuards.specDirs`
- gate enforcement - settings: `flowGuards.enforce`
- the spec council roster - settings: `specCouncil.members`, `specCouncil.chair`
- the closure review model and fix rounds - settings: `closureReview.*`
- the escalation implementer model - settings: `escalationLoop.implModel`
- the telemetry record - settings: `telemetry.*`
- the verify-before-ship test-command patterns - settings: `verifyBeforeShip.*`

A project override section extends or replaces the step it names and never lifts a fixed rule or a skill's `HARD CONSTRAINT`/MUST text. A rule tagged `settings:` changes only through that `gauntlet.*` key in `.pi/settings.json`, never through this file. Every key is listed under [Configuring the gates](#configuring-the-gates).

### Worked example: sibling worktrees (acme-api)

Complete `.pi/settings.json`:

```json
{
  "gauntlet": {
    "flowGuards": { "specDirs": ["docs/specs"] },
    "telemetry": { "enabled": false }
  }
}
```

Complete `.pi/gauntlet.md`:

```markdown
# shared
## verification
- verification command: make ci

Run it per service. Bare `pytest` skips integration tests.

## spec-index
- docs: `**/doc/**/*.md`
- docs: `handbook/**/*.md`

## worktrees
- home: ../acme-api-worktrees/<name>

## issue-tracker

Use the `jira` CLI (authenticated via `jira login`), not `gh` or `linearis`.

- read (full, incl. comments): `jira issue view ABC-123 --comments`
- search (bounded overlap check): `jira issue search --jql "project = ABC AND text ~ '<query>'"`
- create: `jira issue create --project ABC --type Task --summary "<title>" --description "<body>"`
- update: `jira issue edit ABC-123 --summary "<title>" --description "<body>"`
- post comment (approved Reporter note/evidence): `jira issue comment ABC-123 --body "<text>"`

## cleanup
- close ticket: jira issue move <issue> Done --comment "Delivered in <pr>, merged <merge-sha>."
- release: /skill:release
```

**`linear` setup:** preferred, not required - `linearis` installed and authenticated
(or a Linear MCP server as a fallback when `linearis` is missing). Without either, the
skill reports the gap and continues; it never blocks the run. Optional - the five
`## issue-tracker` keys in `# shared` (`tracker`, `workspace urlKey`, `default team`,
`self`, `id cache`); the full schema is documented once, in
[skills/linear/SKILL.md](./skills/linear/SKILL.md) - not restated here. Off switch:
set `tracker: github` or `tracker: none` there to disable Linear
entirely - no `linearis` probing, no prompts.

**Coexistence:** the five `## issue-tracker` keys compose with the free-form
command-mapping convention above, they don't replace it. `tracker:` adds exclusive
tracker selection; free-form verb mappings keep working both without a `tracker:`
key (ladder rung 1, as today) and as the mechanics source when `tracker:` names an
unknown value.

### Close verb defaults and overrides

`shape-ticket` resolves `close:` as a free-form command mapping under
`# shared` in `## issue-tracker`, not a sixth Linear configuration key. Its defaults are:

| Audit reason | GitHub reason | Linear status |
|---|---|---|
| Delivered | `completed` | `Done` |
| Superseded, premise contradicted, not reproduced | `not planned` | `Canceled` |
| Duplicate with a tracker-native target | `duplicate` | `Duplicate` |

GitHub uses one close-with-evidence command:
`gh issue close <n> --reason "<reason>" [--duplicate-of <ref>] --comment "<evidence>"`.
Linear posts evidence first with `linearis issues discuss <id> --body "<evidence>"`,
then closes with `linearis issues update <id> --status <Done|Canceled|Duplicate>
[--duplicate-of <ref>]`. A native duplicate target is a GitHub issue number or URL,
or a Linear identifier such as `ABC-123`, for the selected tracker. Only that
mapping includes `--duplicate-of`; a nonnative target uses `not planned` /
`Canceled` and keeps the reference in the evidence.

Add `- close: <command>` to that section to replace the entire close
sequence, including evidence posting. Override renamed Linear workflows there.
Section prose also applies: if a mapped state is reserved for humans, the menu
shows `Close as <reason> - run by hand: <operations>`; selecting it writes nothing.
Selecting an executable close row authorizes only its displayed operations and
evidence, not a body edit or Reporter note. This explicit close gate still applies
when ordinary status changes are described as "announced, not gated". This mapping
is separate from the `## cleanup` `close ticket` convention in the example above.
See the [tracker resolution ladder](skills/shape-ticket/reference/tracker-ladder.md)
for resolution details.

### Worked example: wrapper-managed worktrees (acme-mono)

Complete `.pi/settings.json`:

```json
{
  "gauntlet": {
    "flowGuards": { "specDirs": ["doc/specs"] }
  }
}
```

Complete `.pi/gauntlet.md`:

```markdown
# shared
## worktrees
- home: ../acme-mono-<name>
- create: script/worktree create <name> <subproject> --branch <branch>
- destroy: script/worktree destroy <name>

The wrapper symlinks build/ into the tree; never replace it with a directory.

## deployment

One deploy workflow ships the whole system at once - nothing ships independently.

# gauntlet
## happy-path

| Row | Paths | Command | Timeout |
|---|---|---|---|
| dashboard | `dashboard/` | `script/e2e-dashboard` | 3m |
| excavation | `excavation/` | `cd excavation && make e2e` | 2m |
| cross-cutting | `dashboard/`, `excavation/`, `docker-compose.yml`, `Makefile` | `script/e2e-stack` | 5m |

# check-delivery
## delivery
- target state: Ready
- deploy watch: gh run watch --workflow deploy.yml (run for <sha>)
- delivery target: curl -fsS https://staging.example.com/version | grep <sha>
- delivery target environment: staging
- environment production: curl -fsS https://example.com/version
- production: production
- timeout: 15m
- ref convention: (ref ABC-123)
- synthesized AC gaps: block
- descope edits: strikethrough
```

Here the existing delivery target proves staging; the production endpoint prints the running commit so the check can tell whether it contains the shipped commit. With only `delivery target`, the stages and acceptance verdicts stay the same: no production is named, and a second-pass entry naming an environment without a proof stays open.

For a repo that ships directly from its default branch, landing there proves production. Its whole delivery block can be:

```markdown
# check-delivery
## delivery
- production: default branch
```

The Happy path table selects a row by repo-relative path prefix. `cross-cutting` takes precedence when multiple project rows match or only its own paths match. No matching row means no run. Commands run through `bash -c` and must be self-contained, worktree-safe, tear down on `TERM`/`INT`, and leave no residue. Timeout accepts `s`, `m`, or `h` (default `10m`, malformed values fall back); GNU `timeout` or `gtimeout` is required, with `TERM` then `KILL` after 30 seconds. Exit `0` passes; `75` or `126` reports not run; other nonzero exits, timeout, or residue fail.

The [ticket lifecycle](skills/shape-ticket/reference/tracker-ladder.md#ticket-lifecycle-statuses) gives each of five roles a status name, matched ignoring letter case:

| Override key | GitHub default | Linear default | Written by |
|---|---|---|---|
| `parked status` | `Draft` | `Triage` | `shape-ticket`, for a ticket blocked on a missing value or outside input, or a repaired one that needs investigation outside the repo; `/draft-ticket`, for every ticket it creates |
| `ready status` | `Backlog` | `Backlog` | `shape-ticket`, for an actionable ticket |
| `working status` | `In progress` | `In progress` | `gauntlet`, when a run starts from the ticket |
| `delivered status` | `In review` | `Ready` | `check-delivery`, on its first pass |
| `final status` | `Done` | `Done` | `check-delivery`, on its second pass |

Set a key under `# shared` `## issue-tracker` to another name, or to `off` to disable that role. Without a `delivered status` line, `target state` under `# check-delivery` `## delivery` sets the delivered status, including `off`.

No reference a run writes closes the ticket at merge: it uses `(ref <ticket-id>)` by default and replaces closing words even in configured references.

On the first pass, approval records delivery and moves the ticket to its delivered status when enabled and available, without checking Integration entries. Once the ticket has a trusted `Delivered: <sha>` record for the shipped commit and is delivered (or the delivered status is `off`), run the check again or pick the same-call continuation when offered. The [second pass](skills/check-delivery/reference/second-pass.md) verifies delivery again and handles Integration entries. Only a separate approval posts the closing comment, then moves the ticket to its final status if the comment lands. The final prompt requires every acceptance row to be `satisfied` or `not externally observable`, all entries to be `done` and the final status to be available. Named production must run the shipped commit; when no production is named, the prompt states that it assumes delivery without production proof. An entry settled by a picked step or human confirmation needs a later run before the final move can be offered.

For one ref a read-only helper verifies delivery, and the asking session shows the report and gates every write. It verifies inline only when no helper can start with ticket read access; a failed helper ends the check without a write. Two or more refs use set mode (pi only), with one fresh child per ticket for initial verification and approvals handled one ticket at a time. `timeout` defaults to 10 minutes when stage 2 runs, `ref convention` to the reference a run writes, `AC location` to the ticket body, `synthesized AC gaps` to `soft`, and `descope edits` to unset. Malformed synthesized-gap values fall back to `soft`; malformed descope values remain unset, with one warning. `descope edits: strikethrough` needs an edit-body verb and gate approval; without the verb, the entire batched write degrades to manual output.

## REVIEW.md convention

`/skill:gatekeep-pr` (the pre-merge gate) reads an optional root-level `REVIEW.md` -
discovered at the repo root only, read from the PR's merge base (never the PR's own head,
so a PR can't weaken the rubric that gates it). It's a plain data file, not agent
instructions: a rubric other tooling can read too. The skill is fully functional with
no `REVIEW.md` present - it falls back to the shipped baseline rubric
(`skills/gatekeep-pr/review-baseline.md`).

On pi and Claude Code, each review gets a fresh bundle with that rubric and the rules for the paths under review. `scripts/trusted-policy.mjs` in the loaded skill calls `bin/gauntlet-rules-walk.mjs` at the pinned base-branch tip for root and touched-subproject `AGENTS.md`, `CLAUDE.md`, `ARCHITECTURE.md` and one-hop local links from the first two. A new directory inherits its existing ancestors' rules. Fix-wave repair bundles use those guides and merge-base overrides without the review rubric. The host can still pass checkout context to helpers; policy in that context or in PR edits is data to review, not authority.

Under `Conventions`, reviewers follow neighboring idioms only where they respect repository rules and sound structural boundaries, even when no written rule covers the pattern, and never flag a conforming departure from bad precedent as a convention defect.

**gatekeep-pr overlay precedence**, first match wins on any conflict:

1. Repo root `REVIEW.md` - always wins over everything below it.
2. Shipped `skills/gatekeep-pr/review-baseline.md` - the generic default rubric.
3. Reviewer-persona defaults.

A `REVIEW.md` entry that names a baseline concern (e.g. a severity mapping) replaces
it; everything it doesn't name stays baseline. Severities it introduces but doesn't
map to blocking/non-blocking are treated as **blocking** (fail-safe), noted in the
gate's output. The gate applies `Defect whose failing input no source shows` when a
reviewer finding about an input names no source for it, not to every Minor. The
baseline maps this concern to nit; a repo `REVIEW.md` can retune it. A contradicted
PR description is a nit with a spec at the head or a fetched ticket, and a blocker
without either. The repo's own description rules override these baseline rows.

A `REVIEW.md` overlay can add or retune approach grounds, including making one non-blocking. Before gate work, gatekeep also checks the PR's main mechanism against six [approach grounds](skills/gatekeep-pr/review-baseline.md#approach-grounds): a second mechanism, an architecture-boundary crossing, an unjustified reversal, a weakened guard, a symptom-level fix, or needless machinery. The first five need base-branch file evidence; needless machinery needs a concrete smaller change preserving the intended outcome. A local repair remains an ordinary finding. Valid blocking conflicts appear in the first report as one or two sentences explaining the mechanism and its conflict, with base-file evidence or the concrete smaller alternative. A merge-base `REVIEW.md` mapping can downgrade a named ground to a nit.

With open approach blockers before gate work, the first report also previews a [rejection note](skills/gatekeep-pr/reference/reject.md#draft-note) after its problems: what this PR builds, why it does not fit this repo, and what to do instead. The note covers only those conflicts in under 180 words, headings included. The checked note is saved and hashed before display, so later previews and posting use the same bytes; no note appears without an open approach blocker. The first initial or obstacle menu offers `reject` after `deliver` and `assess`, regardless of authorship, draft state or close permission. A blocking ground that recommends rejection moves it to row 1, with one sentence naming the first such conflict; needless machinery alone leaves the ordinary recommendation in place. The row opens the saved-note menu without posting or closing anything.

Type `overrule <n>` to set aside an approach problem at any time, or another finding-based problem after a repair returned it unfixed. Failing checks use `check <name> flaky | real | ci-broken` instead. The command records this run's disposition without resuming work, dismissing reviews or changing other merge prerequisites. An overruled requirement gap remains `not covered - overruled in this run` in coverage. Failed repairs explain what is blocked, why the repair stopped and what choices remain, under `Problem <n>` and three short headings.

Choosing work removes `reject` before any dispatch or write, even when the action fails or an assess pick has no blockers to post. Later menus cannot restore it. Choosing `back` from the reject menu also removes it for the run, without posting, closing or clearing blockers. After a repair push, review checks carried conflicts for resolution and reviews the repair delta; it does not judge the whole approach again. See the [pick lifecycle](skills/gatekeep-pr/reference/post-selection-loop.md#pick-lifecycle).

On the final menu, `fast-forward` appears below `merge` when the checked head contains the live base tip and the viewer can push directly to that branch. It offers to push the checked commits unchanged instead of merging through GitHub. Repository write access alone is not enough: gatekeep reads classic protection and every ruleset restricting direct updates, pull requests or merge queues. Classic protection, an unreadable permission or a rule the viewer cannot bypass for direct pushes hides the row. Each PR in a set is checked separately. An eligible author's ready-but-behind PR gets a rebase choice instead; landing takes a separate pick after the re-check. Neither row changes the recommendation.

When `deliver` or `deliver with nits` reaches its sync step, gatekeep rebases your PR onto the base by default if you are its non-bot author, the PR has no merge commits relative to the base, its head lacks the fetched base tip and a sync attempt remains. You do not need direct push access to the base branch. When the menu offers `no rebase`, type it before choosing a row to decline delivery rebases for that PR for the rest of the run. If delivery requires an update that would rebase the PR, gatekeep stops with an obstacle that names the required update and says you declined rebasing. It does not start a rebase or push with a lease. The refusal does not affect a separate final-menu `rebase` pick or the entry `--rebase` option.

`/skill:gauntlet` uses a [shared rules walk](skills/gauntlet/rules-walk.md) from brainstorming through verification. Codebase-verified design critics and whole-diff verification reviewers use the checkout's optional root `REVIEW.md` as plain rubric data, not instructions or a gatekeep-pr baseline overlay.

`/skill:housekeeping` also reads the optional root-level `REVIEW.md`. It reads repo
rule sources from the working tree for directory, uncommitted, and unpushed runs,
and from the merge-base commit for a PR run, never the PR head. Unlike gatekeep-pr, its fixed
[base rules](skills/housekeeping/reference/check.md#base-rules) win over conflicting repo
rules: `REVIEW.md` can add rules, scope rules to paths or skip paths, but cannot
remove or weaken a base rule. Only `- spec age: off` in the overrides file can
disable a base rule. Content rules and commands exclude the resolved spec and plan
folders: specs receive only the `spec-superseded` and `spec-age` base rules, and
plan files are skipped. A path skip applies to both spec rules too. Housekeeping records
the overridden repo rule's file and heading and names it on the card; with no repo
rule sources, the base rules run alone. See [the check contract](skills/housekeeping/reference/check.md).

Run `/skill:housekeeping --architecture <dir> [budget]` to check cross-file boundaries
before directory cleanup. The [audit](skills/housekeeping/reference/architecture.md)
reads the current checkout on any branch without fetching or changing files, the
index or refs. It checks layer crossings, dependencies on internals, untyped
interfaces, split ownership and work running in the wrong place. Each class card
shows verified examples and offers **Ticket** or **Ignore**, never Fix. Reply `go`
on an open card to skip cleanup and review only the tickets already picked, one
confirmation at a time. Answering the last card or finding no violations starts
normal directory cleanup, including its branch checks and fetch.

Check runs the shipped `gauntlet-rules-walk.mjs` with `--profile housekeeping` even for plain directory cleanup. Only `--architecture` runs the `arch-audit.mjs` validator.

For gatekeep-pr, `REVIEW.md` is a diff over the baseline, not a full rewrite. Starter template:

```markdown
# REVIEW.md

Severity mapping: Critical and Moderate findings block merge;
Minor is a nit. Migration-safety findings also block merge.

Project checks (in addition to the baseline):
- Schema migrations are additive and reversible - no destructive column drops
  without a documented backfill/rollback plan.
- New background jobs declare an explicit retry/backoff policy - unbounded
  retries block merge.

Everything else follows the shipped baseline rubric.
```

## Thin-wrapper contract

A consumer repo that wants its own trigger phrases for the pre-merge gate (e.g. "gate
 this PR", "ready to merge?") adds a wrapper skill that carries **zero data** - only a
name, its trigger phrases, and an instruction to follow `/skill:gatekeep-pr`. All
customization lives in three places, never in the wrapper itself:

- **`REVIEW.md`** - the review rubric (see above).
- **Operational settings in `gauntlet.md`** - put the verification command in `# shared`, and the gate's own keys directly under `# gatekeep-pr`:

```markdown
# shared
## verification
- verification command: <command>            # required unless documented elsewhere
- requires credentials: false                # optional; true => skill reports "not run" as missing evidence

# gatekeep-pr
- timeout minutes: 15                        # optional; default 15; sizes one watch window, not the delivery course
- local verification: always                 # optional; default (absent) = CI-first; "always" forces the local run even when exact-head CI is green
- ci checks: <comma-separated check names>   # optional; narrows which checks count as evidence; absent = all checks on the assessed head
- issue fetch: <command with <ref> placeholder>   # optional, replaces gh issue view
- merge policy: squash | merge-commit | rebase   # optional; default squash; chooses gh pr merge flag for final merge only, never sync strategy or approval
```

- **Follow-up steps in `# shared` under `## cleanup`** - the ordered steps selected through the post menu. Worktree placement uses `## worktrees` in the same block.

Anything a wrapper skill contains beyond trigger phrases is misplaced - move it to
`REVIEW.md` or the overrides file instead.

## Configuring the gates

Settled skill-owned turns carry a machine-readable first line identifying a gate, question, or terminal outcome. Programs answering these turns use the [gate inventory and reply contract](doc/gate-contract.md); the rendered row bodies define valid replies.

Choose the loop engine with row 2, configure the per-row allowance and worker model, and operate the planless ledger through [Loop engine operations](doc/configuration.md#loop-engine-operations). Its `--allowance=N` flag shows the resolved default; `2 --allowance=6` sets the progress check at six attempts per row for one run. Auto-apply amends is the default; add `--amends-stop` to retain amendment review. Resume preserves an existing allowance and stops on a ledger without `allowance:` or `returned:`, or with `cap:`. Specs without an Engine header use waves. Commits, squash subjects and PR titles share the [message contract](skills/gauntlet/commit-message.md): one plain imperative sentence, no label prefix and an explanatory body. Loop attribution lives in the ledger's `returned:` header or an outside-ledger return file, while repair counts and window resets come from ledger decisions, never commit subjects. The [engine contract](doc/implement-engines.md#ledger-returns) describes admission and the one-time legacy conversion route.

| Want to ... | Read |
|---|---|
| Author an implement engine | [Implement engine contract](doc/implement-engines.md) |

The conformance gate's model, the spec council's roster, and the phase-tracker's flow guards are all configured per pi preset (or per repo, via `.pi/settings.json`). Keys below are relative to `gauntlet`.

The earlier key `piGauntlet` is deprecated. A file without a `gauntlet` key still uses its `piGauntlet` block, and a TUI session names that file in a startup warning. Rename the key in place: a file with both keys ignores `piGauntlet` entirely. The same applies to child settings, where pi-cohort merges an agent's `settings` override into a copy of your `settings.json` - [detail](./doc/configuration.md#settings-key).

| Key | Owner (extension) | Default | Effect |
|---|---|---|---|
| `specCouncil.members` | phase-tracker (`gauntlet_setting`), spec council | `[]` (worker critique) | council models for the spec critique - [detail](./doc/configuration.md#spec-council) |
| `specCouncil.chair` | same | unset (inherits the main loop) | chair model - [detail](./doc/configuration.md#spec-council) |
| `closureReview.enforce` | phase-tracker | `true` | conformance gate on/off - [detail](./doc/configuration.md#conformance-gate-model) |
| `closureReview.model` | phase-tracker | unset (inherits) | conformance reviewer model - [detail](./doc/configuration.md#conformance-gate-model) |
| `closureReview.maxFixRounds` | phase-tracker | `5` | fix rounds before escalation - [detail](./doc/configuration.md#conformance-gate-model) |
| `specIndex.readLimit` | brainstorm | `100000` | passage text and headers in characters, per checkout and corpus - [detail](#spec-search-index) |
| `closureReview.staleSpecLimit` | verify and PR gate | `20` | maximum earlier specs judged per check; verify takes design-named specs first, the gate takes ranked hits first - [detail](./doc/configuration.md#conformance-gate-model) |
| `escalationLoop.implModel` | phase-tracker | unset (main loop) | execution escalation with or without amend permission; review escalation remains separate - [detail](./doc/configuration.md#escalation-loop) |
| `loopEngine.maxIterationsPerRow` | phase-tracker | `4` (floor `1`) | fresh-ledger per-row allowance; run override with `2 --allowance=N` - [detail](./doc/configuration.md#setting-and-command-resolution) |
| `loopEngine.escalateAfter` | phase-tracker | `3` (floor `1`) | pre-dispatch threshold; escalated attempt index is value + 1, clamped to the last allowed attempt - [detail](./doc/configuration.md#setting-and-command-resolution) |
| `phaseModels.plan` / `.implement` / `.verify` / `.ship` | phase-tracker | unset (no switch) | `provider/id[:level]` applied persistently at that phase's start - [detail](./doc/configuration.md#phase-models) |
| `flowGuards.enforce` | phase-tracker | `true` | phase gates on/off - [detail](./doc/configuration.md#phase-tracker) |
| `flowGuards.specDirs` | phase-tracker, plan-tracker; telemetry, spec-index and housekeeping consumers | `["doc/specs", "docs/specs"]` | where specs and sibling plans live - [detail](./doc/configuration.md#phase-tracker) |
| `verifyBeforeShip.testCommands` | verify-before-ship | the `DEFAULT_TEST_COMMANDS` patterns in `extensions/lib/gauntlet-settings.ts` (make, npm, pnpm, yarn, pytest, rspec, cargo, go) | patterns that count as a test run - [detail](./doc/configuration.md#verify-before-ship) |
| `verifyBeforeShip.warningReference` | verify-before-ship | unset | pointer shown with the warning - [detail](./doc/configuration.md#verify-before-ship) |
| `telemetry.enabled` | telemetry | `true` | record each flow - [detail](./doc/configuration.md#telemetry) |
| `telemetry.remote` | telemetry and readers | `origin` | separate telemetry repository URL - [detail](./doc/configuration.md#telemetry) |
| `telemetry.buckets` | telemetry | test / docs / config globs (`DEFAULT_TELEMETRY_BUCKETS`) | file classification - [detail](./doc/configuration.md#telemetry) |

For Markdown instructions rather than runtime settings, use [Project-specific overrides](#project-specific-overrides). Repo-local settings replace each configured second-level object wholesale; see the [deep reference](./doc/configuration.md).

## Relationship to the other repos

pi-gauntlet is the process layer: it enforces the workflow, but every reviewer and implementer it dispatches runs through [pi-cohort](https://github.com/jjuraszek/pi-cohort)'s `subagent()` - that's a hard dependency, not an integration you can skip. [pi-condense](https://github.com/jjuraszek/pi-condense) is optional but keeps a long gated run's context (and cost) from growing unbounded across all those dispatches. [pi-quiver](https://github.com/jjuraszek/pi-quiver) is complementary - if a brainstorm or implementation step needs to pull in a real doc or web page, that's what ingests it safely.

## Roadmap

Nothing committed beyond what's shipped. Changes land via [CHANGELOG.md](./CHANGELOG.md).

## Lineage

pi-gauntlet's skill methodology was inspired by [obra/superpowers](https://github.com/obra/superpowers) (MIT, Copyright (c) 2025 Jesse Vincent), by way of [coctostan/pi-superpowers-plus](https://github.com/coctostan/pi-superpowers-plus). The pi runtime integration, enforced phase gates, multi-model spec council, conformance-review gate, and parallel execution waves are pi-gauntlet's own. Thanks to the upstream authors; their copyright is preserved in [`LICENSE`](./LICENSE).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) - issues follow a Context / Problem / Idea / Acceptance Criteria template; PRs run the [pi-gauntlet](https://github.com/jjuraszek/pi-gauntlet) workflow (one-liners exempt from ceremony, never from keeping docs truthful).

## Support

[Buy me a coffee](https://buymeacoffee.com/jjurasszek) if this saves you time.

## License

MIT. See [`LICENSE`](./LICENSE). Portions derive from obra/superpowers (MIT) and coctostan/pi-superpowers-plus; their copyright notice is preserved in `LICENSE`.
