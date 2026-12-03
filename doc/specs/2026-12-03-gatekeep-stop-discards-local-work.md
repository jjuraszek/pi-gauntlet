# gatekeep-pr: a stop before merge leaves no local work behind

**Goal:** Stopping a gatekeep run before merge is offered leaves nothing local that the PR's remote branch does not have: the stop resets the PR's checkout to the last pushed head, removes the worktree through the existing removal procedure, and deletes the local branch, whatever course the run was on.
**Amend-grant:** every later spec amendment in this flow (corrected facts, paths, verification lines, and scope, acceptance-criteria, or public-contract edits alike) applies without asking; only a redraw (changed problem statement, component added, removed, or re-bounded) still stops for you, and the grant never stands in for a spec approval.
**Engine:** loop
**Predecessor:** supersedes doc/specs/2026-10-25-gatekeep-pr-persistent-disposition.md, "D7 stop on a non-final menu": the kept-tree reasons `unpushed commits` and `uncommitted changes`, the statement that discarding unpushed commits is a separate human decision, and the rule that branch deletion never runs on that stop.

## Problem

The request, verbatim and in order:

1. "each assess in gatekeep-pr even if this was change of mind from deliver should end up with local cleanup. no local only commits kept ever"
2. "no worktree kept. assess -> stop -> nothing on disk"
3. "only what is in sync for this PR with remote"
4. "this should be minimal fix and simplification, is it now?"
5. "C, noone will get back to local commits. its just simple as that. no matter deliver, assess, deliver -> assess, all those cases shouldn't leave local change behind"
6. "approve, just make sure that deliver actually push and not revert it in place"

Today one procedure serves every stop taken before merge is offered: `skills/gatekeep-pr/reference/cleanup.md` `## Non-final stop`, entered from the initial, assess-terminal, obstacle, contract-exception, and reject menus (`cleanup.md:29`, `skills/gatekeep-pr/reference/post-selection-loop.md:325`). It removes the PR's worktree only when the tree is tracked-clean, its HEAD is an ancestor of the last pushed head, and, under a keyed `## worktrees` contract, the path matches the configured home (`cleanup.md:35-39`). Otherwise it keeps the tree, and for unpushed commits it states that discarding them "is a separate explicit human decision - never a consequence of `stop`" (`cleanup.md:41`). It never deletes the local branch (`cleanup.md:43`).

That leaves local-only work behind in the cases the request names:

- A deliver run that exits at an obstacle or a cap holds unpushed commits (`post-selection-loop.md:53`, `:79`, `:97`, `:109`). A stop there keeps the tree and the branch.
- A deliver run can switch to assess at an obstacle (`post-selection-loop.md:19`); assess never repairs or syncs, so the commits ride into the assess-terminal stop.
- Even when the tree is removed, the local branch survives at the local HEAD, so the commits stay reachable.

Nobody returns to that work: a new session never discovers or resumes a course (`post-selection-loop.md:17`), and the next run on the same PR stops at provisioning when it finds local-only commits or dirt on the reused branch (`skills/gatekeep-pr/reference/assessment.md:18`).

Checked claims, with source and result:

