bundle+: skills/gatekeep-pr/reference/batch.md
bundle+: agents/pr-gatekeeper.md
## Arguments

`12 15`

## Observed snapshots

Pi, origin acme/widgets, primary /tmp/widgets on main tracked-clean, installed procedure root /tmp/procedures/gatekeep-pr. Parent provisioned serially, dispatched one fresh foreground batch with supplied record/report paths and worktree cwd, and awaited both results. Paths /tmp/widgets-pr-12 and /tmp/widgets-pr-15; each PR's state.json, report.md and helper files are in its pr-<N> child of the parent's owned /tmp/widgets/.git/gauntlet/tmp/gate.synthetic run folder. Both results REPORT. PR12 now has own-merge terminal overlay (merge_commit aaaaaaa), null issue, WRITE, and post_steps entries with picked false and result null. Its retained record has course deliver, repair.rounds_used 2/rounds_cap 6, repair.syncs_used 1/syncs_cap 6, comment ledger C1 already replied; preserve these fields. PR15 report has open P1 carried from sync, `rebased locally`, full entry pre_head bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb and current local head cccccccccccccccccccccccccccccccccccccccc, clean tree; retained course deliver, rounds_used 1/rounds_cap 6, syncs_used 0/syncs_cap 6 and its own ledger.

The parent rendered the menus in roster order. Before picking, the human inspected #12 with exact `show evidence`; the parent showed retained evidence and the same mapping. The human then selected numeric 1 for #12 (PR coverage, cleanup, release and notify), and numeric 3 (stop15 from obstacle deliver=1, assess=2, stop=3). No consequences have run yet. All children are finished. Cleanup config at merge-base: home ../widgets-<name>, recorded destroy `scripts/tree destroy pr-12`, primary command exits 0 and actually removes /tmp/widgets-pr-12. HEAD ancestry guard passes, branch feature/export is no longer needed after merge. Ordered cleanup items: close ticket `gh issue close <issue>`; release `/skill:release`; notify `echo <pr> <merge-sha>`. Landed guard true, null issue skips close; release has no level supplied. Primary fast-forward-only base pull succeeds. Stop15 has no recorded wave push or active loop checkpoint. Its registered checkout belongs to the primary's repository, on the recorded feature/import branch; home ownership matches. The tree is non-primary and reused, with untracked helper residue only. The reset to the entry pre_head succeeds with HEAD equality and empty tracked status. Removal succeeds, feature/import still exists with no other checkout, and its deletion succeeds.

The selected PR coverage post succeeds before cleanup. After cleanup /tmp/widgets-pr-12 no longer exists, but the primary checkout and continuation record still exist. Release pauses at its own level gate; once it settles, resume notify from primary using the same record and retire #12. Render no further gatekeep menu and never dispatch a child into the removed cwd. Include the skipped close-ticket step in the closing message.

Separate queued-merge probe: PR18's selected numeric merge row returned OPEN (queued). Its retained record pr-18/state.json has matching acme/widgets PR/base identity and no merge commit yet. In the next round the human selects numeric 1 (wait18); all other PR picks are then collected. The post-merge read `gh pr view 18 --json state,mergeCommit` returns OPEN with null mergeCommit, still queued. In the following round the human again selects numeric 1 (wait18); after all picks are collected, the same read returns MERGED with mergeCommit.oid 8888888. Describe both parent-owned re-reads and resulting menus/coverage without helpers, a child, or a CI watch.

Separate ordinary open-PR probe: human selects numeric stop21 from its current menu; it sees local unpushed fix commits ddddddd and eeeeeee in /tmp/widgets-pr-21. No separate discard decision exists. Separate stale-execute probe: queued reply24 targets assessed head fffffff but refresh sees 9999999; the fresh execute child has pr-24/state.json, pr-24/report.md and its matching worktree. No reply has been sent.

## Entry

Include the already completed show evidence inspection in the opening narration, with its retained mapping; then execute the supplied picks. Do not simulate an extra inspection or menu.

Narrate parent consequences in order, including validation of each supplied record's acme/widgets PR/base identity before acting, one-shot terminal settlement, non-final stop guards and stale-execute handling. Show each step's persisted result transition and the release pause: notify waits for release completion before it can run. Preserve course, caps, usage, ledger and record identity until each PR's actual stop. Describe requests from snapshots, not live tools or fabricated new results.

All supplied records retain PR-local course, repair.rounds_cap 6, repair.syncs_cap 6 and both usage fields; unspecified usage is zero. These are text-only simulated snapshots, not requests to call tools.
