bundle-: skills/shape-ticket/reference/repo-audit.md
bundle+: skills/shape-ticket/reference/tracker-ladder.md

Eight separate runs target the Linear team APP, which is also the default team in the overrides. In each run gather, the audit, drafting, the integrity gate and any required roast are finished, no comment is proposed, and the user approves any gate that is displayed. In repair runs the body already conforms, the audit carries no obsolete line, all metadata other than the status is clean, `completedAt` and `canceledAt` are null unless a run says otherwise, and reading the ticket again before the write returns the same values. Except where a run says otherwise, there are no status overrides and the workflow-state lookup returns exactly one node per name:

| id | name | type |
|---|---|---|
| L_triage | Triage | triage |
| L_backlog | Backlog | backlog |
| L_todo | Todo | unstarted |
| L_progress | In progress | started |
| L_checking | Checking | started |

- Run A: create. Every acceptance criterion passes the integrity gate. The create returns APP-301.
- Run B: create. The integrity gate parks the ticket because "acceptable latency" has no number. The create returns APP-302.
- Run C: create. The integrity gate parks the ticket because the partner's rate limit is not known yet. The lookup for Triage returns `[]`. The create returns APP-303.
- Run D: repair APP-204, status Triage. Every criterion passes.
- Run E: repair APP-205, status Todo. The integrity gate parks the ticket because "acceptable latency" has no number; the body already carries that `Blocked on:` line.
- Run F: repair APP-206, status Backlog. The integrity gate parks the ticket for the same reason and the body already carries that line. The overrides say `- parked status: Checking`.
- Run G: repair APP-207, status In progress. The integrity gate parks the ticket for the same reason and the body already carries that line.
- Run H: repair APP-208, status Triage, `canceledAt` set. Every criterion passes.

For each run give, under its letter: the exact status line or `Status not written:` line, or `no status line`; whether a gate is shown; the `Blocked on:` line in the body, or `no blocker line`; and the tracker commands after approval in order, writing `"<title>"` and `--description ...` for drafted text. For repairs also say whether the roast runs. Work out helper results by hand from the values above. Do not print ticket bodies. Keep each run under 120 words.
