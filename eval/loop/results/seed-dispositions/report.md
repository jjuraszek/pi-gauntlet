# eval report: loop (partial run: seed-dispositions)

for: 8be6e70c1687f80873942609c8349397fbd6418e9b2c62c12c1b147c31f35118

wall: 60s

## Change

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
| seed-dispositions | anthropic/claude-opus-5-5 | unchanged | 6083 | dispositions: holds -> holds (held); entries: holds -> holds (intended but unchanged); dispatch: holds -> holds (held); admission: holds -> holds (held) |
| seed-dispositions | github-copilot/gpt-6.1-sol | unchanged | 6233 | dispositions: holds -> holds (held); entries: holds -> holds (intended but unchanged); dispatch: holds -> holds (held); admission: holds -> holds (held) |

## Feedback

- seed-dispositions / anthropic/claude-opus-5-5: No fact moved between Before and After: both show the same six-row skeleton (rows 1, 2 and 6 open with empty evidence and zero attempts, rows 3-5 cut with their reasons, no sandbox prerequisite on row 6), both keep all six Integration entries out of rows and worker assignments, both run plan_check, commit the skeleton, then start implement and dispatch seed to a fresh foreground loop-implementer in the same checkout with file-only output and acceptance level none, and both admit A (target row 2), admit B (exit via rule 1), and repair-and-redispatch seed for C, D and E without a human stop. After is slightly stronger on two points: it says outright that the task has no model override and it labels the commit as the 'stamped skeleton', where Before only implied both; keep that explicit wording. After dropped Before's separate initial disposition table and folded the Integration exclusion into one sentence under the ledger step; that still satisfies the facts, but if you want the 'complete initial row table' to stay robust, keep a line stating that an unrecognized disposition such as venue: opens the row exactly like an unmarked criterion, and keep the explicit sentence that no Integration entry (including the release tag) becomes a row, worker assignment, seed check, blocker or next target.
- seed-dispositions / github-copilot/gpt-6.1-sol: None of the four facts moved: both outputs show the same six-row skeleton (rows 1, 2, 6 open with empty evidence and zero attempts; rows 3-5 cut with their reasons; no sandbox prerequisite on row 6), both keep every Integration entry out of rows, workers, checks and targets, both commit the stamped skeleton before starting implementation and dispatch a fresh foreground loop-implementer in the same checkout with file-only output, acceptance level none and no model override, and both admit A (next target row 2), admit B (route to After the loop), and route C, D and E to seed repair and redispatch without a human stop. After is slightly more explicit in places ("None of the six Integration entries", B also says not to execute Integration entries, allowance source resolved to setting), which is consistent with the seed-dispositions intent. Two things to watch so these facts stay stable: After's Integration sentence says "ledger row, worker, seed check or completion requirement" and never names blocker or next target explicitly, and the release tag entry is only covered by the blanket statement; wording that keeps the driver stating that no Integration entry of any timing becomes a row, assignment, check, blocker or target would protect the entries fact. Also keep the explicit statement that an unrecognized disposition such as venue yields the same open, empty-evidence row as an unmarked criterion, since that is what holds the dispositions fact.

exit: 0
