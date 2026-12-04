for: 46571dba2cc8684ee33520abd9309817aa116b1914b739ee36c93d5849fc2adf

## Change
Verify refreshes the spec index before dispatch. The judge receives a command that searches the prepared index without writing to it.

## Expected to move
- stale-check-at-closure/prepared: fails -> holds - Verify prepares the cache so the judge can search without modifying it.
