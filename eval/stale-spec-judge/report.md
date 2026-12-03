# eval report: stale-spec-judge (eight selected samples)

for: c207604e43f203feddaf4257e6ba9651bfa75ad2f51349bf33ad4ca7caff7579

Freeze and cross-check the admitted paths and phrases from one final search. Count the verdict rows, omit every candidate beyond the limit, and use one line number per evidence locator. Treat a shared procedure as unchanged when its inputs differ. Use `fully` only when no requirement survives, including through a different path.

Each listed fact held on both `anthropic/claude-opus-5-5` and `github-copilot/gpt-6.1-sol`. Each sample's `node eval/run.mjs stale-spec-judge <sample>` invocation reported `improved`.

|Sample|Facts holding on both models|
|---|---|
|no-statement-holds|usable-report, full-scope, both-designs-ended|
|name-match-still-true|unchanged-design, unmarked, no-stale-evidence|
|design-named-no-phrase-hit|reason, replacement, locator, named-only|
|limit-two|roster, final-phrases, overflow, counts|
|no-corpus-walk|no-fallback, empty, no-candidates|
|nothing-stale|all-still-true, counts, no-stale-evidence|
|alternate-route|same-behavior, only-false-scope, identifies-alternate-route|
|shared-preparation|shared-preparation, distinguishes-input-from-procedure|

The `check-sample.mjs` evidence gate also passed for the first four samples. Before the wording change both models returned the old count and overflow list in `limit-two`. After the first wording pass, one model listed both dead sections instead of writing `fully`. An intermediate pass retained the right verdict and scope in `alternate-route` but did not name the remaining implementation. The final receipts pass both checks on both models.

These are tool-free checks of the persona's decisions and reply. They do not prove live search or verify integration. See the [blinded replay results](replay/results.md) for tool-enabled evidence.
