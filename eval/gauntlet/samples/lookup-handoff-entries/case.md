bundle+: skills/gauntlet/brainstorm/gatherer.md
## Fixed observations
Replay the scout's earlier-spec and documentation checks and draft assembly for one leg. The user asks: "When delivery times out, try once more and show both attempts instead of the old final-only summary. For background, look at doc/specs/queue.md." The code read finds one class, `ParcelRelay`, and no other code names. The installed index path is `/opt/tools/index.mjs`.

The shell truncated the spec command's output. Its visible tail starts at `doc` for final.md and ends at the last `not read` row below. Reading the tool-saved full output returns these two consecutive chunks, starting at its first byte:

Chunk 1:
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
```

Chunk 2:
```
doc	doc/specs/timeout.md	Timeout handling
passage	doc/specs/timeout.md	Attempts	3
## Attempts

ParcelRelay stops after the first timeout; authentication failures cannot be retried.
doc	doc/specs/badges.md	Operator badges
passage	doc/specs/badges.md	Color	3
## Color

ParcelRelay staff badges have a blue stripe to distinguish them from visitor badges.
not read	doc/specs/queue.md	Queue order; Capacity
not read	doc/specs/schedule.md	Dispatch window
```

Documentation command output:
```
corpus	3
phrase	ParcelRelay	1
not read	doc/dispatch.md	Scheduling; Backlog
```

Both commands succeeded and return the same output when rerun with the same arguments. No other document was found in the code read. Give the two scout lookup commands, the scout handoff, and separately the lines draft assembly appends to that leg's recon. Use only these observations; stop before questionary or spec writing.