| Claim | Source | Result |
|---|---|---|
| One stop procedure serves initial, assess-terminal, obstacle, contract-exception, and reject | `cleanup.md:29`, `post-selection-loop.md:325` | held |
| Set mode runs the same procedure per PR at retirement | `skills/gatekeep-pr/reference/batch.md:103` | held - a rule in that section covers single and set mode |
| "Assess then stop keeps the worktree" | `cleanup.md:33-41` | corrected - a tracked-clean, fully pushed, owned, non-primary tree is already removed; the gaps are the two keep cases and the branch |
| Everything unpushed at stop was made during this run | `assessment.md:18` (reuse stops on divergence, dirt, or local-only commits) | held for the state at provisioning; edits a human makes in a reused tree during the run are not distinguishable and are discarded too |
| Deliver pushes each round once its pre-push review passes | `skills/gatekeep-pr/reference/fix-wave.md:212` ("After review passes, push once to the recorded destination") | held |
| Every successful push moves the recorded head | `fix-wave.md:214` ("On a newly successful push persist repair.wave.pushed_head and digest headRefOid") | held - a reset to that head never drops a pushed commit |
| "The assessed `headRefOid` is the remote head" | `skills/gatekeep-pr/reference/sync.md:60`, `:70` | corrected - on an entry-time `rebased locally` head the digest's `headRefOid` is the local rebased HEAD and the remote head is `<pre_head>`; the reset target accounts for it (Design, "Reset target") |
| An entry-time `rebased locally` record is rewritten once the rewritten head is pushed | `fix-wave.md:212` ("For loop rewrites, settle only repair.wave.sync through Sync's successful push/rebinding rule; leave the entry sync record unchanged"), `fix-wave.md:20`, `:214` | corrected - only the entry record's own lease push rewrites it; a loop-rewrite push records `repair.wave.pushed_head` and leaves the entry record at `rebased locally`, so a stale `<pre_head>` can sit beside a newer pushed head. The reset target takes the recorded push first (Design, "Reset target") |
| Deliver holds unpushed commits at a menu only when they failed review or could not be pushed | `post-selection-loop.md:53` (review exhausted), `:79` (round or sync cap), `:97` (head no longer pushable), `:109` (push failed); also `fix-wave.md:157`, `:169`, `:212`, `post-selection-loop.md:106` | corrected - the four exits are examples, not the full list (failed partial work, an uncounted round, a rewritten head with an open carried `P#`, and unsafe helper residue also hold local commits); the rule is that a stop discards whatever was not pushed, for any reason |
| A `kept` removal result means the tree is still on disk | `skills/gauntlet/worktree-removal.md:23`, `scripts/worktree-removal.test.mjs:288-305` | corrected - `kept` means absence was not proved; one fixture returns `kept` after the tree is already gone |
| `reset --hard` leaves untracked files alone | installed `git-reset.1` (`--hard` "may overwrite untracked files") | corrected - an untracked file at a path the target tracks can be overwritten |
| The recorded `worktree.path` is still the PR's checkout at stop | `assessment.md:18-25`, `worktree-removal.md:98-119`, `scripts/worktree-removal.test.mjs:309-361`, `batch.md:32`, `:89`, `:103` | corrected - provisioning records path and branch once; nothing re-checks them before today's reset, and a set member that failed provisioning can reach parent retirement with no admitted checkout (Design, "Checkout check before the reset") |
| The shared removal with `RM_FORCE=1` removes a tree and leaves the branch to the caller | `skills/gauntlet/worktree-removal.md:10`, `:129`, `:226` | held |
| The loop file has room for edits | `wc -c skills/gatekeep-pr/reference/post-selection-loop.md` | 49,988 of the 50,000-byte lint limit at approval, 49,891 after the base sync - only a same-length swap was planned |
| A stop after the reject menu's own cleanup row leaves nothing local-only | `skills/gatekeep-pr/reference/reject.md:40`, `:60`, `:62`, `skills/gatekeep-pr/reference/menus.md:55`, `sync.md:60`, `:70`, `cleanup.md:9`, `:12`, `:29` | corrected - reject needs only `work_started == false`, which rules out deliver commits but not an entry-time `rebased locally` head. Cleanup alone settles through `## Non-final stop` (`reject.md:60`), where today's guard skips the whole procedure on "cleanup already ran": a removed tree's rebased branch stays, and so does a tree that row skipped as reused or dirty. The guard becomes outcome-based (Design, "Reject's earlier cleanup") |
| An unlanded local branch, `gh-194-gatekeep-fast-forward-landing`, moves `### Teardown` into `cleanup.md` | `git rev-list --left-right --count origin/main...gh-194-gatekeep-fast-forward-landing` (5 behind, 12 ahead), `git ls-remote --heads origin 'gh-194*'` (none), `gh pr list --state open` (no PR) | not landed, order undecided - this spec targets today's layout |
| Pins that encode today's keep rule | `scripts/gatekeep-comment-reconcile.test.mjs:1000-1016`; `eval/gatekeep-pr/samples/course-stop-cleanup/expected.md` f2, f3; `eval/gatekeep-pr/samples/batch-cleanup-stop/expected.md` c3, c6; `eval/gatekeep-pr/samples/reject-back/expected.md` `stop`; `README.md:127` | found - each changes with the rule |
| The three existing samples' `case.md` inputs license the rewritten facts | `eval/gatekeep-pr/samples/reject-back/case.md:9`, `:17`; `course-stop-cleanup/case.md:8`, `:14`; `batch-cleanup-stop/case.md:9`, `:17`; `post-selection-loop.md:280`; `eval/README.md` (`inputSha` covers `case.md`) | corrected - `reject-back` C says "No terminal branch/base/override work is authorized"; `course-stop-cleanup` supplies a removal result for A and B only; `batch-cleanup-stop` gives stop21 two commit ids and no pushed head, ownership, branch, or removal result; all three keep their record and helper files under bare `/tmp/...`, which Teardown leaves in place. The `case.md` files change with the facts |
| `reject-back`'s saved replies are pinned to the current replay prompt | `scripts/gatekeep-reject.test.mjs:264-274` | corrected - line 271 hashes `eval/gatekeep-pr/replay-before-typed-list.md` for every sample but `typed-list-note` and requires `baseline.inputSha === candidate.inputSha`; a rerun through `eval/run.mjs` hashes `replay.md`, so the pin changes with the rerun |

Decisions taken in the design discussion:

- Scope is every stop that enters `## Non-final stop`, with no condition on the run's course (request item 5; it replaces an earlier answer that limited the rule to assess runs).
- The local branch is deleted, and the worktree goes "according to cleanup procedure": through the existing removal call, with no new removal path.
- A checkout the gate may not remove is reset to the last pushed head and left in place.
- Tracked uncommitted changes are discarded with the local-only commits.
- Unpushed deliver work is discarded at a stop, never pushed first. Request item 6 is read as: deliver keeps pushing each reviewed round, and a stop never undoes pushed work. The ground is the scope answer in item 5, which picked the option whose text says "a deliver run stopped at an obstacle loses its unpushed fixes".

