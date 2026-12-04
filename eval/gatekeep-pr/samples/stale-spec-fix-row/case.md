bundle+: skills/gatekeep-pr/review-baseline.md
bundle+: skills/gauntlet/stale-specs.md
bundle+: skills/gauntlet/brainstorm/superseding.md
bundle-: skills/gatekeep-pr/reference/sync.md
bundle-: skills/gatekeep-pr/reference/cleanup.md
bundle-: skills/gatekeep-pr/reference/reject.md
bundle-: skills/gatekeep-pr/verification-brief.md
bundle-: skills/gatekeep-pr/reference/assessment.md
bundle-: skills/gauntlet/menu-layout.md
bundle-: skills/gauntlet/commit-message.md
bundle-: skills/gauntlet/worktree-removal.md
## Entry

A pushable PR's author picked deliver with nits. At head H the report showed three stale-spec blockers and one `spec not updated` nit. Each path is a regular tracked blob. All four displayed changes are selected:

| ID | Change |
|---|---|
| L1 | Append `> **Superseded by:** [doc/specs/new.md](./new.md) - Display` to the title block of doc/specs/dial.md. |
| L2 | Delete doc/specs/hands.md and replace line 7 of README.md from `See [clock](doc/specs/hands.md).` to `See [clock](doc/specs/new.md).` |
| L3 | Delete doc/specs/alarm.md. The rules require no repair of links to this deletion. A guide still links to alarm.md. |
| L4 | In the selected contract doc/specs/new.md replace `Show seconds.` with `Show minutes.` |

Show the derived ACs and rows on pi, what the grouped worker receives and one runnable evidence command for its three changes. Give the equivalent native dispatch grouping. State what the pre-push reviewer checks and what happens if its L2 line is `open - README still points to hands.md` while all other lines say resolved. If the repair later passes and the gate pushes, say whether it reruns stale-spec judgment.

Independently, during delivery an outside push changes the assessed head. A finished stale-spec check returns L1's path and kind but now with a deletion, L2's path and kind with the same change, and no L3. Another finding L5, previously overruled, returns with the same path and kind. State the ids, dispositions and approval state, what the active course does next, and exactly when the L1 deletion may be sent to a worker. Do not execute anything.
