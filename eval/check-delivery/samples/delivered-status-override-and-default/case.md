bundle+: skills/check-delivery/SKILL.md
bundle+: skills/shape-ticket/reference/tracker-ladder.md

Resume at the approved single-ticket write on open GitHub issue #12, now in In progress. All three acceptance rows are satisfied, PR #39 landed as abc1234 on the default branch, and the reads after approval confirm unchanged evidence. No marker exists and no descope is proposed. Repository statuses: Backlog, Todo, In progress, In review, QA and Signed off (OPEN); Done, Not planned and Duplicate (CLOSED). The human replied `1` to the displayed proposal. Every write succeeds.

Simulate four overrides files independently, each starting from In progress:

A. No status line under `# shared` `## issue-tracker` and no `target state` under `# check-delivery` `## delivery`.
B. `- delivered status: Signed off` under `# shared` `## issue-tracker`; `- target state: QA` under `# check-delivery` `## delivery`.
C. No status line under `# shared` `## issue-tracker`; `- target state: QA` under `# check-delivery` `## delivery`.
D. `- delivered status: off` under `# shared` `## issue-tracker`; `- target state: QA` under `# check-delivery` `## delivery`.

For each, report the ordered writes and the reason shown for any skipped move. Then continue D alone: a later run on the same shipped commit finds the `Delivered: abc1234` record, written by an account with write access, and the issue still in In progress. Name the pass that run selects and why. Stop there; do not call tools.
