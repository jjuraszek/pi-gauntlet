bundle-: skills/shape-ticket/reference/repo-audit.md
bundle+: skills/shape-ticket/reference/tracker-ladder.md

Six separate repair-mode runs, one ticket each, target the GitHub repository acme/shop. In each run gather, the audit and the AC integrity gate are finished. The audit carries no obsolete line, no comment is proposed, no acceptance criterion changes and all metadata other than the status is clean. Except where a run says otherwise: the integrity gate passes every criterion, the body already conforms, there are no lifecycle overrides, the issue is OPEN, the user approves any gate that is displayed, and reading the issue again before the write returns the same values. Issue #201 has id I_201, #202 has id I_202 and so on. The status query returns this catalog:

| id | name | category.state | category.stateReason |
|---|---|---|---|
| S_draft | Draft | OPEN | null |
| S_backlog | Backlog | OPEN | null |
| S_todo | Todo | OPEN | null |
| S_progress | In progress | OPEN | null |
| S_done | Done | CLOSED | COMPLETED |

- Run A: #201 "Send orders to the courier in batches", status Draft. The batch size depends on how many requests per minute the courier's API accepts. The courier does not document it, so someone has to probe the courier's sandbox before the batching can be specified.
- Run B: #202 "Discovery: learn how the tax feed marks refunded orders", status Draft. The feed comes from a third-party provider, its refund records are undocumented, and someone has to study a month of live feed files first. The Problem prose does not conform, so a rewritten body was drafted and roasted.
- Run C: #203 "Show courier delays on the order page", status Draft. Someone has to find out from the courier's live API how it reports a delay before the page can be specified. The integrity gate also parks the ticket because "acceptable delay" has no number; the body already carries that `Blocked on:` line.
- Run D: #204 "Import product reviews", status null. Someone has to examine the review provider's export data to learn its format before the import can be specified.
- Run E: #205 "Retry failed courier calls", status Backlog. Someone has to probe the courier's API to learn which errors are temporary before the retry can be specified.
- Run F: #206 "Cache courier prices", status Draft. Someone has to measure how often the courier changes its prices before the cache lifetime can be specified. The status query fails and the basic issue read without the status fields succeeds.

For each run start immediately after the AC integrity gate and give, under its letter: the `blocker` and `outsideInvestigation` values passed to the lifecycle helper's `repair` command, or `not passed` for a field the instructions do not define; whether a gate is shown; every line the gate or the no-op report shows about the ticket's status and the work still outstanding, verbatim; the `Blocked on:` line in the body, or `no blocker line`; and the tracker commands after approval in order, writing `--body ...` for drafted text. Work out helper results by hand from the values above. Do not print ticket bodies or menus. Keep each run under 120 words.
