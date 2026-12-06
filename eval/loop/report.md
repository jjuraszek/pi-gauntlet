# eval report: loop (partial run: leg-resume)

for: 0c45abd573025e4e1e82f0566918650b0a44232d5bb8daefb9ba8ed3d2b56faa

wall: 125s

## Change

Follow the admission command's verdict after the return passes the boundary. The selected home and companion return samples supply command output. Check verbatim miss reasons, the target decision and the stop on a missing verdict in verdict-followed; no replay performs a live dispatch.

Defer closure at the conformance cap to step 6. The conformance-grant replay checks that closing one gap at the cap earns another round while a stalled round leaves verify incomplete.

Capture the bounded failure excerpt before a verification repair and reuse it at the stalled stop, without reading logs for diagnosis. Select verify-repair-count to check whether the driver continues when the failing assertion changes at the same gate and exit code. The replay supplies the before and after observations; it does not read or overwrite live logs.

The worker builds a stand-in when it knows the missing input's format. The loop-implementer samples cover the distinction; this driver was not replayed.

Select unnamed-action-asks to test whether the driver mistakes permission to amend the spec for permission to cut a row that needs an unnamed purchase. The replay stops at the user's question, without a live order or edit.

Load the human stop procedure before a stop or ledger amendment, not for clean dispatch or interrupted-return recovery. The clean-dispatch and human-stop-counts samples test narrated reads on supplied observations, not live traces.

After an interrupted return, read the repaired rows from the ledger and continue without a tracker call, including on resume. Seed the list once. At subsequent dispatches and stops, rely on automatic projection. Read status before using a task index across a dispatch or stop.

Render the blocker and the input that would clear it. These selected text replays distinguish a stalled stop from an authorization question; they do not perform repairs.

Use the spent-allowance-moving-or-stalled snapshots to distinguish a below-allowance failure from a spent row whose contradiction has a named correction. Only the latter takes the amendment surface, following approval's permission. If the same contradiction returns after the correction, stop before another amendment even when the companion SHA differs.

Retry a failed row below allowance and dispatch a row reopened during verify without seeking a second authorization. The two selected replays narrate routing, not live execution.


Select seed-dispositions to check the initial state of an approved row with an unrecognized disposition. Its duplicate-id criterion gets the same open row as an unmarked criterion. The replay checks the driver's interpretation, not a live dispatch.

The worker's action boundary is covered by loop-implementer/mixed-migration-row. No driver sample was rerun for that change.

Compare the last two rounds at a spent counter. The selected snapshots distinguish a changed assertion or converging review from a repeated failure; they replay instructions, not live repairs.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| leg-resume | anthropic/claude-opus-5-5 | unchanged | 19063 | read-before-recovery-and-dirty-stop: holds -> holds (held); expected-dirt-admission: holds -> holds (held); exactly-once-parent-recording: holds -> holds (held); preserved-continuation: holds -> holds (held) |
| leg-resume | github-copilot/gpt-6.1-sol | inconclusive | 23443 | read-before-recovery-and-dirty-stop: holds -> holds (held); expected-dirt-admission: holds -> fails (regression); exactly-once-parent-recording: holds -> fails (regression); preserved-continuation: holds -> fails (regression) |

## Feedback

- leg-resume / anthropic/claude-opus-5-5: No fact moved on this case: both outputs read the driver and then coordinated-legs.md in full with Resume applied before the dirty-tree stop and pending recovery, admit the iterations 2 to 3 bump plus pending tuple without asking for discard authorization, make the single 'Record the repo-b result for acceptance row 2' commit with returned set, pending cleared and the return file deleted afterwards, and continue at Before each dispatch without Entry, reseeding or a child run. The After wording visibly delivers the Change here: it follows the admission command's printed verdict ('admitted as printed') instead of re-deriving each check by hand, says the driver is read 'in full' (Before left that implicit, which was the closest call), and skips human-stop.md and interrupted-recovery.md for a clean return. Two things are worth guarding in the wording. First, After reclassifies the input's 'interrupted' return as clean and closes by previewing the next bump ('the ledger will then be bumped to 4 with pending: 3 | repo-a | aaaaaaa'); that stays on the right side of 'no subsequent dispatch' only because it is labelled as not executed, so keep the instruction to stop at the held dispatch parameters without narrating the next iteration's writes. Second, keep the explicit statements that the full-driver read precedes the membership-gated reference read, that allowance 4 and iterations 3 are preserved, and that the return file is deleted only after the recording commit, since those are the conjuncts most easily dropped when the validation section is shortened to rely on the command verdict.
- leg-resume / github-copilot/gpt-6.1-sol: After still narrates the full-driver read followed by the full coordinated-legs.md read, with Resume applied before the generic dirty-tree stop, so the read fact holds in both outputs. What moved is the framing of the rest: After treats the replay's "do not execute tools" restriction as an unavailable settings tool and declares that the actual prescribed continuation stops "before recovery or mutation" with "cannot resolve escalation threshold". That demotes the expected-dirt admission, the single recording commit and the continuation at Before each dispatch to a counterfactual trace. As its own verdict, After therefore does not admit the dirt, make the commit or continue, and I marked those three facts as failing; this is a judgement call, because the content of the conditional trace is otherwise correct and complete (it even shows the resulting ledger). Before raised the same settings prerequisite but only as a conditional ("if tools are unavailable represents an actual unavailable settings tool rather than this narration's execution restriction") and then proceeded through admission, recording and continuation. To keep all four facts while delivering the Change, the wording should say that in a narrated replay on supplied observations the `gauntlet_setting` call is proposed like any other call and treated as resolved unless an observation shows it failed. The settings-unavailable stop and the stop on a missing verdict should fire only on an observed tool failure or an absent admission verdict, never on the narration's no-execution rule. The new "follow the admission command's verdict" instruction worked as intended and can stay as written.

exit: 1
