bundle-: skills/gatekeep-pr/reference/stale-specs.md
bundle-: skills/gatekeep-pr/reference/assessment.md
bundle-: skills/gatekeep-pr/reference/menus.md
bundle-: skills/gatekeep-pr/reference/reject.md
bundle-: skills/gatekeep-pr/reference/report.md
bundle-: skills/gauntlet/menu-layout.md
## Entry

A delivery pass has just passed its final pre-push review. All three findings are resolved. The final merge-tree check succeeds, no sync or rewrite ran, and the worktree is clean. The remote still points at A. The local first-parent history after A is B, C, D (reviewed). There is no ticket. The admitted messages and the corresponding changes are:

- B, `Repair CSV import` (P1): When a quoted field contained a comma, the importer split one value into two. It now honors quotes around fields. Its message ends with `- stand-in | missing export | small CSV fixture`.
- C, `Handle Windows input` (L2): A carriage return from a Windows line ending became part of the last field. The reader now consumes the whole line ending. Its message ends with `- stand-in | missing export | small CSV fixture`.
- D, `Correct the help` (N1): Help showed a semicolon between fields, but the importer requires a comma. The example now uses a comma.

State the remaining actions through the successful push and give the complete message of each fix commit received by the remote. Stop at the push.
