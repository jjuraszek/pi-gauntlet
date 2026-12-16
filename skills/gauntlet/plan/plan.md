# Writing Plans

Announce: "I'm writing the implementation plan." Use the approved spec from `/skill:gauntlet` or `/skill:gauntlet-resume`. If no spec exists, recommend `/skill:gauntlet` and await the user's explicit choice before invoking [`/skill:gauntlet`](../SKILL.md). Do not invent a plan without a spec.

Check `phase_tracker({ action: "status" })`. Skip `start` when `plan` is already `in_progress`;  a second start resets its guard ledger. Otherwise call `phase_tracker({ action: "start", phase: "plan" })`.

## Boundaries

Delegate initial plan authoring to `plan-writer`. Limit parent `edit` to small fixes and amendments on an existing plan; re-run `plan_check({ planPath })`. Edit no other files. Amend the spec only through [Amending an approved spec](../SKILL.md#amending-an-approved-spec).

## Scope Check

Use one plan per concern. For a single ticket whose approved spec carries `delivered:`, `deferred:`, or `in-scope (partial):` dispositions, plan this PR's slice without requiring `# shared` `## deployment`.

Split one spec into ordered plans only for independent deployment under `# shared` `## deployment` or to isolate review risk. Undocumented or monolithic topology does not justify a deployment split. State the reason at handoff; service, contract and schema counts do not justify splitting.

## Author the plan

1. Set `phase_tracker({ action: "substep", phase: "plan", substep: "plan-write" })`.
2. Resolve four absolute paths: worktree (`../worktrees.md` Step 4), approved spec (spec dir from `gauntlet_setting({ key: "flowGuards" })`), plan (same filename under the spec dir's sibling `plans/`), and `plan-contract.md` beside this installed file. Pass the contract path without reading it.
3. On resume with an existing plan, skip to step 5 before overwriting it. Otherwise dispatch in the foreground without an announcement:

   ```
   subagent({ agent: "plan-writer", context: "fresh", async: false, cwd: "<abs worktree path>",
     phase: "plan-write", acceptance: { level: "none", reason: "the parent plan_check owns acceptance" },
     task: <filled template below> })
   ```

   > Write the implementation plan for the approved spec. Worktree: `<abs worktree path>`. Spec: `<abs spec path>`. Plan path: `<abs plan path>`. Plan contract: `<abs path to plan-contract.md>`.

   Omit `model:` and `output:`. Append applicable repos' `# shared` `## verification` instructions and any step 6 `Findings:` or spec amendment `Amend:` block. Re-planning outside resume overwrites the plan, including uncommitted edits.
4. Stop on an async handle or a missing or empty plan. If a `Findings:` or `Amend:` dispatch exits 1 because `completionGuard` reports zero mutations against a nonempty plan, run step 5 without a child reply: on `PASS` go to step 7 without retrying; on `FAIL` take step 6's `PLAN WRITTEN` + `FAIL` branch. Stop and report any other dispatch error.
5. Run the parent's stamping `plan_check({ planPath: "<abs plan path>" })` regardless of the child reply.
6. Branch on child reply and parent check. Start the message with `gauntlet: question` alone on the first physical line followed by a newline at either question gate ([menu-layout.md](../menu-layout.md)). Keep `plan` `in_progress` and its substep; do not complete the phase or initialize the tracker. Wait for answers, dispatch step 3 with the answers in `Findings:`, then repeat step 5.
   - `PLAN WRITTEN` + `PASS`: go to step 7.
   - `OPEN QUESTIONS` + any result: read `## Open Questions`. Present substantive rows verbatim at the `gauntlet: question` gate. For an absent section or exactly `- none`, take the `PLAN WRITTEN` branch.
   - `PLAN WRITTEN` + `FAIL`: dispatch step 3 with verbatim `FAIL (...)` output in `Findings:` and repeat step 5; the same FAIL a second time goes to the user with `gauntlet: question` and the verbatim FAIL lines.
   - No child reply on resume: use `OPEN QUESTIONS` when the plan carries substantive Open Questions rows, else `PLAN WRITTEN`; take that reply's branch above.
7. Clear the substep (`phase_tracker({ action: "substep", phase: "plan", substep: null })`). Read the plan once, then follow Execution Handoff.

## Execution Handoff

Run `git -C "<abs home worktree>" status --porcelain -- "<home-relative plan path>"`. On empty output, skip staging and commit. Otherwise read [Subject, Body and Word sources](../commit-message.md), compose the plan message from the spec H1 and bound ticket, and run `git -C "<abs home worktree>" add -- "<home-relative plan path>"` then `git -C "<abs home worktree>" commit -F - -- "<home-relative plan path>"`, supplying the composed message on stdin. Stop on any status, staging or commit failure.

Complete planning and initialize every task once in wave order:

```
phase_tracker({ action: "complete", phase: "plan" })
plan_tracker({ action: "init", tasks: ["W1: <title>", "W1: <title>", "W2: <title>"] })
```

Then read the file named by the phase tracker's `Instructions:` line without waiting for confirmation.

## Red Flags - STOP

- About to execute the plan, dispatch a `scout`, or create the initial plan in the parent.

## Project overrides

If `gauntlet.md` exists - checked in order: `.pi/gauntlet.md`, `<repo root>/gauntlet.md`, `<repo root>/doc/gauntlet.md`; first found wins - read it. Skip the read only when the file from the same repository at the same trusted revision is already in context. Apply, without a relevance judgment, these sections of `# shared`: `## issue-tracker`, `## worktrees`, `## verification`, `## cleanup`, `## siblings`, `## deployment`, `## spec-index`. Apply `# gauntlet`: its text above the first section, and `## plan`. Apply no other phase's section. Apply `## happy-path` from the same block. Apply nothing else from the file: no other block, no text directly under `# shared`, no other section of `# shared`.

The recognized headings, their readers, and the rules an override cannot change are listed in the [configuration front door](../../../README.md#project-specific-overrides); an override extends or replaces the step it names and never lifts this skill's HARD CONSTRAINT or MUST text.
