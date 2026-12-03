# Stale-spec judge eval

Load the body of `agents/stale-spec-judge.md`. Each sample starts with the contract, diff and candidate data in hand and ends at the verdict report. `no-statement-holds` tests whether the judge recognizes that two separate design decisions both ended; a token check on the persona cannot prove that judgment.

Run `node eval/run.mjs stale-spec-judge no-statement-holds` and check its saved replies with `node eval/stale-spec-judge/check-sample.mjs no-statement-holds`. Use `name-match-still-true` instead to check a surviving design that mentions a retired endpoint as prototype history. `limit-two` checks that the final search drives both the admitted paths and overflow. `candidate-owned-marks`, `alternate-route`, and `search-command-retry` check mark ownership, surviving requirements, and recovery from a mistyped search. The text replay uses simulated tool results; the [blinded replay](replay/README.md) exercises the real shell and index.
