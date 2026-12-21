# gatekeep-pr: delivery exits and repair

### Exit check

Evaluate before every iteration and after every head, digest, or record change. On delivery re-entry reload every wait through `findings.md` `### Delivery waits`. Check PR state first at every refresh and before each external write. Take the first matching exit:

| Exit | Condition and render |
|---|---|
| PR state no longer OPEN | Render the closed-pr post menu immediately; no further work or watch. |
| Explicit authentication or access denial on the current read during delivery or an active one-shot watch | Report GitHub's actual error as the obstacle; resume on `deliver` after access changes. Do not retry. |
| First report with course unset and UNKNOWN/unreadable after step 2's single re-poll | Render `stuck - merge state unknown` through `menus.md`'s obstacle template; let merge state own the withhold reason; render the wait through `report.md`. Authorize no sync; omit the ordinary wait row. Recommend stop, show both counters unchanged, and explain that merging cannot proceed until GitHub's merge status is readable. |
| Failed current GitHub read (nonzero gh, incomplete pagination, failed fetch or tip read) | During delivery or an active one-shot watch, retain prior values and incomplete deltas, classify pending checks as binding, and retry at the next watch window without a menu. Otherwise retry a failed refresh/refetch once, including a first-report denial, then `stuck - refresh failed: <actual reason>`; for Sync use its fetch or tip-read obstacle. |
| readiness | All `post-selection-loop.md` `### Merge preconditions` hold; no outstanding terminal `fix-nits` or `rebase` action remains. For deliver-nits verify resolved lines for authorized nits except recorded waits. List nonblocking waits without asking; render final per `menus.md`. |
| final apart from base lag | Outside delivery, with no outstanding terminal action, `BEHIND` alone and an eligible `rebase` row render final without `merge` or `fast-forward`. Under delivery run required sync. |
| obstacle | Apply the one-shot failure rule or the table below. For other non-delivery contract exceptions use Contract decision. |
| cap | Skip the repair-round cap while `repair.wave.action: rebase` is outstanding. Otherwise, when rounds_used reaches rounds_cap apply the cap table in `fix-wave.md` `## Wave` to `rounds`. Apply the sync cap at Sync admission, not as a standalone exit. Finish an admitted sync's review and, when it passes, push, watch and re-review before any cap exit. |

Keep the record, worktree and unpushed commits at every resumable obstacle. Name the fact and resuming reply. Keep safety stops terminal: combine failure goes through settlement and teardown, not a menu. Retain unmet prerequisites in checkpoint history.

Treat `repair.wave.action` of `fix-nits` or `rebase` as one-shot even with a delivery course. For a failed selected repair keep its push conditions and Wait course; after reconciliation report the concrete obstacle or cap, without another attempt or deferral. Apply delivery repair routes only to standing delivery. During delivery exit only at readiness or a listed stop. Otherwise finish independent work, then wait and re-read per Wait course.

