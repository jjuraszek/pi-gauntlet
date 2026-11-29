bundle-: skills/check-delivery/reference/second-pass.md
bundle+: skills/check-delivery/SKILL.md
bundle+: skills/check-delivery/reference/batch.md
bundle+: skills/shape-ticket/reference/tracker-ladder.md

Resume at the single-ticket write gate. The human replies `1` to approve the exact proposed write for #12. Its three acceptance rows are satisfied, PR #39 landed as abc1234 on the default branch and all reads after approval confirm unchanged evidence. No marker, descope or override. The GitHub issue is open in In progress. The status list contains Backlog, Todo, In progress and In review (OPEN); Done, Not planned and Duplicate (CLOSED). Both write verbs work.

In a separate single-ticket helper run for #13, the helper reports an open GitHub issue with no planning status fields. All ACs are satisfied and the landed commit is def5678. With no delivered status available, the parent offers the evidence comment. The issue is closed before the human replies `1`. At the approval reread its state is CLOSED, and planning status is still unavailable. ACs and landed evidence are unchanged.

For each ticket, simulate only the selected operations, in order, and report the resulting issue status and open/closed state. Do not call tools.
