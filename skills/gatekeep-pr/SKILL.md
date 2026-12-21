---
name: gatekeep-pr
description: Use only when explicitly asked to gatekeep, verify, or gate a named pull request before it merges - or on pi a set of them - ("gatekeep PR 123", "gatekeep PRs 123 124 125", a loop task naming the PR and the verb); post-merge delivery proof belongs to /skill:check-delivery.
argument-hint: "[no argument: PRs awaiting my review] | <pr> [issue-ref] [--rebase [base]] [--deliver=approve|merge] | <pr> <pr>... [--rebase [base]] [--deliver=approve|merge]  (e.g. 123, 123 gh-45, 123 --rebase, 123 --deliver=merge, 123 124 125 --deliver=approve on pi only)"
---

# gatekeep-pr

Judge whether code, tests and docs at the assessed head make each promised behavior possible; leave observations requiring the merged change to `/skill:check-delivery`. Persist one course through `reference/post-selection-loop.md`'s run record; keep final merge/approval and posts separately selected (except that `--deliver=approve|merge` pre-selects `deliver` and the named terminal verb at invocation while keeping posts separately selected). Before the initial pick, permit only provisioning and the explicit `--rebase` sync; steps 1-5 read, verify and draft. Execute later writes under a set course, terminal pick or the sync's `--rebase` authority. Running the verification command executes PR code with your ambient credentials and no sandbox - gate only PRs you are willing to execute.

## Arguments