| Observed state | Action/verdict |
|---|---|
| Missing/malformed/mismatched record | `stuck - run record unreadable`: recommend stop; hint show evidence. Never reconstruct usage or course. |
| Stale-spec blocker without a permitted fix, or new or changed stale-spec change awaiting selection during delivery | Keep its evidence for the end report; continue independent work. |
| Same check red twice | Check for an intervening pushed source repair, not any SHA move. If absent, wait; at the end report `stuck - <check> red twice without a source change` (for test: `stuck - test red twice without a source change`), hint `check <name> flaky \| real \| ci-broken`. A flaky disposition plus numeric deliver can resume. |
| No --log-failed evidence and no source lead | Request one run re-run inside the wave; the repeated-red rule owns its result. |
| Helper open - needs <what>, or pi failed decision's second slot starts needs <what> | Record the wait under its finding; continue independent work. |
| Helper open - contract exception, or pi failed decision's second slot starts contract exception: | During delivery take `preserve contract` without a menu. Retain the proposal as evidence; pass it and the kept requirement as the next attempt's previous decision. Drop it on reviewed closure; on exhaustion report it at the end. Otherwise use `post-selection-loop.md` `### Contract decision`. |
| Empty repair round or scoped test unchanged-red after restore | Under delivery retry within the finding's allowance, per `### No-progress obstacle`. Outside delivery re-render. |
| Undispositionable BLOCKED without eligible bypass under Merge preconditions | Only after independent work finishes, report `GitHub reports BLOCKED, no local repair applies`. A review decision locates evidence but names no rule: without a specific rule, say the cause is unknown and omit approval advice. Render the obstacle with stop recommended and the show-evidence hint. |
| UNKNOWN/unreadable after step 2's single re-poll, regardless of CI color or a pending binding check | During delivery or an active one-shot watch, retry at the next watch window without repair, sync or menu. |
| Trusted policy bundle collection failed | After the caller's recovery, exit `stuck - trusted policy bundle failed: <diagnostic>`. Keep pending comment deltas; do not dispatch, push or merge. |
| Incomplete comment source review | After one fresh reviewer retry retain the delta during delivery; retry at the next Re-render. Outside delivery: `stuck - comment source review incomplete`. |
| Binding check or automated review still running | Continue through `post-selection-loop.md` `### Wait course`. A window ending is not an obstacle. |
| action_required | `viewer.is_author` true and `viewer_permission` at least `WRITE`: approve workflow run then watch under the course; otherwise use the held-run local fallback. If it yields no evidence, retain a wait during delivery; outside delivery report `stuck - workflow run awaiting approval`. |
| Lost head_pushable | `stuck - cannot push to <head_url>:<head_ref>`. For GitHub refusals resume on `deliver` after access changes. |
| Refused lease or moved remote under local rewrite | Compare remote against repair.wave.sync.expected_remote_head and reset to repair.wave.sync.pre_head for a loop rewrite (entry sync without that checkpoint uses its own pre_head), assert exact HEAD and tracked-clean state, then `stuck - remote head moved`; assertion failure hard-stops. |
| Required sync failed or declined, retargeted base or refused lease | Unless waiting for a contract ruling, restore and assert per Sync; resume on `deliver` after `stuck - sync: <reason>` or the remote-head obstacle. A failed assertion hard-stops. |
| Disabled merge policy at readiness | Read existing repository policy flags; `merge policy <policy> is disabled on <owner>/<repo>`. |
| Paired task artifact present at the assessed head | Keep one file blocker per path from `post-selection-loop.md` `### Plan-free head`; draft removal through `findings.md` and repair only under delivery authority. |
| Assessed-head tree lookup failed | Exit `stuck - tree lookup failed` with the path and actual lookup error from `post-selection-loop.md` `### Plan-free head`; retain the failed prerequisite. |
| At the end a waiting problem fails a merge precondition | Report every wait once through `report.md` `## Stuck blockers`. Take its named typed command or numbered problem's answer, then `deliver`. |
| Runtime guard refused dispatch or cap stops work | Print the guard (`stuck - phase-tracker fix-round guard: <its reason>`) or cap reason verbatim; resume on `deliver`, never bypass the guard. |
| Missing credentials, unresolved fallback evidence or missing claim disposition/provenance | Retry claim or evidence resolution next iteration; retain each still-missing input as a wait. Outside delivery exit with the concrete missing input. |
| Unsafe dirty/residual helper output, unsafe local/remote mismatch | Exit naming files and unsafe state; retain local commits. |
| An unreadable target | Run-record obstacle, never silently change target. |
| Unreviewed comment delta | Complete exact-head reconciliation with its bounded retry; retain unresolved evidence and name the concrete missing input. |
| A failed push | On definite rejection exit with actual server reason and unpushed branch. For an unknown outcome during delivery, reconcile through `fix-wave-push.md` `## Evidence after push` before any retry. |
| CONFLICTING/BEHIND or repairable source/check/claim gap | Apply all other obstacle rows first. Return to Final rebase for a recorded `rebase` action, never to repair. Otherwise continue the D3 body only while prerequisite input permits repair. |

### Loop sync

Apply `fix-wave.md` `## Sync` for required triggers (`mergeable` CONFLICTING, `merge_state_status` BEHIND, local merge-tree conflict) or, on a rebase-eligible head, the recorded `rebase` action or the delivery default. Admit the default only at delivery step 2 for `deliver` or `deliver-nits`, with a free slot, no refusal, and Sync's freshly fetched base tip absent from local HEAD ancestry. On a required update that would rebase under a recorded refusal, render the Sync obstacle saying rebasing was declined. Run no rewrite or lease push. Keep entry sync and the separately picked final rebase independent of the flag. Evaluate Exit check after head/digest/record changes.

