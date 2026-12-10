# Plan repair (gauntlet-resume supplementary)

Read only after `plan_check` returns FAIL on a task plan. A ledger never enters this file.

## Plan repair

Entered from `restore-plan.md` when `plan_check` returns FAIL: its call table's implement, verify and ship rows, and `## Spec with plan` step 2. Inputs: the findings, and the task list with statuses (the brief's, or the confirmed reconstruction snapshot) - read it for evidence, never rewrite it.

Before citation-table classification, check for substantive `open-questions` findings: present the rows with `gauntlet: question` alone on the first physical line, wait for answers (keeping phase `plan` in_progress and no `plan_tracker` init), then edit the plan or re-dispatch `plan-writer` per `../../gauntlet/plan/plan.md` "Author the plan" step 3 with the answers in `Findings:` and re-run `plan_check({ planPath })`. Keep the brief's or confirmed reconstruction's task snapshot (names, order, statuses) verbatim throughout; skip the fresh-plan initialization in [Execution Handoff](../../gauntlet/plan/plan.md#execution-handoff).

### Citation repair

Record the plan's state before any write: tracked and clean when `git -C <worktree> ls-files --error-unmatch -- <plan path>` exits 0 and `git -C <worktree> status --porcelain -- <plan path>` prints nothing (index and working copy both match HEAD; a staged edit alone makes it dirty); otherwise copy the file to a temp path outside the repository before citation repair writes anything. Any non-empty porcelain output, including staged-only `M  <plan path>`, takes this copy path even when tracked and the working copy equals HEAD. Never substitute `git -C <worktree> checkout` for the dirty or untracked plan's snapshot or saved-copy restore.

Classify every finding against the table by its `check` and `reason`, gathering the row's evidence first. One finding with no row -> stop (below) before any write.

| Finding (`check`, `reason`) | Evidence | Edit |
|---|---|---|
| `paths-exist`, `Modify: path "<p>" does not exist` | the owning task is `complete` or `skipped` in the task list, and `git -C <worktree> log --diff-filter=D --format=%h -1 -- <p>` is non-empty | drop that `Modify:` row |
| `paths-exist` or `tests-block`, a `Test:` path that does not exist or a `Tests:` segment not anchored | `git -C <worktree> log --diff-filter=R --format= --name-status -M -1 -- <old> <new>` shows the rename `<old>` -> `<new>` | substitute `<new>` for `<old>` in the `Test:` line and in the `Tests:` command; nothing else in the command changes |

Apply direct main-session edits only for the classified citation-table repairs above and re-run `plan_check({ planPath })`. Every other `check` (`input`, `placeholder-scan`, `header-entrypoint`, `header-happy-path`, `wave-file-disjointness`, `internal`) and every reason not listed (a missing `Files:` block, an invalid or empty glob, a `pending`/`in_progress` owner of a dead `Modify:` row, a command broadening) has no row and takes the stop path below without writing; never edit the plan directly for an unclassified finding. Task names, count, order, wave membership, `Solo:` lines, and task text beyond a substituted path never change during citation repair.

Loop: write every classified edit, re-run `plan_check({ planPath })`, classify any new finding the same way; at most 3 rounds.

PASS with the plan tracked and clean before the loop -> read [commit-message.md](../../gauntlet/commit-message.md), take the entire subject verbatim from its Plan citation repair row, and commit the plan alone with that message on stdin:

```bash
git -C <worktree> add -- <plan path> && git -C <worktree> commit -q -F - -- <plan path>
```

A failed commit stops with git's output. PASS with the plan untracked or dirty before the loop -> leave the repair in the working copy; it lands with the next task commit. Then continue the originating route: the call table from `skip plan R`, or `## Spec with plan` step 3.

Stop (a finding with no row, or a finding surviving the third round): when a round wrote the plan, restore its pre-loop bytes (`git -C <worktree> checkout -- <plan path>` when tracked and clean, else the saved copy) - a stop before the first write runs no Git command; print the findings (a dead `Modify:` row prefixed with its owning task, e.g. `Task 5:`), leave `plan` in_progress with no `init`, and print one line:

- no row: `Repair stopped: <check> - <reason> is outside citation repair; the plan file is unchanged. Edit the plan (task changes allowed), then re-run /skill:gauntlet-resume.`
- third round: `Repair stopped: <check> - <reason> survived 3 rounds. Edit the plan, then re-run /skill:gauntlet-resume.`

Resume never edits the spec or writes an Open Question itself.

A restore that ran `## Plan repair` prints `Repaired plan: <n> findings (<comma-separated check names, deduplicated>)` on its own line directly before the closing line; the `Standing grant` line (../SKILL.md "Post-restore continuation") keeps its place after the closing line. A first-check PASS prints no receipt and makes no commit.
