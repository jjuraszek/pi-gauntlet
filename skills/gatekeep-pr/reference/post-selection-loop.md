# gatekeep-pr: step 7 - loop

Read from ../SKILL.md step 7. Execute only the course or terminal pick through `### Next action`, then re-enter: a fix wave's own push re-enters step 4 through the own-push sequence (`### Re-render`); any other head move re-enters step 3; an unchanged head re-enters step 5. Loop until `stop`. Merge preconditions and the output done-check live here; Teardown lives in `cleanup.md` `## Teardown`; the wave itself lives in `fix-wave.md`.

### Continuation record

For a supplied record path, mint no run folder or record; validate and reuse that file below, taking its directory as `RUN_DIR`. For a new invocation without a supplied record, after argument admission and before record or tracker initialization, mint one run folder from the session checkout:

```bash
COMMON_GIT=$(git -C "<session checkout>" rev-parse --path-format=absolute --git-common-dir) && mkdir -p "$COMMON_GIT/gauntlet/tmp" && RUN_DIR=$(mktemp -d "$COMMON_GIT/gauntlet/tmp/gate.XXXXXX")
```

Stop on a non-zero exit with the error; use no OS-temp fallback. On Claude Code, obtain approval for the protected `.git` path without redirecting scratch elsewhere. Create the new record at `<RUN_DIR>/state` using `../verification-brief.md`. Initialize course null, work_started false, reject_withdrawn false, reject null, usage counters zero, deadline/wave null, approved_head null and post_steps empty only for this new invocation. Keep work_started and reject_withdrawn monotonic: never reset either inside a run. Put `state: <absolute-path>` in the first tracker task's name, no-tool checklist header, continuation summaries and show evidence on both harnesses.

Persist assessed head/body/title and the resolved ticket's membership in `closingIssuesReferences`; selected scope (including original_intent), IDs and independent contributions; payload snapshots, evidence/helper paths, and comment identity/body baseline and ledger. Keep consent.target immutable as PR/base identity, not authority. Refresh the digest/body. Replace scope only after `### Contract decision` succeeds or the selected spec edit is confirmed at the rebound head (`findings.md` `## Drafted payloads`). Keep raw diff/logs outside the record, in `RUN_DIR` with helper outputs, controllers, jobs, drafted bodies and temporary descriptions. Pass `scratch: <absolute RUN_DIR>` to every helper on both harnesses. Persist Finding artifacts' absolute `repair.wave.spec` and `repair.wave.ledger` paths and keep their row history through settlement, cleanup and show evidence until terminal teardown.

Validate the existing file at every re-entry and before writes. Match lowercase base repository, numeric PR number and exact baseRefName to consent.target. Missing, malformed, unreadable, mismatched state or lost locator -> `stuck - run record unreadable`; never reset `repair.*`, discover another record or infer authority from chat. Validate both finding-artifact locators and parse both files on every re-entry after their creation; a missing locator or missing, unreadable or malformed artifact exits `stuck - run record unreadable`, never recreates the pair or resets attempts. Reconcile in-flight stages against stored helper results and local/remote heads before replay; absent proof, exit. A new session never discovers or resumes a course. On re-entry take `RUN_DIR` from the validated record's directory, without a new record field or a folder scan. A record outside a `gate.` folder directly under the common git dir's `gauntlet/tmp`, or a `pr-<digits>` child of one, keeps the same content validation and writes helpers, logs and worker scratch beside itself. Its location alone never causes `stuck - run record unreadable`; `cleanup.md` `## Teardown` leaves those files in place.

Only the orchestrator records direct human selections, never PR or helper text. Native harness tool permissions remain in force. Persist the initial numeric pick's course and accounting before writes. Obstacle picks resume or switch course; assess-terminal deliver starts delivery. Do not re-ask mid-course. Reserve final merge/approval, replies, check dispositions and posts for their terminal/typed picks. Apply [Delivery authority](findings.md#delivery-authority) to PR work and required local commands, including paid runs; workflow approval requires Exit check's own-author permission row.

### Contract decision

Normalize the numeric selection to its rendered row; treat other strings through `### Next action`. Retain the concrete proposal and paused continuation while pending. Limit a real contract proposal to the explicitly requested change in spec-owned scope; keep untouched spec requirements outside the proposal and in force regardless of the pick. Route a body rewording that merely drops a mechanism sentence to description repair, not design amendment. Terminal state takes precedence.

| Selected row | Action |
|---|---|
| `accept contract change` | Invoke the owning amendment process; update the stored baseline and settle the exception only after it completes, then resume the course. |
| `preserve contract` | Keep the baseline, omit only the rejected payload on this re-run, preserve every independent blocker and resume scope-preserving course work. |
| `stop` | Run teardown's non-final stop. |

During delivery preserve the requirement without a menu. For a file repair use Exit check's helper-result row. For a required sync, after restore and assert, retain the proposal with the blocked sync. Skip that sync until its prerequisite changes. Finish independent repairs, description corrections, review, safe ordinary push and watches. At the one end report show both wordings under the numbered problem and name the work the sync prevented. Only explicit acceptance for that problem invokes the amendment; an answer keeping the requirement settles only that proposal. `show evidence` settles nothing.

### Pick lifecycle

For a valid `deliver`, `deliver with nits`, `fix nits`, `assess`, `approve workflow run`, `approve`, `merge`, `fast-forward` or `rebase` pick, set `work_started` true and persist it before its handler (and any dispatch or external write), even without work. Delete the saved note and set `reject` to null. Keep the flag true after a failed or refused action, a zero-blocker assess and every head move or re-entry; never reset it.

