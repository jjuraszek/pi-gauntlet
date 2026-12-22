for: 09ea3ca9bf28a552171e19e6688c5f546bf53107c05a339245b0da8785cc5a99

## Change

Collect PR rule sources for files and specs with the bundled Node walker. Keep the merge-base read order, distinguish empty results from failures and apply the fixed rules in Check before repository rules. Test those decisions in `subproject-architecture-rules`, the override explanation in `base-rule-wins`, the reader-dependent recommendation in `spec-card-named-keep` and `spec-card-delete-keep`, and the separate verified finding in `architecture-audit`. Text replays check the model's decisions and card wording, not Git isolation or helper execution. Treat all other housekeeping records as stale and outside this partial run.

## Expected to move

- subproject-architecture-rules/selection: fails -> holds - Pass the selection file and merge-base to the Node walker's housekeeping profile.
