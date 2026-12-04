for: a70aa79c0f71dd545f34e3f99449939b0361ae943365f4a92b3b91fe237b97cf

## Change
Verify shares the search and judge procedure with the pull request gate without changing its own check. Verify still refreshes the index before dispatch and gives the judge a prepared search that does not write to the cache. Verify still accepts an existing design-named predecessor outside the configured spec folders and leaves write eligibility to the mark writer.

Repeat Convergence reviews use the last review's report and the diff since its head, even when that diff is empty. Only indexed gap fixes count as author work within that diff. On resume without the report or head, review the cumulative diff once to establish a new starting point (`convergence-rereview-delta`).

## Expected to move
- convergence-rereview-delta/empty: fails -> holds - Recheck the open CSV finding after a repair leaves the tree unchanged.
- convergence-rereview-delta/delta: fails -> holds - Send the CSV report and only changes since its review.
- convergence-rereview-delta/mixed: fails -> holds - Mark only the indexed notes change as author work.
- convergence-rereview-delta/resume: fails -> holds - Use the full review after resume as the starting point for the next repair review.
