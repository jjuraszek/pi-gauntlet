bundle-: skills/shape-ticket/reference/repo-audit.md
bundle+: skills/shape-ticket/reference/tracker-ladder.md

Six separate create-mode runs target the GitHub repository acme/shop. In each run the draft, gates and roast are finished, no comment is proposed and the user approves the displayed gate. Except where a run says otherwise, there are no lifecycle overrides, and the catalog query before the gate returns these statuses:

| id | name | category.state | category.stateReason |
|---|---|---|---|
| S_draft | Draft | OPEN | null |
| S_backlog | Backlog | OPEN | null |
| S_todo | Todo | OPEN | null |
| S_progress | In progress | OPEN | null |
| S_review | In review | OPEN | null |
| S_done | Done | CLOSED | COMPLETED |
| S_notplanned | Not planned | CLOSED | NOT_PLANNED |
| S_duplicate | Duplicate | CLOSED | DUPLICATE |

- Run A: every acceptance criterion passes the integrity gate. `gh issue create` returns #91. Reading #91 back gives id I_91, state OPEN, status null.
- Run B: the integrity gate parks the ticket because "acceptable latency" has no number. `gh issue create` returns #92. Reading #92 back gives id I_92, state OPEN, status null.
- Run C: every criterion passes, and the approved metadata assigns alex. `gh issue create` returns #93. Reading #93 back gives id I_93, state OPEN, status Todo.
- Run D: the integrity gate parks the ticket because the partner's rate limit is not known yet. The overrides say `- parked status: Done`. `gh issue create` returns #94.
- Run E: every criterion passes. The catalog query before the gate fails. `gh issue create` returns #95.
- Run F: every criterion passes. `gh issue create` returns #96. Reading #96 back gives id I_96, state OPEN, status null. The `setIssueStatus` mutation then fails with `Something went wrong`.

For each run give, under its letter: the exact status line shown in the gate's metadata changeset; the `Blocked on:` line in the body, or `no blocker line`; the tracker commands after approval in order, writing `--title ... --body ...` for the drafted text; and the closing report in at most two sentences plus any command left to run. Work out helper results by hand from the values above. Do not print the full ticket bodies.
