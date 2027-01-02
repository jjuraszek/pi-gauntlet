bundle-: skills/shape-ticket/reference/repo-audit.md
bundle+: skills/shape-ticket/reference/tracker-ladder.md

Three separate repair-mode runs, one ticket each, target the GitHub repository acme/shop. In each run gather, the audit and the AC integrity gate are finished. The audit is quiet and carries no obsolete line, no comment is proposed, no acceptance criterion changes, the body already conforms and all metadata other than the status is clean. There are no lifecycle overrides, every issue is OPEN with status Draft, the user approves any gate that is displayed, and reading the issue again before the write returns the same values. Issue #301 has id I_301, #302 has id I_302 and #303 has id I_303. The status query returns this catalog:

| id | name | category.state | category.stateReason |
|---|---|---|---|
| S_draft | Draft | OPEN | null |
| S_backlog | Backlog | OPEN | null |
| S_todo | Todo | OPEN | null |
| S_done | Done | CLOSED | COMPLETED |

- Run A: #301 "Discovery: find which export queries scan the whole orders table". The assignee reads the query code, profiles it against the seeded local database and commits the findings to the repository. Every criterion passes the integrity gate.
- Run B: #302 "Spike: choose between one queue and two for mail jobs". The assignee compares both designs against the throughput and ordering requirements already written in the ticket and the existing worker code. Every criterion passes the integrity gate.
- Run C: #303 "Limit the price export to the agreed size". The sales team still has to hand over the agreed maximum file size. The integrity gate parks the ticket because of that missing number; the body already carries that `Blocked on:` line.

For each run start immediately after the AC integrity gate and give, under its letter: the `blocker` and `outsideInvestigation` values passed to the lifecycle helper's `repair` command, or `not passed` for a field the instructions do not define; whether a gate is shown; every line the gate or the no-op report shows about the ticket's status and the work still outstanding, verbatim; and the tracker commands after approval in order. Work out helper results by hand from the values above. Do not print ticket bodies or menus. Keep each run under 120 words.
