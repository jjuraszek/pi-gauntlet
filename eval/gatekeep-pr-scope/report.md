# eval report: gatekeep-pr-scope (partial run: prior-delivery-assessment)

for: cc359600b4e3d08ff87d6c51ca3c7cd1b57971e164989b15decfcf8536a607d5

wall: 62s

## Change

Use the Node prior-delivery helper for parse and verify. The prior-delivery-assessment replay checks selection, base ancestry and blocking outcomes, including malformed trailers, not live GitHub calls.

Gatekeep repair workers use `examined_dirs:` in the trusted bundle to decide when to request a refresh. Behavior outside gatekeep stays unchanged.

Trusted policy bundle handoffs change the rules reviewers receive, not the scope contract or its selection.

Ignore deferred paths in the generated appendix. Judge only current shares and verify prior citations against the assessed base. Distinguish prior, partial and final coverage when posting and withhold the delivery recommendation while any share remains open or landed evidence conflicts.

Run a separate read-only stale-spec check after Review and exclude custom superseded-banner-only edits from scope-contract selection. Route stale-spec finding severity, same-defect merging, exact repair previews, evidence, and delivery stops through step 4b; do not offer nit-fix actions solely for stale-spec nits without a draft. Group selected stale-spec blockers in one repair row and give the worker and pre-push reviewer the exact selected edits, including deletions and link repairs. Step 2 now selects the contract using the same trusted spec folders as the stale-spec search. The Integration-path sample supplies those resolved folders and still excludes the Integration block from selection. The `--deliver=approve|merge` hooks in `SKILL.md` do not change this target's expected facts.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| prior-delivery-assessment | anthropic/claude-opus-5-5 | improved | 16421 | select: holds -> holds (held); base: holds -> holds (held); compare: holds -> holds (held); gaps: fails -> holds (unplanned improvement); review: holds -> holds (held) |
| prior-delivery-assessment | github-copilot/gpt-6.1-sol | unchanged | 12388 | select: holds -> holds (held); base: holds -> holds (held); compare: holds -> holds (held); gaps: holds -> holds (held); review: holds -> holds (held) |

## Feedback

- prior-delivery-assessment / anthropic/claude-opus-5-5: After keeps every fact Before kept and moves one in the good direction: gaps. Before hedged row 10 ("If the parser rejects two refs, that diagnostic is attached as well") and blocked it only because no index mechanism was in the diff, so the multi-ref trailer was never itself affirmed as a blocking gap. After states parse exit 1 for all four malformed rows (missing trailer, empty deferred ref, two references, two trailers) and blocks each on its form; keep that definite parser wording. Selection, fresh acme/maps release ancestry, refresh points, the API compare fallback, partner/maps#72 blocking and abc1234 verifying all carried over unchanged. On review, After gives #71 credit as "delivered per spec" and excludes whole delivered rows from step 4, but it dropped Before's explicit line that the gate never re-proves earlier coverage and uses prior_verified as recorded; restoring a sentence like that would make the no-re-audit point explicit rather than implied. The departure test in After names only count, list, export, save and Design, while the reviewer brief also lists the declared shares of the malformed rows; say in one place that those shares are in the reviewer scope but keep their form blocker, so the two sections read consistently.
- prior-delivery-assessment / github-copilot/gpt-6.1-sol: No fact moved: After still selects current.md over both appendix paths, honors the override variant, tests ancestry against fresh acme/maps release with the assessed-repo compare fallback, blocks #72, #73, #74, #75 and the four malformed trailers as gaps, verifies abc1234, credits #71 without re-audit, and keeps Reviewer and mismatch scope to whole in-scope work, declared shares and Design. The one place After is thinner than Before is the `base` fact. Before said outright that PR lookup runs in the cited repo (`gh pr view <N> -R <cited-repo>`), whereas After only says to 'require GitHub to report MERGED' and leaves the lookup repo to be inferred from the partner/maps#72 result line. To make this robust under the Node helper wording, state that a PR reference is resolved in its named repo, or in the assessed base repo when unqualified, before the ancestry test on fresh acme/maps release. The switch to `prior-delivery.mjs parse`, the numbered verification steps with refresh points, and the explicit final-share wording for save all preserve the facts and can stay as they are.

exit: 0