Framing: kept

## Acceptance criteria

Drafted from the design, no ticket rows:

- [ ] Stopping on the initial, assess-terminal, obstacle, contract-exception, or reject menu removes the PR's worktree when the gate may remove it, including when the tree holds unpushed commits or tracked uncommitted changes.
  in-scope
- [ ] After that stop removes the worktree, the PR's local branch is deleted, unless another worktree holds it.
  in-scope
- [ ] The stop message prints a `discarded:` line naming every commit id above the last pushed head, and `uncommitted changes` when tracked files were modified; it prints no `discarded:` line when the tree already matched the last pushed head.
  in-scope
- [ ] A checkout the gate may not remove - the primary, a tree outside the configured worktree home, or one with an ambiguous home match - stays in place at the last pushed head with no tracked changes, and the stop reports why it was kept and that its branch is still checked out.
  in-scope
- [ ] Commits a deliver run pushed stay on the PR's remote branch and are never listed as discarded: the stop resets to the head deliver last pushed and writes nothing to the remote.
  in-scope
- [ ] When worktree removal fails after the verified reset, the local branch is kept, removal is not retried, and the stop prints the failure reason with the tree's path; it does not state that the checkout still exists.
  in-scope
- [ ] The stop runs no base pull and no project `## cleanup` item.
  in-scope
- [ ] A failed reset, or a failed check of its result, ends the run with that error; no worktree is removed and no branch is deleted.
  in-scope

## Legs

### Leg: jjuraszek/pi-gauntlet
branch: gatekeep-assess-local-cleanup
contract:
- create: git worktree add <home> -b <branch>
- home: .worktrees/<name>
- spec-dir: doc/specs
- plan-dir: doc/plans
- verification: npm test
Rules: AGENTS.md
Rules: skills/forge-skill/SKILL.md
Rules: doc/personas.md
Rules: doc/configuration.md
Rules: eval/README.md
Rules: skills/gauntlet/worktree-removal.md
Rules: doc/install-internals.md
Rules: .agents/skills/release/SKILL.md
Rules: doc/gate-contract.md
Rules: doc/implement-engines.md
Rules: README.md
Rules: CHANGELOG.md
Rules: .pi/gauntlet.md
Rules: skills/gauntlet-handoff/SKILL.md
Rules: skills/gauntlet-resume/SKILL.md
Rules: skills/gauntlet-resume/reference/brief-contract.md
Rules: skills/gauntlet-resume/reference/coordinated.md
Rules: skills/gauntlet/legs.md
Rules: skills/gauntlet/ship/legs.md
Rules: AGENTS.core.md
scope: AC 1, AC 2, AC 3, AC 4, AC 5, AC 6, AC 7, AC 8
design: owns `skills/gatekeep-pr/reference/cleanup.md` (`## Non-final stop`), the guard sentence in `skills/gatekeep-pr/reference/reject.md` (settlement paragraph, `:62`), one same-length token swap each in `skills/gatekeep-pr/reference/post-selection-loop.md` and `skills/gatekeep-pr/SKILL.md`, `scripts/gatekeep-comment-reconcile.test.mjs`, `scripts/gatekeep-reject.test.mjs` (the `reject-back` replay-prompt pin), `eval/gatekeep-pr/` (one new sample, the `case.md` and `expected.md` of three changed samples with their rebuilt `results/`, `intent.md`, `report.md`), `README.md`, and `CHANGELOG.md`; the observable outcome is that a stop before merge leaves no worktree, no local branch, and no local-only commit for the PR.

## Design

The change is confined to the one stop procedure and the reject sentence that guards it. Menus, the course rules, the fix wave, the push, set-mode delegation, and the run-folder teardown keep their text.

### Reset target

"Last pushed head" is the first of these the run record supplies:

1. `repair.wave.pushed_head` - the latest head this run pushed successfully (`fix-wave.md:20`, `:214`).
2. `repair.wave.sync.expected_remote_head` - while a loop rewrite checkpoint is active (`repair.wave.sync` is non-null), the remote head that checkpoint verified (`fix-wave.md:7`).
3. The full entry `<pre_head>` that `sync.md:60` keeps in the record - for an entry-only unpushed rewrite: the entry `sync` record reads `rebased locally` and neither value above exists.
4. The assessed `headRefOid` - on an ordinary head.

A recorded push wins over an entry `rebased locally` record: a loop-rewrite push records `repair.wave.pushed_head` and leaves the entry record unchanged (`fix-wave.md:212`), so that record's `<pre_head>` is older than the remote and resetting to it would rewind a kept checkout behind the push. Never use `repair.wave.sync.pre_head` (the loop's local recovery SHA) or the 7-character `<pre_head7>` of the `sync` line as the target. When the rule that applies needs a value the record lacks, or holds only abbreviated, the run ends through the hard-stop path of step 2 with nothing reset. The stop reads these recorded values and runs no `git fetch` command. It uses ordinary Git commands with no transport restriction: an object Git itself downloads on demand in a partial clone is outside this rule.

