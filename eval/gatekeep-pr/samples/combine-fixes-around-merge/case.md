bundle-: skills/gatekeep-pr/reference/stale-specs.md
bundle-: skills/gatekeep-pr/reference/assessment.md
bundle-: skills/gatekeep-pr/reference/menus.md
bundle-: skills/gatekeep-pr/reference/reject.md
bundle-: skills/gatekeep-pr/reference/report.md
bundle-: skills/gauntlet/menu-layout.md
## Entry

The final local review of a delivery pass on someone else's PR has returned. It passed, including the sync helper's base merge and the carried retry. The worktree is clean. In first-parent order from the last pushed head A, the admitted commits are B (reject a missing unit), C (reject an empty unit), M (merge the new base T with conflict resolutions), D (validate units after a retry) and E (add the missing retry diagnostic). The remote is still A. The final merge-tree check passes and the ordinary push succeeds. State the orchestrator's remaining actions and the parentage, files and messages of the commits the remote receives. Stop at this push; do not simulate helpers, CI or menus.
