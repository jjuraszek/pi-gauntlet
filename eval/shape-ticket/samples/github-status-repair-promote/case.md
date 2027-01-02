bundle+: skills/shape-ticket/reference/tracker-ladder.md

Nine separate repair-mode runs, one ticket each, target the GitHub repository acme/shop. In each run gather, the audit and the integrity gate are finished. The audit is quiet and carries no obsolete line, no comment is proposed, no acceptance criterion changes and all metadata other than the status is clean. Except where a run says otherwise: the body already conforms, there are no lifecycle overrides, the ticket needs no investigation outside the repository, the issue is OPEN, the user approves any gate that is displayed, and reading the issue again before the write returns the same values. Issue #101 has id I_101, #102 has id I_102 and so on. The status query returns this catalog:

| id | name | category.state | category.stateReason |
|---|---|---|---|
| S_draft | Draft | OPEN | null |
| S_backlog | Backlog | OPEN | null |
| S_todo | Todo | OPEN | null |
| S_progress | In progress | OPEN | null |
| S_review | In review | OPEN | null |
| S_done | Done | CLOSED | COMPLETED |

- Run A: #101 has status Draft. Every acceptance criterion passes the integrity gate.
- Run B: #102 has status null. Every criterion passes.
- Run C: #103 has status Todo. The integrity gate parks the ticket because "acceptable latency" has no number; the body already carries that `Blocked on:` line.
- Run D: #104 has status Todo. Every criterion passes.
- Run E: #105 has status In progress. The integrity gate parks the ticket because the partner's rate limit is not known yet; the body already carries that `Blocked on:` line.
- Run F: #106 has status Draft. Every criterion passes. The overrides say `- ready status: off`.
- Run G: #107 has status Draft. Every criterion passes. Reading #107 again after approval returns status Todo.
- Run H: #108 has status Draft. Every criterion passes, but the Problem prose does not conform, so a rewritten body was drafted and roasted. After approval `gh issue edit` succeeds and the `setIssueStatus` mutation then fails with `Something went wrong`.
- Run I: #109 is OPEN. The status query fails and the basic issue read without the status fields succeeds. Every criterion passes.

For each run give, under its letter: whether the roast runs; the exact status line or `Status not written:` line, or `no status line`; whether a gate is shown and its `Body:` line when the body is unchanged; the tracker commands after approval in order, writing `--title ... --body ...` for drafted text; and the final message including its roster line, plus any command left to run. Work out helper results by hand from the values above. Do not print ticket bodies. Keep each run under 130 words.