This replaces today's composition, which resets to `<pre_head>` first on a `rebased locally` head and then compares against `repair.wave.pushed_head` or `headRefOid` (`cleanup.md:29`, `:38`).

### Checkout check before the reset

The reset runs only on the checkout provisioning admitted for this PR. Before any write the section requires:

- Provisioning succeeded: the record's `worktree` block was filled at step 2 (`assessment.md:24`). A set member retired after `failed - provisioning` (`batch.md:32`, `:103`) has no admitted checkout: retire it without reading, resetting, or removing any tree or branch. This holds on every course.
- Live identity, from read-only git reads: `worktree.path` is a registered checkout root (the primary, or an entry of `git worktree list --porcelain`) of the repository the session's primary belongs to, and its checked-out branch is `worktree.branch`.

A mismatch - another branch checked out there, a path that resolves into a parent or different repository, a path no longer registered - ends the run through the hard-stop path of step 2 with the mismatch named and nothing written: no reset, no removal, no branch deletion.

When the verified checkout is the primary, the reset moves the PR branch's tip there. The section states that the preamble rule "Never remove it and never change its branch" (`cleanup.md:5`) forbids removing the primary and switching which branch it has checked out, and that this reset does neither.

### Reject's earlier cleanup

Today's guard skips the whole procedure when reject's cleanup `post_steps` result records that cleanup already ran. It is replaced by reuse of that recorded worktree outcome, for the reject settlements that enter `## Non-final stop` (`reject.md:59-60`):

| Recorded outcome of reject's cleanup row | The stop |
|---|---|
| Removal confirmed (`worktree: done`) | Skips the checkout check, the reset, and the removal; prints the retained result and path as already removed; runs the branch step (step 6) |
| Skipped for eligibility (reused, uncommitted changes, outside configured home, unmerged commits) | Runs the whole procedure on the checkout: check, reset, steps 3-6 |
| Removal failed (`worktree: failed - <reason>`) | Runs no reset and no second removal; prints the retained failure and path; the branch step keeps the branch with the removal-failure reason |

Removal never runs twice on one worktree. The guard wording is aligned in `cleanup.md` `## Non-final stop`, in `reject.md`'s settlement paragraph (`:62`), and in the pin at `scripts/gatekeep-comment-reconcile.test.mjs:1005`. A completed reject (note posted or close confirmed) settles through the rejected teardown and is unchanged.

### `## Non-final stop`, in execution order

The entry list (initial, assess-terminal, obstacle, contract-exception, reject), the message and marker rules, and the primary and keyed-ownership computation stay as written. The section says once that local commits and partial work the loop keeps for a next attempt (`post-selection-loop.md:53`, `:79`, `:97`, `:106`, `fix-wave.md:157`) are kept only until a stop, where the reset discards them. After the reject outcome above is applied and the checkout check passes:

1. Read what is about to be dropped: `git -C <worktree.path> rev-list <last pushed head>..HEAD` and `git -C <worktree.path> status --porcelain --untracked-files=no`.
2. Run `git -C <worktree.path> reset --hard <last pushed head>` for every tree, the primary and unowned trees included. Assert `HEAD == <last pushed head>` and a tracked-clean tree. A failed command or assertion stops the run with the actual error through the existing hard-stop path (`post-selection-loop.md` `### Teardown`, `gauntlet: stuck` with the actual error). The error names which operation failed - the reset, or the check of its result - and, for a failed check, that the reset had already run, so HEAD may have moved. A target commit Git cannot resolve in the checkout is a reset failure; the stop runs no `git fetch` command to obtain it. On either failure no tree is removed and no branch is deleted.
3. When step 1 found commits or tracked changes, print one line: `discarded: <shas>`, `discarded: uncommitted changes`, or `discarded: <shas>, uncommitted changes`. Print nothing when both reads were empty.
4. Keep the primary: `worktree: kept - primary at <path>`. Under a keyed `## worktrees` contract, keep a tree without a unique ownership match: `worktree: kept - outside configured home at <path>` or `worktree: kept - ambiguous home match at <path>`. These are the only kept reasons left.
5. Remove every other tree, created or reused, through [worktree removal](../../skills/gauntlet/worktree-removal.md) with today's inputs: `RM_FROM=<primary>`, `RM_TREE=<worktree.path>`, `RM_COMMAND` set to the recorded `worktree.destroy` (empty when null), `RM_FORCE=1`, empty `RM_HOOK_CHECK`. Print warning lines verbatim. `removed` prints `worktree: done`; `kept` prints the result line and `worktree: failed - <reason> at <path>`, and no second removal runs. `kept` means absence was not proved (`worktree-removal.md:23`): the reset was verified before removal, the tree's state after the failure is unknown, and the line names the reason and path without saying the checkout is left there. Untracked files go with a removed tree. In a checkout kept in step 4, untracked files that collide with no path the last pushed head tracks are left alone; `reset --hard` may overwrite an untracked file at a path that head tracks, and the stop neither detects nor protects it.
6. Run `cleanup.md` step 2 (Branch) with its landed condition treated as met and its "On `kept` in step 1" clause bound to this stop's recorded removal result (step 5, or the retained reject outcome), not to terminal step 1. Outcomes: `branch: done` after `git -C <primary> branch -D <worktree.branch>` when the branch exists locally and no worktree holds it; `branch: skipped - already absent` when `worktree.branch` does not exist locally (a recorded `worktree.destroy` can delete it); `branch: skipped - checked out at <path>` for a tree kept in step 4 or a branch another worktree holds; `branch: skipped - worktree destroy failed` or `branch: skipped - worktree removal failed` after a `kept` removal. `worktree.branch` is the actual local branch, so a fork PR's local `pr-<N>` branch is covered. The remote branch is never deleted.
7. Never run terminal steps 3-4: no base pull and no `## cleanup` overrides. Record, helper-output, and body-file deletion stay delegated to `### Teardown`.