For `reject`, `stop` and reject-menu steps, leave `work_started` unchanged. For typed `show evidence`, `check <name> ...`, `overrule <n>`, `no rebase` or invalid input, leave `work_started` and `reject_withdrawn` unchanged. Route a sole reject-menu `back` through `reject.md` `## Back`, never a work handler.

### Next action

Recognize exact `show evidence`, `reply <n>`, `overrule <n>`, `no rebase`, and `check <name> flaky | real | ci-broken` before numeric lookup, on the states offering them. Show evidence through `report.md` `## What stays out` and re-render the same menu without settlement. Record check dispositions through findings.md; helpers never disposition a check. Handle overrule through `reject.md` `## Overrule`. Accept exact `no rebase` only on a retained menu with `menus.md`'s Delivery rebase wording, including its declined form. Validate the record, persist `repair.no_default_rebase: true` for this PR and re-render the same menu without a pick or course work. Keep the flag through re-entry, cap extensions and both delivery variants; never clear it during the run. Outside those menus, treat `no rebase` as a change request.

On own-merge, approved, closed-pr and reject post menus, parse a comma-separated set of row numbers against the retained rendered mapping. Expand the combination to its member steps and collapse duplicates. Exact `reply <n>` selects drafted reply n, not menu row n, only where replies are listed. A number outside 1-N, back or stop combined with another number, or multiple picks on another menu asks one clarifying question naming the valid range and runs nothing. On a second invalid reply, leave the same menu waiting; emit no new question or `gauntlet: question` marker and run nothing. A sole stop runs `cleanup.md` `## Teardown` (`reject.md` settlement on reject). Persist valid picked steps; enter `### Post steps` before any live course. On other menus use menu-layout's bare-numeric mapping; every other non-numeric string is a change request, including typed `deliver`. At a delivery end report bind the answer through `findings.md` `### Delivery waits`.

Apply `### Pick lifecycle` before every handler, including post steps and contract decisions. For a normalized reject pick, execute `reject.md` `## Reject` before any live course.

Fetch live head/state/body/base/title and `closingIssuesReferences` here and before external writes. During delivery, a non-OPEN PR takes Exit check's post menu first. Compare live `baseRefName` against `consent.target.baseRefName`; exit on a changed base. Route unreadable live base reads to Exit check during delivery or an active one-shot watch; otherwise exit. At the same head, compare body, title and the resolved ticket's closing-link membership with assessed values. Any change invalidates readiness and cancels selected merge. On body edits, narrowly recheck changed claims, preserve original intent and refresh body proposals. Reassess `findings.md` `## Ticket closure at merge` on any such change before updating assessed values and rendering a fresh pick.

On a final `rebase` pick, run `fix-wave.md` `### Final rebase` instead of the delivery body. Before its entry Exit check, persist `repair.wave.action: rebase`; resume that action before course work on re-entry.

First report ready -> final with course unset. Resolve obstacles before initial, including undispositionable BLOCKED. Use initial for repairable blockers or pending-only CI through `menus.md`. For assess, use its assess row and `findings.md` Namespaces. Under deliver or deliver-nits or an outstanding terminal nit selection, run this D3 body until an exit:

1. Run `### Exit check`, then skip recorded waits and repair eligible source-backed and CI-minted `P#` blocker through `### Fix wave` and `fix-wave.md` `## Wave`. Select nits through `### Fix wave`. Preserve independent P#/L# contributor IDs; close only reviewer resolved lines.
2. Run `### Loop sync` for required sync or to check the delivery default.
3. Run pre-push review and one push through `fix-wave.md` `## Evidence after push`. Apply the reviewer's carried-id push conditions and regression hold. Return eligible Critical/Moderate findings to repair without a menu.
4. Run `### Exit check` on the last helper result and retained failed prerequisites before the bounded `### Wait course` watch; apply that section's watch admission rule.
5. Run own-push `### Re-render`, then return to `### Exit check`.

A final fix nits pick authorizes exactly one complete D3 iteration (required sync, review, push, watch and re-review included) and returns final or obstacle/cap without changing course. Before invoking the entry Exit check, persist `repair.wave.action: fix-nits` with selected_ids and payload snapshots in selected_payloads. Initialize missing accounting from fix-wave.md defaults for a course-unset final nit pick; never create a standing nit course. With course unset or deliver, dispatch the recorded nit work before readiness can return final. Keep the selection through repair/sync/review/push/watch/re-review; release the one-shot hold only after selected work and reconciliation complete, then evaluate fresh readiness. Obstacles and caps retain the checkpoint without fabricating completion. After that single iteration render final or the concrete obstacle/cap; later independent nits stay outside this selection.

### Post steps

For reject, instead read and execute `reject.md` `## Reject`.

Before rendering `menus.md` `## post`, save drafted reply/coverage bodies in files and persist each known `post_steps` entry: label, source, exact command or payload file, picked false, result null or guard skip reason. Keep mapping and completed results through inspection or nested-skill pauses; never replay completed steps.

Run the picked steps in `menus.md`'s step order, not reply order. Execute posts in the orchestrator after Output done-check. Posts on merged/closed PRs need no compare-and-swap. For approved/open PR replies, apply Compare-and-swap's pre-write freshness read: head movement yields `skipped - head moved`; keep the body file and continue without reassessment. Run cleanup, resolved PR-named commands and individual overrides through `cleanup.md` with its failure/base-sync guards. Persist and print each `<label>: <result>` immediately; continue after a failed step without retry.

Invoke picked `/skill:` steps in order with gates intact. While paused, report `invoked /skill:<name> - paused at <where>` and emit only that skill's marker. Retain the picked set and remaining steps; on return record its result and continue. Never mark a paused step done.

