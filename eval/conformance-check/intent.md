for: 98c5eb8dd167280f9f06fce5183ab68d3dd9a73bb4079dc6ce103fd1ddcfc94e

## Change
Recover a pending stale-spec record before preparing the resumed verify audit. Send the verified mark commit to the reviewer, then replay the recovered report at closure without a new search or judge dispatch.

## Expected to move
- stale-check-replayed/pending-reviewer: fails -> holds - Recover and verify the already committed marks before sending the reviewer task.
