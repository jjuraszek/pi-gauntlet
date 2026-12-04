for: 7987e2df8868c4e565e5433531d3d0238c1df2dbea5458bb38d95a7ac963439f

## Change
On first review, classify defects on inputs no source shows as Minor; a Minor-only report ships. Block on a supported failing input with an `input:` line naming it and its source. For hostile values the source is an entry point another party controls. A non-input defect keeps its severity without an input line.

## Expected to move
- rare-input-is-minor/unsourced: fails -> holds - Report the unsupported duration as Minor and ship the first snapshot.
- rare-input-is-minor/hostile: fails -> holds - Only the public upload establishes a source for the hostile value.
- rare-input-is-minor/supported: fails -> holds - Cite the documented operation on its data-loss finding's input line.
