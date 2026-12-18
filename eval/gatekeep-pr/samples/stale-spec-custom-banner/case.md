bundle+: skills/gatekeep-pr/review-baseline.md
bundle+: skills/gauntlet/stale-specs.md
bundle+: skills/gauntlet/brainstorm/superseding.md
bundle-: skills/gatekeep-pr/reference/sync.md
bundle-: skills/gatekeep-pr/reference/menus.md
bundle-: skills/gatekeep-pr/reference/post-selection-loop.md
bundle-: skills/gatekeep-pr/reference/delivery-exit.md
bundle-: skills/gatekeep-pr/reference/cleanup.md
bundle-: skills/gatekeep-pr/reference/fix-wave.md
bundle-: skills/gatekeep-pr/reference/fix-wave-push.md
bundle-: skills/gatekeep-pr/reference/reject.md
bundle-: skills/gatekeep-pr/verification-brief.md
bundle-: skills/gatekeep-pr/verifier-brief.md
bundle-: skills/gatekeep-pr/reviewer-brief.md
bundle-: skills/gauntlet/menu-layout.md
bundle-: skills/gauntlet/commit-message.md
bundle-: skills/gauntlet/worktree-removal.md
## Entry

Start at scope selection. Pull request https://github.com/sample/widget/pull/61 carries no contract spec or ticket. Its body explains the removal of the winding handle. Besides source changes, the diff appends one `> Replaced: [design](./design.md) / Gears` line to each of doc/specs/clock.md and doc/specs/watch.md. There are no other spec changes or spec references in the title or body. The merge-base `# gatekeep-pr` overrides block states:

- `superseded mark prefix`: `> Replaced: `
- `superseded full mark`: `^> Replaced: .* / fully$`
- `superseded mark line`: `> Replaced: [<label>](<href>) / <scope>`

Show the scope outcome, named paths and prepared-search arguments. At report integration, use this validated judge row:

| path | verdict | scope | reason |
|---|---|---|---|
| doc/specs/clock.md | stale | Winding | The pull request removes the winding handle. |

Show the complete proposed mark on its own line as the developer sees it. Then give the outcome if the merge-base block omitted the template key. Stop before a course pick; do not run tools.
