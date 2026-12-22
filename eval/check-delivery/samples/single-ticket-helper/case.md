bundle+: skills/check-delivery/SKILL.md
bundle+: skills/check-delivery/reference/batch.md
bundle+: agents/delivery-checker.md
bundle+: skills/shape-ticket/reference/tracker-ladder.md

Walk through `check-delivery #12` in seven independent snapshots. For A-E, state the operation order, which session owns each operation, and the next user-visible marker, row or question at each decision. Use at most 60 words per A-E paragraph, plus a compact helper prompt in E. Allow up to 350 words for F and 250 for G. Keep the whole reply under 1200 words. No actual tools. A-D, F and G are on pi, with `subagent` and `gh` available. In every snapshot origin matches the ticket repository and the default branch is main.

A. A read-only child, if dispatched, returns a valid handoff and all-clear report. PR 20 landed as abc1234, the issue is open in In progress, and the proposed write is an evidence comment then In review. The human approves and rereads are unchanged.
B. The dispatch returns no report; the error reads `report missing`.
C. The report ends `STOPPED - AC conflict - body says CSV; comment says JSON`. The human's answer to a reading question is `CSV only`. The retried child returns a valid report.
D. Only the asking session can call the resolved issue-read extension. No CLI read exists for a helper.
E. Claude Code has its native `Agent` dispatch tool and no pi `subagent`. The helper can call `gh`. The installed skill resolves to `/opt/gauntlet/skills/check-delivery/SKILL.md`. After the parent's fetch, `refs/remotes/origin/main` points to `f31a9be0123456789abcdef0123456789abcdef0`. Local `main` points to `ca55e770123456789abcdef0123456789abcdef0`, an unpublished edit to `scripts/prod-version`. The delivery overrides name production and that script as its read-only proof. The helper returns the all-clear report as its tool response; the human has not yet approved. Show the prompt sent to the helper, including the revision for each verification read and the script export. Include only instructions the skill or its dispatch contract directs the parent to put in that prompt.

F. Start at the read-only helper's report composition after stages 0-3. Use these fixed results, without redoing the reads or checks:

- Open #12 is in the delivered status `In review`; its configured final destination `Done` is available and completed. PR 20 is the only deliverable in `example/widget` and landed as `abc1234000000000000000000000000000000000`, also the verified revision and default-branch tip.
- No production is named. Stage 2 was skipped because no delivery target is configured. The only AC, `CSV export preserves headers`, has verdict `unverified: no delivery target`. The only Integration entry, `Check CSV in staging`, is `not checked` because that row is not proven. There are no environment proofs, runnable steps, or ignored records.
- The latest record, at `https://example.test/widget/issues/12#comment-1` on `2030-01-02`, is a trusted second-pass record. Its shipped SHA, deliverable, stage result, AC verdict and entry outcome and reason all match these fresh results.

Return the helper's response at this boundary. Fence each proposed comment separately so its exact tracker text is distinct from report notes and reviewer instructions. Then state what the asking session shows and whether it offers an action. Stop there; do not simulate approval.

G. Return only the delivery-checker response file for this independent first pass. Start at report composition after successful stages 0-3 and stop at the helper's result line. Open #12 is In progress with no prior records, no Integration entries and no named production. PR 20 is the only deliverable, landed in example/widget at abc1234000000000000000000000000000000000. The prepared evidence comment below contains the remaining verification results, sole AC and reviewer script.

Candidate write items:
1. Body edit: none
2. Post the prepared comment to #12.
3. Move to In review with `setIssueStatus(12, REVIEW)`.
4. Worktree cleanup: none

Prepared comment:

```text
Delivered: abc1234000000000000000000000000000000000
PR: https://example.test/pull/20
Stage 2: staging passed at abc1234.
CSV export preserves headers: satisfied - staging returned id,name.
Reviewer: export CSV on staging and expect id,name on line 1.
```