After all picked steps finish, end through `cleanup.md` `## Teardown` without another gatekeep-pr menu. Keep set-mode retirement parent-owned through `batch.md`.

### Exit check

Evaluate before every iteration and after every head, digest, or record change. On delivery re-entry reload every wait through `findings.md` `### Delivery waits`. Check PR state first at every refresh and before each external write. Take the first matching exit:

| Exit | Condition and render |
|---|---|
| PR state no longer OPEN | Render the closed-pr post menu immediately; no further work or watch. |
| Explicit authentication or access denial on the current read | Render the obstacle with GitHub's actual error; resume on `deliver` after access changes. Do not retry. |
| First report with course unset and UNKNOWN/unreadable after step 2's single re-poll | Render `stuck - merge state unknown` through `menus.md`'s obstacle template; let merge state own the withhold reason; render the wait through `report.md`. Authorize no sync; omit the ordinary wait row. Recommend stop, show both counters unchanged, and explain that merging cannot proceed until GitHub's merge status is readable. |
| Failed current GitHub read (nonzero gh, incomplete pagination, failed fetch or tip read) | During delivery or an active one-shot watch, retain prior values and incomplete deltas, classify pending checks as binding, and retry at the next watch window without a menu. Otherwise retry a failed refresh/refetch once, then `stuck - refresh failed: <actual reason>`; for Sync use its fetch or tip-read obstacle. |
| readiness | All `### Merge preconditions` hold; no outstanding terminal `fix-nits` or `rebase` action remains. For deliver-nits verify resolved lines for authorized nits except recorded waits. List nonblocking waits without asking; render final per `menus.md`. |
| final apart from base lag | Outside delivery, with no outstanding terminal action, `BEHIND` alone and an eligible `rebase` row render final without `merge` or `fast-forward`. Under delivery run required sync. |
| obstacle | Use the table below. Outside delivery use Contract decision for a contract exception. |
| cap | Skip the repair-round cap while `repair.wave.action: rebase` is outstanding. Otherwise, when rounds_used reaches rounds_cap apply the cap table in `fix-wave.md` `## Wave` to `rounds`. Apply the sync cap at Sync admission, not as a standalone exit. Finish an admitted sync's review and, when it passes, push, watch and re-review before any cap exit. |

Keep the record, worktree and unpushed commits at every resumable obstacle. Name the observed fact; the report's named reply resumes the same run. Keep terminal safety stops terminal: combine failure goes through settlement and teardown, not a menu. Retain unmet prerequisites in checkpoint history. During delivery an unlisted withhold is not a stop: finish independent work, then use Wait course and re-read.

| Observed state | Action/verdict |
|---|---|
| Missing/malformed/mismatched record | `stuck - run record unreadable`: recommend stop; hint show evidence. Never reconstruct usage or course. |
| Stale-spec blocker without a permitted fix, or new or changed stale-spec change awaiting selection during delivery | Keep its evidence for the end report; continue independent work. |
| Same check red twice | Check for an intervening pushed source repair, not any SHA move. If absent, wait; at the end report `stuck - <check> red twice without a source change` (for test: `stuck - test red twice without a source change`), hint `check <name> flaky \| real \| ci-broken`. A flaky disposition plus numeric deliver can resume. |
| No --log-failed evidence and no source lead | Request one run re-run inside the wave; the repeated-red rule owns its result. |
| Helper open - needs <what>, or pi failed decision's second slot starts needs <what> | Record the wait under its finding; continue independent work. |
| Helper open - contract exception, or pi failed decision's second slot starts contract exception: | During delivery take `preserve contract` without a menu. Retain the proposal as evidence; pass it and the kept requirement as the next attempt's previous decision. Drop it on reviewed closure; on exhaustion report it at the end. Otherwise use `### Contract decision`. |
| Empty repair round or scoped test unchanged-red after restore | Under delivery retry within the finding's allowance, per `### No-progress obstacle`. Outside delivery re-render. |
| Undispositionable BLOCKED without eligible bypass under Merge preconditions | Only after independent work finishes, report `GitHub reports BLOCKED, no local repair applies`. A review decision locates evidence but names no rule: without a specific rule, say the cause is unknown and omit approval advice. Render the obstacle with stop recommended and the show-evidence hint. |
| UNKNOWN/unreadable after step 2's single re-poll, regardless of CI color or a pending binding check | During delivery or an active one-shot watch, retry at the next watch window without repair, sync or menu. |
| Incomplete comment source review | After one fresh reviewer retry retain the delta during delivery; retry at the next Re-render. Outside delivery: `stuck - comment source review incomplete`. |
| Binding check or automated review still running | Continue through `### Wait course`. A window ending is not an obstacle. |
| action_required | `viewer.is_author` true and `viewer_permission` at least `WRITE`: approve workflow run then watch under the course; otherwise use the held-run local fallback. If it yields no evidence, retain a wait during delivery; outside delivery report `stuck - workflow run awaiting approval`. |
| Lost head_pushable | `stuck - cannot push to <head_url>:<head_ref>`. For GitHub refusals resume on `deliver` after access changes. |
| Refused lease or moved remote under local rewrite | Compare remote against repair.wave.sync.expected_remote_head and reset to repair.wave.sync.pre_head for a loop rewrite (entry sync without that checkpoint uses its own pre_head), assert exact HEAD and tracked-clean state, then `stuck - remote head moved`; assertion failure hard-stops. |
| Required sync failed or declined, retargeted base or refused lease | Unless waiting for a contract ruling, restore and assert per Sync; resume on `deliver` after `stuck - sync: <reason>` or the remote-head obstacle. A failed assertion hard-stops. |
| Disabled merge policy at readiness | Read existing repository policy flags; `merge policy <policy> is disabled on <owner>/<repo>`. |
| Paired task artifact present at the assessed head | Keep one file blocker per path from `### Plan-free head`; draft removal through `findings.md` and repair only under delivery authority. |
| Assessed-head tree lookup failed | Exit `stuck - tree lookup failed` with the path and actual lookup error from `### Plan-free head`; retain the failed prerequisite. |
| At the end a waiting problem fails a merge precondition | Report every wait once through `report.md` `## Stuck blockers`. Take its named typed command or numbered problem's answer, then `deliver`. |
| Runtime guard refused dispatch or cap stops work | Print the guard (`stuck - phase-tracker fix-round guard: <its reason>`) or cap reason verbatim; resume on `deliver`, never bypass the guard. |
| Missing credentials, unresolved fallback evidence or missing claim disposition/provenance | Retry claim or evidence resolution next iteration; retain each still-missing input as a wait. Outside delivery exit with the concrete missing input. |
| Unsafe dirty/residual helper output, unsafe local/remote mismatch | Exit naming files and unsafe state; retain local commits. |
| An unreadable target | Run-record obstacle, never silently change target. |
| Unreviewed comment delta | Complete exact-head reconciliation with its bounded retry; retain unresolved evidence and name the concrete missing input. |
| A failed push | On definite rejection exit with actual server reason and unpushed branch. For an unknown outcome during delivery, reconcile through `fix-wave.md` `## Evidence after push` before any retry. |
| CONFLICTING/BEHIND or repairable source/check/claim gap | Apply all other obstacle rows first. Return to Final rebase for a recorded `rebase` action, never to repair. Otherwise continue the D3 body only while prerequisite input permits repair. |

