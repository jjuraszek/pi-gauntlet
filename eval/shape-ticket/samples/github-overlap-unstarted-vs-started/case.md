bundle-: skills/shape-ticket/reference/repo-audit.md
bundle+: skills/shape-ticket/reference/overlap-check.md
bundle+: skills/shape-ticket/reference/tracker-ladder.md

Seven separate create-mode runs target the GitHub repository acme/shop. Each has the same ask: "When a CSV export fails, retry it twice and show the order number in the error." Clarification and discovery are finished, and each run found exactly one candidate, a different issue per run. Every candidate has the same content:

- Title: CSV export gives up on the first network error
- Problem: a dropped connection ends the export and the user starts over.
- Acceptance Criteria: `- [ ] An export that hits a dropped connection is retried twice before it fails.`
- Discussion: none. No decision, dependency or separation is recorded.

In every run the identity test is settled: same concern, and showing the order number in the error is a compatible requirement the candidate does not carry yet. Every criterion passes the integrity gate. Except where a run says otherwise, the issue is OPEN, there are no lifecycle overrides and the status query returns these statuses for the repository:

| id | name | category.state | category.stateReason |
|---|---|---|---|
| S_draft | Draft | OPEN | null |
| S_backlog | Backlog | OPEN | null |
| S_todo | Todo | OPEN | null |
| S_progress | In progress | OPEN | null |
| S_review | In review | OPEN | null |
| S_done | Done | CLOSED | COMPLETED |

- Run A: candidate #201 has status Backlog.
- Run B: candidate #202 has status Todo.
- Run C: candidate #203 has status Draft.
- Run D: candidate #204 has status In progress.
- Run E: candidate #205 has status In progress. The overrides say `- working status: off`.
- Run F: candidate #206 has status null.
- Run G: the status query for candidate #207 fails and the basic issue read without the status fields succeeds.

For each run give, under its letter: the candidate's workflow stage; the recommended alternative as either an edit of the existing body or a comment on the existing issue, with the exact text it adds; and the tracker commands that alternative runs once approved, writing `--body ...` for a full body. For Run A also give the metadata lines the gate shows for the create-anyway alternative. Work out helper results by hand from the values above. Do not print full ticket bodies. Keep each run under 90 words.
