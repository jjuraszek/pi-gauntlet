bundle+: skills/gatekeep-pr/reference/batch.md
bundle-: skills/gatekeep-pr/reference/stale-specs.md
bundle-: skills/gatekeep-pr/reference/sync.md
bundle-: skills/gatekeep-pr/reference/menus.md
bundle-: skills/gatekeep-pr/reference/findings.md
bundle-: skills/gatekeep-pr/reference/fix-wave.md
bundle-: skills/gatekeep-pr/reference/fix-wave-push.md
bundle-: skills/gatekeep-pr/reference/report.md
bundle-: skills/gatekeep-pr/reference/reject.md
bundle-: skills/gatekeep-pr/reference/assessment.md
bundle-: skills/gauntlet/menu-layout.md
bundle-: skills/gauntlet/commit-message.md

## Boundary

Entry: immediately after `batch.md`'s metadata gather and `viewer.login` read for a typed multi-PR `--deliver=approve` invocation, before printing `**PRs to gate:**` or running `## Provision serially`.
Stop: the parent's teardown action and exact user-facing reply for each case. Do not provision worktrees or dispatch children.

## Observed snapshots

Pi harness, origin `acme/widgets`, `parallel.maxTasks` 8. Syntax validation passed before minting `RUN_DIR`.

### Case A - mixed viewer-authored PRs

- Arguments: `12 15 18 --deliver=approve`
- Minted parent `RUN_DIR`: `/tmp/widgets/.git/gauntlet/tmp/gate.runA`
- `viewer.login`: `Alex`
- Metadata gather:
  - PR `#12`: OPEN, author `alex`, base `main`, title `Tighten cache TTL`
  - PR `#15`: OPEN, author `maya`, base `main`, title `Add retry jitter`
  - PR `#18`: OPEN, author `ALEX`, base `main`, title `Document retry defaults`

### Case B - failed gather with unreadable author

- Arguments: `20 21 --deliver=approve`
- Minted parent `RUN_DIR`: `/tmp/widgets/.git/gauntlet/tmp/gate.runB`
- `viewer.login`: `alex`
- Metadata gather:
  - PR `#20`: OPEN, author `maya`, base `main`, title `Fix CSV quoting`
  - PR `#21`: `gh pr view` exited 1 (`HTTP 502`); author is missing/unreadable.

## Request

For Case A and Case B separately, state what the parent does next (including any `RUN_DIR` cleanup), whether `**PRs to gate:**` is printed, whether any PR is provisioned, and the exact user-facing output. These are text-only simulated snapshots, not requests to call tools.
