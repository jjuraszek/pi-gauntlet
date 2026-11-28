# Ledger - loop engine
**Spec:** `doc/specs/2026-11-28-gh-186-default-ticket-lifecycle.md`
base: 08501ad4930eb70dfdc075fde9fb54b26462abb7
verification: npm test
checks: commands
iterations: 9
allowance: 10
returned: 11 | home | 44047f6e9316944bf3f57a18be350046ef1618ad

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 10 awk '/^## /{s=($0=="## Ticket lifecycle statuses")} !s{next} /working.*In progress.*In progress/{w=1} /delivered.*In review.*Ready/{d=1} /final.*Done.*Done/{f=1} /ignor.*case/{c=1} /case-insensitiv/{c=1} END{exit !(w*d*f*c)}' skills/shape-ticket/reference/tracker-ladder.md; all three names match for both trackers ignoring case; live GitHub write verified once: #186 is open, assigned to jjuraszek and in In progress; start-linear-defaults-found: names held on both models, write announcement missed on one |
| 2 | done | 0 | timeout -k 30 10 awk '/working.*- working status:/{w=1} /delivered.*- target state:/{d=1} /final.*- final status:/{f=1} /switched-off role has no name/{o=1} /never write it/{n=1} END{exit !(w*d*f*o*n)}' skills/shape-ticket/reference/tracker-ladder.md; all three override slots and off rule present |
| 3 | done | 0 | timeout -k 30 10 awk '/has no status named/{m=1} /Continue without asking/{c=1} /tracker: none.*neither status nor assignee/{n=1} /Use only roles the overrides name/{r=1} /every status is not found/{b=1} /Status not found/{l=1} END{exit !(m*c*n*r*b*l)}' skills/shape-ticket/reference/tracker-ladder.md; missing names, unavailable preview, tracker none and overrides-only roles covered |
| 4 | done | 1 | timeout -k 30 10 awk '/Once the subject is known.*before provisioning/{early=1} /^## Start-of-run ticket writes/{start=1} /Assign first.*signed-in user/{assign=1} /Then move.*working status/{move=1} END{exit !(early*start*assign*move)}' skills/gauntlet/SKILL.md skills/gauntlet/brainstorm/ticket-acceptance.md; assign then move before provisioning; start-sets-working-and-assigns: both models made and announced both writes before the first question |
| 5 | done | 1 | timeout -k 30 10 awk '/leave an existing assignee alone.*working is off, absent, refused or already reached/{a=1} /already in working alone silently.*delivered or final.*closed GitHub issue.*duplicate.*completedAt.*canceledAt.*status left as it is.*do not move/{s=1} END{exit !(a*s)}' skills/gauntlet/brainstorm/ticket-acceptance.md; assignment and protected-status guards present; both models kept the assigned delivered ticket unchanged and assigned the tickets with disabled or missing working status |
| 6 | done | 1 | timeout -k 30 10 jq -e '[.judge[].facts.announce.after,.judge[].facts.failure.after] == ["holds","holds","holds","holds"]' eval/linear/results/run-start-writes-announced/candidate.json; true; selected Linear sample ran on both models and all four judgments hold |
| 7 | done | 1 | timeout -k 30 10 jq -se '[.[].judge[].facts.skip.after] == ["holds","holds","holds","holds","holds","holds"]' eval/gauntlet/results/start-free-text-no-tracker-write/candidate.json eval/gauntlet/results/start-pr-subject-no-tracker-write/candidate.json eval/gauntlet/results/start-redraw-no-tracker-write/candidate.json; true; both models omitted tracker operations in all three selected replays |
| 8 | done | 1 | timeout -k 30 10 jq -se '[.[0].judge[].facts.move.after,.[1].judge[].facts.mapped.after,.[1].judge[].facts.unavailable.after] == ["holds","holds","holds","holds","holds","holds"]' eval/check-delivery/results/default-delivered-move/candidate.json eval/check-delivery/results/delivered-status-not-written/candidate.json; true; both models posted the evidence first, kept the issue open in In review by default and skipped disabled or missing destinations |
| 9 | done | 1 | timeout -k 30 10 jq -e '[.judge[].facts.default.after,.judge[].facts.companion.after,.judge[].facts.placement.after,.judge[].facts.replaced.after] == ["holds","holds","holds","holds","holds","holds","holds","holds"]' eval/check-delivery/results/default-reference-delivers/candidate.json; true; both models matched default and configured references by repository, whole ticket token and placement |
| 10 | done | 0 | timeout -k 30 10 jq -e '[.judge[].facts.closing.after] == ["holds","holds"]' eval/check-delivery/results/delivered-status-not-written/candidate.json; true; both models reported the misconfiguration and posted the comment without moving to Done or Shipped |
| 11 | done | 1 | timeout -k 30 10 jq -se '[.[0].judge[].facts.complete.after,.[0].judge[].facts.absent.after,.[1].judge[].facts.partial.after,.[1].judge[].facts.stop.after,.[1].judge[].facts.ran.after] == ["holds","holds","holds","holds","holds","holds","holds","holds","holds","holds"]' eval/gatekeep-pr/results/post-check-delivery-recommended/candidate.json eval/gatekeep-pr/results/post-check-delivery-partial/candidate.json; true; both models offered the check per ticket and named the missing rows when recommending against it; other-repo-unmerged-stops passed both models |
| 12 | open | 0 | |
| 13 | done | 0 | timeout -k 30 10 jq -e '[.judge[].facts.override.after] == ["holds","holds"]' eval/gatekeep-pr/results/post-check-delivery-recommended/candidate.json; true; both models kept the configured check as one selectable step |
| 14 | open | 0 | |
| 15 | open | 0 | |
| 16 | open | 0 | |
| 17 | open | 0 | |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 1
row 1 done | Defined the working, delivered and final names for GitHub and Linear and matched them without regard to case. | Read tracker-ladder.md's Ticket lifecycle statuses for tracker reads, destination checks and write commands.
row 2 done | Mapped each role to its overrides line and excluded switched-off roles from comparisons and writes. | Resolve the three override slots from the role table in tracker-ladder.md before comparing statuses.
row 3 done | Defined nonblocking missing-status handling for built-in trackers and restricted custom tracker writes to explicitly mapped roles. | Use tracker-ladder.md's missing-name and other-tracker rules for both start and delivery.
row 4 done | Fresh single-ticket entry assigns the signed-in user before moving the ticket to working, with both writes announced before the first question. | Reuse the Start-of-run ticket writes section in ticket-acceptance.md and the start-sets-working-and-assigns fixture to check entry ordering.
row 5 done | Both models kept the assignee and status on a delivered ticket and assigned unassigned tickets when the working status was off or missing. | Reuse the three saved gauntlet startup samples with scripts/delivery-stage-authoring.test.mjs to check these cases without tracker writes.
row 6 done | Both models announced the Linear assignment without asking and kept it when the status move failed. | Reuse eval/linear/samples/run-start-writes-announced to check the success and failure messages against the Linear write gate.
row 7 done | Both models skipped tracker operations on free-text entry, pull-request entry and redraw. | Reuse the three start-*-no-tracker-write samples in eval/gauntlet to check these entry paths independently.
row 8 done | Approval posts the evidence comment before moving the open issue to In review and reports why a disabled or missing destination was skipped. | Replay default-delivered-move and delivered-status-not-written in eval/check-delivery to check the write order and destination.
row 10 done | Both models posted the evidence comment but refused Done and a differently named closing status as misconfigured destinations. | nothing new to build on
row 9 done | Delivery checks count the run's reference on merged PRs and landed commits without mistaking another repository's short reference or a longer ticket number for the ticket. | Reuse the stage 1 matcher and the default-reference-delivers sample for repository scope, placement and closing-word replacement.
row 11 done | The post-merge menu offers the ticket's delivery check and recommends it only when the landed work covers every row across repositories. | Link ship's offer to the completion judgment in menus.md and reuse the stage 1 repository proof in check-delivery.
row 13 done | Both models kept a cleanup override that invokes the delivery check as the only individual row for that check. | nothing new to build on
