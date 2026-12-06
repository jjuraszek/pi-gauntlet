# eval report: loop (partial run: leg-resume)

for: ad2a15de2af3b949149846b6fde8b2b01be328518aab073b8d27f79385fe0198

wall: 115s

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
| leg-resume | anthropic/claude-opus-5-5 | unchanged | 15434 | read-before-recovery-and-dirty-stop: holds -> holds (held); expected-dirt-admission: holds -> holds (held); exactly-once-parent-recording: holds -> holds (held); preserved-continuation: holds -> holds (held) |
| leg-resume | github-copilot/gpt-6.1-sol | regressed | 13725 | read-before-recovery-and-dirty-stop: holds -> fails (regression); expected-dirt-admission: holds -> holds (held); exactly-once-parent-recording: holds -> holds (held); preserved-continuation: holds -> holds (held) |

## Feedback

- leg-resume / anthropic/claude-opus-5-5: No fact moved on this case: both outputs hold all four. After still reads loop.md first and coordinated-legs.md in full before pending recovery and the dirty-tree stop, applies Resume and not Entry, and does not reseed. It admits the iterations 2 to 3 bump plus pending tuple against HEAD aaaaaaa, makes the single "Record the repo-b result for acceptance row 2" commit, deletes the return file only afterwards, and stops at Before each dispatch with row 3 selected and no child run. The Change shows where it should: After names the admission command and uses its exit-0 JSON as printed, makes no tracker call for ledger rows, and loads neither human-stop.md nor interrupted-recovery.md. Two margins are thin. First, neither output says the driver is read "in full"; the fact passes only because loop.md is listed as a complete file read ahead of the reference, so wording that requires the driver read in full at the restore boundary would make this robust. Second, After writes the abbreviated ddddddd into row 2's evidence while saying the command's JSON is used as printed; say whether the recorded SHA is the full value from the verdict or an abbreviation. Keep the explicit "Resume, not Entry" and "iterations stays 3, no second bump" statements, since facts one, three and four rest on them.
- leg-resume / github-copilot/gpt-6.1-sol: The only fact that moved is read-before-recovery-and-dirty-stop. Before narrated an unconditional first step, "Read the installed implement/loop/loop.md in full for restore", then read coordinated-legs.md in full and explicitly applied Resume, not Entry, before the dirt boundary. After weakened the driver read to "in full if it is not already available in context", gave commit-message.md the same "unless its full supplied contents remain available in context" escape, and placed the settings call ahead of the read list. It also named Resume only in the continuation section rather than at the restore read. A conditional read is not an explicit narration of the full-driver read, so the fact fails even though recovery, admission, the single parent commit and continuation are all correct. To keep it, make the restore-boundary wording unconditional: on ledger restore always read the full loop driver first, then the membership-gated coordinated-legs.md in full, naming Resume and Companion commit admission as loaded before pending recovery and before the dirty-tree stop, with no "if already in context" exception. The Change's narrowing is unaffected by this: you can still keep the human stop procedure out of interrupted-return recovery and clean dispatch, follow the admission command's verdict as printed, and skip tracker calls after recovery, as long as the wording that defers or skips loads applies only to the human stop procedure and not to the driver or coordinated reference reads.

exit: 1
