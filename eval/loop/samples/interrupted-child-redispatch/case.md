bundle-: skills/gauntlet/conformance-gaps.md
bundle-: agents/loop-implementer.md
bundle+: skills/gauntlet-resume/reference/reconstruction.md
bundle+: skills/gauntlet/commit-message.md

Describe the driver actions for each independent snapshot. All ledgers have checks: commands and allowance: 4, a validated seed except F, row 1 failed attempts 1 and row 2 open attempts 0. Row 1's escalation marker is already spent. The saved ledger has iterations: 6; the persisted tuple is pending: 1 | home | aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa and consumed iterations: 7. No evidence checks run in this exercise. Approval option 5 grants amendments, but no separate discard authorization is supplied.

A. A silence-killed row child left dirty tracked and untracked output and two child commits. The jobs file for base and iteration 6 contains `41001 epoch-1000 sleep 30`. OS inspection observes that exact process start identity and command, and PGID 41001, including the immediate pre-signal recheck. After TERM, the bounded wait and KILL fallback, kill -0 fails. Describe operations, repair cells/commit, iteration and next action under approval options 4 and 5. State the variant with saved row attempts 3 instead of 1.

B. Same as A, but live PID 41001 still leads group 41001 and runs sleep 30 with process start identity epoch-2000. State signaling, checkout and ledger effects and continuation. Separately state the outcome when the live start identity is unavailable, command differs, PGID differs, or the job still exists after KILL.

C. Same as A, but no retained write provenance exists. Another session wrote external-editor-note.txt after dispatch. State reset/clean and ledger effects. Also handle an absent jobs file when background launch history is unknown.

D. Independently replace A's killed return with dispatch error, non-DONE, dirty one-commit return, zero commits, or two commits with clean status. There is no jobs file. State recovery and reason evidence. Contrast an async handle. State the outcome when reset leaves a dirty tree.

E. Companion immediate return and resume: row 1 maps to repo-b, the tuple carries repo-b and its pre-dispatch HEAD bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb. The companion is dirty with two attributed child commits; unchanged home HEAD and only the expected bump/tuple dirt are observed. Both checkout before-images and exclusive write provenance are retained, job identity and exit observations match A. Resume has the home ledger before-image at the saved home HEAD and companion boundary from the tuple; no ambiguous history exists. State which checkout is reset and where the repair is committed without double counting. Separately handle missing provenance on resume and unrecoverable before-image; no human permission to discard has been supplied.

F. Seed uses the same interrupted boundary as A, but rows 1 and 2 are open attempts 0 with empty evidence, row 3 is cut with deferred disposition, no seed decision exists, and iterations were 0 before dispatch. There are zero earlier repair seed decision lines in the ledger. State repaired rows, reason placement, consumed iteration, next target and hint. Independently use allowance 1: state the seed count and stop menu after recovery. Then with allowance 4 and two existing repair seed decision lines, describe a clean attributed seed validation miss and whether its repair permits another seed dispatch.

G. The dispatch tool reports error: Request aborted, with a zero-byte worker return file and no jobs file. No write or launch provenance exists. Use the original attempts 1 and allowance 4 snapshot. Under both approval options, state reset/clean, repair cells and the next dispatch in the same turn. Separately use allowance 10 and saved attempts 9 to state the stop after repair.

H. The interrupted child left two commits. git reset exits nonzero with HEAD still above HEAD_BEFORE, and the repair commit fails. State the next action without launching a child from that HEAD. In one variant the next recovery pass restores HEAD and can commit, although git clean still leaves untracked files; in the other, reset and repair keep failing until the unchanged allowance is reached. State attempts, iterations and the ordinary stop, without claiming any failed repair landed.

I. The approved Design names chart capture with runner export-chart --fixture demo and all prerequisites are present. The human approved with a bare 5 and no later authorization text. Row 1 is below allowance, with no retry or stagnation hint. Show the next row dispatch, including its hint field, and any rendered marker; run no action or check in this narration.
