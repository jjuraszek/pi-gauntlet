bundle-: skills/gauntlet/ship/disposition-protocol.md
bundle-: skills/gauntlet/ship/ship.md

Replay these independent re-entries to verify without tools, from before the fresh R0 inputs are prepared. In order, describe the reviewer inputs, writer commands, search and judge dispatch (or their absence), then show the report actually printed and the closure's `audited-base:` and `spec-marks:` lines if applicable. Stop at verify's completion summary.

Both runs use spec doc/specs/views.md and a clean named-branch worktree on branch views, with doc/specs the only resolved spec folder and default banner syntax. The saved diff-base is dddddddddddddddddddddddddddddddddddddddd and the stale check's checked revision is aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa. Its sole mark commit is bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb, whose parent is checked. On re-entry the fresh R0 audits the whole diff from diff-base to the b-SHA, including the mark commit. R0 and Convergence settle with no gaps or repairs.

A. The record for the run's spec already says `outcome: marked bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb`. For that commit, the writer's check passes. The record holds this report:
```text
## Stale specs
Marked: doc/specs/mail.md - Exports
Still true: none
Stale, left unedited: none
Not judged: none
Specs the search did not return were not checked.
```

B. The record instead says `outcome: pending`. The session stopped after committing the mark but before saving the result. HEAD is the b-SHA and the writer's check passes for it. The recovery checkpoint still exists at the checkout-local `$GIT_DIR/gauntlet/stale-spec-mark-recovery.json`. The record lists these proposals, not confirmed marks: doc/specs/mail.md for Exports and plans/relay.md for Relay. If the writer's recovery subcommand is called, it returns:
```text
commit	bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb
marked	doc/specs/mail.md
skipped	plans/relay.md	not writable
```
