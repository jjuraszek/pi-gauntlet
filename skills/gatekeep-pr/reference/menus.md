# gatekeep-pr: menus

Read at step 6; execute picks through `post-selection-loop.md` `### Next action`. Apply ../SKILL.md's wording rules and [menu-layout](../../gauntlet/menu-layout.md)'s numeric mapping. Derive availability from the digest's permissions; `unreadable` fails closed.

Render every menu in full: the standing sentence (omit it for contract-exception), every available row as `<n>. <verb> - <consequence>`, then the hint. Never narrate or summarize a menu. Quote a numeric pick only after the rendered menu. Move the recommended action to row 1 before numbering every menu, including child and batch menus; tag only it `[recommended]`. Keep non-recommended stop last; other rows follow table order. Append ` recommended=1` to each gate line. Emit one first line per turn: the parent batch-summary marker for combined nonterminal child menus, each terminal post menu's marker in its own message. Keep runtime guard text inside the obstacle body, not a second marker.

Use `Pick one:` except for post combinations. Hint: `Type a number; show evidence prints the full record.` Append `check <name> flaky | real | ci-broken` for failing checks. On initial, obstacle and assess-terminal only, append the literal `overrule <n> sets problem <n> aside for this run` when at least one rendered blocker is eligible under `reject.md` `## Overrule`; print placeholders literally. Never recommend overrule or add a row for it. Keep show evidence hint-only. Omit unavailable rows as directed by `## Missing rows`; never suffix a disabled row. Under deliver, render no menu before an exit. Resolve repair proposals through [Exit check](delivery-exit.md#exit-check).

## States

Take the first matching row. Resolve BLOCKED through `post-selection-loop.md` `### Merge preconditions` before selecting an obstacle; only BLOCKED without eligible bypass is undispositionable. The table switches rows off in addition to their availability rules.

| State | Entry | Archetype | Rows switched off | Marker |
|---|---|---|---|---|
| own-merge | This run's Merge course or Fast-forward course reaches its MERGED branch | post | wait | Start the message with `gauntlet: gate=gatekeep-pr/own-merge` |
| merge-queued | This run's merge returned another state | post | All except wait and stop | Start the message with `gauntlet: gate=gatekeep-pr/merge-queued` |
| approved | approved_head equals assessed head | post | Coverage, PR-named steps, wait | Start the message with `gauntlet: gate=gatekeep-pr/approved` |
| closed-pr | PR no longer OPEN | post | Own-merge coverage, wait; mark merge-dependent steps skipped on closed-unmerged | Start the message with `gauntlet: gate=gatekeep-pr/closed-pr` |
| reject | A reject pick, until back, stop or the picked steps finish | post | Drafted replies, coverage, PR-named steps, cleanup overrides, wait | Start the message with `gauntlet: gate=gatekeep-pr/reject` |
| contract-exception | Pending contract proposal outside delivery | action | All except accept contract change, preserve contract and stop | Start the message with `gauntlet: gate=gatekeep-pr/contract-exception` |
| final | Readiness exit, including ready first report with course unset | final | deliver | Start the message with `gauntlet: gate=gatekeep-pr/final` |
| obstacle | Obstacle or cap exit, including course unset with undispositionable BLOCKED | action | Contract rows, deliver with nits | Start the message with `gauntlet: gate=gatekeep-pr/obstacle` |
| assess-terminal | Assess completed | final | merge, fast-forward, rebase, fix nits | Start the message with `gauntlet: gate=gatekeep-pr/assess-terminal` |
| initial | First report not ready, course unset: repairable blockers or pending-only CI | action | Contract rows, approve workflow run | Start the message with `gauntlet: gate=gatekeep-pr/initial`; render: `gauntlet: gate=gatekeep-pr/initial recommended=1` |

## Recommendation

For a menu-only continuation of initial, obstacle or assess-terminal after its report and any note preview were already displayed, render only the gate line, the one recommendation sentence, prompt, rows and hint. Repeat no standing, permission, missing-row or obstacle explanation in that menu-only continuation; those facts stay in the displayed report or show evidence.

For every action except contract-exception, including ordinary `deliver`, use exactly one complete recommendation sentence immediately before `Pick one:`. Follow it with no second explanation or remedy sentence; put remedy details in the existing row consequence or the earlier report. Check this boundary before displaying the menu.

Before the pins below, with `reject` offered and an open approach blocker whose ground recommends reject in the merged rubric, recommend `reject`. Use the first such blocker in report order. Put one sentence naming only that conflict immediately above `Pick one:`; add no other rejection explanation to the menu. Keep merge withholds and row-omission explanations in their own sentences before the recommendation, not inside it. With only ground-6 (needless machinery) blockers, offer `reject` and choose the recommendation through the existing rules below.

Choose from the findings, including obstacle and cap exits. For contract-exception, use `findings.md` `## Contract judgment`: recommend `accept contract change` for `change`, `preserve contract` for `keep`. Directly above `Pick one:` write exactly three plain sentences: what is required today, what the PR's goal gains or loses by changing the requirement (say what the ticket asks for when it decides; matching the spec to the code is not itself a gain or loss for the goal), and the pick with its reason (use the unknown from `## Contract judgment` when undecided). Write the three sentences for a reader without the code open: describe the behavior and the effect of the change in everyday words. Keep exact endpoint paths in the wording pair only, and keep paths, IDs, field and helper names out of the three sentences. Use those three sentences as the whole argument. Put tracker keys, ticket-read diagnostics and progress under `show evidence`. Show only the two wordings before the three sentences; omit standing and assessment prose. Check the sentence count and row 1's tag before rendering once. Retain the three sentences and the recommended row with the proposal for `show evidence` and re-render.

For other states, when no available non-stop row can change the outcome, recommend `stop`. Otherwise use the ordered rules below; do not apply the own-PR default before the after-assess rule. Treat bot-authored heads as someone else's. An unchanged failed prerequisite still blocks after a cap extension; a cap with a changed prerequisite does not force stop.

Without a pin, use the first match:

1. After assess, recommend stop unless a concrete change since that pick (new head, cleared blocker, author answer) warrants another row; name that change.
2. With a pending binding check or a failing check classified flaky as the only obstacle, recommend `deliver` when offered.
3. Recommend deliver for the human's own PR, assess for someone else's when an open blocker needs the author's decision. Use offered action rows. Require an author decision for behavior, contract or scope not settled by the ticket, spec or PR text: a missing requirement, an acceptance-criteria change, or a scope choice. Exclude repairs matching their promises.
4. When every open blocker has a drafted repair, none needs the author's decision, and the head is pushable and `deliver` is offered, recommend `deliver` regardless of authorship.
5. In the final state, recommend `merge` whenever available through the ordinary path or an eligible admin override, regardless of authorship; otherwise recommend `approve` when available, else `stop`.

Otherwise choose the available row that settles this PR with the fewest human stops. Put one sentence immediately above `Pick one:` naming the recommendation and its reason from the finding or state. A recommendation confers no authority; wait for the pick.

## action

| Row | Availability | Pick |
|---|---|---|
| `deliver` | Helpers, positive maxFixRounds, head_pushable true | Run the persistent delivery course to readiness, obstacle or cap; use `fix-wave.md` accounting. On the first menu with a rule 3 author choice, add to the offered `deliver` row: "I'll deliver everything else first, then ask you about <choice>." Name the concrete choice. |
| `deliver with nits` | Delivery available and nits remain, excluding [stale-spec nits without a draft](stale-specs.md#selection-and-fix) | Store deliver-nits; take displayed spec edits that replace no requirement and all current and later ordinary nits. |
| `assess` | Initial or obstacle | Post open blockers with locators as one head-pinned review through `post-selection-loop.md` `### Fix wave`; with zero blockers post nothing. Render assess-terminal, without repair or sync; keep C# replies behind reply. |
| `reject` | Initial or obstacle; `work_started == false`; `reject_withdrawn == false`; at least one open approach blocker; PR `OPEN` | Open the reject menu through `reject.md`. Write nothing. |
| `approve workflow run` | Held run on assessed head; viewer_permission WRITE, MAINTAIN or ADMIN | Run `gh api --method POST repos/<base-owner>/<base-repo>/actions/runs/<id>/approve`, refresh and watch under the course. |
| `accept contract change` | Pending recorded proposal | Invoke its owning amendment through `### Contract decision`; replace the baseline only after completion. |
| `preserve contract` | Pending recorded proposal | Reject the proposal, keep the named requirement and independent blockers, resume scope-preserving authorized work without the rejected payload this re-run. |
| `stop` | Always | Run `cleanup.md` `## Teardown`; non-final stop delegates to `cleanup.md` `## Non-final stop`. |

Keep non-recommended `reject` directly after the offered `deliver` and `assess` rows, before the remaining action rows. Apply its availability equally to the first initial or obstacle menu; it does not depend on close permission, authorship or draft state. Describe its consequence as showing the saved note again with steps to post it and close the PR, with nothing written until a step is picked.

For a contract proposal, show the current wording next to the proposed wording. Use the retained PR obligation when there is no spec; for an addition say the spec has no clause for the behavior. Draft the proposed wording from the requirement and the concrete change in the helper's reason; say when it drops the requirement. Outside delivery offer the recommended contract row, the other contract row, then `stop`. During delivery show both wordings at the end under their problem, without a separate menu. Describe `accept contract change` as changing what the spec or the PR's stated intent requires, never as an edit to the PR description. Describe required sync for heads outside the rebase branch as merging `<base>` into the PR branch.

### Delivery rebase wording

On pre-menu refresh with a delivery row available, offer the rebase wording on the viewer's own non-bot head, regardless of lag or base push permission. Only when permitted evidence has established the exact live tip `<tip>` of the recorded base and its commit object is already local, check the local range with `GIT_NO_LAZY_FETCH=1 git -C <worktree> rev-list --merges <tip>..<assessed-head>`. Use no Git fetch for this check. Make no additional remote read and do not substitute a tracking ref for the live tip.

Omit the wording and hint only on someone else's or a bot-authored head. Keep both when the tip is unverified, the object is missing or the history is unreadable. Leave the actual sync decision to `fix-wave.md` `## Sync` on its fetched tip.

Apply the wording to `deliver` and `deliver with nits` on initial and obstacle, and to `deliver` on assess-terminal. In each delivery row, say delivery rebases onto `<base>` and the author can type `no rebase` to skip it. When the local range check finds merge commits, qualify the promise: delivery rebases only if the head becomes eligible on Sync's fetched tip. Keep any obstacle prerequisite first: describe the rebase only once delivery can proceed. With `repair.no_default_rebase: true`, say delivery will not rebase the PR instead. Append `Type no rebase to skip rebasing for this run.` to the hint on these menus, including after refusal.

### obstacle

Choose the recommendation through `## Recommendation`. Show the actual failed prerequisite. For undispositionable BLOCKED with no local repair, offer no wait row, no sync promise, and no approve row; describe deliver only as retrying after that prerequisite changes. With course unset describe starting work; otherwise describe continuing it.

On a cap stop only, print the cap reason verbatim in the obstacle report: `round cap reached: <used> of <cap>` or `sync cap reached: <used> of <cap>`. Keep the commits. Explain in the `deliver` row how many more attempts the pick adds to that counter alone. Apply the increase through `fix-wave.md` `## Wave` on the pick, before work. Keep other usage counts under `show evidence`; leave both caps unchanged at every other obstacle.

## final

Choose the recommendation through `## Recommendation`; print its `[recommended]` tag on row 1. Never recommend `fast-forward` or `rebase`. Use Pre-menu refresh's ancestry exit for these two rows; both require `permissions.base_pushable == true`.

| Row | Availability | Pick |
|---|---|---|
| `merge` | Non-draft; viewer_permission WRITE, MAINTAIN or ADMIN; all `### Merge preconditions` hold | Read [commit message](../../gauntlet/commit-message.md) and execute `post-selection-loop.md` `### Merge course` with its composed message and policy flags; retain its assessed-head match and append `--admin` only on the bypass path, with every merge precondition satisfied. |
| `fast-forward` | `merge` is offered and ancestry exits 0; on BLOCKED require both merge bypass and base push permission | Push the PR's checked commits to `<base>` unchanged, with no GitHub merge. |
| `rebase` | Ancestry exits 1; all merge preconditions hold except possibly BEHIND; helpers available, head_pushable true, human viewer is the non-bot author, `GIT_NO_LAZY_FETCH=1 git rev-list --merges <tip>..<assessed head>` succeeds with empty output, and a sync slot is free (or accounting uninitialized with positive configured cap) | Label `rebase onto <base>, then fast-forward`: replay the PR onto `<base>` and re-check. Offer fast-forward on the following menu if ready; this pick never lands. |
| `approve` | viewer.is_author false, zero blockers, non-draft | Approve; persist approved_head only after success. |
| `fix nits` | Nits outside the course, excluding [stale-spec nits without a draft](stale-specs.md#selection-and-fix); helpers and head_pushable true; accounting permits one iteration | Run exactly one delivery iteration, course unchanged; initialize missing accounting through `fix-wave.md` `## Wave`. |
| `reply` | Unposted drafted reply, source review complete | Post drafted replyable C# replies; exact `reply <n>` selects one. |
| `deliver` | Assess-terminal; action's delivery availability | Switch to the delivery course defined in action. |
| `stop` | Always | Run `cleanup.md` `## Teardown`; keep final stop distinct from non-final assess-terminal stop. |

For eligible BLOCKED readiness, explain that GitHub requires an admin override and required checks passed. Render `merge - <policy>-merge using your admin override.` Keep one merge row, no bypass row. Use merge policy solely as the command flag selector, never approval or sync strategy; spec approval history configures no menu. Keep the resolved source, head, check results and merge state under show evidence, not a report line or hint parenthetical.

### Fast-forward course

Retain the exact base tip used to render each `fast-forward` row with its menu mapping. Bind the pick to that tip.

1. Apply `post-selection-loop.md` `### Pick lifecycle`, `### Compare-and-swap` (including pre-merge comment reconciliation) and every `### Merge preconditions` row as for `merge`. Refuse a failed prerequisite by name and refresh the menu. Every change that cancels merge cancels this pick too. On a changed head push nothing, say the assessed head is stale, and follow Compare-and-swap: restore and exit `stuck - remote head moved` under an outstanding rewrite; otherwise re-sync and re-enter step 3.
2. Repeat `### Pre-menu refresh`'s base push permission, exact base tip and ancestry checks on the recorded base repository. Require `true`, a readable tip equal to the selected menu's tip, and ancestry exit 0. Treat a different tip as a failed check even when ancestry exits 0. On any failure, push nothing, name the failed check, consume the pick and re-render the final menu with rows recomputed from the refreshed facts.
   With `issue_ref: null`, skip the ticket check and continue at step 3. Otherwise check [Ticket closure at merge](findings.md#ticket-closure-at-merge) for the fast-forward range in the checkout that will push. For a closing reference, compare the scan with the explicitly overruled contributor's retained evidence pack: require the same ticket, base tip, assessed head and set of offending commit OIDs and references. Continue at step 3 without another pick on an exact match. Treat missing or different evidence as a new risk; never reconstruct the earlier range from current tracking refs. For a new closing risk or an unreadable range push nothing and consume the pick unless the selected row explicitly named that risk as described below; keep an otherwise safe squash `merge` available. On the refreshed final menu, state the risk in the `fast-forward` row and say that picking it sets aside that specific risk and pushes the checked commits to `<base>` unchanged, with no GitHub merge. Proceed only on that explicit pick, with the same ticket, range and check result after repeating all guards. A changed risk needs a fresh choice; the selection waives no other blocker.
3. From the checkout that will push, read `git -C <checkout> remote get-url --push --all <remote>` (effective URLs after pushurl and URL rewrites). Require a single destination matching the base repository in `consent.target`: use argument-resolution discovery's GitHub URL normalization, not the fetch URL. On mismatch or an unresolved destination say the push destination is not the PR's base repository, consume the pick and refresh the menu without pushing.
4. After every other read, immediately before the push, run `gh pr view <N> -R <base-repo> --json headRefOid,baseRefName,state,isDraft,mergeCommit`. Require the assessed SHA, the recorded base, state `OPEN` and `isDraft == false`. On refusal, push nothing and consume the pick. First compare `baseRefName` with `consent.target.baseRefName` and exit on a changed or unreadable base. On the recorded base, route `CLOSED` or `MERGED` to closed-pr. Before entering closed-pr, persist `state` as `pr.state` and `mergeCommit.oid` as `pr.merge_commit` (null when unmerged). Offer no own-merge coverage. For an open PR with a changed head, say the assessed head is stale and follow step 1's freshness handling. For an open draft at the assessed SHA, refresh and render the menu without either landing row. For any remaining refusal (unreadable result), apply step 1's freshness handling. This read is not atomic with the push: the PR can close, become a draft or change head or base in that window. Only the assessed SHA is pushed, never a newer PR commit.
5. Run exactly one orchestrator push: `git -C <checkout> push --no-follow-tags <remote> <ASSESSED_SHA>:refs/heads/<base>`. Use the explicit assessed SHA, not a local branch. Run local hooks normally. Never force, use a lease, add a `+` refspec or run `gh pr merge` (no policy flags or admin override).
6. On nonzero exit, show the human Git's complete push output verbatim before reporting any result below, including a merge or closure by another path. Never retry the push. Fetch the exact remote base ref from the recorded base repository and read the PR once with `gh pr view <N> -R <base-repo> --json state,mergeCommit,baseRefName`. On a failed fetch, a failed PR read or an unreadable `baseRefName`, take the table's first result. Otherwise, as in step 4, compare `baseRefName` with `consent.target.baseRefName` and exit on a changed base before any other result. When the fetched tip differs from the assessed SHA, test `git -C <checkout> merge-base --is-ancestor <ASSESSED_SHA> <base tip OID>`. Treat exit 0 as containment. Treat exit 1 as non-containment only when `git -C <checkout> rev-parse --is-shallow-repository` exits 0 and prints `false`. In all other cases, treat ancestry as undetermined. Use the first matching result:

   | Observation | Result |
   |---|---|
   | Either read failed, `baseRefName` is unreadable, or ancestry could not be determined | Say the push outcome is unknown, name what was read, consume the pick and re-run Pre-menu refresh. |
   | Base tip equals or contains the assessed SHA | The assessed commits are on the base. Continue at step 7 with the observed tip and state. |
   | Base tip does not contain the assessed SHA and the PR is `MERGED` or `CLOSED` | Say the PR was merged or closed by another path and this push landed nothing. Persist the PR fields as in step 4 before entering closed-pr; omit the unchanged-landing message and own-merge coverage. |
   | Otherwise | Nothing landed. Consume the pick, refresh and re-render the final menu. |

7. On exit 0 read the exact remote base ref before reporting its tip. Distinguish the submitted commit from a different or unreadable tip. Poll only `gh pr view <N> -R <base-repo> --json state,mergeCommit` in a fresh window of the configured `timeout minutes` (default 15); retry failed reads inside the window. Neither read nor renew `repair.poll_deadline`; this is not a CI watch. Report the GitHub state:

   | State | Result |
   |---|---|
   | MERGED | Say the PR's commits landed unchanged on the named base; keep the SHA under `show evidence`, not in that sentence. Follow `### Merge course`'s MERGED branch for state, merge commit, AC coverage, cleanup inputs and the own-merge post menu. |
   | CLOSED | Enter the existing closed-pr state. |
   | Still OPEN or unreadable at expiry | Report the accepted push and last known PR state. Start the message with `gauntlet: stuck` followed on that line by `PR merge not confirmed after fast-forward push` only for a single-PR run; print the `stuck - PR merge not confirmed after fast-forward push` settlement row in that message. For a queued set member, [retire that PR](batch.md#between-batches-and-retirement) with `gauntlet: retired #<N> - <reason>` using the same reason; retain the row for the parent's final settlement. Keep unrun payloads through `cleanup.md` `## Teardown`; leave the worktree in place and never retire the PR as merged. |

## reject

Render and execute through `reject.md` `## Reject`. Use its saved-note preview, note/close/cleanup steps, combination mapping, sole back/stop picks and settlement rules, not the ordinary post step list below.

## post

Render once on entry to own-merge, approved or closed-pr. Retain the numbered mapping in `post_steps` through inspection and execution. Build steps in this order:

| Step | Availability and pick |
|---|---|
| post the drafted replies | Unposted, source-reviewed drafts: post saved bodies to their PR threads. |
| post coverage to ticket | Own-merge, issue and scope rows, not previously successful: post the saved AC coverage block to the resolved ticket. |
| post coverage to PR | Own-merge, not previously successful: post the same block as a PR comment. |
| cleanup | At least one worktree, local branch or base-pull sub-step can run: execute `cleanup.md` steps 1-3. |
| each PR-named step | Merged PR, runnable through `findings.md` `## PR-named steps`: show its source sentence beside its command. |
| check delivery | Own-merge with a resolved ticket: offer `/skill:check-delivery <ticket>`. When a `## cleanup` item invokes the check, use its row instead. Run it only on a pick, alone or in a combination, through the nested `/skill:` path. On a pick of any row running the check for the resolved ticket, pass the merged PR's head spec already read for coverage, when present, as the locator for repository membership. Its own gate asks before moving the ticket to the [delivered status](../../shape-ticket/reference/tracker-ladder.md#ticket-lifecycle-statuses) (`In review` on GitHub, `Ready` on Linear by default; match names ignoring letter case). |
| each cleanup override | One runnable merge-base `## cleanup` item per row, in list order: execute through `cleanup.md` step 4. |
| wait | Merge-queued only: re-run `gh pr view <N> --json state,mergeCommit`. MERGED records pr.state and pr.merge_commit and renders own-merge once; any other state re-renders merge-queued. Run no CI watch. |
| stop | Run `cleanup.md` `## Teardown` without a step; retain its merge-queued ending for that variant. |

Only number a step with work to execute, showing its exact command or what it posts and where. List fully skipped steps below the rows with reasons, not numbers. Keep cleanup one row with each runnable sub-step's resolved command and each skipped sub-step's reason. Show substitutions, primary cwd, and the base-pull prerequisite for steps needing the merged change when cleanup is not picked.

Judge ticket completion after merge, before building the recommendation. For each acceptance row, read this PR's spec coverage outcomes, or its title, body and diff without a spec. For each earlier landed PR matching the [delivery reference](../../check-delivery/SKILL.md#verification-pipeline), read its posted coverage block, else its title, body and diff; never attribute the current spec's coverage to another PR. Treat completion here as a recommendation for `/skill:check-delivery`, not a delivery verdict.

For a ship squash without gate outcomes, judge whole in-scope rows and only the declared shares against the exact squash diff. Read raw dispositions: keep `deferred:` rows and `; deferred:` remainders outstanding. Count prior delivery (`delivered:` or `; delivered:`) only after landing, by matching an earlier PR verified on the landed default/base branch or running [prior delivery](assessment.md#prior-delivery) against that branch. A final share needs both the current mechanism and verified prior work.

Fold landed `## AC coverage` in landing order by verbatim ticket row, including the just-landed outcomes. Keep `partial` open until a matching verified `covered (<share>; prior by <prior ref>)` lands. Actual later coverage closes an earlier `deferred per spec`; leave unrelated rows and remainders open. Count verified `delivered per spec` as prior work, not new coverage: a standalone `delivered:` assertion cannot erase a conflicting posted `partial` or `deferred per spec` for that row. On conflicting landed records, name the contradiction and withhold the recommendation without re-proving prior coverage.

Recommend the check only when the landed work covers every row and share without unresolved contradictions, [stage 1's repository proof](../../check-delivery/SKILL.md#repository-proof) passes here and in every named repository, no deliverable PR remains open anywhere, and the ticket is open and neither delivered nor final. Otherwise keep its individual row out of the recommendation; name the undelivered rows, unreadable evidence or blocking state in one sentence directly above the prompt. When only the unrecommended check can run, move `stop` to row 1 with `[recommended]` and offer the check below it. Apply these rules equally to an override invoking the check; omit it without an own-merge and resolved ticket. Once the check has run for this ticket, list it below later menus as skipped: `already run for <ticket>`.

With multiple runnable steps, make row 1 a combination naming members' labels and row numbers; give each step its own row below. Include every runnable step except the PR copy of coverage when the ticket copy is included and any delivery check the completion judgment does not recommend, including a cleanup override that invokes it; apply `batch.md`'s shared-item scheduling. In the recommendation sentence above the prompt, name each omitted step and its own reason, including duplicate coverage. Carry those reasons into the closing message with the command or payload path when the combination runs. Always include runnable PR-named steps except those running the resolved ticket's delivery check; apply the completion judgment to those steps. With one runnable step it is row 1 unless the check-only stop rule applies; with none offer only stop. Stop runs no step and delegates to `cleanup.md` `## Teardown`.

Use `Pick one, or several separated by commas:`. Parse through `post-selection-loop.md` `### Next action`, execute through its `### Post steps`, and settle without another menu. That owner retains freshness, failed/unpicked payloads, nested skill gates and closing messages.

> Skip the PR coverage copy because it duplicates the ticket comment, and leave the delivery check unpicked because the export-notes row is still undelivered.
>
> Pick one, or several separated by commas:
> 1. post the reply, post coverage to ticket, cleanup, publish the handbook, notify the docs team - rows 2, 3, 5, 6 and 8. [recommended]
> 2. post the reply - answer robin's retry question in its PR thread.
> 3. post coverage to ticket - comment the acceptance checklist on acme/widgets#45.
> 4. post coverage to PR - comment the same checklist on the PR.
> 5. cleanup - remove .worktrees/csv-export (including untracked files), delete branch csv-export and pull main in the primary checkout.
> 6. publish the handbook - run `scripts/publish-handbook.sh` from the primary. The PR says: "After merge, publish the handbook."
> 7. check delivery - run `/skill:check-delivery acme/widgets#45`.
> 8. notify the docs team - run `scripts/notify-docs.sh`.
> 9. stop - run nothing; list unpicked steps with their commands.
>
> Type a number; show evidence prints the full record.

For merge-queued, take one number, never a combination; offer only wait and stop, recommend wait, and explain that coverage waits for the merge.

## Missing rows

Resolve every unmet prerequisite through `delivery-exit.md` `### Exit check`; permission never turns a repairable gap into readiness. On a final menu with `permissions.base_pushable` false or unreadable, omit `fast-forward` and `rebase` without mentioning either action or direct base push permission anywhere in the menu. Explain each other omission in one plain sentence; invent no named GitHub rule.

| Observation | Explanation |
|---|---|
| BLOCKED with no eligible bypass and no local repair | GitHub blocks this actor from merging and no local repair applies. |
| UNKNOWN/unreadable after one re-poll | GitHub's merge status could not be read, so merging cannot proceed. |
| binding pending check | Name the required check still running; watch only at delivery step 4 or its final `rebase` equivalent. |
| draft | Mark the draft ready for review before merging or approval. |
| below WRITE | Merging needs write access to the repository. |
| own PR | You cannot approve your own PR. |
| missing helpers, zero cap, head not pushable | Name each reason delivery is unavailable. |
| other failed prerequisite | Name its actual missing input or unsafe state from [Exit check](delivery-exit.md#exit-check). |

## batch summary

Start the message with `gauntlet: gate=gatekeep-pr/batch-summary`.

For a recovered `CONFLICTING` child, offer only safe `retry` and `stop`. Offer retry only after `batch.md`'s clean-recovery and no-rebase checks pass: re-dispatch assessment with the same record; otherwise explain its omission. Recommend retry when available, else stop. Offer no update branch or merge base rows.

Let `batch.md` render summary rows and child archetypes, preserving its admission, queue and row consequences. Keep terminal posts and queued-merge wait parent-owned after worktree removal, retaining every outcome for the parent's closing message.