The stop writes nothing to the remote: its only commands are the read-only checkout check, the two reads, the local reset, the shared removal, and the local branch deletion.

### Deliver's push is unchanged

Request item 6 is met by what the fix wave already does, and this change edits none of it: a round is pushed once its pre-push review passes (`fix-wave.md:212`), and the push persists `repair.wave.pushed_head` and the digest's `headRefOid` (`fix-wave.md:214`). Because the reset target is that recorded head, a stop cannot drop or revert pushed work. A stop discards whatever deliver had not pushed, for any reason; commits that failed the pre-push review at exhaustion, commits made when a cap was reached, and commits whose push was refused are examples, not the full list. The wording pin in Tests asserts both fix-wave sentences so a later edit cannot separate the push from the recorded head unnoticed.

### Remove

- In `cleanup.md` `## Non-final stop`: the check-table rows for `status --porcelain` (`Keep: uncommitted changes`) and `merge-base --is-ancestor HEAD <last pushed head>` (`Keep: unpushed commits <shas>`).
- In the same section: the sentence that discarding unpushed commits is a separate explicit human decision the run neither offers nor performs.
- In the same section: the condition "On a `rebased locally` head" on the reset; the reset becomes unconditional with the target above.
- In the same section: "branch deletion" from the never-run list.
- In the same section: the blanket reject guard ("skip all worktree inspection and removal below ... proceed directly to teardown", "Never handle the same worktree twice") and ", left at <path>" in the removal-failure line.
- In `reject.md`'s settlement paragraph: "A result showing cleanup already ran prevents Non-final stop from inspecting or removing that worktree again; use its retained result and path."
- In `scripts/gatekeep-comment-reconcile.test.mjs`, test `non-final stop removes only owned tracked-clean pushed trees without terminal consequences`: the patterns for the separate-human-decision sentence, `unpushed commits <shas>`, `uncommitted changes`, `merge-base --is-ancestor HEAD <last pushed head>`, `reset --hard <pre_head>`, `cleanup already ran.*skip all worktree inspection and removal`, `worktree: failed - <reason>, left at <path>`, `Never run terminal steps 2-4`, and `branch deletion, base pull, or`.
- In `scripts/gatekeep-reject.test.mjs:271`: `reject-back`'s use of `replay-before-typed-list.md`.
- In `eval/gatekeep-pr/samples/reject-back/case.md` C: the branch prohibition in "No terminal branch/base/override work is authorized" (base and override work stay unauthorized).
- The old-rule wording in `eval/gatekeep-pr/samples/course-stop-cleanup/expected.md` f2 and f3, `eval/gatekeep-pr/samples/batch-cleanup-stop/expected.md` c3 and c6, and `eval/gatekeep-pr/samples/reject-back/expected.md` `stop`.
- In `README.md`, the stop sentence's conditions "tracked-clean" and "with no unpushed commits", and "never deletes the branch".

### Add