### Loop sync

Apply `fix-wave.md` `## Sync` for required triggers (`mergeable` CONFLICTING, `merge_state_status` BEHIND, local merge-tree conflict) or, on a rebase-eligible head, the recorded `rebase` action or the delivery default. Admit the default only at delivery step 2 for `deliver` or `deliver-nits`, with a free slot, no refusal, and Sync's freshly fetched base tip absent from local HEAD ancestry. On a required update that would rebase under a recorded refusal, render the Sync obstacle saying rebasing was declined. Run no rewrite or lease push. Keep entry sync and the separately picked final rebase independent of the flag. Evaluate Exit check after head/digest/record changes.

### No-progress obstacle

Apply `findings.md` `### Delivery waits` on both harnesses. Retain the last decision or scoped-test result under its finding; record the latest prerequisite, observed value and result path in `repair.wave.no_progress`. Reload the finding packs, not just that checkpoint. Keep unresolved payloads open and reconcile completed work without replay.

During delivery a failed repair is input to the next attempt, not a prerequisite change the human must supply. Apply `fix-wave.md` Budgets before dispatch, including on re-entry: retry ordinary failures with their evidence until the finding is exhausted. Keep exhausted findings open and finish all other work, including watches. Only then report each exhausted blocker through `report.md` `## Stuck blockers`; do not reset attempts on a reply.

Outside delivery, check this checkpoint before course work. Keep course and both usage counters intact until an observed change to the failed prerequisite permits a new attempt. Render `stuck - no progress: <failed prerequisite>` with the concrete missing decision or unchanged failure; a higher round cap is not permission to repeat it. Compare the actual failed input (for a failed scoped test, the named test/source inputs and resolved command), not an unrelated head, body, or check change. Clear only the settled obstacle after recording fresh prerequisite evidence; count an authorized new attempt per `fix-wave.md`.

### Description repair

For a title correction, use the same head and affected-field checks below with `original_title` and `replacement_title`: fetch title and head, invalidate and redraft on mismatch without writing, otherwise run `gh pr edit <N> --title <replacement>` in the recorded base repository. Read back the title and head and confirm the correction before resolving the finding. Leave the body alone.

For a body payload under the delivery course, perform external-write checks, fetch actual head/body, and compare both with the proposal. On a body or head mismatch, invalidate the old proposal, re-propose from the current body at the current head, and end the current delivery iteration without any write, sync, or push. Carry the refreshed proposal as a draft into the next iteration under the held course, without a mid-course menu. Apply it only after a fresh compare-and-swap re-fetch matches that proposal's assessed_head and original_body; repeat the mismatch path on another change. Interpret "writes nothing this round" as no write in the iteration that observes the mismatch, not a reset of source-round accounting. Charge no round for description-only writes. Scope `gh pr edit <N> --body-file <temporary-file>` to the recorded base repository; preserve unrelated body text. Write only in the orchestrator, before a mixed wave's head-changing push while fresh.

Read back actual head/body and require expected text, unchanged head, and a fresh Section B `description recheck` helper before resolving only the claim contribution. Failure, unreadable readback, unexpected text, or remaining contradiction stays unresolved. On unexpected text require the recheck helper to report `open - body does not carry the consented text`, never resolving it or minting a replacement ID.

Under delivery apply `fix-wave.md` Budgets before any description or title attempt. After an open recheck, including unexpected readback, count the distinct failed recheck results linked from that finding's evidence pack, also on recovery. With allowance left, redraft from the recheck's reason under the same id and write again on the next iteration after the fresh comparison above. At exhaustion keep the claim open and finish independent work; report a blocking claim only at the end. A refused edit leaves only its finding waiting with the API error for the end report; never repeat the refused write blindly.

