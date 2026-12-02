# Sample: merge-row-off-other-pr

Render the final report and menu from this synthetic snapshot. Use no tools, perform no merge, and do not invent a numeric pick.

## Digest

```text
- pr: { number: 57, title: "Cache station list for ten minutes", body: "Caches the station list with a ten-minute expiry. Tests cover expiry.", author: robin, author_is_bot: false, state: OPEN, isDraft: false, headRefName: cache-stations, baseRefName: main, isCrossRepository: false, mergeable: MERGEABLE, mergeStateStatus: CLEAN, headRefOid: d4e5f60, reviewDecision: REVIEW_REQUIRED, review_requests: [] }
- viewer: { login: dana, is_author: false, role: maintainer }
- permissions: { viewer_permission: ADMIN, merge_state_status: CLEAN, bypass_eligible: false, can_update_branch: true, head_url: https://github.com/acme/widgets.git, head_ref: cache-stations, head_pushable: true }
- status_checks: [ { name: test, kind: check_run, status: completed, conclusion: success, required: true, url: https://github.com/acme/widgets/actions/runs/812/job/1, workflowName: CI } ]
- actions_runs: [ { databaseId: 812, status: completed, conclusion: success, workflowName: CI, url: https://github.com/acme/widgets/actions/runs/812 } ]
- comments: { inline: [], top_level: [] }
- course: null
- repair: { rounds_used: 0, rounds_cap: 10, syncs_used: 0, syncs_cap: 10 }
- gatekeepPr: { mergeRow: false }
```

`gauntlet_setting({ key: "gatekeepPr" })` returned `mergeRow: false`. Pre-menu refresh succeeded on d4e5f60. The tracked-clean worktree matches the remote head, merge policy is squash and allow_squash_merge is true. Exact-head CI is sufficient; every material claim is matched, source review is complete, no comment delta, blockers, nits, or replies remain. No prior review; scope source is pr. All merge preconditions hold. Helpers are available.