### No-progress obstacle

Apply `findings.md` `### Delivery waits` on both harnesses. Retain the last decision or scoped-test result under its finding; record the latest prerequisite, observed value and result path in `repair.wave.no_progress`. Reload the finding packs, not just that checkpoint. Keep unresolved payloads open and reconcile completed work without replay.

In standing delivery feed the failure to the next attempt without asking for a prerequisite change. Apply `fix-wave.md` Budgets before dispatch, including on re-entry: retry ordinary failures with their evidence until the finding is exhausted. Keep exhausted findings open and finish all other work, including watches. Only then report each exhausted blocker through `report.md` `## Stuck blockers`; do not reset attempts on a reply.

For a one-shot failure use Exit check. For other non-delivery work check this checkpoint before course work. Keep course and both usage counters intact until an observed change to the failed prerequisite permits a new attempt. Render `stuck - no progress: <failed prerequisite>` with the concrete missing decision or unchanged failure; a higher round cap is not permission to repeat it. Compare the actual failed input (for a failed scoped test, the named test/source inputs and resolved command), not an unrelated head, body, or check change. Clear only the settled obstacle after recording fresh prerequisite evidence; count an authorized new attempt per `fix-wave.md`.

### Description repair

For a title correction, use the same head and affected-field checks below with `original_title` and `replacement_title`: fetch title and head, invalidate and redraft on mismatch without writing, otherwise run `gh pr edit <N> --title <replacement>` in the recorded base repository. Read back the title and head and confirm the correction before resolving the finding. Leave the body alone.

For a body payload under the delivery course, perform external-write checks, fetch actual head/body, and compare both with the proposal. On a body or head mismatch, invalidate the old proposal, re-propose from the current body at the current head, and end the current delivery iteration without any write, sync, or push. Carry the refreshed proposal as a draft into the next iteration under the held course, without a mid-course menu. Apply it only after a fresh compare-and-swap re-fetch matches that proposal's assessed_head and original_body; repeat the mismatch path on another change. Interpret "writes nothing this round" as no write in the iteration that observes the mismatch, not a reset of source-round accounting. Charge no round for description-only writes. Scope `gh pr edit <N> --body-file <temporary-file>` to the recorded base repository; preserve unrelated body text. Write only in the orchestrator, before a mixed wave's head-changing push while fresh.

Read back actual head/body and require expected text, unchanged head, and a fresh `../verifier-brief.md` Section B `description recheck` helper before resolving only the claim contribution. Failure, unreadable readback, unexpected text, or remaining contradiction stays unresolved. On unexpected text require the recheck helper to report `open - body does not carry the consented text`, never resolving it or minting a replacement ID.

In standing delivery apply `fix-wave.md` Budgets before any description or title attempt. After an open recheck, including unexpected readback, count the distinct failed recheck results linked from that finding's evidence pack, also on recovery. With allowance left, redraft from the recheck's reason under the same id and write again on the next iteration after the fresh comparison above. At exhaustion keep the claim open and finish independent work; report a blocking claim only at the end. A refused edit leaves only its finding waiting with the API error for the end report; never repeat the refused write blindly.

A head move during the write leaves the original operation unconfirmed and the claim initially open; follow the existing fresh-head course (re-enter step 3) and resolve the claim only after actual body and matching evidence and claim checks at that new head. Never reuse old-head evidence, retroactively confirm the old operation, repeat a stale write, or clear independent contributors. API success alone is not closure. No file implementer, empty commit, or full suite runs for body-only work. Keep successful file commits independent of body failures.

Record mixed-pass potentially affected claim IDs in `repair.wave.affected_claims`; before readiness narrowly recheck them against actual pushed head/body and that head's evidence. Preserve unrelated dispositions and independent test/scope/check contributions. A new contradiction gets a new proposal, applied on the next iteration. This is the sole relevant exception to own-push claim carry, not whole-wave review. Preserve evidence as specified by `../verifier-brief.md`'s recheck mode. A resolved unchanged claim gets no repeated correction.

Treat pre-write comparison and readback as stale-write checks, not atomic compare-and-swap: a concurrent edit inside the read/write interval remains a race; never overwrite an already observed change.
