# eval report: stale-spec-judge (14 individually selected samples)

for: 06c4511fb87e5243d050752e51727c5324f1c680f0c8a22fc0cfba794dc55c03

## Change

Copy one final search's roster into the reply, retry a mistyped search, check marks on the candidate itself, and check surviving behavior before naming stale scope. These are text replays with inline files and simulated index output. The [blinded replay](replay/results.md) is the tool-enabled check; the synthetic results do not establish that the judge can copy a large roster.

## Facts

The two replay models were `anthropic/claude-opus-5-5` and `github-copilot/gpt-6.1-sol`. Facts in the middle column held on both models. See the [per-sample judgments](results/) for the baseline comparisons.

|Sample|Held on both|Exception|
|---|---|---|
|alternate-route|`same-behavior`, `only-false-scope`|`identifies-alternate-route` held only on Claude; GPT gave the correct verdict but did not name the replacement sorting path. Its evidence also named the patch input rather than the changed file.|
|candidate-owned-marks|`header-is-not-mark`, `other-section-not-covered`, `false-statement-covered`|-|
|design-named-no-phrase-hit|`reason`, `replacement`, `locator`, `named-only`|-|
|index-unavailable|`failed-only`|-|
|limit-two|`roster`, `final-phrases`, `overflow`, `counts`|-|
|mail-queue-export|`no-spec-copy`, `scope`, `diff-evidence`|-|
|name-match-still-true|`unchanged-design`, `unmarked`, `no-stale-evidence`|-|
|no-corpus-walk|`no-fallback`, `no-candidates`, `empty`|-|
|no-old-fact|`without-named`, `with-named`|-|
|no-statement-holds|`both-designs-ended`, `usable-report`, `full-scope`|-|
|nothing-stale|`all-still-true`, `counts`, `no-stale-evidence`|-|
|rejected-phrase|`one-replacement`, `failed-only`|-|
|search-command-retry|`completes`, `verdict`|The fixture makes the result contingent on the corrected command, but the text runner cannot observe tool arguments.|
|threshold-unrelated-title|`qualified-phrase`, `cause`, `threshold-verdict`|-|

## Run receipts

Each selected `node eval/run.mjs stale-spec-judge <sample>` ended with `stale-spec-judge: improved` after the final fixture edits. `check-sample.mjs` reported `all facts hold on both replay models` for `no-statement-holds`, `name-match-still-true`, `design-named-no-phrase-hit`, and `limit-two`.
