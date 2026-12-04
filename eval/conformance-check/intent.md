for: e8724bdbd6cbf5be4dc7f6fdf12200b0a89f729c87888818cb6123335e63ff3d

## Change
Verify refreshes the spec index before dispatch. The judge receives a command that searches the prepared index without writing to it.

## Expected to move
- stale-check-at-closure/prepared: fails -> holds - Verify prepares the cache so the judge can search without modifying it.