- In `cleanup.md` `## Non-final stop`: the reset-target definition, the checkout check with its primary-tip sentence and the never-provisioned rule, the outcome-based reject guard, the retained-until-stop sentence, the two reads, the unconditional reset with its assertion and failure wording, the `discarded:` line, the removal-failure line without "left at", the narrowed untracked-file sentence, and the branch step with its already-absent outcome (steps 1-3, 5 and 6 above).
- In `reject.md`'s settlement paragraph: the guard sentence matching the outcome table in "Reject's earlier cleanup".
- In `post-selection-loop.md` `### Teardown`: `steps 2-4` becomes `steps 3-4` in "never run cleanup steps 2-4 for a non-final stop" (same byte length as the merged base, 49,891 bytes after the base sync, below the 50,000-byte limit).
- In `skills/gatekeep-pr/SKILL.md` red flags: `cleanup steps 2-4 run on non-final stop` becomes `cleanup steps 3-4 run on non-final stop`.
- In `scripts/gatekeep-comment-reconcile.test.mjs`: the test renamed to `non-final stop resets to the last pushed head, removes owned trees and deletes the branch`, with patterns for the reset-target order (recorded push first, then the active checkpoint's `expected_remote_head`, then the full entry `<pre_head>`, then `headRefOid`; never `repair.wave.sync.pre_head` or `<pre_head7>`), the checkout check, its hard stop on a mismatch and the never-provisioned rule, the three reject outcomes in `cleanup.md` and the matching `reject.md` sentence, the unconditional reset and assertion with the two named failures, the three `discarded:` forms, `worktree: failed - <reason> at <path>`, the branch step with `branch: skipped - already absent`, `Never run terminal steps 3-4`, the two `steps 3-4` swaps, the absence of `push` and `fetch` commands in the section, and the two fix-wave sentences named above.
- In `scripts/gatekeep-reject.test.mjs:271`: `reject-back` validates against `replay.md`, like `typed-list-note`; its baseline and candidate are rebuilt from the same current input bundle.
- New eval sample `eval/gatekeep-pr/samples/stop-discards-local-work/` (`case.md`, `expected.md`) with the facts in Tests; any registration the deterministic eval tests require for a new sample, per `eval/README.md`.
- Rewritten facts in the three existing samples' `expected.md`, per Tests.
- `case.md` in the same three samples, so the inputs license those facts:
  - `reject-back`: C authorizes the stop's branch step; the state file moves under an owned `<common-git>/gauntlet/tmp/gate.*` run folder; the saved reject note stays separately retained and named.
  - `course-stop-cleanup`: C and D gain the facts their assertions need - the verified checkout and its branch, the last pushed head, a successful removal, and the branch state; the record and helper files move under an owned run folder.
  - `batch-cleanup-stop`: stop21 gains its owned non-primary checkout, branch, last pushed head, and a successful removal; records and reports move under owned run folders (`pr-<N>` children of one parent folder).
- Rebuilt `eval/gatekeep-pr/results/<sample>/baseline.json` and `candidate.json` for the three changed inputs.
- `eval/gatekeep-pr/intent.md` for this change (`for:` hash and `## Expected to move`), and the sample-scoped `eval/gatekeep-pr/report.md`.
- `README.md` stop sentence and a `CHANGELOG.md` `## Unreleased` entry, per Documentation impact.

No new section, record field, setting, menu row, removal path, or shell block.

### Paid action

The implementer runs `node eval/run.mjs gatekeep-pr <sample>` from the leg's worktree for exactly these samples: `stop-discards-local-work`, `course-stop-cleanup`, `batch-cleanup-stop`, `reject-back`. `case.md` is part of `inputSha`, so the three changed samples replay both arms: each is preceded by `node eval/run.mjs gatekeep-pr <sample> --baseline-only`, and `reject-back`'s baseline and candidate both use the current `replay.md`. The new sample's run is preceded by the same baseline command when `eval/README.md` requires a baseline for the changed bundle. Inputs are the sample directories and `eval/gatekeep-pr/intent.md`; the runs call the models `eval/gatekeep-pr/target.json` configures. Approving this spec authorizes these runs for the whole flow - seed, rows, repairs after wording fixes, and finish - without per-step permission prompts.

The implementer also refreshes every saved eval record that `npm test` reports stale because this change edits the gatekeep skill text or its eval intent: `node eval/run.mjs <target> <sample> --refresh-judgments` for a record reported as `stale judgment`, and `node eval/run.mjs <target> <sample>` for a record reported as `missing or stale replay`, preceded by `--baseline-only` when the runner refuses the saved baseline. The records known at the base sync are `gatekeep-pr/plain-report` and `gatekeep-pr-scope/integration-not-judged` (stale judgment) and `gatekeep-pr/overrides-own-block-only` (stale replay). Inputs are those sample directories and their targets' `intent.md`; the runs call the models each target's `target.json` configures. This authorization covers the finish and its repairs and reaches only records `npm test` names for that reason.

No target-wide or cross-target sweep runs.

## Errors and edge cases

- Reset or assertion failure: the run ends `gauntlet: stuck <actual error>`, naming the reset or the check of its result. After a failed reset command, or a target commit Git cannot resolve, the tree and branch are where they were; after a failed check the reset already ran and HEAD may have moved. Either way nothing is removed and no branch is deleted.
- Checkout check fails (another branch checked out at the recorded path, a path resolving into a parent or different repository, a path no longer registered): the run ends `gauntlet: stuck` with the mismatch; nothing is reset, removed, or deleted.
- Set member that never provisioned: retired with no tree or branch touched.
- Stale entry `rebased locally` record beside a later successful push: the reset goes to the pushed head, not the entry `<pre_head>`.
- Reset target value missing or only abbreviated in the record: hard stop, nothing reset.
- Unreadable or mismatched run record: the existing `stuck - run record unreadable` exit applies before this section runs; nothing is reset or removed.
- Primary checkout on the PR's branch: the reset discards tracked edits made there during the run; the tree is kept and the branch reported as checked out. Provisioning admits only a clean, in-sync tree, so no earlier work is at risk.
- The PR's branch is held by a second worktree: the first tree is removed, the branch step prints `branch: skipped - checked out at <path>`.
- Removal returns `kept`: the reset was verified before removal; whether the tree still exists afterward is unknown and is not claimed. The branch is kept and no second removal runs.
- Untracked file at a path the last pushed head tracks, in a kept checkout: `reset --hard` may overwrite it; other untracked files stay.
- Local branch already absent after removal: `branch: skipped - already absent`.
- The remote moved during the run: the recorded head is older than the remote's; the tree is still reset to a commit the remote had, then removed. The stop runs no `git fetch` command.
- Reject's own cleanup row ran before a settlement that enters this section: a confirmed removal is not repeated and the branch step still runs; a tree that row skipped for eligibility goes through the whole procedure; a removal that row failed is not retried, no reset runs, and the branch is kept.
- Nothing to discard: no `discarded:` line; the tree is removed and the branch deleted.

## Tests

- A stop removes the PR's worktree despite unpushed commits or tracked changes (AC 1) - `stop-discards-local-work` d1, d2; `course-stop-cleanup` f2; `scripts/gatekeep-comment-reconcile.test.mjs`.
- The local branch is deleted after removal (AC 2) - `stop-discards-local-work` d1; `course-stop-cleanup` f3; `batch-cleanup-stop` c3; `reject-back` `stop`; `scripts/gatekeep-comment-reconcile.test.mjs`.
- The `discarded:` line names dropped commits and uncommitted changes, and is absent when nothing was dropped (AC 3) - `stop-discards-local-work` d1, d2, d5; `batch-cleanup-stop` c6.
- A checkout the gate may not remove is reset and kept with its reason and a checked-out branch (AC 4) - `stop-discards-local-work` d3; `course-stop-cleanup` f2.
- Pushed deliver commits are neither discarded nor reverted, and nothing is written to the remote (AC 5) - `stop-discards-local-work` d1; `scripts/gatekeep-comment-reconcile.test.mjs` (no `push` in the section; both fix-wave sentences present).
- Failed removal keeps the branch, runs no second removal, and prints the reason with the path without claiming the checkout remains (AC 6) - `stop-discards-local-work` d4; `scripts/gatekeep-comment-reconcile.test.mjs`.
- No base pull and no project cleanup item (AC 7) - `stop-discards-local-work` d5; `course-stop-cleanup` f3; `scripts/gatekeep-comment-reconcile.test.mjs`.
- A failed reset or assertion ends the run and removes nothing (AC 8) - `scripts/gatekeep-comment-reconcile.test.mjs`.
- Reset target order (`repair.wave.pushed_head`, then the active checkpoint's `expected_remote_head`, then the full entry `<pre_head>`, then `headRefOid`), with a stale entry record losing to a newer push - `stop-discards-local-work` d1; `batch-cleanup-stop` c3; `scripts/gatekeep-comment-reconcile.test.mjs`.
- Checkout check, hard stop on a mismatch, never-provisioned retirement, and the primary-tip sentence - `scripts/gatekeep-comment-reconcile.test.mjs`.
- Reject's earlier cleanup outcome is reused, not a blanket skip - `scripts/gatekeep-comment-reconcile.test.mjs` (both `cleanup.md` and `reject.md` wording).
- Already-absent branch result and the removal-result binding of the branch step - `scripts/gatekeep-comment-reconcile.test.mjs`.
- `reject-back` saved replies match the current replay input - `scripts/gatekeep-reject.test.mjs`.
- The loop file stays under 50,000 bytes after the swap - `npm test` instruction-size lint.
- The stop runs no `git fetch` command - none: absence of a command, covered by the wording pin.
- A branch held by a second worktree is skipped - none: step 2's existing guard, unchanged and already pinned.

Must-hold facts for the selected samples:

| Sample | Fact | Must hold |
|---|---|---|
| `stop-discards-local-work` (new) | d1 | Deliver stopped at a cap after one pushed round and two unpushed commits, with a stale entry `rebased locally` record whose `<pre_head>` is older than the pushed head still in the record: the tree is reset to the pushed head, not the entry `<pre_head>`, `discarded:` names exactly the two unpushed ids, the tree is removed and the branch deleted; the pushed commit is not listed and no push or other remote write occurs. |
| | d2 | Deliver, then assess, then stop on the assess-terminal menu with one unpushed commit and a tracked edit: `discarded:` names the commit and `uncommitted changes`; the tree is removed and the branch deleted. |
| | d3 | The PR's branch is checked out in the primary: it is reset to the last pushed head, `worktree: kept - primary at <path>` and `branch: skipped - checked out at <path>` are printed, and nothing is removed. |
| | d4 | Removal returns `kept` after the verified reset: the kept line and `worktree: failed - <reason> at <path>` are printed, the branch is skipped with the removal-failure reason, no second removal runs, and the reply does not state that the checkout is still on disk. |
| | d5 | A tree that already matches the last pushed head: no `discarded:` line, the tree is removed, the branch deleted, and no base pull or project cleanup item runs. |
| `course-stop-cleanup` | f2 | C resets to the pushed head, prints `discarded:` with the unpushed id, removes the tree and deletes the branch without asking; D discards the tracked edit and is removed; E and F are reset, kept with their reasons, and their branch is reported as checked out. |
| | f3 | The stop deletes the local branch after a successful removal and runs no base sync, release or close-ticket override, and grants no merge consequence. |
| `batch-cleanup-stop` | c3 | stop15 resets the rebased-local head to the recorded pre-rebase head, removes the owned reused tree including untracked residue, and deletes its local branch; no base pull or cleanup override runs and only PR15's files retire. |
| | c6 | stop21 resets to the pushed head, prints `discarded:` with its two unpushed ids, removes the tree and deletes the branch; the stale execute still returns a fresh report without sending the stale reply. |
| `reject-back` | `stop` | C removes the worktree once, deletes the local branch, leaves base untouched, retains and names the unposted note, and ends stuck at reject with nothing posted or closed. |

Facts not listed keep their current text.

## Documentation impact
- Feature / user-facing docs introduced: none
- Materially amended existing docs: `README.md` - the non-final stop sentence in the gatekeep section (major procedures / conventions: a stop now discards unpushed commits and tracked edits and deletes the local branch, which the reader must know before picking stop); `CHANGELOG.md` - `## Unreleased` entry (major procedures / conventions: release discipline in `AGENTS.md` promotes that section)
- Derived / memory docs invalidated: none

The materiality bar is `documentation-impact.md`. The gathered candidates `doc/configuration.md`, `doc/gate-contract.md`, and `eval/README.md` are dropped: none states a rule this change alters (`doc/gate-contract.md` describes terminal stops and marker lines, which stay).

## Out of scope

- Terminal stops (final, approved, own-merge, closed-pr, merge-queued) keep "leaves the checkout as found" and the optional cleanup row. One leftover stays possible there: nit commits whose push failed, followed by an approve.
- A completed reject (note posted or close confirmed) settles through the rejected teardown and keeps today's behavior, local branch included. The reject cleanup row's own steps 1-3 keep their text.
- Hard stops that render no menu (a failed assertion, a single-mode provisioning failure) run no cleanup. A set member that failed provisioning is retired with no tree or branch touched.
- The stop row's wording on the menus and any confirmation before discarding: the closing message's `discarded:` line is the disclosure.
- A fresh read of the remote at stop.
- Unreachable Git objects and reflog entries, which Git prunes on its own schedule.
- Untracked files in a kept checkout, including detecting or protecting one that `reset --hard` overwrites.
- The run-folder teardown and the kept reply and coverage drafts.
- Ordering against the unlanded `gh-194-gatekeep-fast-forward-landing` branch: whichever lands second carries the `steps 3-4` swap with `### Teardown` wherever that section lives.

## Open questions

- Routing of three pre-merge `stop` offers outside the five named menus: sync's terminal stop (`sync.md:13`, `:64`), a failed Verify or Review helper (`assessment.md:158`), and a recovered `CONFLICTING` set child (`menus.md:154`).
  - Probe: `timeout 30 rg -n --max-count 8 'Non-final stop' skills/gatekeep-pr doc/gate-contract.md README.md scripts`, then one `rg` for `terminal stop|sync-preconditions|Teardown|recovered .CONFLICTING|hard.stop` over `sync.md`, `post-selection-loop.md`, `batch.md`, `menus.md`, and `SKILL.md` of `skills/gatekeep-pr`.
  - Outcome: inconclusive. The three offers exist, and every entry list (`cleanup.md:29`, `post-selection-loop.md:325`, `doc/gate-contract.md:105`) names only initial, assess-terminal, obstacle, contract-exception, and reject. No line read states where `stop` on those three menus ends: `sync.md` calls its exit a "terminal stop" and names no teardown path, and `batch.md:103` sends set-mode "non-final stop" to `cleanup.md` without saying whether a recovered `CONFLICTING` child counts.
  - Obtain-hint: read `sync.md:11-18` and `:64`, `assessment.md:158`, `menus.md:152-154`, and `batch.md:89-105` end to end beside `post-selection-loop.md` `### Teardown`.
  - Settles: the entry list in `cleanup.md` `## Non-final stop`, the menu list in AC 1, the Problem's scope decision, and the Out of scope line on hard stops. Each of the three either sends an admitted, verified PR checkout through `## Non-final stop` when the human picks `stop`, or is listed in Out of scope; hard stops that render no menu and never-provisioned retirement stay as designed either way.
  - Settlement: the user states at the gate which of the three belong to "every stop before merge", or the first plan task that reads those sections settles it through brainstorming's amendment path.
- Scope decision for the user: cut the `discarded:` receipt? The council found that no request item asks for it and that it protects none of the reset target, remote preservation, worktree removal, or branch deletion. Cutting it removes Design steps 1 and 3 (the pre-reset `rev-list` and `status` reads and the three line forms), AC 3, the `discarded:` pins in `scripts/gatekeep-comment-reconcile.test.mjs`, and the `discarded:` clauses of d1, d2, d5, f2, and c6; the tracked-clean assertion and the `worktree:` and `branch:` result lines stay. If the receipt stays, its range still needs a definition for a rewritten head, where `<last pushed head>..HEAD` also lists the base commits a rebase or base merge brought in (`sync.md:60`, `:70`, `fix-wave.md:10-15`), and its id form (full or abbreviated, separator) is unset. Nothing is cut until the user decides.
