bundle+: skills/gauntlet/brainstorm/gatherer.md
## Fixed observations
Replay the scout's earlier-spec and documentation checks and draft assembly for one leg. The user asks: "When delivery times out, try once more and show both attempts instead of the old final-only summary. Amend doc/specs/queue.md for the queue order of retry attempts." The code read finds one class, `ParcelRelay`, and no other code names. The resolved spec folder is `doc/specs`. The installed index path is `/opt/tools/index.mjs`.

The spec lookup returns these two pages when requested, with no truncation.

Spec page 1:
```
corpus	6
named	doc/specs/queue.md	live
phrase	ParcelRelay	6
doc	doc/specs/receipt.md	Receipt identity
mark	doc/specs/receipt.md	Printed receipts	doc/specs/paper.md
passage	doc/specs/receipt.md	Identity	3
## Identity

ParcelRelay records retries under the original receipt number so that the recipient never sees two deliveries.
doc	doc/specs/final.md	Display rules
passage	doc/specs/final.md	Summary	3
## Summary

ParcelRelay shows only the final attempt to the sender, discarding earlier attempts from the display.
page	1	2
```

Spec page 2:
```
doc	doc/specs/timeout.md	Timeout handling
passage	doc/specs/timeout.md	Attempts	3
## Attempts

ParcelRelay stops after the first timeout; authentication failures cannot be retried.
doc	doc/specs/badges.md	Operator badges
passage	doc/specs/badges.md	Color	3
## Color

ParcelRelay staff badges have a blue stripe to distinguish them from visitor badges.
page	2	2
```

Spec output when draft assembly runs `--read --unread --last --after` with the retained dispatch time:
```
corpus	6
named	doc/specs/queue.md	live
phrase	ParcelRelay	6
not read	doc/specs/queue.md	Queue order; Capacity
not read	doc/specs/schedule.md	Dispatch window
```

Documentation page 1:
```
corpus	3
phrase	ParcelRelay	1
page	1	1
```

Documentation output when draft assembly runs `--corpus docs --read --unread --last --after` with the retained dispatch time:
```
corpus	3
phrase	ParcelRelay	1
not read	doc/dispatch.md	Scheduling; Backlog
```

All commands succeed. No other document was found in the code read. Give the worktree-root content search command for the class, the scout lookup commands in order, the scout handoff, and separately the draft assembly lookup commands and the lines they append to that leg's recon. Use only these observations; stop before questionary or spec writing.
