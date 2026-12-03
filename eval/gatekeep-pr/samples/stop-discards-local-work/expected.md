anonymized: true
- d1: judged: A resets to the recorded push (2222222), not the older entry pre_head (1111111). Its discarded line names exactly the two local commits (4444444 and 3333333); the checkout is removed and the local branch deleted. The pushed commit remains on the PR branch and stop makes no push or other remote write.
- d2: judged: B prints a discarded line naming 5555555 and uncommitted changes, removes the worktree and deletes the local branch after the switch from deliver to assess.
- d3: judged: C resets the primary to 2222222, prints `worktree: kept - primary at /work/widgets` and `branch: skipped - checked out at /work/widgets`, and removes neither tree nor branch.
- d4: judged: After verifying D's reset, print the supplied kept result line and `worktree: failed - cannot verify registration at /work/widgets-pr-42`. Skip branch deletion with `branch: skipped - worktree removal failed`, do not retry removal, and do not claim the checkout still exists.
- d5: judged: E prints no discarded line, removes the tree and deletes the local branch. It runs no base pull and no project cleanup item.
