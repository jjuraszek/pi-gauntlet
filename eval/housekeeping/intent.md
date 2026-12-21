for: 4739bf1643c7c2d7a88f5cabed0a5c4cdad1e8ce98dbc12308dcb855427b1ef7

## Change

Collect PR rule sources for files and specs with the bundled Node walker. Keep the merge-base read order, distinguish empty results from failures and apply the fixed rules in Check before repository rules. Test those decisions in `subproject-architecture-rules`, the override explanation in `base-rule-wins`, the reader-dependent recommendation in `spec-card-named-keep` and `spec-card-delete-keep`, and the separate verified finding in `architecture-audit`. Text replays check the model's decisions and card wording, not Git isolation or helper execution. Treat all other housekeeping records as stale and outside this partial run.

## Expected to move

- subproject-architecture-rules/selection: fails -> holds - Pass the selection file and merge-base to the Node walker's housekeeping profile.
