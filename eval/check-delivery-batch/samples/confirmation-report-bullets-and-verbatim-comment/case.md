bundle+: skills/check-delivery/reference/batch.md

Show the next user-facing message separately for two independent checkpoints, A and B. In each, the asking session has just read the saved helper files in set mode. The first ticket is example/widget#12, no previous outcomes, no named production, no approval yet. Stop at the first decision in each checkpoint. Do not simulate a reply or a write.

A. First ticket's file:

## Handoff
pass: first
records: none
status: In progress
acs:
CSV export preserves headers
shipped SHA: abc1234000000000000000000000000000000000
landed sets:
example/widget: abc1234000000000000000000000000000000000
write: full
comment:
Delivered: abc1234000000000000000000000000000000000
PR: https://example.test/pull/20
Stage 2: staging passed at abc1234.
CSV export preserves headers: satisfied - staging returned id,name.
Reviewer: export CSV on staging and expect id,name on line 1.
status command: setIssueStatus(12, REVIEW)
body edit: none
## Report
Shipped SHA: abc1234000000000000000000000000000000000
Deliverable: https://example.test/pull/20
Stages: 0 gathered; 1 landed on main; 2 staging passed; 3 verified.

| AC | Verdict | Evidence |
|---|---|---|
| CSV export preserves headers | satisfied | Staging returned id,name. |

Reviewer: check the first line of the staging export for id,name.

- Post this evidence comment.
- Move #12 to In review.

```text
Delivered: abc1234000000000000000000000000000000000
PR: https://example.test/pull/20
Stage 2: staging passed at abc1234.
CSV export preserves headers: satisfied - staging returned id,name.
Reviewer: export CSV on staging and expect id,name on line 1.
```
REPORT

B. Reset to the same file, with just one change: in `## Report` only, the entire fenced block is replaced by this line:

"<evidence comment starting with Delivered: abc1234...>"