- Route two or more PR tokens (numbers or URLs, space-separated, before any `--rebase` or `--deliver`) through the set-routing row before steps 1-7; reject a positional issue reference in a set with a one-line error. Apply `--rebase [base]` to every PR in the set; keep one PR token on the single-PR path below; zero tokens discover per `verification-brief.md` Section A before this row runs and re-enter it on pi when the discovered roster holds two or more; a trailing comma on a PR token is stripped before identity normalization, so a pasted discovered, smallest first: list is a valid set.
- For one typed PR number or URL, read `verification-brief.md` Section A during argument resolution and run the preamble in `### Gather fixed commands`. After Ticket display, put the linked entry in the reply carrying the first remaining Gather read (`gh run list`), then start Progress tracking. Keep the results for the rest of step 1. For a typed set, show the linked list in input order as soon as its metadata is gathered. With no PR token, discover other authors' open PRs in origin during argument resolution per `verification-brief.md` Section A: awaiting review from me or a team I am on, no drafts, approved PRs, or unanswered change requests, smallest first. Write the linked list in the visible reply text before gating, without waiting. One match gates on this path, two or more re-enter the set-routing row on pi and stop with the discovered list on Claude Code.
- Optional issue reference; omitted -> resolved in step 1 (`verification-brief.md` Section A) and fetched in step 2; none found -> select the scope contract in step 2 (spec at the head, else the PR's stated intent), never invent acceptance criteria.
- Optional `--rebase [base]`, parsed after `<pr> [issue-ref]`: the token after it, when present, is the base branch name (`123 --rebase gh-45` means base `gh-45`, not an issue ref); absent, the base is the digest's `baseRefName`. Step 2b fetches `origin/<base>` and validates it: a missing ref stops with a one-line error before any rebase or push. Without `--rebase` render no sync line and perform no additional fetch, rebase, or push before a menu pick except Pre-menu refresh's read-only fetch of a missing base tip for the final menu.
- Optional `--deliver=approve|merge`, parsed in either order with `--rebase [base]` in the flag suffix after positional tokens: read `reference/auto-deliver.md` `## Flag and upfront check` before discovery, fetch, or provisioning. Requires an explicit single PR or explicit multi-PR list (on pi); reject PR-less invocations carrying `--deliver` before discovery, fetch, or provisioning.

## Steps

**Helper prerequisites.** Require `git` and Node `>=24.15.0` on `PATH`. Resolve `SKILL_DIR` to this loaded skill directory and check the relevant scripts there for readability, never in the checkout. On startup failure, name the missing prerequisite and print the exact command to retry. Tell the user to install the required tool or put it on `PATH`, authenticate `gh` if needed, or reinstall `pi-gauntlet` for missing scripts. Do not install tools.

- **Policy bundles:** Treat missing prerequisites for `scripts/trusted-policy.mjs` or `../../bin/gauntlet-rules-walk.mjs` as bundle collection failures. Never substitute checkout policy, dispatch a reviewer or fix-wave writer without its bundle, or push without the required review.
- **Prior delivery:** Use `scripts/prior-delivery.mjs` to `parse` raw dispositions during [scope selection](reference/assessment.md#select-the-scope-contract). Require authenticated `gh` for `verify` on parsed [citations](reference/assessment.md#prior-delivery). On startup failure keep the citation unverified.

Verify (step 3) and Review (step 4) each run as a fresh helper with `cwd` the PR worktree - Verify first, Review after Verify's output file exists (`reference/assessment.md` `## Helpers`). A separate read-only judge handles the stale-spec candidates after Review. Each step reads the sibling(s) its row names and produces exactly one output.

| Step | Read now | Output | Tracker stage |
|---|---|---|---|
| Set routing | `reference/batch.md` | pi-only admission and isolated per-PR assessment, summary, queued menus, and execution for two or more PRs; return through that procedure | - |
| 1 Gather | `verification-brief.md` Section A (reuse the argument-resolution read for one typed PR) | PR digest: metadata, diff, checks, comments, reviewer run states and IDs, worktree discovery | `gather` |
| 2 Provision + configure | `reference/assessment.md` | provisioned worktree; config resolved from the merge-base; ticket fetched; the `scope` block selected (spec rows and `design`, or stated intent) | `provision` |
| 2b Sync (only with `--rebase`) | `reference/sync.md` | the PR worktree on the rebased, pushed head with a refreshed digest, or a `sync` record and the unsynced head, or a rebased, unpushed head (`rebased locally`, `complete`) | `sync` |
| 3 Verify | `verifier-brief.md` Section B | evidence record (CI-first) and one disposition per material claim | `verify` |
| 4 Review | `reviewer-brief.md` Section C | reviewer findings and the internal comment ledger | `review` |
| 4b Stale specs | `reference/stale-specs.md` | stale-spec findings with their exact changes, the not-judged list, or the did-not-finish line | `stale-specs` |
| 5 Integrate + report | `reference/post-selection-loop.md` `### Pre-menu refresh`, then `reference/findings.md`, then `reference/report.md` | AC outcomes, blockers, nits, drafted payloads, the rendered report | `report` |
| 6 Menu | `reference/menus.md` (read `reference/auto-deliver.md` first when `--deliver` is active) | state-selected action, final or post archetype; row 1 is the sole recommendation | `menu` |
| 7 Loop | `reference/post-selection-loop.md` (delivery continues in `reference/fix-wave.md`) | the fixed delivery body until readiness, obstacle or cap; terminal picks and contract decisions through `reference/menus.md`; re-entry until stop or completion of the terminal post set | (re-opens the re-entered stage) |

Re-entry: a fix wave's own push re-enters step 4 through the own-push sequence (`reference/fix-wave-push.md` `## Evidence after push`, then `reference/post-selection-loop.md` `### Re-render`); any other head move re-enters step 3; an unchanged head re-enters step 5 through `reference/post-selection-loop.md` `### Pre-menu refresh`. A loop re-entry never re-runs step 2b; the sync runs once per invocation.

## Progress tracking

After argument resolution (for one typed PR, after the reply carrying the list and the first `gh run list` call), mint the run folder, then initialize its continuation record before progress initialization (`reference/post-selection-loop.md` `### Continuation record`). Use `plan_tracker`, never `phase_tracker`. `init` with the first three stages of the table, four when `--rebase` is present (`gather, provision, sync, verify, ...`); `reference/sync.md` closes `sync` before step 3 starts - `complete` after a push, a `no-op`, or a rebased, unpushed head (`rebased locally`), `skipped` when step 3 runs unsynced, `failed` on a terminal stop. In step 3 `add` one task per claim whose evidence is the head's source and record its verdict: `complete` matched, `failed` contradicted, `skipped` unverifiable-pre-merge. Leave claims `pending` on CI outside the tracker for now; close `verify`. From then on, `add` each later stage (`review`, `report`, `menu`, ...) only when it starts, never ahead of time. When the claim-check-only helper runs after a green watch, `add` one task per pending claim then and record its verdict in the same step. A failed stage or claim stays `failed` while the skill stops at the menu. Without a `plan_tracker` tool, keep a plain checklist; behavior is unchanged.

## Harness notes

On both harnesses use [assessment.md](reference/assessment.md#review-bundle) for every reviewer dispatch. Pass `Trusted policy bundle: <abs path>` with `reviewer-brief.md`. Append `reference/fix-wave-push.md` `## Re-review task` for pre-push wave review and ancestor step-4 review. For entry sync use `reference/sync.md` `## Review before push`'s subject without closure lines.

Every helper is a fresh context with `cwd` the PR worktree; its task ends with the output contract. Except for the read-only judge, name the helper's output path in its task. Every dispatch on either harness gets its own output path from `mktemp "$RUN_DIR/<role>.XXXXXX"`; remove outputs with the run folder through `reference/cleanup.md` `## Teardown`. For Verify and Review on both harnesses, include the entire role brief (safety and inputs included) in the task and append "you own ONLY this section". On pi: `subagent({ agent: <persona>, context: "fresh", async: false, cwd: <worktree> })` with `worker` for Verify, `stale-spec-judge` for step 4b (both harnesses follow `reference/stale-specs.md`), `wave-reviewer` for step-4 review, pre-push wave review, comment-delta review and sync review, `loop-implementer` for file findings, `implementer` for sync conflict-stop and base-merge helpers; `gauntlet_setting({ key: "closureReview" })` supplies the fix-round cap. On Claude Code: the harness's subagent dispatch tool with the duty text as the prompt - Verify: `verifier-brief.md`; all four reviews: `reviewer-brief.md` with the bundle above; file worker: the shared context and Claude Code tail of `reference/fix-wave.md` `## Wave`; sync conflict stop: the task `reference/sync.md` `## Conflict stop` builds; the no-tool accounting fallback is `2 x 5`. A Claude Code helper inherits the session's directory, so its prompt opens with the absolute worktree path and the rule that every command runs as `git -C <worktree> ...` or `(cd <worktree> && ...)`, checks that `git -C <worktree> rev-parse HEAD` equals the head its task names (the assessed head for Verify, step-4 Review, and comment-delta review; the rebased HEAD for sync review; the current wave HEAD for wave helpers) before working, and names the output path except for the read-only judge; the orchestrator awaits the tool result before reading the file. For description recheck on pi, use the fresh worker duty in `verifier-brief.md` Section B with mode `description recheck`; on Claude Code, use `verifier-brief.md` Section B's separate recheck duty as the native helper prompt. Both tasks supply actual body/head, affected claim IDs, existing evidence, and the affected-only disposition/closure contract, never the CI-emitting claim-only contract. A harness with neither facility is unsupported: stop at step 3 and say so - at step 2b, before any sync write, when `--rebase` was passed (`reference/sync.md`).

For pi file-finding row dispatch, use `subagent({ agent: "loop-implementer", context: "fresh", async: false, cwd: <worktree>, output: <per-dispatch output path>, outputMode: "file-only", acceptance: { level: "none", reason: "the parent validates the commit and keeps the ledger" }, task: <row task> })`; add `model: <implModel>` on the escalated attempt only, and build the row task through `reference/fix-wave.md` `### Row dispatch`.

## Wording rules

These bind every rendered report, menu, and external payload (review bodies, replies, commit subjects, tracker comments). Wording rules directly under `# gatekeep-pr` extend them.

- Write for a reader with neither the code nor this run's notes open. Ground each claim in gathered facts; name the behavior and give one concrete example per problem. Explain a needed term in everyday words before using it.
- Write one or two whole sentences per finding: what is wrong, then why it matters. In a posted review body, trail each finding with its file and line in parentheses. Name files, lines and checks only where the reader must open or type them; keep exact supplied failing-test locators with their blocker.
- Omit empty sections. Use ASCII, American English, no hedges on checked facts and no intensifiers.
- Keep explanatory prose free of field names, run ids, commit ids and repair or sync counters outside `show evidence`; translate internal vocabulary and leave records unchanged. Write thread replies as plain sentences.
- Keep output unfenced. Preserve these exceptions verbatim: first-line markers, settlement rows, per-step result lines, typed commands, `[recommended]`, set queue/retirement lines, consent previews, the rejection note's and stuck blocker's required `###` headings, the `Problem <n>` line, the `AC coverage` heading and checkbox rows, and exact commands with substituted values in rows or closing messages. Keep repository-owned cleanup item text unchanged.

| Internal term | Say instead |
|---|---|
| binding pending check | a required check is still running |
| merge_state_status BLOCKED | GitHub won't let this merge yet |
| assessed head | the commit being reviewed |
| durable run record | saved progress |
| PR-named action | the step the PR asks for |
| coverage post | a comment saying which requirements the PR covers |
| withhold | the reason this cannot merge yet |
| terminal pick | your choice |
| post set | the steps you picked |
| disposition | how you classified the check |
| merge blocked, no bypass | GitHub reports the merge as blocked for you |
| bypass eligible | you can use GitHub's admin override |
| conflicting / behind | the branch conflicts with, or is behind, the base branch |
| evidence source ci / local | the checks ran in CI / on this machine |
| cap reached | the repair attempts allowed for this run are used up |
| approach conflict | the PR's design does not fit this repo |
| overruled | you set this problem aside for this run |
| stuck blocker | a problem the repair could not fix |
| nit | a smaller point that does not block merging |
| contradicted claim | the description says one thing and the code does another |
| delivered per spec | <ref> already delivered this requirement |
| partial | this PR covers <share> and leaves the rest to <ref> |
| deferred / deviates / elsewhere | the spec defers it, deliberately differs, or assigns it to another repo |
| pending reviewer placeholder | an automated review is still running |

### Output done-check

Before sending any report, menu or external payload, reread it for internal jargon, raw field/value pairs, labeled-field scaffolding and instructions for the human to run a command the skill can run. Rewrite those lines in plain language, preserve the facts and concrete step commands needed for a choice, and execute selected commands yourself. Treat commands for steps not run as information, never a request to paste them.

## Red flags - STOP

- Merging around an undispositioned failing check or a binding pending check, or a merge-state withhold under `reference/post-selection-loop.md` `### Merge preconditions` - owner: `reference/findings.md` `## Dispositions`.
- A menu rendered under deliver before an exit condition; a menu not rendered from `reference/menus.md`, two recommendations, a recommendation not on row 1 or no show evidence hint - owner: `reference/menus.md`.
- `cleanup` rendered on a non-terminal template, or cleanup steps 3-4 run on non-final stop - owner: `reference/cleanup.md` `## Non-final stop`.
- Approving your own PR - owner: `reference/menus.md` `## final`.
- A menu rendered without the pre-menu refresh - owner: `reference/post-selection-loop.md` `### Pre-menu refresh`.

## Project overrides

Read gate configuration at the PR's merge base, never its head; read tracker display settings from the remote default branch. If `gauntlet.md` exists - checked in order: `.pi/gauntlet.md`, `<repo root>/gauntlet.md`, `<repo root>/doc/gauntlet.md`; first found wins - read it. Skip the read only when the file from the same repository at the same trusted revision is already in context. Apply, without a relevance judgment, these sections of `# shared`: `## issue-tracker`, `## worktrees`, `## verification`, `## cleanup`, `## siblings`, `## deployment`, `## spec-index`. Apply the whole `# gatekeep-pr` block. Apply nothing else from the file: no other block, no text directly under `# shared`, no other section of `# shared`.

Read gate keys in step 2 (`reference/assessment.md`). Select shared cleanup items through the post menu (`reference/menus.md` `## post`) and execute them through `reference/cleanup.md`.

The recognized headings, their readers, and the rules an override cannot change are listed in the [configuration front door](../../README.md#project-specific-overrides); an override extends or replaces the step it names and never lifts this skill's HARD CONSTRAINT or MUST text.