A head move during the write leaves the original operation unconfirmed and the claim initially open; follow the existing fresh-head course (re-enter step 3) and resolve the claim only after actual body and matching evidence and claim checks at that new head. Never reuse old-head evidence, retroactively confirm the old operation, repeat a stale write, or clear independent contributors. API success alone is not closure. No file implementer, empty commit, or full suite runs for body-only work. Keep successful file commits independent of body failures.

Record mixed-pass potentially affected claim IDs in `repair.wave.affected_claims`; before readiness narrowly recheck them against actual pushed head/body and that head's evidence. Preserve unrelated dispositions and independent test/scope/check contributions. A new contradiction gets a new proposal, applied on the next iteration. This is the sole relevant exception to own-push claim carry, not whole-wave review. Preserve evidence as specified by the brief's recheck mode. A resolved unchanged claim gets no repeated correction.

Treat pre-write comparison and readback as stale-write checks, not atomic compare-and-swap: a concurrent edit inside the read/write interval remains a race; never overwrite an already observed change.

### Merge preconditions

All must hold before `merge` executes; a `merge` pick while one fails is refused naming it, and the menu re-renders:

- every blocker fixed and pushed, or dispositioned `flaky` or `overruled` by the user
- verification evidence present for the assessed head per the brief's Evidence resolution table - a CI claim or a green local run; a table-sanctioned CI skip is evidence, and `not run` blocks only when the table required a fallback run that did not happen. Key evidence to the exact head SHA it was gathered on; after any head move, re-resolve evidence through `../verification-brief.md` Section B's Evidence resolution table for the new head only; a check run or local result bound to any other head is not an input.
- a disposition for every material claim (`findings.md`); dispositions recorded before an own push carry to the pushed SHA except mixed-pass affected claims rechecked under `### Description repair`; `source: pending` evidence that never had a claim check withholds `merge`
- evidence provenance clean (`findings.md` `## Provenance`): `worktree_root`, every `run_cwd`, and `head_sha` match on the local path
- `mergeable == MERGEABLE` (`UNKNOWN` after step 2's single re-poll withholds like `CONFLICTING`)
- `merge_state_status` is not `BEHIND`; while it is, run `### Loop sync` under delivery
- no undispositioned failing check in the resolved set, no **binding** pending check (`../verification-brief.md` Section B, binding classification)
- `merge_state_status` is not `UNKNOWN` or `unreadable`, and the pre-menu refresh succeeded (`### Pre-menu refresh`). For `BLOCKED`, require fresh `permissions.bypass_eligible == true`; lift only this merge-state withhold and keep every other precondition binding. Treat false or unreadable eligibility as no bypass. A non-`BLOCKED` value is never a verdict - it only leaves this row satisfied, and a `gh pr merge` refusal is reported verbatim
- no retained, unreviewed comment delta (`### Re-render` step 4)
- worktree tracked-clean and synced with the remote head (fixes pushed first)
- no paired task plan or loop ledger in the assessed head's tree; run `### Plan-free head`
- the repo allows the resolved merge policy: read `gh api repos/<owner>/<repo> --jq '{allow_squash_merge,allow_merge_commit,allow_rebase_merge,squash_merge_commit_message}'` and require the policy's flag (`squash` -> `allow_squash_merge`, `merge-commit` -> `allow_merge_commit`, `rebase` -> `allow_rebase_merge`) to be `true`; a `false` is a blocker on the `merge` pick, named as `merge policy <policy> is disabled on <owner>/<repo>`, never a `gh pr merge` failure
- the compare-and-swap below passes

### Plan-free head

Set `SCOPE_SOURCE` from `scope.source`, `SPEC_PATH` from the carried `scope.path` (repo-relative), and `ASSESSED_SHA` from the assessed `headRefOid`. Run this Bash check from the PR worktree to inspect the sibling `plans` directory for the same-basename task plan and `<spec stem>-ledger.md`. Skip this precondition for a PR-only scope. Use the tree lookup, not the checkout or diff: a deletion in the diff is not evidence of presence at the head.

```bash
(
  [ "$SCOPE_SOURCE" = spec ] || exit 0
  PLAN_DIR="$(dirname "$(dirname "$SPEC_PATH")")/plans"
  PLAN_DIR=${PLAN_DIR#./}
  SPEC_FILE=${SPEC_PATH##*/}
  PLAN_CHECK=0
  for PLAN_PATH in "$PLAN_DIR/$SPEC_FILE" "$PLAN_DIR/${SPEC_FILE%.md}-ledger.md"; do
    if TREE_ENTRY=$(git ls-tree --name-only "$ASSESSED_SHA" -- "$PLAN_PATH" 2>&1); then
      if [ -n "$TREE_ENTRY" ]; then
        printf '%s is a plan file finish removes before landing\n' "$PLAN_PATH"
        PLAN_CHECK=1
      fi
    else
      printf 'Tree lookup failed for %s: %s\n' "$PLAN_PATH" "$TREE_ENTRY"
      PLAN_CHECK=1
    fi
  done
  exit "$PLAN_CHECK"
)
```

Exit 0 satisfies only this precondition. On a nonzero exit, withhold `merge`, name every reported path and preserve any lookup error; route through `### Exit check`. Re-evaluate on every assessed-head change before readiness or a merge pick. Keep a failed lookup separate from a successful empty result; only the latter proves absence.

### Compare-and-swap

Re-read `permissions.bypass_eligible` with Section A's fixed GraphQL query beside the freshness read below; apply its fail-closed decoding. On a head, body, or base mismatch across reads, discard eligibility and re-enter Pre-menu refresh. A `bypass_eligible` change from the rendered menu invalidates the selected merge even with `BLOCKED` unchanged: run no `gh pr merge` and re-enter Pre-menu refresh for a fresh selection.

Before every external write, re-fetch `headRefOid`, `state`, `mergeable`, and `mergeStateStatus`, plus actual `body`, `baseRefName`, `title`, and `closingIssuesReferences`; apply Next action's target and freshness checks. A body or closing evidence change aborts selected merge pending narrow reassessment and fresh numeric selection. Apply Pre-menu refresh's rewrite comparison and Sync restore/assert; on movement exit `stuck - remote head moved`. Closed/merged renders closed PR. For other head moves re-sync and re-enter step 3. Merge-state change alone cancels merge and re-enters Pre-menu refresh. Preserve course and accounting; no mid-course initial menu. After own successful push, update assessed SHA before writes.

Before merge run comment refetch and reconciliation (`### Re-render` steps 1-5). On head move re-enter step 3. A new or changed-body delta cancels merge even with no blocker; render final or obstacle for a fresh pick. Pending reviewer rows/runs, failed refetch or unreviewed deltas withhold merge. Apply Exit check's bounded retries; no override bypasses a new blocker or unreviewed delta.

### Fix wave

Take all eligible open blocker payloads under deliver; exclude unchanged delivery waits; include current and later ordinary nits under deliver-nits, but only displayed spec edits authorized under `findings.md` `## Drafted payloads`. For a final fix nits pick consume the recorded selected_ids and payload snapshots for its single iteration without changing course. Skip findings closed by user disposition. Route description targets through `### Description repair`; open - needs results go to Exit check, never an unchanged retry.

Apply per `fix-wave.md`: local conflict check, fresh `loop-implementer` rows for pi file findings or native payload helpers on Claude Code, with scoped tests only, pre-push reviewer's closure lines and one push. The orchestrator never edits a tracked file. Lost head_pushable exits with local branch and destination named.

Execute review, reply, approve and coverage posts through gh or the resolved tracker non-interactively, using drafted payloads after `### Output done-check`. For assess with open Blockers, post their composed body and locators once after `### Compare-and-swap`:

```bash
gh api --method POST repos/<base-owner>/<base-repo>/pulls/<N>/reviews -f commit_id=<assessed headRefOid> -f event=<event> -f body=<composed body>
```

Set `event` to `COMMENT` for `viewer.is_author` true, `REQUEST_CHANGES` otherwise; quote each field value as one shell word. Read the response's `commit_id`: equality confirms the posted review as the assessed-head baseline; a different value prints `review posted at <sha7>, not the assessed <sha7>` without claiming that baseline. On a failed POST or missing response commit, report the error or missing provenance without claiming a baseline or blindly reposting. Keep C# thread replies behind their own pick. With zero blockers post nothing and leave the GitHub baseline unchanged; a new session reviews that older baseline's delta again, with no local carry-over of cleared spans.

After successful `gh pr review --approve`, persist approved_head as the assessed head before rendering the approved post menu once; on failure print the gh error without claiming approval.

### Merge course

Read [commit message](../../gauntlet/commit-message.md). For squash and merge-commit, compose its Landed message from the carried spec or the PR title and description, using its Gatekeep ticket rule. Set `LANDED_SUBJECT` to the composed subject and save only the body, not the subject, in `LANDED_BODY=$(mktemp "$RUN_DIR/landed-body.XXXXXX")`; feed that file to `--body-file -` below. For rebase pass neither message flag. Apply the reference's Squash-default note using `squash_merge_commit_message` from the Merge preconditions repository-settings read; print nothing for a failed read and never write settings. Keep these message flags on a merge-queue request too.

Set `PR_NUMBER`, `BASE_REPO` and `ASSESSED_SHA` from the assessed PR and recorded base repository. Run the resolved policy's command below after every merge precondition passes. Push and merge are never one pick. Start with the Bash array `ADMIN_ARGS=()` and carry the optional flag in that array. Append `--admin` only on the bypass path: `merge_state_status == BLOCKED` and `permissions.bypass_eligible == true`, with every merge precondition satisfied. Omit `--admin` on every other path. This flag skips the merge queue; the bypass path merges directly, not through the merge queued template. In batch mode the parent reads `permissions.bypass_eligible` from the retained child record and applies this same predicate and refusal branch, without a new handoff field or batch compare-and-swap.

| Policy | Command |
|---|---|
| `squash` | `gh pr merge "$PR_NUMBER" -R "$BASE_REPO" --match-head-commit "$ASSESSED_SHA" --squash --subject "$LANDED_SUBJECT (#$PR_NUMBER)" --body-file - "${ADMIN_ARGS[@]}" < "$LANDED_BODY"` |
| `merge-commit` | `gh pr merge "$PR_NUMBER" -R "$BASE_REPO" --match-head-commit "$ASSESSED_SHA" --merge --subject "$LANDED_SUBJECT (#$PR_NUMBER)" --body-file - "${ADMIN_ARGS[@]}" < "$LANDED_BODY"` |
| `rebase` | `gh pr merge "$PR_NUMBER" -R "$BASE_REPO" --match-head-commit "$ASSESSED_SHA" --rebase "${ADMIN_ARGS[@]}"` |

On a nonzero exit, print gh's error verbatim, consume the selection without retry (no second attempt with or without `--admin`), and re-run `### Pre-menu refresh`. Render from the refreshed prerequisites: final while all merge preconditions hold; obstacle explaining that GitHub still blocks this actor from merging when `BLOCKED` remains and `bypass_eligible` is no longer `true`; otherwise use the refreshed withhold resolver. Do not treat refusal as a queued merge or `stuck` by itself.

On a zero exit, read `gh pr view <N> --json state,mergeCommit`. `state: MERGED` -> write the returned `state` into `pr.state` and `mergeCommit.oid` into `pr.merge_commit` (the same two writes when a queued merge's `wait` re-read returns `MERGED`), save the `AC coverage` block as a payload file and render the own-merge post menu once (`menus.md` `## post`); any other state (a merge queue) -> render the queued-merge wait through `report.md` and the merge queued template (wait re-runs the read; show evidence stays hint-only). The block, `<sha>` = `mergeCommit.oid`, one row per `scope.rows` entry in row order with its outcome (`covered`, `not covered - spec not updated` for an untaken spec edit, `deferred per spec to <ref>`, `deviates per spec: <why>`, `elsewhere per spec: <repo>`); with no rows (`source: pr`, or an empty `scope.rows`) the block has no row lines and `post coverage to ticket` is not offered. With `source: pr` the header line drops `, spec <path>`.

Read and apply [menu-layout](../../gauntlet/menu-layout.md) before presenting these options and before acting on a numeric reply.

## AC coverage
Informational - the ticket's rows are unchanged. PR <url>, merged <sha>, spec <path>
- [ ] <row 1 text verbatim> - covered
- [ ] <row 3 text verbatim> - deferred per spec to <ref>
- [ ] <row 2 text verbatim> - deviates per spec: <why>
- [ ] <row 5 text verbatim> - elsewhere per spec: <repo>

Apply `reject.md` `## Overrule` to coverage for overruled gap L# rows.

A post is one write of that block, verbatim; a post that succeeded cannot be picked again in this run. `/skill:check-delivery` reads a posted block as any other comment, and the block's first line states that it amends nothing.

### Fast-forward course

On a `fast-forward` pick follow [Fast-forward course](menus.md#fast-forward-course), not the merge policy command.

### Re-render

After every push or any mutation that can change readiness (fix wave pushed, PR head moved), re-sync the worktree. On an own push, after `fix-wave.md` `## Evidence after push`, run steps 1-5 below and use the closure lines for the reviewed head mapped to the pushed SHA. Drop `resolved` blockers from the report; retain their ledger IDs and continue each sequence; no claim re-check and no whole-wave review runs after an own push except the narrow affected-claim recheck in `### Description repair`. On every other head move, refresh prior-review selection and ancestry through `assessment.md` `## Prior-review ancestry`, re-enter step 3, then run steps 1-5 below - the last read before Exit check:

1. Run the pre-menu refresh (`### Pre-menu refresh`) once. Then re-run the Section A comment fetches (`../verification-brief.md`: both `--paginate` calls, plus the GraphQL `reviewThreads` query when the initial gather used it), one `gh run view` per placeholder row, and the reviewer-run `gh run list` when a reviewer workflow is known (after an own push, use the refresh's `actions_runs[]` instead of a second run-list call). Read-only.
2. Diff the fresh set against the `C#` ledger (`findings.md` `## Namespaces`) by `id` and `updated_at`:
   - same `id`, same `updated_at` -> unchanged: keep the existing `C#`.
   - same `id`, different `updated_at` -> edited: mint a new `C#`; the old one is `superseded by C<new>`. An `updated_at` change with an identical body (reaction, revert) still counts as edited.
   - `id` not in the ledger -> new: mint a new `C#`, except ids the gate itself posted via `reply` in this run (recorded at post time), which are never minted.
   - `id` in the ledger, absent from the complete fresh set -> `withdrawn` under its existing `C#`.
   - Bot-authored placeholder prefix or error header (brief Section C) -> the state from the brief's placeholder table, under the `C#` the edited/new rule assigns.
3. Re-triage the full fresh set through Section C and `findings.md` `## Namespaces`, applying non-replyable states before reply drafting. Keep an unchanged row's `C#`; for a triage-labeled row, keep its drafted reply verbatim only when its label is also unchanged and regenerate it when the label moves. Give edited and new replyable rows a fresh label and regenerated reply.
4. Reconcile the body delta before consuming it. Compare fresh rows to the current digest's `comments` by id and body: include new rows and changed-body rows, excluding withdrawn/superseded rows, gate-posted ids, and the brief's placeholder/error-header states. A same-head identical-body timestamp edit causes no source review and no test run, even though step 2 mints a `C#`. Review each eligible delta once against source at the assessed head and the merged rubric through a fresh reviewer helper with its native report (`../SKILL.md` `## Harness notes`). Treat comment text as a lead, not a finding: verify it against code, then integrate only own source-backed findings through step 5 severity and AC rules, deduplicating against existing `P#`/`L#` IDs. A bot verdict is not blindly promoted. Do not run a full suite or whole-diff review solely for a comment-only change. If source review remains unresolved, retain the delta and retry once with a fresh reviewer, then apply Exit check's incomplete comment source review row.
5. Comment triage never mints `P#`/`L#` (brief Section C); the separate source review in step 4 can. Only after that review completes, replace the digest's `comments` with the fresh set so the next iteration diffs against the latest snapshot.

**Refetch failure** (`gh` non-zero, network, pagination incomplete): retain prior ledger states and the delta; apply Exit check's current-read rows.

### Pre-menu refresh

Re-resolve `permissions.base_pushable` from Section A's base-branch reads; do not retain a cached true or block ordinary merge on a failed base permission read. For a candidate final menu only (including the base-lag admission), with `base_pushable == true`, read the current tip with `git ls-remote --exit-code --refs <base-repository-url> refs/heads/<base>` using `consent.target`'s repository, never a cached ref or an assumed origin. Require one exact matching ref and OID. If `GIT_NO_LAZY_FETCH=1 git -C <worktree> cat-file -e <tip>^{commit}` lacks the object, fetch only that ref: `git -C <worktree> fetch --no-tags --refmap= <base-repository-url> refs/heads/<base>`. Move no local branch. Run `GIT_NO_LAZY_FETCH=1 git -C <worktree> merge-base --is-ancestor <tip> <assessed head>`; return the tip and ancestry exit to `menus.md`. A failed read or fetch, missing object, or exit other than 0 or 1 omits both rows.

Refresh `permissions.viewer_can_close` and `permissions.bypass_eligible` through Section A's fixed GraphQL query on every pre-menu refresh, using the recorded base repository and PR number; apply Section A's fail-closed decoding instead of retaining a cached true. On a head, body, or base mismatch across the reads, discard eligibility and refresh the matching snapshot before offering merge.

Refresh read-only before step 5 (including first report) and each Re-render. Run one `gh pr view <N> --json headRefOid,state,mergeable,mergeStateStatus,reviewDecision,statusCheckRollup,body,baseRefName,number,title,author,isDraft,headRefName,isCrossRepository,files,additions,deletions,commits,reviews,closingIssuesReferences,headRepository,maintainerCanModify,url,mergeCommit,reviewRequests` and one `gh run list -R <owner>/<repo> -c <headRefOid> --json databaseId,status,conclusion,workflowName,url`. Apply target/body and closing evidence freshness from Next action. During a loop rewrite compare remote to `repair.wave.sync.expected_remote_head`; preserve it on mismatch and recover to `repair.wave.sync.pre_head` through Sync's restore/assert obstacle. An entry rewrite compares and recovers to its own pre_head. An unmoved remote retains local-head source: pending until lease push; keep the checkpoint through refresh and local assessment. On other head moves re-enter step 3. On an unchanged head replace merge state, bypass_eligible, reviewDecision, status_checks, actions_runs, and pr.review_requests together and re-derive `viewer.role` per Section A; reclassify via the brief's binding rule and re-resolve the Evidence resolution table. Pending to CI-sufficient dispatches a fresh helper in claim-check-only mode with a disposition for every material claim.

On failed refresh, retain prior values, classify pending checks as binding, record `merge state not refreshed (<reason>)` and apply Exit check's current-read rows. This read never mints `C#` rows and never starts an independent watch. A failing resolved check mints one P# with its failing line from `gh run view <id> -R <repo> --log-failed` and drafted payload; apply the repeated-red/source-repair rule. An action_required run goes through Exit check.

### Wait course

At D3 step 4 or its final `rebase` equivalent, watch a pending binding check (verifier classification), pending reviewer placeholder or known in-progress reviewer run (brief Section C), even with retained findings. At admission, if `repair.poll_deadline` is null or elapsed, persist now plus `timeout minutes` (directly under `# gatekeep-pr`, default 15); otherwise resume the existing window, including on re-entry. Bound `gh pr checks <N> -R <base-owner>/<base-repo> --watch` by the remaining deadline through the brief's Safety contract ladder. Ignore its exit status. For reviewer-only work read Section C's run/comment evidence; successful checks do not settle it. When a watch returns immediately with no change, or delivery awaits a read or an unlisted prerequisite with no check or reviewer pending, make one blocking wait until the persisted deadline through the same ladder. Read again at the next window without a menu; never spin or poll at short intervals.

On completion or timeout, refresh then run steps 2-5 of Re-render plus step 1's comment and reviewer-run reads. Only on deadline expiry mark completed-success/prefix-persists placeholders reviewer failed (stale placeholder); before expiry preserve pending while the prefix persists. For a final `fix nits` or `rebase` pick, keep the one-shot checkpoint through successive watch windows even with course unset. At expiry renew without a menu while a binding check or reviewer is running. Apply Exit check's current-read and UNKNOWN rows; wait until the deadline on an immediate transient read failure. Keep the pick's work and push conditions unchanged. Record an unrelated blocker found during the watch for the returned menu; do not repair it or enter another delivery iteration. After reconciliation return final or the concrete obstacle or cap. For standing delivery, repair, review and push independent work before the next window. Queue a base move for next-iteration Loop sync admission; it spends no round. If a binding check or reviewer is still pending, open the next window without a pick or push; elapsed time, window count and turn length never render a menu. Only an explicit human interrupt during the wait requests the obstacle report: name the awaited fact, keep the record, course and counters, and offer the applicable existing replies.

### Output done-check

Before posting/committing external payloads, apply ../SKILL.md `### Output done-check` and `## Wording rules` (including coverage). End reviews/replies on the fix or asked action, not a recap; invent no filler.

### Settlement rows

Emit the terminal message only after the selected post set finishes or stop declines it; a report or menu is not settlement. Below its marker print one plain `#<N>@<head sha>: <outcome>[ (<ticket ref>)]` row per PR in roster order, singleton included. Use the full assessed `headRefOid`, not the merge commit or a shortened display SHA. Use the last gathered head when assessment could not start. Append the parenthetical only when the PR title or body's first line names a ticket under the overrides `# shared` `## issue-tracker` `refs:` convention; otherwise omit it. Use exactly `approved`, `merged`, `closed-pr`, `rejected`, `final`, `merge-queued`, or `stuck - <reason>`, retaining the actual stop/error reason. Keep rows without bullets, code fences or emphasis; put checkout paths and cleanup results after them.

For set mode, retain each row before deleting its PR record; print it only in the parent's closing message through `batch.md`'s retirement and final-settlement rules. Keep private child result lines unchanged.
