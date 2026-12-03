# Stale-spec judge eval

Load the body of `agents/stale-spec-judge.md`. Each sample starts with the contract, diff and candidate data in hand and ends at the verdict report. `no-statement-holds` tests whether the judge recognizes that two separate design decisions both ended; a token check on the persona cannot prove that judgment.

Run `node eval/run.mjs stale-spec-judge no-statement-holds` and check its saved replies with `node eval/stale-spec-judge/check-sample.mjs no-statement-holds`. Use `name-match-still-true` instead to check a surviving design that mentions a retired endpoint as prototype history. The text replay does not exercise real searches or writes.
