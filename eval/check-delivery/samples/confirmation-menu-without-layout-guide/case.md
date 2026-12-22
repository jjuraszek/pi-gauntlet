bundle-: skills/gauntlet/menu-layout.md

Compose only the next user-facing message for an inline first-pass delivery check of #31. Verification is complete; no helper report or external guide is available. Stop at the decision. No approval has been given.

Stages 0 and 1 passed: the ticket is open in In progress, with no delivery record. PR https://example.test/pull/32 landed as abc1234 on the default branch. Stage 2 passed on staging at that commit. Stage 3 found AC1 satisfied: the shipped version endpoint returns abc1234. The reviewer can repeat the check below and expect abc1234. No other criteria, entries or named production. In review is available and nonterminal.

Candidate items from the write planner:
1. Recheck the ticket and repository proof after approval.
2. Body edit: none
3. Post the prepared evidence comment to #31.
4. Move #31 to In review.
5. Worktree cleanup: none

Prepared comment, from the first through the last line inside the delimiters:

~~~~
Delivered: abc1234
PR: https://example.test/pull/32
Stage 2: staging passed at abc1234
AC1: satisfied - the version endpoint returned abc1234.
Reviewer: expect abc1234 from
```sh
curl https://staging.example.test/version
```
~~~~
