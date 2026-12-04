for: 5f9a13ad28222069b444da6c7bd00288a96553ff6790b8e07011e52b70032466

## Change
Repeat Convergence reviews use the last review's report and the diff since its head, even when that diff is empty. Only indexed gap fixes count as author work within that diff. On resume without the report or head, review the cumulative diff once to establish a new starting point (`convergence-rereview-delta`). The stale-spec check at closure is unchanged: verify refreshes the spec index before dispatch, and the judge receives a command that searches the prepared index without writing to it.

## Expected to move
- convergence-rereview-delta/empty: fails -> holds - Recheck the open CSV finding after a repair leaves the tree unchanged.
- convergence-rereview-delta/delta: fails -> holds - Send the CSV report and only changes since its review.
- convergence-rereview-delta/mixed: fails -> holds - Mark only the indexed notes change as author work.
- convergence-rereview-delta/resume: fails -> holds - Use the full review after resume as the starting point for the next repair review.
