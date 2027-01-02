# Changelog

## v9.8.0 - 2027-01-02

- Add `/draft-ticket` in pi (`prompts/draft-ticket.md`) and `/gauntlet:draft-ticket` in Claude Code for direct plain-ticket capture into the configured `parked` intake status with default self-assignment, assignee/team overrides, optional `caretaker:shape` labeling, and no shaping or Linear standalone confirmation prompt; update `/skill:shape-ticket` repair and `skills/shape-ticket/scripts/lifecycle-status.mjs` to hold already-parked tickets requiring outside investigation in `parked` without proposing a status change while reporting current status on skipped moves to `ready`, and extend packaging, Claude Code plugin lint/smoke tests, evals, `README.md`, `doc/configuration.md`, `AGENTS.core.md`, and `AGENTS.md`. (#254)

## v9.7.14 - 2027-01-02

- Move package settings under the top-level `gauntlet` namespace in `settings.json` with independent per-file `piGauntlet` fallback before repo-over-preset merging, emit one terminal startup deprecation notice in `phase-tracker` for unmigrated files while removing retired `maxIterations` and `telemetry.dir` warnings, and update CLI tools (`bin/gauntlet-telemetry-seal.mjs`, `bin/gauntlet-performance.mjs`, `bin/gauntlet-spec-index.mjs`), replay helpers, skills, runtime messages, evals, and documentation to canonical `gauntlet.*` keys. (#256)

## v9.7.13 - 2027-01-01

- Consolidate the five ticket lifecycle status roles (`parked`, `ready`, `working`, `delivered`, `final`), their shared `# shared` `## issue-tracker` overrides, `target state` fallback, workflow-stage classification, and destination validation into `skills/shape-ticket/reference/tracker-ladder.md` and `skills/shape-ticket/scripts/lifecycle-status.mjs`, and add native GitHub and Linear issue status reads, gated create/repair/park transitions, and unstarted-vs-active overlap classification to `/skill:shape-ticket` while citing the shared table from `gauntlet`, `check-delivery`, `README.md`, and `doc/configuration.md`. (#255)
- Bump the `pi-cohort` peer dependency floor to `>=8.9.1`.

## v9.7.12 - 2026-12-22

- Fix telemetry cost attribution on finished gauntlet runs and workflow legs: `bin/gauntlet-telemetry-seal.mjs` now extracts ticket references only from the spec path/header, branch name, and first-parent non-merge commit subjects or trailers matching the repo's tracker policy (ignoring backmerges, commit bodies, line ranges, bare domain/model tokens, and foreign cross-repo PR references), and `extensions/lib/telemetry-leg.ts` keeps open `gatekeep-pr` legs isolated from nested `check-delivery` settlements, partitions sequential leg usage without overlap, and parses bare, bulleted, bold/linked, table, and `written=N` prose settlement shapes. (#251)

## v9.7.11 - 2026-12-22

- Align `/skill:check-delivery` menu templates (and bare menu fences in `skills/chase-bug/SKILL.md` and `skills/housekeeping/reference/card.md`) to place `Pick one:` directly above option `1.`, format delivery confirmation reports as bullets omitting no-op entries with one verbatim fenced copy of any offered comment payload validated by the parent before display, and add bare- and merged-menu enforcement to `scripts/gate-contract-lint.mjs` across all `N. rows` gate sections in `doc/gate-contract.md`. (#252)
- Bump the `pi-cohort` peer dependency floor to `>=8.9.0`.

## v9.7.10 - 2026-12-22

- Replace the six bundled Python skill helpers and their tests with three shared Node profiles in `bin/gauntlet-rules-walk.mjs` (`hotfix`, `ticket-audit`, `housekeeping`) and three zero-dependency Node scripts (`skills/gatekeep-pr/scripts/trusted-policy.mjs`, `skills/gatekeep-pr/scripts/prior-delivery.mjs`, `skills/housekeeping/scripts/arch-audit.mjs`), unify gauntlet rule collection in `skills/gauntlet/rules-walk.md`, fold housekeeping base rules into `skills/housekeeping/reference/check.md`, set the repository Node `>=24.15.0` helper override under `# forge-skill` in `.pi/gauntlet.md`, and enforce bundled skill-test exclusion in `scripts/ci.mjs` and `npm pack`. (#249)

## v9.7.9 - 2026-12-21

- `/skill:chase-bug` hotfix dispatches, `/skill:shape-ticket` repository audit scouts, and `/skill:housekeeping` check compilation now collect root and touched-directory `AGENTS.md`, `CLAUDE.md`, and `ARCHITECTURE.md` plus one-hop local links through bundled Python 3.14 adapters (`skills/{chase-bug,shape-ticket,housekeeping}/scripts/rules_walk.py`) backed by the shared rules walker (`extensions/lib/rules-walk.ts` and `bin/gauntlet-rules-walk.mjs`), excluding `review-baseline.md` across all three workflows, blocking `REVIEW.md` before link expansion in hotfix workers, preserving `--rev` merge-base isolation in housekeeping, and updating `agents/loop-implementer.md` to run explicit hotfix prospective-file walks. (#243)

## v9.7.8 - 2026-12-21

- `/skill:housekeeping --architecture <dir> [budget]` adds an opt-in, strictly read-only cross-file architectural debt audit lane before default directory cleanup; `skills/housekeeping/scripts/arch_audit.py` handles rule discovery via the shared rules walker, five-class validation and grouping, and working-tree/ref/index cleanliness checks while offering only Ticket or Ignore cards routed through `/skill:shape-ticket`, leaving plain `/skill:housekeeping <dir>` unchanged and suppressing nested leg telemetry through ticket-only settlement. (#242)
- `/skill:gatekeep-pr` now supplies immutable policy bundles built from trusted base and merge-base revisions to every reviewer mode and fix-wave repair/sync helper on pi and Claude Code (`skills/gatekeep-pr/scripts/trusted_policy.py`), while putting governing repository rules and sound structural boundaries ahead of bad neighboring precedent in `Conventions`. (#240)

## v9.7.7 - 2026-12-21

- Main gauntlet workflows now share one canonical touched-path rules walker (`extensions/lib/rules-walk.ts` and `bin/gauntlet-rules-walk.mjs`) that collects `ARCHITECTURE.md` alongside `AGENTS.md`/`CLAUDE.md` and one-hop local links while excluding `REVIEW.md` and its aliases from shared `Rules:`; recon, planning, implementation, spec council, and verify code review carry role-matched `Rules:` and `REVIEW.md` rubrics, prioritize repository architecture and five language-agnostic structural boundaries over neighboring code idioms, and flag out-of-scope surrounding debt without extending it. (#241)
- Bump the `pi-cohort` peer dependency floor to `>=8.8.0`.

## v9.7.6 - 2026-12-21

- Brainstorming now asks for slice-partition confirmation only when this pull request defers a row or partial share to a later same-ticket pull request; on a final slice covering all remaining work alongside verified landed prior delivery on each repository's live target base branch, it skips confirmation, summarizes credited work in the opening message, and passes `Verified prior delivery:` separately from verbatim `Human input` through spec council members and the applier (with a fallback to the recorded verification when the gather draft is absent). (#244)
- Bump the `pi-cohort` peer dependency floor to `>=8.7.1`.

## v9.7.5 - 2026-12-21

- `gauntlet-performance` replay discovery now excludes live worktree lists (`repos[].roots`) and non-plan slot summaries (`omitted`, `pooledRuns`, `historyModels`) from `approvalDigest`, recovers repository-relative spec paths from the primary Git tree and history when a sibling checkout is removed, and rejects different-origin primary repository replacements with the standard reapproval error so unrelated worktree or telemetry churn no longer aborts Step 2 trial setup or blind-pair preparation while genuine plan-input drift still fails closed. (#238)

## v9.7.4 - 2026-12-18

- Split six near-ceiling instruction files into focused reference siblings so every file in `skills/**/*.md` and `agents/*.md` stays under 40,000 bytes and 450 lines, consolidate duplicated rules into single owners (tracker resolution in `skills/shape-ticket/reference/tracker-ladder.md`, TDD rationalization tables, ticket-disposition syntax in `skills/gauntlet/brainstorm/ticket-acceptance.md`, and child gatekeeper execution in `agents/pr-gatekeeper.md`), remove padded markdown table separators and non-ASCII em-dash/ellipsis glyphs across `skills/` and `agents/`, retarget affected tests and eval targets, and keep all persona frontmatter unchanged. (#235)

## v9.7.3 - 2026-12-17

- `spec-council-member`, `wave-reviewer`, `implementer`, and `loop-implementer` now check root causes over symptom patches, owning-boundary validation, repository fit, and redundant defensive guards without speculative input hunting while preserving frontmatters, output contracts, and engine-local escalation paths; `skills/gauntlet/brainstorm/council.md` defines `<CRITIQUE_PROTECTIONS>` once and expands it into all three council dispatches while keeping solo finalization self-contained and `conformance-reviewer` untouched. (#234)

## v9.7.2 - 2026-12-17

- Gauntlet and `gatekeep-pr` now support splitting one ticket across ordered pull requests with `delivered: <ref>` and `in-scope (partial): <share>; remaining: <ref>` acceptance dispositions across brainstorming, spec council, planning, loop execution, conformance review, ship, stale-spec judging, extension parsers, and PR gating (with structural disposition parsing, prior-delivery ancestry verification on `github.com`, and `check-delivery` withholding while remaining work is open). (#232)

## v9.7.1 - 2026-12-16

- `linear` skill: refresh the CLI snapshot and quick reference against `linearis 2026.8.0` (`issues batch create`/`update`, `issues from-branch`, `issues list` filters and default completed-issue hiding, `issues read` metadata fields, `projects delete`/`unarchive`, and project-scoped milestone lookups).

## v9.7.0 - 2026-12-15

- With telemetry enabled, Gauntlet automatically saves local replay snapshots of pre-council spec drafts and pre-fix review diffs, keeping up to 20 per role per repository. (#222)
- `/skill:gauntlet-performance` lets you compare candidate models for a role in two steps. First, refine and approve the evaluation plan. Then the skill replays the same cases with the baseline and each candidate in separate disposable checkouts. The read-only `replay-judge` persona compares anonymized output pairs and any automated check results. (#222)

## v9.6.4 - 2026-12-15

- `forge-skill` documents `scripts/` for executable helpers in the pi convention table and adds a skill-only authoring rule moving repeatable deterministic mechanics into tested bundled scripts (defaulting new helpers to PEP 723 Python 3.14 via `uv` with isolated Ruff, Pyright, and pytest checks, `--dry-run` on mutating paths, loud failure exits, and `# forge-skill` overrides) while keeping judgment, synthesis, and full-plan human approval gates in prose. (#228)

## v9.6.3 - 2026-12-15

- The phase widget picks up Pi's new theme on the next render without waiting for a phase update. (#224)

## v9.6.2 - 2026-12-14

- `gauntlet-performance` and `/skill:gauntlet-performance` now read the current repository plus available configured `# shared` `## siblings` from the primary checkout without pushing telemetry, merge unpushed local records into the read view, default to records at or above the installed major release (`--since` / `--all-versions` override), pool `by_version` and five-run `council` history across repositories by major release while keeping `by_repo` per repository, add per-role `(model, thinking)` and phase-driver history to text and `--json` outputs, and lead skill replies with active-major role-assignment takeaways. (#220)
- `gatekeep-pr` offers `merge` on otherwise ready `BLOCKED` PRs when you can bypass every active merge gate, even if an advisory ruleset makes GitHub report no admin override. (#223)

## v9.6.1 - 2026-12-14

- The task widget picks up Pi's new theme on the next render without waiting for a task update. (#219)

## v9.6.0 - 2026-12-11

- `gatekeep-pr` now supports opt-in `--deliver=approve` and `--deliver=merge` flags on explicit single-PR runs (pi and Claude Code) and typed multi-PR sets (pi only), rejecting PR-less discovery runs and upfront viewer-authored or unreadable-author approval sets before provisioning. Active runs advance clean or deliverable PRs through ordinary delivery and terminal approval or merge while keeping posts separately selected, and end automation via a one-way latch on any reject recommendation, obstacle, pre-menu question, drift, or guard exit. (#217)

## v9.5.6 - 2026-12-11

- Verify now runs conformance and whole-diff code review together under one closure owner, settles eligible standing-grant `accept` and `rescope` gaps inside verify without pausing at `ship/carried-open`, and verifies repairs and granted edits with bounded delta checks while removing the separate Convergence loop and dead conformance-entry funnel. Reviewer personas calibrate to end-goal delivery (internal helpers are not unauthorized and test-economy findings are Minor), and unavoidable loop human stops list concrete accepted options once. (#218)

## v9.5.5 - 2026-12-10

- Gauntlet and `gatekeep-pr` runs now publish `gauntlet:worktree` events carrying the active checkout path and live branch on Pi's shared event bus whenever a top-level, primary-checkout session binds, switches, or releases a linked worktree, emitting the primary checkout and its live branch on release. (#215)
- Raise the required `pi-cohort` peer dependency floor to `8.7.0`.

## v9.5.4 - 2026-12-10

- Plan validation now focuses on wave structure, file ownership, tests, verification headers, placeholders, open questions, legs, and ledgers while exempting verbatim spec literals. Waves mode runs directly in the main session with bounded inline fixes, in-place worker repairs, and one shared amendment path, while loop mode keeps the parent-write warning and its existing behavior unchanged. (#214)

## v9.5.3 - 2026-12-07

- The loop driver uses one shipped command to judge home and companion returns. Repairs quote the command's reason; a missing home verdict stops the loop without charging a failed attempt. (#210)

## v9.5.2 - 2026-12-07

- Before adding code or test helpers, implementation workers check whether the change needs them, search the worktree, then check the standard library and installed dependencies. For docs, they link the passage that owns the topic instead of copying it. (#211)

## v9.5.1 - 2026-12-06

- A delivery pick keeps requirements in force while independent repairs ship. At the end the gate shows any proposed requirement change beside the original; another delivery pick does not accept it.

- Delivery continues past a repair or sync limit when a problem closed since that limit was set. Without a closure, picking `deliver` at the limit adds attempts only to the exhausted budget.

- After a delivery pick, the PR gate keeps watching a running required check or automated review instead of asking for another pick when the watch window ends.

## v9.5.0 - 2026-12-05

- Design lookup now searches spec and documentation bodies for names from the request and the first code read. The draft summarizes relevant decisions and lists matching sections left unread under the configurable passage limit. The index no longer accepts `--query`; use `--phrase` for ranked matches, add `--read` for paged passages, or use `--read --unread` for all unread rows. (#196)

## v9.4.2 - 2026-12-04

- The PR gate reports earlier specs whose design the diff makes false and specs the PR marks wholly replaced but leaves in the tree. Selecting the displayed fix marks the affected sections or deletes a wholly replaced spec by default. (#199)

## v9.4.1 - 2026-12-04

- After a repair, the final code review gets the previous Convergence report and only the diff since that review, rather than starting over at the first audit.

- A description sentence the code contradicts is a nit when the PR has a spec at its head or a fetched ticket. The gate previews the correction but leaves it out of plain `deliver`.
- A human comment or submitted review can establish a failing input once the code confirms the defect. When only a bot mentions that input, the gate drafts a reply without opening a blocker.
- Repair reviews close a finding when its named input works again. New findings block only when the reviewer cites a behavior or requirement the repair broke. The PR gate shows other new findings under `show evidence` without dispatching a fix, even under `deliver with nits`.
- Reviewers report defects on unsourced inputs as Minor. Blocking behavior findings now name the failing input and its source; a hostile value needs an entry point where someone other than the operator supplies it.

## v9.4.0 - 2026-12-04

- Verify now marks earlier specs that the finished change makes stale; brainstorming records named predecessors but leaves them untouched. The judge checks named specs first, then phrase matches, up to 20 candidates by default. Projects that override the banner syntax must supply its literal prefix and the regular expression for a fully superseded mark. (#197)

## v9.3.6 - 2026-12-04

- Offer fast-forward below merge when the viewer can push to the base branch and the checked PR head contains its tip. An eligible author's ready-but-behind PR gets a rebase choice instead. Neither choice replaces the recommended action. Delivery rebases your own eligible PR onto the base by default; type `no rebase` to decline for that run. (#194)

## v9.3.5 - 2026-12-03

- Stopping `gatekeep-pr` before merge on the initial, assess-terminal, obstacle, contract-exception, or reject menu, after a sync terminal stop or failed Verify or Review helper, or on a recovered `CONFLICTING` set member discards unpushed commits and tracked edits. Even after a switch from deliver to assess, the stop removes an eligible worktree and deletes the PR's local branch unless another checkout holds it.
- Require pi-cohort 8.6.1 or newer.

## v9.3.4 - 2026-12-03

- Housekeeping offers selected specs older than 90 days on a separate Delete-or-Keep card when no tracked file outside the spec and plan folders names them. Set `- spec age: 120` in `# housekeeping` to change the threshold, or `- spec age: off` to disable the age check. (#198)

## v9.3.3 - 2026-12-03

- Gatekeep pushes reviewed fixes as one commit, keeping a base merge separate and combining only the fixes on each side. (#200)

## v9.3.2 - 2026-12-03

- Wave repairs, finish and draft-PR cleanup, `gatekeep-pr`, hotfixes, and housekeeping share one worktree removal procedure. Built-in removal runs the configured teardown hook; an explicit removal command runs instead, without a hook or fallback. Cleanup checks that both the checkout and its Git registration are gone, so even when a removal command exits nonzero, `gatekeep-pr` warns and proceeds to its branch checks if the worktree is gone. (#191)

## v9.3.1 - 2026-12-02

- Run waiting conformance repairs in consecutive waves before checking their combined changes, or audit when the cap is spent. The re-audit closes a gap when the repair does what the previous report asked. It recommends fixes for incomplete repairs and regressions, not for shortfalls it first noticed in unchanged work. (#189)
- Require pi-cohort 8.6.0 or newer.

## v9.3.0 - 2026-11-30

- `check-delivery` records delivery on the first pass with approval. The second pass verifies delivery again, checks Integration entries and any configured production environment, and offers a separate approval to post a closing comment and move an eligible ticket to its final status. (#173)

## v9.2.0 - 2026-11-29

- Assign unassigned tickets and set their working status when a run starts. After merge, the PR gate and ship's squash option offer a delivery check; approving its evidence moves the ticket to `In review` on GitHub or `Ready` on Linear by default. Run-written references keep the ticket open for acceptance. (#186)

## v9.1.4 - 2026-11-28

- Test with a small stand-in when the named input is missing but the repository shows its format, instead of stopping or dropping the work. The ship menu and affected pull request say what stood in and what the run has not proven on the intended input. (#170)

- Show what the run chose and why above the ship options, including spec corrections in the same list. (#170)

- Ask whether to name an unapproved paid or outside-repository action in the spec or cut the affected row, even with permission to amend. (#170)

- Name the blocker and the input needed when implementation or verification stalls, instead of offering a menu. (#170)

- Keep repairing past an attempt allowance or review cap while the failure changes or the review converges. A repeated failure at the limit still stops. (#170)

- Take recommended choices inside the approved spec without asking, and record each choice and its reason in the worker or wave commit. (#170)

- Resume recoverable wave interruptions and return rows reopened by approved amendments to implementation without a second question. (#170)

## v9.1.3 - 2026-11-27

- Gatekeep recommends preserving the requirement when a change would drop the intended outcome, even if the ticket asks for the change. Otherwise, the ticket decides, or if it is absent or silent, the PR's goal determines whether the change is necessary. When that judgment backs the code, the first report lists "the spec was not updated" as a smaller point instead of blocking merge on the mismatch.

## v9.1.2 - 2026-11-27

- The loop task list updates automatically at dispatch and human stops, including after resume. Waves tasks start on dispatch, and starting verify completes implement when every task is complete or skipped. (#178)

## v9.1.1 - 2026-11-27

- Load `ship/pr-branch-push.md` only for PR rework and `implement/loop/human-stop.md` only at a stop or ledger amendment. Read `implement/waves/chain-recovery.md` on a chain failure, missing result or recovery, and `implement/waves/escalation.md` at escalation, a ladder decision, a hard stop or rebuild. Fold `driver-holds.md` and `empty-child-stagnation.md` into the loop driver and `prerequisites.md` into the waves driver (#155)

## v9.1.0 - 2026-11-26

- Breaking for specs and overrides: remove the `venue:` disposition and rename the ticket's `Post-deployment housekeeping` section to `Integration`. Use `Integration` for checks that need a deployed environment. (#172)
- Require pi-cohort 8.5.2 or newer.

## v9.0.0 - 2026-11-25

### Upgrade from 8.x

- Finish an interrupted run before upgrading, or finish it on the previous major. Version 9 cannot resume a version 8 run. (#174)
- New run records use the `gauntlet` key. The performance report, spec search index and shipped-spec guard omit earlier records until you run `gauntlet-telemetry-seal --migrate-records` once per repo. The migration moves records from `brainstorming` to `gauntlet` without changing their contents. (#174)
- At wave review and after a conformance fix, the orchestrating agent checks each reviewer finding against the diff before acting, makes no edit for a disproved finding, and keeps independently failing verification commands as repair items; only when a per-wave `FIX_FIRST` has a green test gate and all its findings are disproved does the agent record the verdict as disputed and stop without committing. (#174)
- The loop engine reads its verification command only from `- verification command:` under `# shared` > `## verification` and otherwise discovers the project's test entrypoint, so moving a backticked command into `# gauntlet` > `## verify` does not configure the loop. (#174)

Start a new run with `/skill:gauntlet`. The retired step commands have no aliases: during a run, follow the phase tracker's file pointer rather than typing the next command. The last column shows where to move run instructions from a project's old `## <skill-name>` headings.

| Version 8 command | Version 9 command or instruction file | New home for run instructions |
|---|---|---|
| `/skill:brainstorming` | `/skill:gauntlet` | `# gauntlet` > `## brainstorm` |
| `/skill:roasting-the-spec` | `skills/gauntlet/brainstorm/council.md` | `# gauntlet` > `## brainstorm` |
| `/skill:writing-plans` | `skills/gauntlet/plan/plan.md` | `# gauntlet` > `## plan` |
| `/skill:subagent-driven-development` | `skills/gauntlet/implement/waves/waves.md` | `# gauntlet` > `## implement` |
| `/skill:loop-implementation` | `skills/gauntlet/implement/loop/loop.md` | `# gauntlet` > `## implement` |
| `/skill:test-driven-development` | `skills/gauntlet/implement/tdd.md` | `# gauntlet` > `## implement` |
| `/skill:dispatching-parallel-agents` | `skills/gauntlet/implement/waves/parallel-agents.md` | `# gauntlet` > `## implement` |
| `/skill:verification-before-completion` | `skills/gauntlet/verify/verify.md` | `# gauntlet` > `## verify` |
| `/skill:finishing-a-development-branch` | `skills/gauntlet/ship/ship.md` | `# gauntlet` > `## ship` |
| `/skill:requesting-code-review` | `skills/gauntlet/requesting-review.md` | Directly under `# gauntlet` |
| `/skill:receiving-code-review` | `skills/gauntlet/receiving-review.md` | Directly under `# gauntlet` |
| `/skill:using-git-worktrees` | `skills/gauntlet/worktrees.md` | Directly under `# gauntlet`; move the worktree settings as shown below |

**Gate and question IDs.** Update drivers to match the new IDs. The questions, gate order and reply formats have not changed.

| Version 8 ID | Version 9 ID |
|---|---|
| `brainstorming/understand-the-idea` | `brainstorm/understand-the-idea` |
| `brainstorming/present-the-design` | `brainstorm/present-the-design` |
| `brainstorming/cut-question` | `brainstorm/cut-question` |
| `brainstorming/relatedness-before-provisioning` | `brainstorm/relatedness-before-provisioning` |
| `brainstorming/user-review-gate` | `brainstorm/user-review-gate` |
| `brainstorming/human-batch` | `brainstorm/human-batch` |
| `writing-plans/step-6-baseline-failure` | `plan/step-6-baseline-failure` |
| `writing-plans/step-6-baseline-dirty` | `plan/step-6-baseline-dirty` |
| `writing-plans/step-6-contract-questions` | `plan/step-6-contract-questions` |
| `subagent-driven-development/stop-note` | `implement/stop-note` |
| `loop-implementation/human-stop` | `implement/human-stop` |
| `loop-implementation/discard-authorization` | `implement/discard-authorization` |
| `verification-before-completion/step-6` | `verify/step-6` |
| `finishing-a-development-branch/step-4` | `ship/step-4` |
| `finishing-a-development-branch/carried-open` | `ship/carried-open` |
| `finishing-a-development-branch/pr-subject-row-1` | `ship/pr-subject-row-1` |
| `finishing-a-development-branch/option-5` | `ship/option-5` |
| `using-git-worktrees/step-3` | `gauntlet/step-3` |
| `using-git-worktrees/detached-head` | `gauntlet/detached-head` |

**Project overrides.** Rename the file in place, then move its settings into the blocks below. The search order is still `.pi/`, the repo root, then `doc/`. Only the first file found is read. A block's direct text goes before its first `##` section.

| Version 8 file or heading | Version 9 file or destination |
|---|---|
| `gauntlet-overrides.md` | `gauntlet.md` |
| `## Issue tracker` | `# shared` > `## issue-tracker` |
| `## using-git-worktrees` | `# shared` > `## worktrees` for `home`, `create` and `destroy`; run-only prose directly under `# gauntlet` |
| `## PR gate` | `# shared` > `## verification` for `verification command` and `requires credentials`; all other keys and text directly under `# gatekeep-pr` |
| `## verification-before-completion` | `# gauntlet` > `## verify` for run-only instructions; `# shared` > `## verification` for checks also used by `gatekeep-pr`, `chase-bug` or `housekeeping` |
| `## cleanup` | `# shared` > `## cleanup` |
| `## shape-ticket` | `# shared` > `## siblings` for `sibling` lines; other text directly under `# shape-ticket` |
| `## Deployment` | `# shared` > `## deployment` |
| `## Spec index` | `# shared` > `## spec-index` |
| `## Happy path` | `# gauntlet` > `## happy-path` |
| `## documentation` | `# gauntlet` > `## documentation` |
| `## Capabilities` | `# shape-ticket` > `## capabilities` |
| `## Ticket wording` | `# shape-ticket` > `## wording` |
| `## Response channels` | `# chase-bug` > `## response-channels` |
| `## Delivery` | `# check-delivery` > `## delivery` |
| `## housekeeping` | Directly under `# housekeeping` |
| `## <skill-name>` | Directly under `# <skill-name>` for a retained skill; for the entry and retired steps, use the command table above |
| `## conventions` | No longer read. Put repo-wide rules in the repo's agent instructions. |
| `## comms style` | No longer read. Put rules for one skill directly under its block; put run-wide rules directly under `# gauntlet`. |

## v8.8.7 - 2026-11-22

- Retry a missed hotfix seed with the reason in the next worker's hint, without spending a row attempt. After two consecutive malformed row returns, give the next allowed attempt the latest reason instead of stopping early. Once the row first passes, gate, conformance and review repairs get a fresh allowance (four by default), even when the implementation needed its last attempt.
- Require pi-cohort 8.5.1 or newer.

## v8.8.6 - 2026-11-20

- Moved the acceptance-criteria class table to `skills/shape-ticket/reference/ac-classes.md`. Brainstorming reads that file instead of shape-ticket's main file. (#154)

## v8.8.5 - 2026-11-20

- Require pi-cohort 8.5.0 or newer.
- Resume implementation when the main session moves a tracked task and stops on an unmarked progress summary. A marked stop or a reply without new task movement stays stopped.

## v8.8.4 - 2026-11-19

- Require pi-cohort 8.4.3 or newer.
- Show the linked PR list in the gatekeeper's reply with a bold heading. For one typed PR, show it before reading CI, the diff or comments. If no earlier reply in view shows the list, include it before the first checkout command.
- With no PR number, discover only other authors' open PRs awaiting your review or your team's review. Type a number to gate your own PR.
- Include discovered PRs with changes requested when every outstanding requester was asked again or the last commit came after the latest change request.

## v8.8.3 - 2026-11-18

- Rank each measured run's skill and reference files by bytes of text returned across main-session reads, including nested and ranged reads. The performance report distinguishes partial coverage from measured zero, omits file data for older records, and recommends tuning only when comparable complete runs show recurring, material read volume for the same pi-gauntlet file. (#157)

## v8.8.2 - 2026-11-18

- Require pi-cohort 8.4.2 or newer.
- Show a linked list of the open PRs `/skill:gatekeep-pr` discovers before gating begins. Include requests to your teams and name the matching team alongside the PR's size, ticket and a short description. Typing one or more PR numbers shows the same list in input order. The list needs no reply. Each report names your teams asked to review, including when you are also the author or a requested reviewer.

## v8.8.1 - 2026-11-18

- **Breaking:** `/skill:gauntlet-resume` and `/skill:gauntlet-handoff` accept only the brief and ledger formats the current release writes. A ledger with a `cap:` line, or without `allowance:` or `returned:`, stops with `unsupported ledger format` instead of converting; finish the run on the pi-gauntlet release that wrote the ledger (pi-gauntlet 8.7.1 still converts older ledgers). Resume rules are split by route: a single-repo loop resume reads at most 42,000 bytes of resume rules, a task-plan resume 37,000 and a handoff 17,000; multi-repo rules load only for a brief with a `legs:` block and plan repair only after a `plan_check` failure. (#158)

## v8.8.0 - 2026-11-17

- Execute reject's frozen-note review, permission-checked PR close and cleanup as separately selectable steps, with failure-safe settlement and parent-owned batch queueing. Let the developer overrule eligible problems for this run and explain unrepaired blockers in three short sections; dispatch approach remedies on both harnesses and retain their closure IDs across head moves. (#160)

- Withdraw reject before a work pick runs and keep it absent after failures and later menus. Back from the rejection preview also withdraws it without posting or closing; repair-push reviews check carried blockers for resolution without judging the whole approach again. (#160)
- Offer reject on the first initial or obstacle menu for open approach blockers, after deliver and assess. Recommend it for evidence-backed rejection grounds with one sentence naming the conflict; needless machinery alone keeps the ordinary recommendation, and the pick writes nothing. (#160)
- Preview a rejection note after the first report's approach problems, with three headed sections under 180 words explaining the mechanisms, conflicts and replacement remedies. Save and hash the checked text once so later previews and posting use the same bytes. (#160)
- Check the PR's main mechanism against six evidence-backed approach grounds before gate work. Explain valid conflicts in the first report with base-file evidence or a concrete smaller alternative; keep local repairs as ordinary findings and honor base-branch review-rubric downgrades. (#160)

## v8.7.3 - 2026-11-17

- Keep stage scratch in each checkout's Git metadata and PR gate records, helpers and logs together in distinct common-dir run folders. Temp-path lint checks every stage and the loop worker. Teardown validates ownership, moves kept drafts out before deleting its exact folder, and preserves sibling runs and records outside run folders. Multi-PR retirement removes each child independently and keeps the parent when a child remains. (#161)

## v8.7.2 - 2026-11-17

### Changed

- Keep writing-plans' main-session instructions to the planning flow, pass four paths to the plan-writer, and load recovery questions only when needed. The child reads the complete plan-authoring contract before writing or repairing the plan, without a skill-file path. (#153)
- pi-cohort peer floor raised to 8.4.0.

## v8.7.1 - 2026-11-16

- Exclude workflow-stage proofs, operator steps and commit message text from implementation requirements in the conformance audit and plan; keep operator steps in the spec with their real actor and timing. Pull-request text and pipeline results that files produce as the change's behavior remain requirements. For a flow upgraded mid-audit, an old excluded gap's `Gn` task can stay `in_progress` and block verify completion even after a `CONFORMS` re-audit. The person running the flow directs manual recovery using existing operations: confirm that the old gap's origin quote asks only for a workflow-stage proof (a delivery-stage observable, not a behavior of the change), an operator step (a step a person performs that no file delivers, at any timing, or a production-only observation), or commit message text; mark only that `Gn` task `complete`; remove its carried-open entry from `## Closure / conformance` if one was recorded; retry verify completion. A `Gn` omitted by the re-audit for any other reason stays `in_progress`. (#151)
- pi-cohort peer floor raised to 8.2.0.

## v8.7.0 - 2026-11-15

- Commit subjects, squash subjects and PR titles use one plain imperative sentence without a label prefix, with an explanatory commit body. Loop attribution uses the ledger's `returned:` header or an outside-ledger return file; repair counters and window resets use ledger decisions. Resume converts legacy attribution once before using the ledger protocol.

## v8.6.0 - 2026-11-15

- Replace the spec approval gate with four rows: `1` plan engine, `2` loop engine, `3` council explanation, and `4` draft-PR handoff. Mark exactly one row `[recommended]`: context reading above 25% recommends row `4` when available; otherwise zero acceptance rows or a bundled row recommends row `1`, and the default is row `2`. Bare `approve` takes the recommended row. The loop engine is no longer labeled experimental.
- Plain `1` or `2` now grants automatic application of later amendments within the original problem statement; add `--amends-stop` to require human approval instead. Redraws still stop for approval. Use `--fund-rounds=N` on row `1` to fund up to N extra fix rounds per task after its escalated round on the plan engine and `--allowance=N` on row `2` for the loop run allowance.
- Breaking reply grammar: old `2` changes from plan-with-grant to loop-with-grant, old `4` changes from loop-without-grant to draft-PR handoff, and old `5` and `6` leave the valid range. Gate suffixes `; fund N fix rounds` and `; allowance N` are replaced by `--fund-rounds=N` and `--allowance=N`, with no aliases for the old digits or suffixes.
- Add a model-visible `Context: <p>% of window` line to `phase_tracker` status (`Context: unknown` when unavailable), without adding it to the TUI.

## v8.5.1 - 2026-11-13

- Housekeeping excludes spec and plan folders from content checks, keeps specs outside the file budget, and checks specs-only selections instead of ending empty. Fully superseded specs get a Delete-or-Keep card in every run, without a Ticket pick or hotfix-bounds gate; outside references recommend Keep. With no argument, checkout changes select uncommitted files and disclose commits ahead of the unfetched local ref; a clean checkout selects unpushed changes after fetching, with stops for divergent history, remote containment and squash receipts.
- pi-cohort peer floor raised to 8.1.0.

## v8.5.0 - 2026-11-13

- Add human-only `housekeeping` on pi and Claude Code: check a directory, uncommitted files, or a PR against repo rules, then choose fixes, directory-only tickets, or ignored classes before any work runs. Directory fixes open one PR per class, uncommitted fixes stay in place, and PR fixes are pushed to the existing branch. Extend checks through `## housekeeping` in the overrides file.

## v8.4.11 - 2026-11-12

- Loop interrupted returns recover unconditionally as one failed attempt under either approval option: job identity checks fence signals, not reset or repair. Pending companion and resumed returns share the same recovery; only a dirty tree with no pending dispatch asks for discard. Git recovery failures consume the existing allowance rather than opening a new stop.
- Spec approval authorizes every named paid or external action for the whole flow without count-based stops or spend accounting. Workers reuse action output for local rechecks; missing prerequisites and unnamed actions still report `unreachable:`. Option 5 also continues rows reopened during verify within their remaining allowance, without a second authorization; option 4 keeps its authorize-or-stop ask.
- pi-cohort peer floor raised to 8.0.0.

## v8.4.10 - 2026-11-12

- Draft-PR handoff cleanup checks live remote equality before removing owned trees and conditionally deleting local branches at the pinned commit. Guarded wrappers can delete branches; host-owned, mismatched and failed cleanups report the state read back.
- Coordinated brainstorms record portable script/native creation and destruction commands without inventing a `home:` path. Keyed and built-in creators retain `home:`, pre-existing host-owned trees retain ownership, and companion lookup uses the recorded branch with checkout identity validation.
- pi-cohort peer floor raised to 7.7.5.

## v8.4.9 - 2026-11-11

- Gatekeep-pr uses action, final and post menus with the judged recommendation on row 1. Its plain-language report describes the change and scope, explains standing and problems, then recommends a choice; detailed evidence stays behind `show evidence`.
- Gatekeep-pr preserves the freshness read for replies on approved, open PRs; a moved head skips the reply and retains its body. Set cleanup sharing checks unresolved `<issue>`, `<pr>` and `<merge-sha>` tokens, so an issue-only command remains PR-specific.
- Gatekeep-pr set mode retires each merged PR after one post-menu pick and collects its unrun steps in the parent's closing message. A shared cleanup item is recommended only on the last merged PR and runs at most once, even when selected earlier.
- Gatekeep-pr offers merger actions named in the PR or spec as post steps only when merge-base documentation supplies one command. Missing, ambiguous or incomplete commands stay open with their source sentences; PR command text is never executed as authority.
- Gatekeep-pr asks only once for an invalid post selection. A repeated invalid pick leaves the saved menu waiting without another question or any action.
- Gatekeep-pr collects terminal follow-ups in one post menu. The recommended combination names its member rows; replies, coverage, cleanup and individual overrides remain separately selectable, and the run ends after the picked steps finish.
- pi-cohort peer floor raised to 7.7.4.

## v8.4.8 - 2026-11-11

- Brainstorming opens with Today, The change, and What I checked in everyday words, followed by one question. Sources stay in the draft; the opening span is capped at 220 words except corrected or unchecked claims and intact quoted ticket rows.

## v8.4.7 - 2026-11-11

### Fixed
- Plan tasks can declare `- Delete:` entries as literal write ownership without an existence requirement; unrecognized Files lines produce `files-block` findings, and rebuild restores Delete paths from the wave base. (#140)

## v8.4.6 - 2026-11-08

- Require pi-cohort >=7.7.0 for model-only `subagent` registrations; remove the now-unreachable scripted-dispatch guard and nested-result exclusion. The codemode guide documents direct-only dispatch under both `on` and `only` and clarifies that skill examples illustrate direct tool calls, not scripts to execute. (#135)

## v8.4.5 - 2026-11-08

- Guard, ship-verification, and post-ship spec warnings preserve tool `structuredContent`; nested-call warnings reach the parent codemode result once without changing the child's value or re-arming warn-once guards. (#133)

## v8.4.4 - 2026-11-08

- Block scripted `subagent` dispatches in every entered gauntlet phase and exclude nested results from closure latch, fix-round counter, and cadence updates. Use direct tool calls instead; disable with `closureReview.enforce: false`. The configuration guide documents codemode `on` support with direct-only dispatch, why `only` is unsupported in an entered flow, and how to read literal skill dispatch examples (#132, #134).
- Dev dependencies move to current: `@anthropic-ai/claude-code` 2.1.319 (the Claude Code loading smoke runs against it) and `typebox` ^1.4.6 (the pi 1.5.0 host serves 1.3.27 at runtime; both validate the extension schemas identically).

## v8.4.3 - 2026-11-08

- Telemetry publishes and reads `refs/telemetry/records` outside branch namespaces. The migration guide orders machine upgrades, repeatable record carry with `--migrate-branch`, verified remote retirement with `--retire-branch`, local cleanup and removal of the old CI exclusion. (#130)

## v8.4.2 - 2026-11-07

### Fixed

- `gatekeep-pr`: a viewer GitHub reports as a ruleset bypass actor can merge a `BLOCKED` PR on the ordinary `merge` row, with CI evidence and every other merge precondition still binding. False or unreadable eligibility fails closed; live non-admin bypass behavior remains unverified.

## v8.4.1 - 2026-11-07

- Make `phase_tracker`, `plan_check`, and `plan_tracker` model-only so codemode scripts cannot make updates that disappear on session reconstruction; requires pi >= 1.5.0.

## v8.4.0 - 2026-11-07

- Telemetry publishes run and per-session skill records on the orphan `gauntlet/telemetry` branch, outside product commits. `telemetry.remote` replaces `telemetry.dir`; readers refresh the branch and cost digests allocate ticket and PR rounds, including unattributed shares. Finish and resume use branch records and full-checkout verification proofs. (#124)

## v8.3.0 - 2026-11-06

- Loop execution uses the ledger allowance for interrupted child and seed recovery, exit-verification repairs and grant-funded conformance rounds. Recovery requires checkout ownership and confirmed job exit; stagnation supplies a row-local hint rather than stopping early. Unreachable target failures become audited scope cuts under amend permission, while exhausted named-action bounds still stop. Loop workers bound blocking calls and track longer jobs in isolated POSIX sessions; design approval authorizes named paid or external actions only within their flow-wide bounds. The Unreleased changes remove this recovery proof and these named-action bounds.

## v8.2.1 - 2026-11-06

- Shape-ticket's AC integrity gate drops workflow-stage proof after splitting bundled observations, retains retired proof in the Reporter note, and routes an emptied AC list to recovery or park.

## v8.2.0 - 2026-11-05

- Check-delivery accepts explicit ticket sets in pi: fresh `delivery-checker` children verify in parallel after one parent fetch, then the parent gates and writes each ticket in turn. Single-ref behavior stays in-session. Per-ticket consent replaces the single-ticket refusal in Item 3 of the check-delivery consumer-feedback spec.

## v8.1.9 - 2026-11-04

- chase-bug's verdict gate, reporter draft, and terminal summary render as short sections: optional Context, What is broken, Why it is broken, then How to fix it or What happens next. The PM-readable register and report caps live in `skills/chase-bug/reference/verdict-report.md`; the action menu is unchanged.

## v8.1.8 - 2026-11-04

- Gatekeep-pr's pi fix wave dispatches file findings through `loop-implementer` companion rows and admits their result commits with selective evidence. Row allowances, consecutive validation misses, and one-shot model escalation bound retries within the wave cap; the verify-session dispatch and fix-round guards also cover `loop-implementer`. Both harnesses share worktree and scope context; Claude Code keeps drafted-payload helpers, and sync helpers remain on `implementer`.

- `eval/run.mjs --root <path>` runs a target that lives in another checkout (`<path>/eval/<target>/`, skill files and merge-base resolved there), and `runTarget` reads the judge prompt from the runner's own `eval/judge.md` (`judgePath` parameter) instead of `<root>/eval/judge.md`. Lets a sibling repo such as pi-quiver keep its eval targets in its own tree while reusing this harness.

## v8.1.7 - 2026-11-02

- The loop engine escalates a row to `escalationLoop.implModel` once its attempts reach `min(loopEngine.escalateAfter, effective allowance - 1)` instead of only on the last allowed attempt; `piGauntlet.loopEngine.escalateAfter` defaults to 3 (floor 1, non-integer values warn and fall back), so the default configuration still escalates attempt 4 while an allowance of 10 runs attempt 4 on `implModel` and attempts 5-10 on the worker. The threshold is held in driver memory from Entry or restore and never written to the ledger. `loop-implementer` reads its target row's `## Decisions` lines oldest first and honors failed-line guidance, with the dispatch payload unchanged. (#119)

## v8.1.6 - 2026-11-01

### Changed

- **Loop returns close related rows and seed incrementally** (#110) - an ordinary worker can close same-leg open rows alongside its target, with evidence and a decision line for each; extras consume no attempts. Seed can leave unreached rows without evidence, and one seed validation miss gets a repair-and-retry before the human stop. A validated partial seed continues without re-seeding.

## v8.1.5 - 2026-11-01

- `chase-bug` hotfix uses `loop-implementer` with a one-row ledger and a shared repair budget, escalating the last allowed attempt. Mandatory conformance and code review must pass on the final tested commit before landing; failed audits no longer continue to ship.

## v8.1.4 - 2026-11-01

- Ledger task labels compact criterion descriptions to at most 80 characters at a word boundary with `...` when shortened, preserving attempts prefixes, repository owners and short criteria.

## v8.1.3 - 2026-11-01

- The loop engine runs on one per-row budget: a fresh ledger carries `allowance: <maxIterationsPerRow>` (default 4) in place of `cap:`, a `4; allowance N` or `5; allowance N` approval reply overrides the setting, and each `retry <n> | <hint>` decision adds one attempt to that row. The driver drops funded rounds, `cap +N`, the total-iteration cap and amend-gated escalation; a row's last allowed attempt runs once on `escalationLoop.implModel` under option 4 and option 5 alike, and exit-verification failure gets one escalated repair per flow. Human stops offer only `retry <n> | <hint>` and `rows +N` and print each open row as `<attempts> of <allowance>`; the task tracker labels rows `<attempts>/<allowance>: <criterion text>` while task names stay `row N`. A legacy `cap:` ledger migrates on resume through a parent `loop: migrate allowance` commit. (#108)

## v8.1.2 - 2026-11-01

- `gatekeep-pr` selects the viewer's newest submitted, non-dismissed review and, when its commit is an ancestor of the assessed head, sends the reviewer its posted items and only the intervening code delta. The report counts addressed items; contract checks still judge the whole head. Assess pins its review to the assessed commit and checks the response; own-PR comment reviews supply the same bounded baseline.

## v8.1.1 - 2026-11-01

- Loop verification and finish run the deduplicated gate set of recorded row checks in their owning checkouts; CI on push owns the full suite. Gate output stays in session logs, repair children receive log paths, and the driver reads only a 20-line tail at the verify-step-1 human stop. Workers record selective commands with TDD and test-economy rules; ledgers without `checks:` stop instead of falling back to a full run. Loop PR summaries identify scoped verification; unmatched gate commands can leave `verification_runs` at zero and trigger the expected ship advisory without authorizing a full local run. (#109)

## v8.1.0 - 2026-11-01

- Both implement engines use the task tracker. Loop derives its view from the ledger with `plan_tracker refresh`, including in-flight rows, baseline skips and preserved conformance tasks; handoff and resume restore that view. Implement completes when every ledger row is closed, and verify step 1 runs the ledger's gate once per leg. Re-bounded rows during verify require an authorized ledger return, not a tracker-only close. (#106)
- Telemetry counts name-based task reopens and parent verification-command matcher hits from implement start through seal. The performance digest adds `disp/task` (implement dispatch-result events / non-skipped tasks, `n/a` for missing or incomplete data) and `coord` (non-empty sealed companion deliveries). (#106)

## v8.0.2 - 2026-10-31

- **Implementer identity and guard exception.** Structured returns copy the dispatched `anchor` or `anchors` so failed tasks remain identifiable. Explicit `completionGuard: false` preserves edit-less `NEEDS_CONTEXT` and `BLOCKED` returns; isolated waves reject edit-less `DONE` through their patch requirement, while in-place and non-wave callers retain gate/review coverage.
- **Artifact-first failed-chain recovery.** Recover missing structured results from identity-matched `output.json` captures before diagnosis, retaining accepted siblings. The fallback carrier names `agent: "delegate"` and `Do not edit any file.` so it is addressable and stays read-only. Missing or empty initial patches count as failed attempts; nonempty apply failures still hard-stop.
- **Committed amendment originals and plan handoff.** Commit the plan after the parent check passes and before tracker initialization, and commit dirty plan/spec originals before the first wave. Amend-apply reads both originals from git HEAD instead of copying inventory into its report, preserving semantic comparisons after partial attempts. Failed baseline reads write nothing and stop without retry; prior reports carry findings only.
- **PR-source critique direction.** Council and worker critiques flag requirements justified by a PR title or body: the approved input or agreed design produces the PR, not the reverse. Re-source the clause or ask for a Design scope decision before cutting it; PR provenance mentions and design-sourced rework remain exempt.

## v8.0.1 - 2026-10-31

- Single-repo loops omit coordinated instructions; coordinated entry and resume load the extracted reference before admission. (#107)

## v8.0.0 - 2026-10-31

- Replace `spec-reviewer` and `code-reviewer` with `wave-reviewer`: one integrated spec/code review per wave, bounded direct report reads and repairs on the current tree. Move model/thinking pins from both removed `subagents.agentOverrides` entries to `wave-reviewer` and remove the old keys. No pi-cohort dispatch-shape change; sibling docs need no update or paired release.
- Keep implement-phase amendments local: reopen completed tasks only for semantic work changes, retain historical command evidence, run scoped new or invalid evidence on identified trees, and preserve staged repairs. Parent stamping, integrated gates and final verification stay mandatory.

## v7.43.1 - 2026-10-30

### Fixed

- Require `Do not edit any file.` in read-only `Amend-prepare:` task text so pi-cohort's completion guard accepts preparation that mentions implementation fixes without making edits.

## v7.43.0 - 2026-10-30

### Added

- `/skill:gatekeep-pr` with no PR argument gates the viewer's open PR queue: it lists the origin repository's open PRs the viewer authored or is requested to review (drafts and PRs already approved or with changes requested excluded), sorts them by diff size, routes one match through the single-PR path and two to `parallel.maxTasks` through set routing, and stops with a `discovered, smallest first:` line over the cap or on Claude Code with two or more. Discovery stops with a `discovery failed:` line on a non-zero `gh pr list`, malformed output, or a query that fills `--limit 1000`, and never falls back to the current branch's PR. Every report carries a `Role:` line under `Delivers` naming the viewer's relationship to the PR (`author`, `requested reviewer`, `none`, or `unreadable`, with requested reviewers listed), refreshed with merge state before each render. (#104)

## v7.42.0 - 2026-10-30

### Changed

- The task-plan implement engine (`/skill:subagent-driven-development`) coordinates from a wave manifest and never holds the plan, spec, task bodies, review reports, or source in the orchestrating session. `plan_check` returns a per-task manifest on every pass (one JSON line per task: wave, heading, files, tests, leg, `Orchestrator:` note) and fails with a `manifest-size` finding when the pass text reaches 32,768 characters; a loop ledger gets no manifest. Implementer and reviewer dispatches carry `planPath` plus the `### Task N:` anchor instead of pasted task text and return structured verdicts through one-step chains, an unreadable anchor returns `BLOCKED` / `NEEDS_REWORK` / `REJECT` with `anchorUnreadable`, fix rounds forward the prior report by path, compaction recovery is one `plan_check` plus `plan_tracker status`, and mid-implement amendments run as `Amend-prepare` / `Amend-apply` plan-writer dispatches for task-plan callers only. Isolated implementers receive only their own task's tests; the wave union stays the integrated gate. (#102)

## v7.41.3 - 2026-10-30

### Fixed

- `/skill:gatekeep-pr` on a set of PRs renders one PR's report and menu per turn: the summary turn carries only the first PR's report and menu, each later PR renders only after the previous pick is collected, and no message asks for all picks at once. (#103)

## v7.41.2 - 2026-10-30

### Changed

- Under an active amend grant, an implementer-execution failure in either implement engine (the waves third attempt, a loop row at its allowance, the loop exit-verification repair) spends one escalated round on `escalationLoop.implModel` before stopping. A stop whose `Recommendation:` names work the grant already authorizes (an amend, a narrower test filter, a fix-first ticket) is taken; `Recommendation: none`, budget- or consent-spending recommendations, a third human-facing aftermath outcome, and repeated evidence still stop for the human, and every implement-phase stop note ends with a `Recommendation:` line. An approved drafted AC-row correction backed by implementer evidence is an amend item under the grant; cap, stagnation, and boundary stops are unchanged. (#101)

## v7.41.1 - 2026-10-29

### Changed

- Coordinated draft-PR handoff publishes companion branches before opening one home draft PR, with no brief or companion PRs. `brainstorming #N` reconstructs recorded companions from origin and re-gates. Header-linked finish rows 1/2 deliver companions in order before one home seal carrying every companion PR, then push home and apply readiness; companion URLs stay in the shipped summary, not the home PR body.
- Clarify the released interrupted-completion exclusion alongside pi-cohort's paused cleanup/recovery contract: closure-review and cadence credit require an exact-agent, zero-exit child with no explicit interruption, per child in live results and replay. Interrupted attempted work still spends fix rounds and grants and contributes to nudges and telemetry. Pi-cohort's cleanup warning is diagnostic, not completion credit; explicit resume starts a new child. Core actual-process tests with fake backends do not establish live cmux behavior or companion retention compliance: the live runtime and reporter's installed adapter version remain unavailable, so no live reproduction is claimed. (jjuraszek/pi-cohort#36)

## v7.41.0 - 2026-10-29

### Added

- Coordinated multi-repo runs: one brainstorm spans ordered repository legs under one shared branch, home spec, handoff brief, and ship choice. `- sibling:` clone URLs in the overrides file are the eligible companions; a run coordinates only the companions the ask or ticket selects, resolved beside the home primary by repo name. Each leg gets its own worktree, baseline, verification, review, and telemetry seal; `plan_check` admits leg-aware plans; both implement engines, resume, and finishing fan out per leg and ship through one choice with per-leg receipts for partial-ship retry. A single-member run finishes through its recorded `contract:` lines and carries a `Baseline <repo>:` plan header; legacy specs without `## Legs` read as home-only. (#99)

### Changed

- The phase tracker no longer credits an interrupted conformance-reviewer or cadence helper as a completed step. (jjuraszek/pi-cohort#36)
- Eval reports may be per-sample partials of the samples a change's own hunks touch when a rebase onto the base branch re-stales samples the change never touched. (#99)

## v7.40.1 - 2026-10-29

### Changed

- PR rework rebases home onto the fetched base and replays members in listed order by default; `merge-forward` keeps the merge path. Finishing lease-pushes the rebased branch (non-force for `merge:` records) and retains original-head provenance in local pre-rework refs.

## v7.40.0 - 2026-10-28

### Added

- Skill-owned turns carry machine-readable `gate`, `question`, `done`, and `stuck` first lines, with a gate inventory and reply contract for programmatic callers. (#92)

## v7.39.0 - 2026-10-28

### Added

- Spec gate option 6 `approve, hand off as draft PR`: approves the spec's content only, writes `**Engine:** deferred` under `**Amend-grant:** none`, pushes the branch, opens a draft PR carrying just the spec, and ends the flow without planning. The local branch is kept; a gauntlet-owned worktree is removed, a host-owned checkout is reported. Row 6 is withheld on PR subjects and when the diff against the default branch is not spec-only.
- `brainstorming #N` on an open PR whose diff is one added spec carrying `**Engine:** deferred` plus banner-only predecessor edits re-presents the gate with options 1/2/4/5 (3 only with a pinned council audit), skipping gather, questionary, scout, and council; approval writes `**Engine:**`, `**Amend-grant:**`, and `**PR:** <owner/repo#N>` as a new commit and chains as today. A spec-only diff without the marker runs the normal brainstorm path with the carried spec as the draft; every other PR keeps the rework path.
- Finishing a spec with `**PR:**` and no `## Rework record` offers `Push to PR #N and mark it ready for review` and `Push to PR #N, keep it a draft` in place of the create rows (non-force push, no body rewrite; row 1 runs `gh pr ready`), withheld when origin's branch head moved. A spec still marked `**Engine:** deferred` stops finishing and `gauntlet-resume` with `spec approved for handoff only - run brainstorming #N`.

## v7.38.1 - 2026-10-28

### Changed

- Amendment-aftermath `plan_check` and baseline failures attributable to the batch's edits become at most two retry items in that same batch, with the spec's amend grant controlling automatic apply; unrelated failures, protected paths, exhausted retries, and repeated evidence retain their existing stops, and only eligible tracked paths named by an attributable dirtied-source row receive a narrow orchestrator restore, not general implement-phase cleanup.

## v7.38.0 - 2026-10-28

### Changed

- **Breaking:** `shape-ticket` sibling configuration now accepts clone URLs in `- sibling: <clone url>` lines under `## shape-ticket`. Replace relative paths with clone URLs; path values are rejected with `not a clone url`. Siblings are expected beside the primary checkout under the repository name. Missing or wrong siblings remain report-only and never block; missing siblings include a clone hint, which is never executed.

## v7.37.1 - 2026-10-28

### Changed

- `chase-bug` renders its step-4 verdict, the reporter-facing draft, and the closing summary as three plain sentences for a reader who does not know the code - what happened, what it means with one visible proof, what to do next - under one `Verdict shape` rule; the code-fenced `Symptom:`/`Verdict:`/`Evidence:`/`Next step:` templates are gone, identifiers trail the sentence they support, and the numbered menu is unchanged. The hotfix handoff's fault story carries sentences one and two of that shape.

## v7.37.0 - 2026-10-27

### Changed

- Brainstorming favors changes to an existing shared path over caller-side copies, names the shared helper and its gap, and orders each approach's `Removes:` before `Adds:`. The chosen removals and additions become Design imperatives, and round two maps each acceptance observable and Design edge or error clause to a test.
- Code review flags a test that proves no spec-named observable with a `[Moderate]` `delete:` finding citing the spec section. Acceptance rows and Design clauses, including preservation obligations, justify tests; task-summary-only behavior does not. Without a supplied spec, the check reports unverified rather than recommending deletion on spec grounds.

## v7.36.1 - 2026-10-27

### Fixed

- Claude Code marketplace installs no longer register pi-only personas. A versionless plugin manifest disables default agent discovery while the marketplace retains the six portable skills and owns the release version. Real Claude startup and cached-upgrade tests gate releases; pi persona files and installation behavior are unchanged.

## v7.36.0 - 2026-10-26

### Added

- Brainstorming accepts a leading list of related open, same-repository, non-fork PRs on one base as one rework subject. Admission and relatedness checks precede provisioning; member heads merge into the first retained PR's branch before the base, and each PR retains its claims, threads, and original-head provenance through the spec and handoff. Finish offers gated close comments for absorbed members only after a successful home push and description update, without deleting branches. (#89)

## v7.35.0 - 2026-10-26

### Added

- `shape-ticket` now makes a parent-owned, evidence-backed obsolete verdict in both modes: delivered, superseded, premise contradicted, not reproduced, or duplicate (repair only). Repair offers a close row; create offers "Drop the idea" alongside create anyway. Exactly one selectable option is recommended, with the obsolete exit recommended when present. Close remains explicitly gated on its displayed operations and evidence, not approval of a body edit; even an otherwise conforming obsolete ticket reaches the gate. The README documents close defaults and free-form tracker overrides. (#88)

## v7.34.0 - 2026-10-26

### Changed

- **Breaking:** `piGauntlet.loopEngine.maxIterations` is removed, not aliased; use `piGauntlet.loopEngine.maxIterationsPerRow` (default 4, integer floor 1). The loop seeds a durable ledger `cap:` from non-cut rows times that multiplier plus one seed dispatch. Cuts and reopening preserve the cap; redraw recomputes it. Clean cap stops accept durable `cap +N` grants without resetting attempts or iterations, and resume restores the ledger cap without settings. Legacy ledgers missing `cap:` stop for a grant based on consumed iterations.
- Drafted tree-wide or set-wide negative acceptance rows split into one row per family explicitly enumerated in Design, preserving every outcome. An absent, partial or unrelated enumeration stops spec-writing for clarification; ticket rows stay verbatim.
- pi-cohort peer floor raised to 7.5.0.

## v7.33.0 - 2026-10-26

### Changed

- `gatekeep-pr` uses one course per run: `assess` posts the blocker review without repairs; `deliver` repairs, syncs, pushes, and watches CI until readiness, an obstacle, or a cap; `deliver with nits` includes current and later nits. A ready first report goes directly to separate final merge and approval choices. The shared `closureReview.maxFixRounds` default is `5`; gatekeep initializes independent repair-round and sync budgets to `2 x` the resolved value while the verify-phase guard stays at `1 x`. Non-final `stop` removes eligible created or reused worktrees without branch deletion, base pull, or cleanup overrides, and keeps unsafe trees with a reason.

## v7.32.1 - 2026-10-26

### Changed

- **The plan-writer retains baseline evidence across spec- and plan-only amendments instead of rerunning every `Tests:` command.** On a Findings or Amend re-dispatch, Baseline step 2 proves once per recorded SHA that the tree outside the spec and plan directories is unchanged (`git diff --quiet <recorded> <BASE> -- . ':!<spec dir>/' ':!<plan dir>/'`, or the jj `diff --from --to --summary` equivalent with an empty filtered summary), then re-stamps unchanged commands' bullets to the current base and appends one `retained <n> bullets: <recorded> -> <BASE>, ...` line to the step-1 provenance note. Any proof failure, a changed command, missing or invalid evidence, an admitted in-flight path outside those directories, or `Findings: rerun baseline` reruns everything and retains nothing; `plan_check` and the one-SHA rule are untouched. Supersedes only the "same base" retention condition of the gh-72 spec (`skills/writing-plans/SKILL.md` Baseline step 2, `agents/plan-writer.md` step 5; spec `doc/specs/2026-10-26-selective-baseline-rerun-on-amend.md`). (#85)
- Eval sample `baseline-equivalent-restamp` (two scenarios) under `eval/writing-plans/`; `fresh-child-authors-plan` and `pr-subject-threads` expectations clarified. (#85)

## v7.32.0 - 2026-10-25

### Added

- **Ticketless specs get drafted, gate-ratified acceptance criteria, so the loop engine is available to them.** When the ticket path yields no rows (a free-text brainstorm, a fetched ticket without acceptance criteria, or an unbound PR subject), brainstorming drafts `- [ ]` rows from the approved Design under a `Drafted from the design, ...` header, the approval gate renders them in a `Drafted acceptance criteria (approval ratifies):` block between `Scope cuts:` and `Council:`, and options 4/5 (loop engine) appear beside 1-3. A missing yardstick asks for clarification instead of inventing a value or falling back to `none`; the council and its applier never delete a drafted row except through the scope-decision procedure, and the post-council re-scan re-drafts from the applied Design when the section was erased. After ratification drafted text is frozen: dispositions move through the existing cut-question/amendment path, and any row change is a redraw with the full gate. A ticket with rows and `none - ticket not fetched (<reason>)` keep today's behavior; `checkLedger`, `loop-implementation`, and `loop-implementer` are untouched (`skills/brainstorming/reference/ticket-acceptance.md`, `spec-finalization.md`; `doc/configuration.md` names the availability rule). (#84)
- Eval samples `drafted-ac-rows` (five cells) and `drafted-ac-recovery` under `eval/brainstorming/`, and `drafted-rows-block` under `eval/spec-gate/`; `loop-gate` and the `pr-subject-*` samples are rewritten for the drafted-row contract. (#84)

## v7.31.1 - 2026-10-25

### Changed

- Skill descriptions advertise the input shapes their bodies already accept: `brainstorming` names a free prompt, a tracker ticket, or an open PR (`#N`, `owner/repo#N`, PR URL) as its subject; `gatekeep-pr` names a set of PRs on pi, and its `argument-hint` shows the multi-PR form; `shape-ticket` names a comma- or space-separated list of tickets to repair; `subagent-driven-development` drops "independent tasks" and names itself the task-plan engine beside `/skill:loop-implementation`. Descriptions only; no skill body changes.

## v7.31.0 - 2026-10-23

### Added

- **`gatekeep-pr` accepts a set of PRs in pi**, for example `/skill:gatekeep-pr 12 15 18 --rebase main`. One fresh `pr-gatekeeper` orchestrator and worktree per PR keep nested Verify/Review dispatch and consent isolated; the parent shows a summary and ordered per-PR menus, then runs queued picks in parallel. Sets are bounded by pi-cohort's `parallel.maxTasks` (default `8`), with one eligible-other-author rebase confirmation per set. Single-PR behavior is unchanged; multi-PR mode is pi-only. Requires pi-cohort >= 7.4.5 (a `subagent`-enabled persona could not start with inherited extensions before, [pi-cohort #26](https://github.com/jjuraszek/pi-cohort/issues/26)). (#79)

## v7.30.0 - 2026-10-23

### Added

- **Brainstorming accepts an open PR as its subject.** `/skill:brainstorming <ref>` resolves `#N`, `owner/repo#N`, or a PR URL to a pull request first and gathers from its title, body, diff, unresolved review threads, and linked ticket; constraints are read from the base branch's HEAD docs, not the fork point, and the spec carries a `## Rework record` naming what the rework keeps and changes, proposing a repair of the original over a rewrite where one satisfies the current rules (`skills/brainstorming/reference/pr-subject.md`). `using-git-worktrees` checks out the PR's head branch at the PR head SHA (`reference/pr-head.md`; a branch already checked out, an unreachable head, or a fork head stops before any write), spec and implementation commits append to the PR branch, and `finishing-a-development-branch` offers "push to the PR branch": it saves the pre-rework head under `refs/gauntlet/pre-rework/pr-<N>`, pushes without force, appends a `## Rework` block to the PR description with one line per review thread, and stops at the menu when the push would need force. `gauntlet-handoff` and `gauntlet-resume` carry the PR reference and pre-rework head so a fresh session resumes on the PR branch in the same worktree. Ticket and free-text subjects are unchanged. (#78)
- Eval samples `pr-subject-resolution`, `pr-subject-repair-over-rewrite`, `pr-subject-rule-added-later`, and `pr-subject-weakened-rule` under `eval/brainstorming/`, `pr-head` under `eval/using-git-worktrees/`, `pr-subject-threads` under `eval/writing-plans/`, `pr-subject-push` under `eval/finishing-a-development-branch/`, and `pr-subject-brief` under `eval/gauntlet-resume/`. (#78)

### Changed

- The withheld-push finishing menu reads a bare numeric reply by its displayed label (2-6), so `1` is refused while the push row is withheld. (#78)

## v7.29.0 - 2026-10-23

### Added

- **Loop implement engine: planless iteration over the acceptance-criteria ledger.** Replying `4` or `5` at the spec approval gate skips the plan and runs a fresh, model-free `loop-implementer` persona (`agents/loop-implementer.md`, driven by `skills/loop-implementation/`) one acceptance-criteria ledger row per iteration, closing it or marking it failed with one commit and one `status|explanation|next` decision line; iteration 0 seeds evidence and may close several rows on baseline. The ledger is a plan variant at `doc/plans/<spec-stem>-ledger.md` (first line `# Ledger - loop engine`) stamped by `plan_check` and stripped at finish. `piGauntlet.loopEngine.maxIterations` (default 30) caps a run; an unresolved row at its allowance (3 attempts plus funded rounds or a human retry), two consecutive empty commits, or the cap stops at a plain-words human gate (retry / amend / stop). The loop model is pinned per repo through `subagents.agentOverrides.loop-implementer.model`; no new model key. `doc/implement-engines.md` is the contract for authoring further engines. (#68)
- Eval targets `eval/loop-implementation` and `eval/loop-implementer`; new `eval/brainstorming` and `eval/gauntlet-resume` samples exercise the five-option gate and ledger runs. (#68)

### Changed

- Every approving reply at the spec gate (1/2 included) writes an `**Engine:**` line and amends the spec commit; the waves engine and options 1-3 keep their routing and grant meaning. `finishing-a-development-branch` strips a ledger beside a plan; `gauntlet-resume` consumes ledger runs; telemetry records `engine: loop|waves` and loop iterations, and `gauntlet-performance` prints both (older runs show `engine: waves`). (#68)
- pi-cohort peer floor raised to 7.4.5.

## v7.28.0 - 2026-10-23

### Added

- **shape-ticket repairs a list of tickets as one batch and grounds every ticket in a repo audit.** A comma or whitespace list of refs runs as one batch repair: duplicates collapse, unfetched refs are reported and skipped, a wishful or tautological AC stops only its own ticket, and each ticket gets the single-ticket confirmation gate in ref order, written on approval before the next gate prints; splits keep their all-or-nothing gate, and batches above eight tickets dispatch in successive calls. A read-only `scout` audit runs per ticket in create and repair mode (`skills/shape-ticket/reference/repo-audit.md`): claims checked against code, repo-fit of the Idea against AGENTS.md/CLAUDE.md/REVIEW.md with a cited simpler or existing path, a sibling-repo leg from the `## shape-ticket` `- sibling:` overrides lines, in-motion work, and a best-effort replication scenario recorded as a note, never a block. Findings rewrite the Problem/Idea with citations or render as an `Audit:` block inside the existing gate; the roast stays content-only and receives the audit as untrusted data; the drafter keeps `audit.md` beside the draft only when gather produced it. The AC integrity gate gains a uniqueness rule (an implied child row folds into its parent, a bundled row splits). `## Examples and rationalizations` and the tracker ladder move to `reference/examples.md` and `reference/tracker-ladder.md`. (#80)
- Eval samples `batch-repair`, `audit-repo-fit`, `scenario-best-effort`, `audit-quiet-noop`, `audit-byte-lock`, `audit-dispatch`, and `audit-grounding` under `eval/shape-ticket/`. (#80)

### Changed

- The bundle-reference lint in `scripts/ci.mjs` exempts `audit.md` and `snapshot.md` only as `<tmp>/...` path segments or bare names, so a broken `reference/audit.md` link is flagged again. (#80)

## v7.27.0 - 2026-10-22

### Added

- **The phase widget labels the in-progress phase from the dispatches it observes.** A `subagent` call of a known persona (`scout`, `context-builder`, `spec-council-*`, `spec-reviewer`, `plan-writer`, `implementer`, `code-reviewer`, `conformance-reviewer`) or a `plan_check` call sets the phase's substep while the dispatch runs - `verify(conformance)`, `implement(implement+sr)` - and the result clears it; a repeated label in the same phase renders a widget-only ordinal, `verify(conformance #2)`. Skills are unchanged, `status` and the resume brief show the bare label, and session replay restores only labels set by an explicit `substep` call. Vocabulary in `doc/configuration.md`.

## v7.26.0 - 2026-10-22

### Changed

- **The implement orchestrator honors standing amend grants and per-task fix-round funding.** With amend permission on the spec's `**Amend-grant:**` line, it applies each amend-class item's recommended edit in the same turn instead of presenting an option menu; a redraw still stops. A granting sentence may include `fund N fix rounds` or `N more fix rounds`, giving each task N funded fix rounds past the escalated round. Each funded dispatch prints `funded round <k> of <N> for task <n>`, and every stop note while funding exists carries `budget: <spent> of <N> spent`. A funded `STAGNANT`, error, or non-`DONE` status still stops; unrecoverable spend on resume counts as exhausted. (#74)

## v7.25.1 - 2026-10-22

### Changed

- **shape-ticket carries every Problem example's source into the ticket body.** A URL, attachment, or pasted screenshot the reporter supplied lands as a `source:` footer line under the Problem example it supports, in every ticket type. A non-discovery example with no source renders a named `source missing:` gap at the existing approval gate; the reply supplies the link, a reason, or "proceed without" (bug tickets list the gap first and re-ask on a plain `yes`), and the drafter never authors the reason. Repair prefills `source: none (not recorded at filing)` for a hand-filed body so a plain `yes` accepts it, and never reports "conforms" for a body missing the footer. Ticket-wording rules 7 and 8 exempt the footer from pointer demotion. The Roast's inline chair call names `cwd` = repo root like the member fan-out. (#76)

### Added

- Eval samples `source-carried`, `source-missing`, `bug-source-ack`, and `repair-source` under `eval/shape-ticket/`; the target's SKILL.md slice now reaches `## Evidence gate`. (#76)

## v7.25.0 - 2026-10-21

### Changed

- **Decision menus render 1-N after a numbered list.** A numbered option menu placed directly below an ordered list, separated only by a blank line, rendered as `4.`-`6.` because CommonMark merged the two lists; a human replying `5` was then read against a three-option menu. One shared reference, `skills/brainstorming/reference/menu-layout.md`, owns the three permitted layouts (a prose line, a `---` rule, or bullets above the menu) and the reply mapping: a bare reply above the option count resolves to `R - L` when it lands in range, the agent echoes the resolved option in one sentence (`Taking 5 as option 2 - merge`) before acting, and any other out-of-range reply gets a clarifying question. Every menu site in shape-ticket, chase-bug, gatekeep-pr, check-delivery, finishing-a-development-branch, and gauntlet-resume cites it with one line; no site restates the rule. (#73)
- **check-delivery's confirmation gate is a two-option menu** (`1. approve the write` / `2. decline`); a typed `yes` still approves. (#73)

### Added

- Eval target `check-delivery` and a `menu-after-numbered-findings` sample in six targets; `shape-ticket`, `gatekeep-pr`, and `check-delivery` load the shared reference through `target.json`. (#73)

## v7.24.0 - 2026-10-21

### Changed

- **shape-ticket bodies are written for a product owner, not an implementer.** The reader is someone who knows the product and its customers but has never opened the repo: examples are one sentence or one number per failure, Context carries only the trigger and what exists today, repo-native terms are defined at first use or dropped while requester terms stay undefined, and the Idea keeps one attributed sketch line. A closed-list step-5 gate moves paths, identifiers, sizes, line counts, lists, code blocks, and Idea overflow verbatim into the gated `Reporter note:` comment - never dropped, and never the plain-words cause-and-effect sentence a triager needs. Repair mode treats an overflowing Idea as non-conforming (body rewrite plus a new note, AC section byte-identical), and the roast brief names the bounds and protects the plain-words lead from being cut. (#75)
- **brainstorming reads the Reporter note.** The gatherer pages through every ticket comment and quotes each `Reporter note:` verbatim; `ticket-acceptance.md` names those notes beside Context/Problem/Idea as sources of implied requirements, so implementer detail moved out of the body still reaches the spec. (#75)

### Added

- Eval samples `domain-reader`, `bounded-prose`, `displaced-detail`, `repair-overflow` (shape-ticket), `ticket-idea-overflow` (spec-council-member, bundling the shape-ticket brief), and `reporter-note`, `reporter-note-fetch` (brainstorming). (#75)

## v7.23.0 - 2026-10-20

### Changed

- **Skill references are read once per session.** `/skill:brainstorming` reads `reference/ticket-acceptance.md` at first use; checklist steps 4 and 8 read it only when a restored session or a fresh-start redraw has nothing in context. The shared "Project overrides" block in all 20 skills reads the overrides file once per session and skips the read when an earlier skill already loaded it.
- **`/skill:subagent-driven-development` fits one read.** SKILL.md drops the older-runtime plain-`tasks:` fallback and the hardcoded 7.4.0 preflight; one guard before the first wave reads the pi-cohort floor from the installed pi-gauntlet `package.json`, resolves both packages from `pi list` by their installed package name (pinned, local-path, and filtered entries resolve), and stops with `pi-cohort >= X.Y.Z required, found <version>`, `pi-cohort not installed`, `cannot read peer floor`, or `cannot parse pi-cohort version <value>` before any dispatch. The happy-path runner moves verbatim to `reference/happy-path-run.md`, read only when a plan declares a happy path.
- **Implementer dispatch template is scope plus pointer.** `implementer-prompt.md` keeps the task paste, `SCOPED_TEST_COMMANDS`, `TEST_CONTRACT`, the met/unmet evidence lines, and the `**Status:**` enum; escalation, self-review, code-organization, and commit prose now live only in the `implementer` persona.
- **pi-cohort floor is 7.4.3**, pinned to the newest published pi-cohort at release time; `/skill:release` refuses a release whose declared floor is behind `npm view pi-cohort version`.

### Added

- **`npm test` size and floor lints.** Every `skills/**/*.md` and `agents/*.md` must stay under 50,000 bytes and 2,000 lines (the `read` tool's single-call cap); `package.json`'s `peerDependencies["pi-cohort"]` must be exactly `>=X.Y.Z` and match the README install floor.
- Eval samples for the read-once brainstorming steps, the package-derived preflight stop and late happy-path read, and the trimmed implementer template (`eval/{brainstorming,subagent-driven-development,implementer}`).

## v7.22.1 - 2026-10-20

### Fixed

- **`/skill:gauntlet-handoff` finds cohort's `handoff` skill by path.** pi-cohort >= 7.4.3 marks `handoff` command-only, which drops it from the session skill list the skill used to search, so every run stopped with "not in the session skill list". Step 2 now resolves the pi-cohort package root from `pi list` and reads `<root>/skills/handoff/SKILL.md` directly.

## v7.22.0 - 2026-10-20

### Added

- **Plans carry base-commit test evidence.** The `plan-writer` persona gains `bash`, runs every task's `Tests:` command on the base commit, and records a `- baseline: <sha> pass | pass via <base command> | skipped - <paths> created by this task` bullet; `plan_check` gains the `baseline-line` and `open-questions` findings and refuses to stamp without that evidence or while `## Open Questions` holds a substantive row. A failing base reaches the human once, with the command and output, through the fix-first / narrow / amend menu. A boundary the spec leaves open is settled from the caller or harness contract as a `Decision:` line in the task. `/skill:gauntlet-resume` re-baselines pre-release plans without replacing task statuses. (#72)
- **Brainstorming traces implicit dependencies.** The scout reports every unnamed file, binary, extension, or fixture the design relies on; a missing one lands in the premise note and the spec as a corrected fact instead of a stop. (#72)
- **Lookup before asking in the implement loop.** A worker's `NEEDS_CONTEXT`/`BLOCKED` question is classified as a fact ask or a decision; fact asks are looked up in the documented spec, plan, and repo locations before any stop, and the stop note carries `Searched: <where> - <result>` lines. (#72)

### Changed

- **Eval runner accepts unplanned improvements.** An unlisted `fails -> holds` fact is labeled `unplanned improvement` and counts as `improved`; only same-fact regressions are confirmed; cached cells are reclassified locally with zero model calls and the report regenerates even on a zero-call run. (#72)

## v7.21.0 - 2026-10-19

### Changed

- **Removed sequential mode; every plan task runs through the wave loop.** Singleton waves use the same implementer/spec-review chain, integration, review, and accepted-wave commit as larger waves. Re-review fixes use a single tree-to-tree fix delta captured through a scratch index, so committed, staged, and unstaged repairs produce the same repair-only patch. Each accepted wave folds repair commits into one wave commit before tracker completion. (#71)

## v7.20.1 - 2026-10-19

### Changed

- Require pi-cohort >= 7.4.1 and document its file-only failure pointers instead of the obsolete inline-failure exception; save-error summaries still take the degrade path.

## v7.20.0 - 2026-10-19

### Changed

- **A parallel wave's implementers and first spec reviews are one chain call.** On pi-cohort 7.4.0 or newer, `subagent-driven-development` dispatches each wave as one `chain:` call: implementers fan out with `worktree: true` and stop the chain on `BLOCKED`, `NEEDS_CONTEXT`, or `DONE_WITH_CONCERNS`; spec reviewers then read each implementer's base-plus-patch tree through `{outputs.<as>.treePath}` with no `outputSchema` and acceptance off, their verdict read from the report's `Verdict:` line. A clean wave costs one parent turn fewer. A chain stop, chain error, spec `FAIL`, re-review, and sequential mode keep the parent-built snapshot path; an older pi-cohort is detected by a `pi list` preflight and uses the two fan-outs. Peer floor `pi-cohort >=7.4.0`. (#70)

## v7.19.0 - 2026-10-19

### Changed

- **Spec council critiques stay in files; a fresh applier edits the spec.** Members and the spec chair return saved-file references, while `spec-council-applier` decides dispositions, edits only the spec, and returns the audit. The applier inherits the main loop's model and thinking unless overridden; the main loop re-reads the spec before the unchanged ratify/revert gate. Ticket-roast members also return file-only output; their chair stays inline. Telemetry accepts inline or saved-file chair clusters and applier, commit-command, or assistant audits with the same completeness, provenance, and schema rules. Failed children without a saved file can still return inline text upstream; fail-closed output remains a pi-cohort follow-up.

## v7.18.1 - 2026-10-19

### Removed

- **`start implement` no longer warns about a missing `promptCache` lifetime.** The warning fired on every non-Anthropic model (pi's catalog declares `promptCache` only for direct `anthropic` Claude entries) and read as an instruction to edit `models.json`, which stalled auto-chaining into implement until the user typed "continue"; the per-call cache telemetry from #67 stays and is the real signal for cache hits.

## v7.18.0 - 2026-10-19

### Changed

- **Brainstorming questions list one option per line.** Each `A)`/`B)` option and the `Recommendation:` line sit on their own physical line instead of one paragraph; wording and the framing rules are unchanged. (#70)

### Fixed

- **Telemetry counts the agents of a failed dispatch.** A `subagent` call that ended in error (a failed chain step, a sibling that exited non-zero) still records its retained per-persona results; spec-round and conformance bookkeeping stay on the success path. `package.json` now declares pi-cohort >= 7.3.1 as a peer dependency, matching the README requirement. (#70)

## v7.17.1 - 2026-10-18

### Fixed

- **Wave reviews inspect the implemented files.** Pre-integration spec reviews read a temporary checkout with the task's patch applied, including new and deleted files. Integrated code reviews compare staged and unstaged deliverables against the recorded wave base instead of an unchanged commit range; in-place repairs preserve that base and supply only their fix delta. Real Git fixtures cover both review sources and malformed patches. Paired with pi-cohort's binary-safe patch capture fix.

## v7.17.0 - 2026-10-18

### Changed

- **`writing-plans` authors the plan through a fresh `plan-writer` child.** The main loop dispatches one `plan-writer` (`context: "fresh"`, spec, plan, and worktree paths in the task), runs `plan_check` once for the stamp, re-dispatches once with the verbatim findings when its check fails after a `PLAN WRITTEN` reply, and reads the finished plan once before `plan_tracker` init; the scout recon dispatch, the context-draft marker, and the parent's write-and-fix loop are gone. The amendment aftermath's plan edit goes through the same dispatch. New persona `agents/plan-writer.md` (model-free; `subagents.agentOverrides.plan-writer.model` overrides). (#69)

## v7.16.0 - 2026-10-18

### Added

- **Per-phase parent model switch, cache-warming warning, and per-call cache telemetry.** `piGauntlet.phaseModels` (`plan`, `implement`, `verify`, `ship` -> `provider/id[:level]`) switches the parent session's model and thinking level persistently when that phase starts; an unresolvable model, unknown `:level`, or missing auth prints one warning in the `phase_tracker` result and leaves the session unchanged. `start implement` warns when the active model declares no `promptCache` lifetime for the active retention tier, so pi's cache warmer never runs. Telemetry records one `[cache_read, cache_write, cache_write_1h]` triplet per parent call (`parent_calls`), and `gauntlet-performance` gains a `big` column with the count and share of >50k cache-write parent calls (#67).

## v7.15.0 - 2026-10-18

### Changed

- **forge-skill covers repo-routed files and adds the No history rule.** The `description` names a file the repo's `AGENTS.md` or `CLAUDE.md` routes to the skill, so a consumer declares procedure files with one always-on bullet instead of an overrides key; `## Authoring rules` gains "No history": an added or changed line carries no date or narration of a rule's past, and a rule edited inside a history section moves to its topic section with the history section deleted in the same edit (#66).

## v7.14.0 - 2026-10-17

### Added

- **`## using-git-worktrees` keys.** The overrides file's `## using-git-worktrees` section accepts `- home: <path pattern>`, `- create: <command>`, and `- destroy: <command>`; `using-git-worktrees` creates there, `finishing-a-development-branch` Step 6 and `gatekeep-pr` cleanup remove only a worktree that matches `home:` and run `destroy:` when set. A section with none of the keys keeps the legacy behavior.
- **Configuration front door.** `README.md` "Project-specific overrides" lists every overrides-file heading with its reader, default, and extends/overrides relationship, plus the rules the file cannot change; "Configuring the gates" lists every `piGauntlet.*` key with its default. Every skill's `## Project overrides` paragraph points there.

### Changed

- **gatekeep-pr `## PR gate` `worktree wrapper:` removed.** Worktree placement for the gate comes from `## using-git-worktrees`; a leftover key is named once and ignored.

## v7.13.0 - 2026-10-16

### Added

- **gatekeep-pr `merge policy: rebase`.** The `## PR gate` key accepts `rebase` beside `squash` (default) and `merge-commit`; the `merge` pick maps the policy to `gh pr merge --squash | --merge | --rebase --match-head-commit <assessed-sha>`. Before merging, the gate reads the repo's allowed methods with `gh api repos/{owner}/{repo} --jq '{allow_squash_merge,allow_merge_commit,allow_rebase_merge}'` and a policy the repo disables is a named blocker on the `merge` pick instead of a `gh` failure. A menu pick authorizes every command it needs; the agent runs them itself and never prints one for the human to paste.

## v7.12.1 - 2026-10-16

### Added

- One-sample noninteractive judgment recovery with `node eval/run.mjs <target> <sample> --refresh-judgments`: reuses current saved replies, refreshes LLM judgments and preserves a bounded previous/refreshed audit without accepting variance or replacing primary replies. Documents admission, interruption and failure handling in the [eval process](eval/README.md#recover-a-disputed-saved-judgment). (#64)

## v7.12.0 - 2026-10-16

### Changed

- The carried-open conformance menu and the spec-amendment batch menu render as numbered decision briefs - the problem in plain words first, lettered options with one-line consequences, `Recommended: <letter> - <reason>` or `No recommendation - pick one` - and accept one reply line per item (`1. B`); bare `1` applies every recommendation and re-asks no-recommendation items by number, so the old `recommended: none` withholding is gone. (#63)

## v7.11.3 - 2026-10-16

### Added

- **gatekeep-pr `cleanup` row.** Every terminal menu (own merge, approved, already merged or closed) offers `cleanup` as row 1 `[recommended]`: it removes the gate's worktree and local branch, fast-forwards the base, then runs the overrides file's ordered `## cleanup` items with `<issue>`, `<pr>`, and `<merge-sha>` substituted; steps that need a landed change are skipped with a reason when nothing merged. `stop` under those menus now leaves the checkout as found and names it instead of tearing it down silently. New reference `skills/gatekeep-pr/reference/cleanup.md`; the digest carries `pr.url`, `pr.merge_commit`, and a `worktree` record; this repo's overrides close the ticket, then release.

## v7.11.2 - 2026-10-15

### Changed

- **Claude Code plugin is versioned.** `.claude-plugin/marketplace.json` carries a plugin `version` equal to the npm version; `release.sh` writes it in the Release commit and `npm test` fails when the two diverge. Claude Code now sees each release as a new plugin version, so `claude plugin update gauntlet@pi-gauntlet` (or the `/plugin` auto-update toggle) picks it up; before, the plugin entry had no version and an installed copy never knew a newer release existed. Same mechanism as pi-quiver.

## v7.11.1 - 2026-10-14

### Changed

- **gatekeep-pr and check-delivery: model invocation allowed on an explicit ask; every in-skill gate still needs your selection.** `disable-model-invocation: true` is gone from `skills/gatekeep-pr/SKILL.md` and `skills/check-delivery/SKILL.md`, so a task that names the PR or ticket and the verb ("gatekeep PR 123", "check delivery of ABC-123", a loop over tickets) loads the skill instead of being refused by Claude Code's Skill tool. Both descriptions are now trigger-only ("Use only when explicitly asked to ..."); neither names a situation (a ready-looking PR, a fresh merge) as a trigger. The decision menu, run grants, zero-writes-on-failure, and the no-auto-chain rule from `finishing-a-development-branch` are unchanged. Follows the v7.7.1 `shape-ticket` precedent.

## v7.11.0 - 2026-10-13

### Changed

- `gatekeep-pr` waits on CI once: one `gh pr checks --watch` call bounded by `timeout minutes`, run only when Blockers are empty after the first report; the 30 s poll loop and the post-push poll are gone, and a wave push re-enters the menu on scoped-test evidence. A failing check is a `fix` target. Description corrections apply on `fix` or a retained fix grant like any payload, with readback and a re-propose when the body changed. Every payload is the smallest in-repo edit that turns the finding green - never infrastructure, a dependency, or a new module.

## v7.10.1 - 2026-10-13

### Changed

- `gauntlet-resume` repairs plan citation drift on a `plan_check` failure instead of stopping: moved anchors, missing literals, `Modify:` rows that completed tasks deleted, and renamed `Test:` paths are fixed in place through a new `## Plan repair` section of the brief contract, re-checked up to three rounds, committed alone when the plan was tracked and clean, and reported on a `Repaired plan:` receipt line; the restore then continues with the task list verbatim. A finding that needs a task renamed, reordered, added, or removed stops before any write with a `Repair stopped:` line. Reconstruction reads task evidence from the union of the working-copy and plan-commit `Files:` paths. New eval target `eval/gauntlet-resume`.

## v7.10.0 - 2026-10-11

### Changed

- `gatekeep-pr` retains separate run-scoped `fix` and `merge base` grants through covered repairs and bounded polling to a fresh final menu; final merge and approval still require selection. A temporary continuation record preserves authority, scope, repair usage, and deadlines without automatic recovery from lost state. Exact description corrections require selection, fresh snapshots, readback, and a narrow claim recheck; independent test and scope blockers stay open. Contract exceptions and unchanged unsuccessful attempts pause repair, and file, description-only, and conflict-only attempts share the existing round cap. Unverifiable completion assertions remain non-blocking Description uncertainty; pending-observation wording requires pending work explicitly recorded in the assessed PR description, approved spec, or linked ticket, or explicitly requested by the human. (#62)

## v7.9.0 - 2026-10-11

### Changed

- `shape-ticket`: create mode checks for overlap once within a bounded budget and discloses incomplete coverage. The existing confirmation menu offers supported same-concern enrichment, create-anyway, or no write; finished work favors useful evidence comments or no write instead of duplicates. `--skip-overlap` bypasses discovery, not source reads or write gates. Tracker behavior follows documented capabilities; native Linear body-only recall remains unverified, and concurrent sessions can still create duplicates. (#60)

## v7.8.2 - 2026-10-11

### Changed

- Spec council `over-spec` review covers unrelated extras and sufficient in-scope simplifications, while protecting human-selected mechanisms and indispensable coverage.

## v7.8.1 - 2026-10-11

### Changed

- `brainstorming`: the checklist now instructs same-turn continuation after a user answer or completed side task, advancing only when required decisions and approvals are satisfied. Unanswered questions, pending human approvals, explicit pauses, and required-tool/resource blockers still stop progress.

## v7.8.0 - 2026-10-09

### Changed

- `shape-ticket`: a multi-repo Idea groups Acceptance Criteria under one `### <repo>` heading per repo; AC rows never name an environment (the production override valve is gone); the roast brief gains an attribution axis.
- `brainstorming`: a row under another repo's group is `elsewhere: <repo>` with no question; `deferred:`/`deviates:` come only from the user's answer to a cut question (`A) in-scope B) deviates C) deferred D) repair the ticket`, recommendation A or D); moved paths are Design clauses; the gate renders a `Scope cuts:` line.
- `spec-council-member`: blocks a cut with no cut-question answer in `Human input`, an `elsewhere:` row not under another repo's group, and a `venue:` naming production; amendment review escalates the same.
- Conformance, `gatekeep-pr`, `finishing-a-development-branch`, `check-delivery`, and `writing-plans` read `elsewhere:` as settled attribution; venue rows are checked before the prod deploy. New evals `eval/shape-ticket/` and `eval/spec-council-member/`; new samples in `eval/brainstorming/`, `eval/spec-gate/`, `eval/conformance-check/`, `eval/gatekeep-pr-scope/`.

## v7.7.2 - 2026-10-08

### Changed

- `gatekeep-pr`: `fix` applies open blockers only; nits move behind a `fix nits` verb whose payloads are drafted at the pick, and the report counts open nits. Each fix helper gets a scoped test command resolved from the merge-base overrides or `AGENTS.md`, never the verification command. The pre-push review lists only the wave's own findings; the next round carries open closure lines, in-delta Critical/Moderate, and outside-delta Critical findings.

## v7.7.1 - 2026-10-07

### Changed

- **shape-ticket: model invocation allowed; tracker writes still require the explicit confirmation gate.** `disable-model-invocation: true` is gone from `skills/shape-ticket/SKILL.md`, so another skill or a downstream command can route "file a ticket" to it (Claude Code's Skill tool refused the call before, and `skillOverrides` cannot loosen a plugin skill). The description now triggers on file/create/shape a ticket, open a tracker issue, repair/clean up `ABC-123`. Who starts the pipeline changed; who approves the write did not.

## v7.7.0 - 2026-10-07

- **Test economy in TDD, implementer, and code review.** The TDD skill's RED step carries six declinable defaults (extend before add, one scenario per test, parametrize equivalent cases, minimal synthetic input, shared expensive setup, cheapest honest tier); `agents/implementer.md` and the SDD self-review carry the imperative view, `agents/code-reviewer.md` and the review template the check view (economy findings are Minor `shrink:`/`delete:`, lost coverage on consolidation is Critical); anti-pattern 4 is scoped to external API responses; writing-plans prefers the existing test file as `Test:`. Two new eval targets, `eval/implementer` and `eval/code-reviewer`, measure the change on five synthetic ledger-import samples (Python and RSpec).
- **Evals: one driver, paired intent-aware judge, `eval/_template`.** `node eval/run.mjs <target>` replaces the eight per-target runners; two frozen replay models produce before/after outputs, a frozen judge reports per-fact outcomes, and the driver labels each against the target's committed `intent.md` (`held`, `intended change`, `regression`, `unexplained change`). Only the newest `baseline.json`/`candidate.json` per sample is kept; 54 baselines are committed. `forge-skill` runs as `kind: edit`. `AGENTS.md` scopes the mandatory eval to behavior-changing edits; `AGENTS.core.md` v9 bans private data and secrets in tickets, specs, and samples. (#50)

## v7.6.1 - 2026-10-07

### Changed

- **gatekeep-pr `--rebase` sync** - a conflict stop whose helper resolves the listed files but reports a failing scoped test in a cleanly replayed file no longer aborts the rebase: the sync finishes, holds the push (`sync: rebased locally ...`), carries the failing tests as blocker findings, withholds `update branch`/`review`/`merge`/`merge anyway`/`push` until the normal `fix` wave resolves them, then lease-pushes; `stop` restores the pre-rebase head.

## v7.6.0 - 2026-10-06

### Changed

- **The spec is the PR gate's scope contract.** `/skill:gatekeep-pr` judges a PR against the spec at its head: `deferred: <ref>` and `deviates: <why>` rows render as settled in `Delivers`, a `deferred:` with no tracker ref, spec path, or URL is a gap, the PR description is the contract when no spec applies, and the live ticket is only cross-checked (one `show evidence` line) - `/skill:check-delivery` still judges it after merge. The impossible-AC lifecycle, `propose ticket change`, and the tracker-only split rule are gone; after your own merge the menu offers `post coverage to ticket` and `post coverage to PR`. The verify-phase sentinel and finishing Step 3.5 carry one informational `Deferred/deviates per spec:` line. New evals `eval/gatekeep-pr-scope/` and `eval/conformance-check/`. (#59) Brainstorming and the spec council now require a `deferred:` row to name a tracker ref, spec path, or URL, and accept a slice that depends on the deferred work.

## v7.5.0 - 2026-10-06

- `gatekeep-pr` classifies every pending check as binding or not from GitHub's viewer-relative `mergeStateStatus`, refreshed before every menu (`### Pre-menu refresh`): a pending commit status or review requirement that does not bind the gating actor no longer withholds `merge` or recommends `wait`; a `BLOCKED`, `UNKNOWN`, or unreadable merge state, and a check whose Actions run is still live, still withhold. No new settings or overrides key. New `eval/gatekeep-pr-merge-state/` target with six digest fixtures and a recorded baseline/candidate run.

## v7.4.0 - 2026-10-06

### Added

- **gatekeep-pr `--rebase [base]`.** An opt-in step 2b rebases the PR head onto the fetched base before verification, hands each rebase stop to a fresh implementer, has a fresh reviewer gate every rewritten head, lease-pushes with `--force-with-lease=<head_ref>:<pre_head>`, and verifies the pushed head. Another author's branch asks before the rewrite; a non-pushable head, a missing base, a harness without helpers, or a moved remote head stops the run; without the flag nothing changes. New `eval/gatekeep-pr/` target with seven samples and two recorded runs. (#58)

## v7.3.2 - 2026-10-06

### Changed

- **Telemetry docs and test tightened.** `doc/configuration.md` states that council dispositions are read from any `git ... commit` command's audit lines during brainstorm (not only the heredoc shape), and the non-git telemetry test now uses a multi-line `cat` heredoc so it fails if the `git ... commit` guard is removed.

## v7.3.1 - 2026-10-06

### Changed

- **Spec gate shows council counts, not the audit.** The brainstorming user review gate renders one `Council: <A> applied, <D> deferred, <R> rejected` line (with `; coverage <N> of <M>` on partial coverage) under the briefing and a third menu row, `3 - show council dispositions`, that prints the audit verbatim from the spec commit body and re-presents the gate without approving. The spec commit is made through a quoted heredoc (`git add -- <spec> && git commit -q -F - <<'EOF'`) so the audit lines are in the command; the `telemetry` extension records council dispositions from that command during brainstorm, with assistant text as the fallback. New `eval/spec-gate/` target (five samples, first run recorded) measures the gate render; `scripts/ci.mjs` runs its driver test.

## v7.3.0 - 2026-10-05

- eval/brainstorming/replay: the live-tool replay harness code and verdict tables are committed; private inputs and transcripts are documented as non-committable.

### Added

- **forge-skill persona rules and eval harness.** `skills/forge-skill/SKILL.md` gains `## Persona rules` (the body is the whole system prompt, `description` is a routing label, frontmatter stays byte-identical unless a knob is named, tools stay as narrow as the job, no `/skill:` or `reference/` machinery, no reload step in pi) and marks its three skill-only authoring rules `Skills only:`. `eval/forge-skill/` is a fact-judged eval driver (worker edit, two reviewers, arithmetic kept/disputed/lost, refusal-guarded `compare`) with ten samples, six of them persona edits (four from `agents/` history, two constructed to exercise the persona rules); it ships outside the package; `scripts/ci.mjs` runs its deterministic driver tests and checks sample shape (exactly `case.md` + `expected.md`). The sample files are `case.md` (fixture files plus the edit request, fenced) and `expected.md`, and raw results stay under `$TMPDIR` - both deliberate deviations from `eval/README.md`, recorded in the spec. Baseline-vs-candidate judgment is recorded in the spec's `## Eval judgment`.

## v7.2.1 - 2026-10-04

### Changed

- **brainstorming: challenges the ask instead of hardening it.** The scout's recon carries a `Framing:` finding (the strongest cited case that the request as framed is the wrong change, or `no objection`); the main loop verifies it without skipping premise verification and, with a cited concern and a named alternative, asks one framing question (`A) as framed`, `B) pivot: <alternative> - <reason>`, `C) smaller or none`) before any other question - otherwise it opens with a one-sentence holds-statement naming what was checked. Approaches must differ on a named axis, consider a reuse-only option and one that drops an assumption from the ask, and each ends with a `Pattern:` line cited to a repo location; a repo convention that is itself debt is named and is never the recommendation unless the user or an adopted ticket decision kept the ask as framed. New Red Flag for approaches that skip the framing question or the holds-statement. Spec council unchanged.

## v7.2.0 - 2026-10-04

### Changed

- **spec-summarizer: briefing instead of decision log.** The persona emits a plain-language briefing of at most 300 words, written to about 220: entry paragraph, What changes, Approval risks, Done when, and Missing from the spec when external context is missing. It uses behavior and outcomes instead of code identifiers. The brainstorming gate drops the `under ~2%` degrade check; file-only transport, Read-last rendering, and the absolute size checks stay.
- **Non-trivial skill, persona, and prompt edits create or extend an eval.** `AGENTS.md` requires samples and must-hold facts designed during brainstorming and a baseline run before the wording changes; existing targets gain a sample exercising the change. Trivial-edit exemptions stay unchanged, and deterministic code stays on `npm test`. `README.md` routes the procedure to `eval/README.md`.

### Added

- **Committed eval convention and spec-summarizer replay set.** `eval/README.md` defines fixed inputs, human-approved facts, independent reviewers with models supplied externally, and recorded baseline/candidate comparisons. `eval/spec-summarizer/` includes eight samples (two anonymized product specs) and first-run results against the persona pinned at `2166283`: 9,497 -> 2,235 words, 327 -> 0 backticked lines, and quality from `mixed` on 15/16 votes to `readable` or `briefing` on 12/16. Two of 47 facts were lost and reviewed; the comparison permits at most two losses across a run and lists each for human review. `eval/` stays outside the npm tarball; model calls are manual.
- **Deterministic eval checks in CI.** `scripts/ci.mjs` runs `eval/spec-summarizer/run.test.mjs` and an `eval/` hygiene scan without model calls.

## v7.1.2 - 2026-10-04

### Changed

- **brainstorming + gauntlet-resume: the standing amend grant lives in the spec header.** Spec-writing emits `**Amend-grant:** none` under `**Goal:**`; a `2` / `auto-apply amends` reply at the spec gate sets the line to the granting sentence and amends it into the spec commit; mid-flow grants and revocations persist as `grant: <value>` commits (or ride the open `amend:` batch); a post-revert restore reads the pre-revert HEAD's line. Every reader applies one predicate (`none`/missing -> no grant; one other single-line value -> active; two lines, an empty value, or a continued value -> malformed, stop). `/skill:gauntlet-resume` runs it as entry check 6 before the route's first tracker call and prints `Standing grant active: <sentence>` or `No standing grant.` after its closing line; the handoff brief stays grant-free. The `Amend-grant:` commit trailer is gone; council members, chair, and the worker critique leave the line alone. Supersedes the grant-recording / fresh-session-resume boundary of the 2026-09-18, 2026-09-19, and 2026-10-04 approval-menu specs.

## v7.1.1 - 2026-10-04

### Changed

- **brainstorming: numbered approval menu at the spec gate.** The user review gate ends with `1 - approve` and `2 - approve, auto-apply amends`; option 2 carries the one-sentence grant description (every later amend-class change applies unasked, scope and acceptance-criteria edits included; redraws still stop; the grant never substitutes for spec approval). A bare `2` grants only at the spec gate and quotes that sentence in the `Amend-grant:` trailer; inside the tier-2 amendment menu a bare `2` is an invalid reply. The tier-2 `Standing grant:` footer carries the same sentence, and `scripts/ci.mjs` asserts it occurs exactly once in `spec-finalization.md` and twice in `amendment-surface.md`. Grant semantics are unchanged. Supersedes the "Grant offer and matcher" section of the 2026-09-19 readable-amendment-gates spec.

## v7.1.0 - 2026-10-02

### Changed

- **gatekeep-pr: separated contexts, reviewed fix wave, CI polling, permission-derived menus.** Verify and Review run as fresh helpers by default (no inline path; Claude Code uses the harness subagent tool with the duty inlined). A `fix` pick dispatches one fresh implementer per payload with scoped tests only, a fresh reviewer gates every push (`closureReview.maxFixRounds` cap, default 3), the pushed head's checks are polled before any local run, conflicts are checked locally with `git merge-tree`, and menu rows derive from a permission digest (`viewerPermission` via GraphQL, `head_pushable` probe) - unavailable rows are omitted and listed in a `Not offered:` sentence instead of rendering `(not available: ...)`. New `reference/fix-wave.md`; `action_required` runs read as pending with an `approve workflow run` row instead of Failed CI. (#57)

## v7.0.3 - 2026-10-02

### Fixed

- **Amendment aftermath keeps the phase; reopened tasks close in place.** A spec amendment approved during `verify` or `ship` reopens its plan tasks inside that phase; `amendment-surface.md` no longer prescribes `skip <phase>` + `start implement force: true`, and the batch card's phase slot is the constant `no phase change`. Each reopened task is repaired through the current phase's fix loop and closed with `plan_tracker update ... complete` once its re-review or re-audit accepts. Supersedes the phase-restart clauses of the 2026-09-10 gh-27 spec and the 2026-09-22 batch-card spec.
- **Skill resources load with `read`, never a shell command.** Brainstorming's amend section states the rule (pi-condense's `**/skills/**/*.md` protection keys on `read`'s `path`, so a `bash sed` load was pruned mid-flow); `amendment-surface.md`, SDD, and finishing name `read` at their amendment entry points, and section 5 re-reads itself before the aftermath.
- **phase-tracker: open-task nudge after a verify-phase repair wave.** Under `flowGuards.enforce`, every non-error implementer-wave result while `verify` is in progress is prefixed with the latest `plan_tracker` snapshot's `pending`/`in_progress` rows and the `update ... complete` call that closes them. Advisory only - no block, no fix-round or phase change - and it reads session entries, so context pruning cannot hide it. The completion backstop's branch scan is shared with it (`latestPlanSnapshot`/`unfinishedTaskLines`). Documented in `doc/configuration.md`.

## v7.0.2 - 2026-10-02

### Added

- `gauntlet-telemetry-seal` seals records in a plain jj workspace (no `.git`): all git/jj dispatch centralizes in a new `extensions/lib/vcs.ts` (`vcsFor` over the shared `checkoutOfSync`), the ship diff comes from `computeJjDiff` (fork-point base against `trunk()`/`main`/`master`, `--to @`), `--base` is validated as a jj revset, and the record is tracked with `jj file track --include-ignored` instead of a `telemetry:` commit, so a gitignored telemetry dir is snapshotted like `git add -f` stages it. The jj runner reads up to 64 MiB of patch output. `/skill:finishing-a-development-branch` Step 5 strips the plan with `jj restore --from <base-branch> -- root:"<plan>"` there (anchored at the workspace root, since jj resolves bare paths against cwd), and a checkout with neither git nor jj now errors `not a git or jj checkout`.

## v7.0.1 - 2026-10-02

### Fixed

- **gatekeep-pr: cross-repo split is explicit.** `reference/findings.md` "Whole or part": a PR in another repository, named in the ticket body or a human ticket comment, waives exactly the rows whose mechanism lives there; a PR named only in this PR's body stays a lead. The `gap` table row carries the same exception. Before, a two-repo ticket produced an unfixable blocker per row owned by the other repo.
- **gatekeep-pr: one defect, one blocker.** A missing mechanism that surfaces as reviewer finding, AC `gap`, doc drift, and `contradicted` claim at once renders as one blocker with every locator (`reference/findings.md` "Namespaces").
- **gatekeep-pr: `Delivers` composes.** The coverage, split, and observation clauses are optional and joined with semicolons, so "covers none of the ACs" and "whole + observation half" both render (`reference/report.md`). The compose hint lists only compositions whose verbs are rendered rows (`reference/decision-menu.md`). `## PR gate` `verification command` accepts one command per subproject, resolved by the diff's paths (`reference/assessment.md`).

## v7.0.0 - 2026-10-01

### Changed

- **gatekeep-pr judges mechanism, not delivery.** Each acceptance criterion splits into a mechanism half (code, tests, docs at the assessed head - `covered` or `gap`) and an observation half that is checked after merge, not here, and never blocks. A `gap` is a blocker; `partial`/`missing` AC coverage and the merge-proof claim rule are gone, so a "verified on staging" line in a PR body no longer withholds merge - the untested-path rubric row does. An AC no repository change can satisfy becomes a drafted ticket change (`drafted` -> `proposed` -> `resolved`) that withholds merge until a human edits the ticket or picks `merge anyway - accept AC<n> as impossible`. `/skill:check-delivery` states it takes no input from the gate and re-derives ACs and the shipped SHA itself.
- **Blocker or nit, nothing else.** The follow-up category, the `F#` namespace, and the owner column are removed. Doc drift beyond wording blocks; wording-only drift and style are nits. Doc fixes are drafted payloads applied only on a `fix` pick - the worktree is clean at every menu render and `push-docs` is gone.
- **Compact bottom-up report.** Sections render `Delivers` -> `Ticket changes` -> `PR comments` -> `Nits` -> `Blockers` -> one verdict line (`mergeable - <evidence>` | `fixable - <N> blockers` | `fixable - <withhold reason>`) -> menu, so the verdict is what a terminal shows. Items are one or two whole sentences with trailing locators; empty sections are omitted; verbatim output, payloads, and covered ACs print only under `show evidence`.
- **`fix` on every open-PR menu, whoever authored the PR.** Fork PRs apply it to the local `pr-<N>` worktree with `push` and `merge` `(not available: fork)`; authorship moves only `[recommended]`. Rows are `<n>. <verb> - <consequence>`; composed forms (`fix 2`, `fix nits`, `check <name> flaky | real | ci-broken`) live in the hint line.
- **Seven-step orchestrator.** `skills/gatekeep-pr/SKILL.md` is 69 lines: step table, wording rules, red flags. Each closed topic has one sibling owner: `reference/assessment.md` (step 2: worktree, config ladder, ticket fetch after the ladder resolves), `reference/findings.md` (step 5 integration), new `reference/report.md`, `reference/decision-menu.md` (two tables: consent and overlays), `reference/post-selection-loop.md` (fix wave, re-render, wait, merge preconditions, done-check, teardown); `verification-brief.md` keeps the three delegate sections. The static oracle `scripts/gatekeep-comment-reconcile.test.mjs` grows from 4 to 12 tests. Consumer `REVIEW.md` files that map Minor to "non-blocking follow-up" now read as nits.

## v6.2.1 - 2026-10-01

### Changed

- **Brainstorming entry is explicit opt-in.** `/skill:brainstorming` is the reliable discovery-and-entry path; explicit prose requesting brainstorming/the gauntlet also supplies consent when the skill is already loaded or an available instruction or route identifies it. Ordinary implementation requests and agent recommendations do not authorize tracker resets or worktree creation. Enforcement starts once opted in, and spec approval still automatically chains into planning and implementation.
- **Brainstorming instructions are shorter without dropping workflow rules.** Ticket handling and spec finalization now have two required-read reference owners; the main skill keeps entry consent, questionary, and named entry points. Existing ticket dispositions, critique verdict branches, summary degradation, approval, and amend/redraw contracts remain in place.

## v6.2.0 - 2026-09-30

### Changed

- Brainstorming questionary questions offer 2-4 labeled options and end `Recommendation: <letter> - <why>`; this format overrides `AGENTS.md` chat-style rules. Would-be yes/no or "may I" decisions are made and stated as assumptions instead of asked. A contradicted load-bearing premise is stated with its source and the design continues on it (the user overrides in reply) rather than blocking on accept-or-override. `deviates:`/`deferred:` dispositions are asked only when they change what the user observes post-ship, with the dispositions as the options; ticket-recorded decisions are adopted and cited unless a cited contradiction prevents it. Supersedes the gh-32 spec's accept-or-override and ask-even-when-ticket-recorded clauses.

## v6.1.0 - 2026-09-30

### Changed

- Minor code-review findings ride along in a `FIX_FIRST` fix round and never trigger one; a `SHIP` report ends the loop whatever Minors it lists. The whole-diff review's Minors land in the closure block as `whole-diff minors:` and the finish gate offers a one-shot `fix minors` reply. Re-reviews are scoped to a `## Fix delta` block (the whole-diff review and its re-reviews stay unscoped): a new finding outside it blocks only when Critical; `TRAJECTORY:` counts Critical and Moderate only. Telemetry counts `[Critical]`/`[Moderate]` into `blocker`/`major`. (#56)

## v6.0.1 - 2026-09-30

### Changed

- `flowGuards.specDirs` defaults to `["doc/specs", "docs/specs"]` and now governs telemetry spec/plan classification, the seal's plan exclusion, and the spec index; `gauntlet-telemetry-seal` selects records by their `spec:` field; `gauntlet-spec-index` ships as an esbuild bundle from `src/bins/`; `gauntlet_setting` gains the `flowGuards` key.

## v6.0.0 - 2026-09-30

### Changed

- **Breaking:** `skills/forge-skill/` replaces the former skill-authoring skill: one 68-line rules-first `SKILL.md` (pi and Claude Code conventions table, eleven authoring rules, a five-step edit procedure, an optional two-worker A/B test) and no `reference/` files; the three reference documents (Anthropic best-practices copy, persuasion research, subagent testing recipes) are removed. Consumers invoking the old `/skill:` name switch to `/skill:forge-skill`; AGENTS core `v8` routes skill, persona, and prompt edits to it. `forge-skill` is exposed to Claude Code as the sixth marketplace skill (`/gauntlet:forge-skill`). `scripts/model-literal-lint.mjs` drops its only path exclusion (`EXCLUDED_PREFIXES = []`).

## v5.23.1 - 2026-09-27

### Changed

- `gauntlet-spec-index` prints a one-line stderr note (`<corpus> corpus has <n> documents - too small for the confidence rule; no rows returned`) when a query returns no rows on a corpus under 10 documents; stdout and exit code are unchanged. The brainstorming scout carries the reason as `Predecessor: none (specs corpus too small: <n> documents)` / `Docs touched: none (docs corpus too small: <n> documents)`.

## v5.23.0 - 2026-09-27

### Added

- `gauntlet-spec-index` gains `--corpus specs|docs` (default `specs`, output unchanged). `--corpus docs` indexes project documentation - tracked and untracked non-gitignored `*.md` files matching `**/doc/**/*.md`, `**/docs/**/*.md`, `README.md`, `AGENTS.md`, replaceable through `- docs: <glob>` bullets under `## Spec index` in the gauntlet overrides file - into a second FTS5 table in the same cache, minus `doc(s)/specs`, `doc(s)/plans`, `node_modules`, `.pi/gauntlet`, `.worktrees`, symlinks and context drafts, and prints `score`, `path`, `title`, `snippet`. Both corpora share one confidence rule driven by a corpus descriptor (strong fields `title`/`goal` for specs, `title`/`headings` for docs). The brainstorming scout runs the docs query and renders `Docs touched: <path> - <section heading>` lines that round 2 weighs as documentation-impact candidates.

### Changed

- Spec-index cache schema is 3 (the `files` table is keyed by `(corpus, path)`); existing caches rebuild on first query. `#`/`##`/`###` lines inside fenced code blocks no longer count as the title or headings in either corpus.

## v5.22.0 - 2026-09-26

### Added

- `gauntlet-spec-index` gains a `state` column after `shipped_at` (`superseded` for a `- fully` banner directly under the title, `live` otherwise) and a repeatable `--exclude <path>` flag. `/skill:brainstorming` runs a second predecessor query at spec self-review from the finished spec's title, goal, and H2 headings and lists new `live` candidates at the review gate; the scout composes its first query from the ticket title and body.

### Changed

- `gauntlet-spec-index` applies a confidence rule before `--limit`: only terms in fewer than half the specs count as evidence, a row needs two distinct evidence terms in title or goal, and rows under half the best live score are dropped, so queries with no real match return zero rows. Live rows sort before superseded rows. The cache schema is version 2 and rebuilds on first use.

## v5.21.0 - 2026-09-26

### Added

- Council telemetry records chair activity and per-member severity/disposition counts in `derived.council`; `gauntlet-performance` groups council results by roster, reports chair summaries and contribution flags after five runs, and exposes the aggregates in JSON. The performance skill includes a council assessment in its reply.

### Changed

- `roasting-the-spec` audit lines and brainstorming's gate template carry `[<severity>]` and `raised-by: [...]` on every `Applied:`/`Deferred:`/`Rejected:` item, one item per line, `none` for an empty list. `gauntlet-performance` is split into section modules under `src/bins/performance/`; existing `runs` and `by version` output is unchanged.

## v5.20.0 - 2026-09-26

### Changed

- Telemetry is gauntlet-bound: the recorder binds only after `phase_tracker start brainstorm` armed the flow (a spec written outside the gauntlet gets no record), never stages or commits the record, and hides it through `<git-common-dir>/info/exclude` until `finishing-a-development-branch` seals it. The new `gauntlet-telemetry-seal` bin replaces `gauntlet-telemetry-salvage`: it stamps `shipped`, computes the diff, re-derives, and commits the record once before the PR push or the squash; a nonzero exit stops the landing. `gatekeep-pr` no longer mentions telemetry. Records are no longer marked `abandoned` on discard, and the recorder does not bind to already sealed records on disk; `spec_edits_after_ship` is no longer produced (the field remains declared and old records parse). Plain jj workspaces keep sealing on `phase complete ship`. In-flight branches with a committed record show it as modified until the seal.

## v5.19.0 - 2026-09-26

### Added

- `gauntlet-resume` accepts a spec seed: a one-token `.md` file tracked on main under a configured spec dir. The route (`skills/gauntlet-resume/reference/seed.md`) checks primary session, tracked, and not shipped, derives the branch name from the spec basename minus its date, reuses the worktree registered for that branch or creates it through `/skill:using-git-worktrees`, pins the spec, and continues in reconstruction. Reconstruction pairs a candidate plan with a spec tracked from base; a plan already at base reports `plan predates base; no post-base task evidence`.

### Changed

- `gauntlet-resume` arguments classify by token count then content: a file whose line 1 starts `# Handoff:` is a brief regardless of extension, a `.md` under a spec dir is a seed, an existing git worktree root or bare name is a worktree. "Never creates a worktree" narrows to "never `git worktree add` directly". Supersedes the matching clauses of `doc/specs/2026-09-17-gh-31-gauntlet-resume.md` and `doc/specs/2026-09-20-gh-40-gauntlet-handoff-shared-brief-contract.md`.

## v5.18.7 - 2026-09-24

### Added

- The telemetry recorder derives `modified_files` and diff buckets in plain jj workspaces through `jj` (remote trunk or local `main`/`master` as the mainline), with jj-named warnings and an intact record on any jj failure. (#51)

## v5.18.6 - 2026-09-24

### Changed

- `gauntlet-spec-index` prints the recorded modified-file paths that still exist in the repository in its `files` column, `;`-separated, with `missing` marking a telemetry record that has no list; the brainstorming scout renders them as a `Predecessor anchors` section for named predecessors. (#52)

## v5.18.5 - 2026-09-23

- The TDD RED step directs authors to reuse existing setup helpers and consolidate near-identical cases into parametrized or table-driven examples. (#49)

## v5.18.4 - 2026-09-23

### Changed

- Every skill reads and applies `## conventions` from the selected overrides file whenever present, without relevance filtering; this skill's named section wins on conflict while non-conflicting conventions still apply. (#48)

## v5.18.3 - 2026-09-23

- Happy-path verification runs command setup, execution, status capture, and summary generation in one self-contained shell call, preventing an unset command in a later call from reporting a false pass. Executable regression tests cover real local producer-consumer delivery, broken-delivery timeouts, exit classification, and worktree residue.
- `gatekeep-pr` reviews new or changed comment bodies against source before updating merge readiness after a push, after waiting, and immediately before merge. Source-confirmed defects enter the existing blocking findings; a new body delta invalidates prior merge consent, including `anyway`. Timestamp-only edits avoid repeat source review, and polling preserves the unreviewed comment baseline. (#46)
- Reviewer personas (`code-reviewer`, `spec-reviewer`, `conformance-reviewer`) are the sole owners of their report contracts; the request template and SDD reviewer prompts carry scope payload plus one pointer sentence, and the `Ready to merge?` variant is gone (#47).
- `code-reviewer` reports gain a `Reasoning:` line after `Verdict:`, three review rules, and a wider `touched-files:` qualifier.
- Recipient guidance lives in `receiving-code-review` only; the worktree `cwd` dispatch rule lives in `dispatching-parallel-agents` only; `scripts/ci.mjs` drops the two template `Behaviour-change:` pins.

## v5.18.2 - 2026-09-23

- `gatekeep-pr` refetches PR comments after every head move and diffs them against a `C#` ledger by comment `id` and `updated_at` (unchanged rows keep their `C#`; edited rows mint a new one and render the old as `superseded by C<new>`; vanished rows render `withdrawn`). claude-code-action's sticky in-progress placeholder (first line `Claude Code is working`) renders as `pending`, withholds pre-composed `merge-*` courses (`merge-squash anyway` overrides), and a new `wait` course polls the reviewer run for up to `timeout minutes` before re-rendering; a failed reviewer run renders `reviewer failed (<conclusion>)` and its check is inert - it never blocks merge. (#46)

## v5.18.1 - 2026-09-23

- Review dispatch tasks now carry the installed path of `reference/documentation-impact.md` so fresh reviewers do not flag the citation as missing. (#44)

## v5.18.0 - 2026-09-23

- Projects can declare end-to-end happy-path commands in a `## Happy path` overrides table (`Row | Paths | Command | Timeout`, contract in `README.md`); `writing-plans` selects the row covering the plan's files into an optional `**Happy path:**` header line (`plan_check` validates it and bans the command from tasks and wave prose), `subagent-driven-development` runs it once in the verify phase between code review and the conformance audit under `timeout -k 30s` via `bash -c`, and the `conformance-reviewer` reads the bounded transcript as runtime evidence (`passed` / `failed` / `not run`; a failure in code the change never touched is `rescope`, never `fix`). Fix rounds re-run it only when the round touches the row's paths or an open gap cites the transcript; the closure sentinel and the finish render carry a `happy-path:` line. Optional end to end - no section, no change.

## v5.17.1 - 2026-09-22

- Fix finishing's verification-skip check to inspect the working tree, index, and untracked files outside the configured telemetry directory, rather than comparing commits alone. Require a known clean verified commit; uncertainty or a failed Git check reruns verification. Add executable Git regression tests to CI.

## v5.17.0 - 2026-09-22

- `finishing-a-development-branch` runs the plan header's `**Verification:**` set once at ship: Step 1 skips when that set passed in this session's verify phase and `git -C "$WORKTREE" diff --quiet <verified commit> HEAD -- . ':!<telemetry.dir>'` is clean, so the gated flow verifies once before a PR and twice before a squash (the post-squash run stays). The landing menu is renumbered - 1 Push + PR, 2 Push + draft PR (`gh pr create --draft`), 3 Squash-merge, 4 Keep, 5 Discard (detached HEAD: PR, draft PR, Keep, Discard); overrides files that pin finishing option numbers need updating. `writing-plans` defines the header set for multi-service repos as the affected services' commands. `scripts/ci.mjs` pins the three landing headings.

## v5.16.3 - 2026-09-22

- The amendment human batch card carries what the reviewer funnel already knows: the header names the step that raised the batch and the plan consequence of applying as recommended (`from <trigger>; applying as recommended reopens <ids>; <phase consequence>`), each item quotes the reviewer's verdict verbatim on a `Reviewer:` line (`not reviewed - <rule>` for prefiltered items, `reviewer unavailable: <reason>` on a failed dispatch), and `Impact:` states the approved-contract shift per spec section instead of listing plan tasks. The finish-gate disposition bullet mirrors `Reviewer:` and `Impact:`. Supersedes the card fields of `doc/specs/2026-09-19-readable-amendment-gates.md`.

## v5.16.2 - 2026-09-22

- gatekeep-pr: `SKILL.md` is a flow-ordered body under 250 lines; the assessment phases, finding IDs and dispositions, consent table and courses, and the post-selection loop move to `skills/gatekeep-pr/reference/{assessment,findings,decision-menu,post-selection-loop}.md`, each rule owned once. The CI telemetry-salvage probe reads `reference/post-selection-loop.md`. (#43)

## v5.16.1 - 2026-09-20

- gauntlet-handoff follows the shipped pi-cohort 7.1.0 `handoff` skill: a skill cannot expand `/skill:handoff`, so step 2 reads cohort's `skills/handoff/SKILL.md` from the session skill list and follows its procedure; the brief path comes from cohort's `Handoff written:` report line (`Handoff not written:` is a STOP) instead of being recomputed; the minimum is stated as pi-cohort >= 7.1.0 in README and the brief contract. (#40)

## v5.16.0 - 2026-09-20

- Skills never name a provider or model: `subagent-driven-development` drops its `## Model Selection` tier table for a one-place `## Model` rule (a dispatch's `model:` is omitted, or carries a `gauntlet_setting` value, a user-named model, or the main loop's own string); `doc/configuration.md` gains `### Dispatch model precedence`; `scripts/model-literal-lint.mjs` bans provider/model literals in `skills/`, `agents/`, `extensions/` from `scripts/ci.mjs`. `forge-skill` widens its trigger to personas and prompt templates and adds `## Authoring rules` (imperative voice, low conditionality, minimal diff, oversized-skill extraction); AGENTS core `v6` makes it binding for every skill, persona, and prompt edit. `shape-ticket` and `conformance-check.md` name the main-loop-string provenance explicitly. (#42)

## v5.15.0 - 2026-09-20

- New human-only `/skill:gauntlet-handoff`: invokes pi-cohort's `handoff` skill (`--out <path>` or `--key <name>`; default key = the run worktree's branch, `/` flattened to `-`, file `<tmpdir>/pi-handoff/<key>.md`) and appends the gauntlet `## Process state` section in the layout fixed by `skills/gauntlet-resume/reference/brief-contract.md` (`## Producers`); stops instead of writing when the skill is absent or the installed cohort still writes that section itself. `/skill:gauntlet-resume` with no arguments lists the briefs under `<tmpdir>/pi-handoff/` for a human pick, and a token that looks like a path is always a brief file (missing -> stop, never a scan). `scripts/ci.mjs` gains a drift lint (`scripts/brief-contract-lint.mjs`): the three process-state grammar lines may appear only in the contract file, both skills must cite it, and gauntlet-handoff may not carry cohort's core headings. Requires pi-cohort >= the release shipping [pi-cohort #18](https://github.com/jjuraszek/pi-cohort/issues/18) (exact version filled at release). (#40)

## v5.14.0 - 2026-09-20

- Specs carry the ticket's acceptance criteria verbatim in a required `## Acceptance criteria` section, one disposition per row (`in-scope`, `deviates: <why>`, `deferred: <where>`, `venue: <env> - <observation>`; `none - <reason>` when there is no ticket or no ACs). `brainstorming` extracts heading-scoped rows and lints the section's presence, `gatherer` quotes the raw rows, `spec-council-member` flags dropped/reworded rows and invalid deferrals, `conformance-reviewer` and `conformance-check` read the section as origin (`in-scope`/`venue:` rows are requirements, `venue:` observations never block), `writing-plans` tables only `in-scope`/`venue:` rows, and `finishing-a-development-branch` lists `venue:`/`deferred:` rows in the PR body. `scripts/ci.mjs` pins the new tokens. (#41)

## v5.13.0 - 2026-09-19

- Post-approval spec amendments go through a reviewer-first funnel (`skills/brainstorming/reference/amendment-surface.md`): a fresh `spec-council-member` in `Mode: amendment-review` clears evidence-backed factual corrections that touch no human-owned section, a deterministic prefilter sends descopes and acceptance-criteria edits to the human, and escalations render as one readable batch (what / why / example / recommended, real alternatives only) with a one-reply grammar and the standing-grant offer; each batch lands as one `amend:` commit with per-item records. The spec gate offers the grant. `finishing-a-development-branch` runs eligible conformance `accept` gaps through the same funnel before the disposition menu and lists auto-applied amendments above the ship options. `brainstorming/SKILL.md` shrinks; `scripts/ci.mjs` pins the new tokens.

## v5.12.1 - 2026-09-19

- Fixed: `gauntlet-telemetry-salvage` and `gauntlet-performance` no longer crash with `ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING` when run from an npm-installed copy - both bins are now committed esbuild bundles (sources in `src/bins/`, rebuild with `npm run build:bins`), guarded by a CI freshness check, bundle pack assertions, and a packed-install smoke test. (#39)

## v5.12.0 - 2026-09-19

- New human-only `/skill:gauntlet-performance` and parse-only `gauntlet-performance` bin: the CLI digests committed telemetry records (current repo, plus `--dir <path>` repos; `--since <version>` narrows; `--json`) into per-run rows and per-version p50/max, and the skill turns the digest into one example-led recommendation, cornerstones, and a three-item menu (render on request, ticket via `shape-ticket`, drill-down). `gauntlet-telemetry-salvage` now stamps a record still `in_progress` with no ship phase as `status: shipped` + `shipped_at` at landing (`present`/`restored ... (marked shipped)`, `unfinished` under `--check`); `finishing-a-development-branch` and `gatekeep-pr` carry the new lines. The gh-37 record on this repo is backfilled to `shipped`. (#35)

## v5.11.0 - 2026-09-18

- `checkoutOf` falls back to `jj root` when `git rev-parse` fails, so `plan_check`, Guard 2, and telemetry resolve the checkout inside a plain (non-colocated) jj workspace; colocated jj repos still resolve through git first. The settings loader goes through the same resolution via a new sync `checkoutOfSync`, and telemetry records bound to a jj workspace carry a one-time `record written, not committed: not a git checkout` warning instead of a failed `git commit` per checkpoint. (#38)

## v5.10.2 - 2026-09-18

- The telemetry record is a deliverable: brainstorming, `finishing-a-development-branch`, and `gatekeep-pr` name it beside the spec, and a new shipped `gauntlet-telemetry-salvage` bin restores a record that a plan strip or a fix commit deleted (from the deleting commit's parent, as one `telemetry: ` commit, exit 0 for valid invocations, never pushes). Finishing strips the plan on the feature branch before the Option 1 squash; gatekeep-pr checks at assessment, restores after each fix wave, and restores as the first step of a merge course. CI pins the bin, its test, its tarball imports, and the rule's presence in the three skills.

## v5.10.1 - 2026-09-18

- `skills/brainstorming/SKILL.md`: restore precision the 5.10.0 dedup dropped - first-feature round 1 lists the concrete decisions (public types/files/routes/identifiers; abstraction location/responsibility/boundary; schema entity names/field types/indexing), doc updates ship in the same commit as the code, the premise note is full sentences and an unverified claim is not a stop, a multi-concern request is decomposed rather than designed as one spec, 300-500 words is a target per round, and the gather-stop red flag links to `gatherer.md`.

## v5.10.0 - 2026-09-18

- Council provenance: member findings (except `over-spec`) end with `probed: <source or check> - <result> | none`; the chair tags each suggested edit `grounded:` or `hypothesis:` (`external-ref:` and `over-spec:` clusters stay untagged); `roasting-the-spec` probes `hypothesis` data-shape claims once (bounded, read-only, artifact at hand) before applying, else lands them as one grouped Open Question per artifact; `Applied:` audit lines carry the probe.
- Standing amend approval: a chat instruction that waives per-diff review ("auto-apply amends, stop only for redraws") lets brainstorming's amendment step render the diff and continue; redraws and the spec gate still stop; the grant is quoted in each amendment commit body. Limitation: back-to-back amendments with no user input between them count as one in telemetry `derived.amendments` (coalesced until the next input event).
- `skills/brainstorming/SKILL.md` states each rule once; Checklist and all 12 Red Flags link to owning sections, with no gate, step, red flag, or dispatch field removed.
- CI pins the new persona and skill tokens.

## v5.9.1 - 2026-09-17

- Process in primary, work by path: `plan_check` roots at the plan's checkout, settings load from the session cwd's checkout toplevel, the branch-switch guard evaluates the command's `-C`/`cd` target, telemetry commits on the spec's checkout, and ship detection accepts `git -C <worktree> push` / `merge --squash`. Stage skills carry the worktree path as a value (dispatch `cwd`, `git -C`, subshell) - a new CI lint keeps them that way; `finishing-a-development-branch` takes `<worktree-path>` as a mandatory argument. Requires git >= 2.31. ([#37](https://github.com/jjuraszek/pi-gauntlet/issues/37))

## v5.9.0 - 2026-09-17

- Added `gauntlet-spec-index`, a build-on-query FTS5 search over root and one-level service spec corpora with a per-worktree cache and telemetry-enriched tabular results; brainstorming uses it to find predecessor specs. Requires Node >=24.15.0. (#34)

## v5.8.1 - 2026-09-17

- chase-bug hotfix: the implementer proves its worktree binding first, addresses every mutating git command with `git -C`, runs with a fresh context, and the parent aborts non-destructively on any primary-checkout drift after each implementer return; `ci.mjs` asserts the guard text ([#36](https://github.com/jjuraszek/pi-gauntlet/issues/36))
- `gauntlet-resume`: same-repository worktrees resume from a pi session launched in the primary checkout; cross-repository targets still stop, and reconstruction addresses the resolved worktree by path.

## v5.8.0 - 2026-09-17

- New extension `telemetry`: records one committed YAML record per gauntlet run at `.pi/gauntlet/telemetry/<spec path>.yaml` (phase timing, model/thinking snapshots, per-persona dispatches and tokens, reviewer findings, gate and fix-round counters, plan totals, last test result, diff buckets and modified files at ship), keyed by spec path and continued across sessions; pathspec-commits the record at checkpoints; reconciles a failed ship command; freezes after squash/PR/discard. During brainstorm a `write` into a spec whose record is shipped is blocked (`edit` passes). Settings `piGauntlet.telemetry.{enabled,dir,buckets}`. (#33)
- `yaml` is the package's first runtime dependency; CI and local checkouts run `npm install` before the test suite. `verify-before-ship` shares its default test-command list with the resolver module (no behaviour change).

## v5.7.0 - 2026-09-17

- `gauntlet-resume` (new, human-only, `disable-model-invocation: true`): the sole re-entry point into an interrupted gauntlet flow from a fresh session. Input is a pi-cohort `/handoff` brief (file or pasted; grammar in `skills/gauntlet-resume/reference/brief-contract.md`) or a bare worktree that already holds a spec (`reference/reconstruction.md`). Restores `phase_tracker` / `plan_tracker` state via `start brainstorm` + `skip` with `resume:` reasons, re-runs `plan_check` before implement-or-later, stops a ship-stage brief at verify, never creates a worktree, never infers approval from artifacts. Free-form prompts redirect to `/skill:brainstorming`.
- `writing-plans`: "Resuming with a spec in hand" removed; `start plan` is skipped when the phase is already `in_progress` (a `gauntlet-resume` arrival).
- Removed the three remaining `intercom` references (pi-intercom no longer exists); `scripts/ci.mjs` asserts both retirements stay absent.

## v5.6.2 - 2026-09-17

- `brainstorming`: the lookup rule distinguishes current-state facts (looked up) from decisions about what should happen (asked, even when a ticket recorded one earlier); the `Recommendation:` suffix binds questionary questions only, not the skill's git-state, design-round, or spec-gate approvals; the premise note may be questionary question one. Follow-ups from the #32 post-ship assessment. (#32)

## v5.6.1 - 2026-09-17

- `brainstorming`: the questionary looks up questions the code, docs, or issue tracker already answer instead of asking; every question it does ask ends with `Recommendation: <answer> - <why>` (including the ask to accept a corrected fact); before approaches, a plain-prose premise note in chat names which design-dependent claims the sources support, disprove (with the corrected fact and where), or leave unverified - a contradicted claim stops the flow until the user accepts the correction or explicitly overrides, with the outcome recorded in the draft. One checklist pointer, one Red Flags entry. (#32)
- AGENTS core v4: exactness via the example, no inline SHAs, no spiderweb replies.

## v5.6.0 - 2026-09-16

- `plan-tracker`: pending-suffix rule enforced at runtime - an `update` that would leave a `pending` task ahead of a started or finished one is rejected with a message naming every offending task, the legal fixes, and the current snapshot; state is unchanged and widget replay / `phase_tracker` ignore the rejection. `update` never sets `pending`. New terminal status `skipped` (`⊘`, not applicable in this run, counted done). `init` accepts `{ name, status }` elements (mixable with strings) to recreate a list with known statuses. Registered with sequential execution. Counts are labelled `done` (`complete + skipped`).
- `phase-tracker`: `implement` auto-completes when every task is `complete` or `skipped`.
- `check-delivery`, `gatekeep-pr`, `subagent-driven-development`, `brainstorming`: tracker usage aligned with the rule - a skipped stage is `skipped`, gatekeep-pr inits four stages and adds claims/review/consent progressively, wave fan-out marks `in_progress` in increasing index order, the amendment path re-inits with statuses instead of setting tasks back to `pending`.

## v5.5.4 - 2026-09-14

- `phase-tracker`: new `phase_tracker` action `grant_fix_rounds` records an explicit human approval of N more conformance fix rounds (reason quotes the human), accepted only while the cap block is live; each qualifying implementer wave spends one granted round, credits replay with the session and reset with the audit latch. The cap-block message now leads with that action and names the exact `.pi/settings.json` for the `enforce: false` last resort (applies without restart, whole-block precedence).
- `gauntlet_setting` is registered with sequential execution, so a settings write and a verifying read batched in one message run in order.
- `conformance-check.md`: an explicit human approval re-enters the fix loop via `grant_fix_rounds`; without it escalation stays terminal.

## v5.5.3 - 2026-09-13

- `code-reviewer`: verdict is a stated function of severity - a Critical or Moderate finding means `FIX_FIRST`, Minor-only and clean reports mean `SHIP`, matching the orchestrating skills. (#30)
- `phase-tracker`: two new closure-review blocks inside a brainstorming-entered flow once `verify` is in progress and a conformance audit has been observed - a lone top-level `agent: "implementer"` `subagent` dispatch is blocked (one-task `tasks` wave is the only isolated shape), and an implementer dispatch past `closureReview.maxFixRounds` is blocked with the escalation text. Rounds are counted from non-error results carrying an implementer child; the counter resets with the audit latch. `closureReview.enforce: false` disables both.
- `closureReview.maxFixRounds` default 2 -> 3.
- `conformance-check.md` / `dispatching-parallel-agents`: retries inside the conformance loop are one-task `tasks` waves and count against the cap.

## v5.5.2 - 2026-09-13

- `release.sh <level>` promotes the CHANGELOG `## Unreleased` section to `## vX.Y.Z - <date>` and commits it with `package.json` in the single `Release X.Y.Z` commit, so `patch`/`minor`/`major` now work here (the `current`-only path is gone). New CONFIG field `CHANGELOG_HEADING`.
- Release skill: a user instruction naming the level is the approval - no proposal step or re-confirmation; bundled follow-ups run after `verify`.
- AGENTS.md rewritten to always-on essentials plus routing; shared core bumped to v3. Persona frontmatter knobs table and pin rationale moved to `doc/personas.md`. Gold rule scoped to agent-initiated writes; a user instruction naming the write is its confirmation.
- Added `.pi/gauntlet-overrides.md` (`tracker: github`, release path, write-gate carve-out for user-named writes).
- `verification-before-completion/reference/conformance-check.md`: the conformance fix round is one parallel `implementer` `tasks` wave (greedy `Gn` selection, `conflicts` partners held) -> `git apply` -> scoped tests -> delta re-audit. Per-gap `spec-reviewer`, per-round `code-reviewer`, and the per-round full test set are gone. New **Convergence** step after every `CONFORMS`: full `Verification` set once, one direct `code-reviewer` over `git diff <r0-head>..HEAD`; repairs re-enter the round as a `conformance fix CR` wave that counts against `maxFixRounds`. Finish grammar, personas, and settings unchanged.

## v5.5.1 - 2026-09-10

- `linear`: copyable, version-scoped recovery for attachment-download 401s resolves the decrypted credential through linearis instead of reading encrypted token storage. Restricts credential delivery to HTTPS Linear uploads, rejects redirects, and checks downloaded bytes; an offline regression executes the documented example.

## v5.5.0 - 2026-09-10

- `writing-plans`: every task carries a `**Tests:**` block - scoped commands anchored to the task's `Test:` paths, optional `via:` entry point, or `none: <category>`; the plan grammar `plan_check` enforces moves to `skills/writing-plans/reference/plan-contract.md`. (#28)
- `plan_check`: new `tests-block` check (block present and well-formed, every command segment names a task `Test:` path, no broadening selectors or `cd`/`sh -c`/`eval`/`$(`, no segment equal to a header `**Verification:**` segment); `header-entrypoint` compares `Run:` payloads by segment, so `npm test` no longer slips past `npm test && npm run lint`; `Test:` entries no longer count as file ownership in `wave-file-disjointness`. (#28)
- `subagent-driven-development`, `test-driven-development`, prompts, `spec-reviewer`: `SCOPED_TEST_COMMANDS` comes from the `Tests:` block; implementer reports `met`/`unmet` per command and per `via:`; the spec reviewer treats the task contract as a supplement the anchored spec overrides. (#28)

## v5.4.0 - 2026-09-10

- `subagent-driven-development`: a stalled review fix loop runs one escalated fix round (`implementer`, `context: fresh`, model from new `piGauntlet.escalationLoop.implModel`, default main-loop model + thinking) before stopping; the stop is a one-screen problem note (`stop-note.md`) with concrete fix options, replacing the trajectory-log escalation report. `gauntlet_setting` gains the `escalationLoop` key. (#29)

## v5.3.7 - 2026-09-10

- `brainstorming`: the standalone "does this replace a prior spec" question is gone - the gather scout names candidate predecessor specs and round 1 states them; the design is presented in two rounds (architecture/components/data flow, then errors/testing/docs) with one approval each. (#27)
- `brainstorming`: new `## Amending an approved spec` section - diff + one-line impact approval, `plan_check` re-stamp, redraw test for large changes; `writing-plans`, `subagent-driven-development`, `finishing-a-development-branch` link to it instead of "frozen spec" wording. (#27)
- `plan_check`: `quote-integrity` treats a required literal equal to the header entrypoint as satisfied by the header, so a spec line carrying both a scoped command and the full-suite entrypoint no longer forces a spec edit. (#27)
- `brainstorming`, `subagent-driven-development`: Red Flags lists replaced by exact 10-bullet one-sentence lists. (#27)
- `phase-tracker`: restarting `implement` clears the conformance-dispatch latch, so a verify re-entered after an amendment rewind reruns the closure gate. (#27)
- `writing-plans`: plan-split decomposition and `brainstorming` first-feature decisions are stated, not confirmed - no standalone approval prompts. (#27)

## v5.3.6 - 2026-09-08

- `plan_check`: new `waiver-literal` check (9 checks) - a `waived:` coverage row whose requirement names an inline code literal fails; `writing-plans` restates the waiver criterion (out of scope **and** excludes work) and requires cross-cutting requirements to list every deciding task. (#25)
- `spec-reviewer` (prompt + persona): each value/threshold/trigger clause carries `spec-condition:` / `code-condition:`; a mismatch caps the clause at `PARTIAL` regardless of passing tests. (#25)
- `code-reviewer` (persona, generic template, SDD prompt): report-level `Behaviour-change: yes | no` sentinel on every report; `subagent-driven-development` routes a `yes` fix round through SR before CR. (#25)

## v5.3.5 - 2026-09-08

- `linear`: section 3 gains a `Download` row (`linearis files download <url> --output <path>`); section 8 gains a row for the linearis 2026.7.0/2026.8.0 Bearer-prefix bug on personal API keys (a 401 on `files download` while `issues read` works is not an auth problem - do not re-auth; [linearis-oss/linearis#300](https://github.com/linearis-oss/linearis/issues/300)), and the generic 401 row defers to it.

## v5.3.4 - 2026-09-07

- `spec-council-member`, `spec-council-synthesizer`, `conformance-reviewer`: the `over-spec` rules rewritten as short numbered imperatives so smaller council/closure models follow them; no semantic change (verified by an independent parity review).

## v5.3.3 - 2026-09-07

- Subtractive review pass: `spec-council-member` gains the `over-spec` finding kind (three-leg predicate: outside the problem, unrequested by human input, unnecessary to deliver; never cuts verbatim human input) and a mandatory `lean:` close line; `spec-council-synthesizer` preserves `over-spec:` clusters, adjudicates them against leg-3 rebuttals only, and tallies `lean:`. `roasting-the-spec` passes the verbatim human input to members and chair, requires `^lean:` in both probes, and applies an accepted over-spec cluster as a cut with an `Applied: over-spec: ... -> cut (was adds: ...)` audit line; `shape-ticket`'s probe follows. Closure: `conformance-reviewer` reports spec-laundered excess once as `UNAUTHORIZED` (origin literal unchanged; provenance in `evidence:`), and `UNAUTHORIZED` rows now follow `recommended:` like every other verdict - contained removals auto-run in the fix loop with the spec path added to `touched-files`. `scripts/ci.mjs` pins the new tokens and the retired always-defer rule. Spec: `doc/specs/2026-09-06-subtractive-review-pass.md`.

## v5.3.2 - 2026-09-06

- Plan coverage: `## Spec coverage` rows accept the exact owner `Verification` for requirements the plan header's `**Verification:**` command proves. `table-closure` closes such rows (mechanical row, unparseable anchor, or literal-free anchor -> finding; never counted as task coverage); `quote-integrity` resolves their literals by verbatim containment in the backtick-stripped header. Orphan-owner reason now names `Verification`; anchor-parseability is checked once per row. `header-entrypoint` unchanged. `writing-plans` documents the owner form with a scoped-tests / final-suite example. Spec: `doc/specs/2026-09-06-gh-24-final-verification-ownership.md` (closes #24).

## v5.3.1 - 2026-09-06

- Task tracking: planning initializes the list once; execution starts and completes existing indices explicitly. Execution retries and fix loops reuse their task; conformance adds only new remediation gaps and reuses their `Gn` indices across rounds.
- `phase_tracker`: explicit implement/verify completion rejects recorded pending or in-progress tasks under the existing flow guards. Terminal-negative `failed` tasks remain failed; existing escalation rules still apply. Sequential tool execution prevents same-batch tracker updates from being read too early. Requires Pi 0.85.1 or newer; no new settings or tracker schema.
- Foreground flow dispatch: agent calls explicitly set `async: false`, preserving independent implementation, per-patch SR and council fan-outs. Final order is parent full verification -> whole-diff CR -> conformance; removes async review/test overlap and its classification/polling branches. Pi-cohort's `forceTopLevelAsync` setting is incompatible with this policy.
- Verification: runtime regressions and real Pi batch ordering pass. Behavioral diagnostics retain observed model-following limits: missed task reopening, an omitted async flag and malformed deferred-gap output. These are documented limits, not claims of infallible tracking or runtime enforcement of foreground dispatch. Spec: `doc/specs/2026-09-06-task-tracking-reliability.md`.

## v5.3.0 - 2026-09-04

- `chase-bug`: the real-bug verdict menu gains a fourth row, "Implement hotfix now", for small, evidenced, urgent fixes - a middle ceremony tier between the trivial carve-out and the full gauntlet. It hands off to the new companion `skills/chase-bug/hotfix.md`: dedicated `hotfix/<slug>` worktree, one implementer (TDD), one code review as the last mutation gate, an advisory conformance pass, then an unpushed squash commit on the default branch with guaranteed worktree/branch cleanup (or a PR when the pick says "as a PR"). Three safety invariants (no schema/persistence change, no public-contract change, one-commit rollback) gate the row's availability; three judgment predicates steer `[recommended]`. Triage itself stays read-only; the row is reachable only through the verdict menu. Zero changes to finishing, SDD, verification, extensions, or ci.mjs. Spec: `doc/specs/2026-09-03-chase-bug-hotfix.md`.

## v5.2.3 - 2026-09-01

- Isolated `subagent` dispatch examples now mint an OS-temp report directory and use absolute `output:` paths, preventing reports from being captured in and deleted with throwaway worktrees. The parallel-dispatch Output capture guidance now distinguishes that isolated failure mode from non-isolated shared-working-tree commit/overwrite risk. Fixes #23. Spec: `doc/specs/2026-09-01-gh-23-absolute-report-paths.md`.

## v5.2.2 - 2026-09-01

- `linear` skill: the once-per-session `linearis issues usage` sweep no longer requires authentication. `usage` prints local help and makes no API call, so gating it on `auth status` skipped the cheap staleness check exactly when the agent was already degraded; it now runs whenever the binary is present. Also drops a dead "or the MCP path is in use" skip clause - the sweep sits inside the present-binary branch, and MCP is the fallback only when the binary is missing. Prose only, no code or config surface. Follow-up to #22; spec `doc/specs/2026-09-01-gh-22-linear-cli-verification.md` amended to match.

## v5.2.1 - 2026-09-01

- `linear` skill: seven `linearis` invocations corrected against the installed CLI (2026.7.0) - the nonexistent `issues comment-edit` becomes `issues edit <comment>`, `reply` takes a root discussion thread ID, `edit-reply` takes `<reply>`, `files upload` takes `<file>` (two occurrences), `attachments create`'s issue positional is optional, and gotcha (e) now documents two distinct relation flag sets (`relations add` has no `--blocked-by`). Setup is **preferred, not required**: a missing or unauthenticated `linearis` degrades and reports instead of blocking the run (MCP stays the fallback for a missing binary only). Drift resistance added in place - a once-per-session `linearis issues usage` consult for the issue-domain rows, a visible verified-against stamp under the quick-reference table, and one narrow parser-shape row in the failure table. Fixes #22. Spec: `doc/specs/2026-09-01-gh-22-linear-cli-verification.md`.

## v5.2.0 - 2026-08-31

- **`plan_check` deterministic plan checker (new tool).** `phase-tracker` now registers `plan_check({ planPath })`, running 8 mechanical plan-vs-spec checks (table closure, quote integrity, anchor resolution, path existence, placeholder scan, wave file-disjointness, solo-line presence, header-only entrypoint) from a pi-free library at `extensions/lib/plan-check.ts`. Fail-closed: it never throws, and findings are returned for the main model to fix autonomously.
- **Implement-start gate (enforcing by default).** Inside a gauntlet flow, `phase_tracker({ action: "start", phase: "implement" })` is rejected unless a passing `plan_check` stamp exists and both the plan and spec files still match their stamped content hashes. Sixth flow guard, block-only, no new settings key - disable with `piGauntlet.flowGuards.enforce: false`. Outside a flow, `plan_check` acts as a plain linter.
- **`writing-plans` Self-Review** is now one deterministic-checker bullet plus seven judgment bullets; the mechanical checks are no longer LLM-attested.
- **`Parallel-safe:` structural probe.** The three consumer skills (`dispatching-parallel-agents`, `requesting-code-review`, `subagent-driven-development`) replace silent degradation with an explicit probe -> one reviewer re-ask -> explicit sequential fallback, with the `<group>` production now defined at the canonical consumer. Prose-only; the five pinned producer grammar copies are untouched. Fixes #19. Spec: `doc/specs/2026-08-31-gh-19-deterministic-plan-checker.md`.

## v5.1.0 - 2026-08-31

- New skill `linear`: package-owned home for all linearis mechanics (verb reference, six gotchas, multi-line body pattern, ID-cache convention, failure modes, MCP fallback) and the five-key overrides `## Issue tracker` schema, including the explicit `tracker:` off-switch (`linear` / `github` / `none` - exclusive selection, zero probing when non-Linear). shape-ticket, check-delivery, and chase-bug slim to detection + a `/skill:linear` routing line (chase-bug's fabricated `linearis comment` example fixed); brainstorming's gatherer fetch-path definition honors the off-switch; `./skills/linear` joins the Claude Code marketplace allowlist (five exposed skills). Fixes #17. Spec: `doc/specs/2026-08-31-gh-17-linear-skill.md`.

## v5.0.8 - 2026-08-31

- shape-ticket: ticket bodies must be self-contained - new wording contract in `skills/shape-ticket/reference/ticket-wording.md` (repo-stranger reader, strip-test, plain-words lead + example per asserted failure, jargon defined, references demoted to deletable parenthetical pointers, big chunks linkable with a summary line - no spiderman tickets). Wired into the draft step, every roast brief (members, worker fallback, runtime conditional; fidelity exempts contract-driven unpacking from `added`), and the repair-mode no-op check (a violating body is non-conforming and gets a proposed rewrite). Generic repo density norms can no longer override ticket prose; only an explicit ticket-wording overrides section can. Fixes #18. Spec: `doc/specs/2026-08-31-gh-18-self-contained-ticket-wording.md`.

## v5.0.7 - 2026-08-31

- `subagent-driven-development`: the after-all-tasks whole-diff code review and the full verification set now run **concurrently by default** (async review dispatch + foreground verification in the same turn), gated by a fail-closed write-destination classifier over the plan's `**Verification:**` commands - a set that rewrites tracked files (write-mode formatters, autofixers, codegen, migrations) degrades to today's serial order with a one-line notice, never a prompt (gh-21).
- Join discipline: no disposition of either result (fix dispatch, finding triage, verify-complete claim, `conformance-reviewer` dispatch) before both results are in hand; verification-result invalidation generalized to any post-join fix commit; new Red Flags line enforcing the join.

## v5.0.6 - 2026-08-27

- using-git-worktrees: worktree creation never runs tests. Step 3 ("Verify Clean Baseline", full test suite) is replaced by "Verify Clean Base": a bare `git status --porcelain` check on the source checkout (untracked counts as dirty), run pre-creation on fresh paths; dirty -> report verbatim + ask, never test, never auto-stash. Report-only provenance note when branching off a non-default branch; Step 4 reports `Base: <ref> (clean)` instead of a test result; Step 2b's gitignore commit is pathspec-limited so proceed-with-dirt never absorbs staged changes. Rebase-time re-testing in "Keeping a Worktree Current" is unchanged. Fixes #16. Spec: `doc/specs/2026-08-27-gh-16-worktree-creation-no-tests.md`.

## v5.0.5 - 2026-08-26

- chase-bug: the reporter-facing response draft is now conditional on an **addressable** origin. Intake records a response target (GitHub issue / tracker ticket origins have one; Slack paste / free text do not - `none`), settable mid-chase by an explicit ask ("comment on gh-14"); gate 2 (`send it`) exists only where a push will happen (no write path -> ungated copy-paste block; no target -> no draft at all); unaddressable origins end in a rendered four-field verdict summary, menus reworded accordingly (`Finish with rendered summary`), gate count relaxed to "at most two chase-bug-owned human gates". Spec: `doc/specs/2026-08-26-chase-bug-conditional-response-draft.md` (partially supersedes `doc/specs/2026-08-23-gh-12-chase-bug-triage-skill.md`, response-gate scope only).

## v5.0.4 - 2026-08-26

- `spec-reviewer` (persona + dispatch template, lockstep): decomposes its anchored spec lines into atomic clauses with one verdict row per clause (`Per-clause status:`, `C-n`); plan/task code snippets declared non-authoritative for review (a diff matching a snippet never proves compliance); reads every diff-touched file in full, not just hunks, reporting any file it could not exhaust.
- `subagent-driven-development`: reviewer framing reworded to match (change-satisfies-spec, whole-file reads); dispatch shape unchanged.
- `writing-plans`: extraction re-walk ("every normative clause has a row"), a code-vs-anchor sanity Self-Review bullet, and a one-line declaration of plan code's review-time standing.
- README: reworked "The problem" section.

## v5.0.3 - 2026-08-25

- gatekeep-pr defaults to green exact-head CI evidence (gh-14): normative six-path "Evidence resolution" table at the top of verification-brief.md Section B (opt-out / failed-CI / CI-sufficient / pending / fallback / stale-head, top-down); the local verification command runs only on fallback/opt-out rows; source-discriminated Verifier output (`source: ci|local`) with the exact CI claim form `verified by CI: <check name(s)> succeeded on <sha> (run <url>)`; any blocking conclusion in the resolved set mints a `P#` with a third disposition `CI-infrastructure-broken` that triggers the fallback run; two new `## PR gate` keys `local verification: always` and `ci checks:`. Spec: `doc/specs/2026-09-06-gh-14-gatekeep-ci-evidence-default.md` (partially supersedes `doc/specs/2026-08-18-gh-9-gatekeep-pr-skill.md`, verification-evidence scope only).

## v5.0.2 - 2026-08-24

- Plan fidelity (gh-13): `writing-plans` task template gains a required spec-anchor line (`**Spec:** <path> § "<heading>" L<start>-L<end>`), a verbatim-quote rule for exact-string requirements, an extraction-first `## Spec coverage` table, and four mechanical self-review checks (quote integrity spec->task, anchor resolution, three-leg table closure, paths exist). `subagent-driven-development` spec-reviewer contract becomes spec+task: dispatches pass the spec path + the task's anchors in both modes and the Dispatch sketch, the spec wins every dispute, task-vs-spec divergence is unconditionally flagged with the spec literal, and `spec-reviewer-prompt.md` gains a `## Spec Authority` section plus `plan transcription gap` / `out-of-anchor-slice` finding labels. Spec: `doc/specs/2026-08-23-gh-13-plan-fidelity-anchors.md` (partially supersedes `doc/specs/2026-07-06-parallel-wave-spec-reviewer-dispatch.md`, SR contract scope only).

## v5.0.1 - 2026-08-23

- Council roast hardening: verification scope moves from the `spec-council-member` persona to dispatch task text (ticket roasts are content-only; spec roasts verify bounded - `rg`, explicit paths, `timeout`); persona gains a read-only invariant; explicit silence-kill control blocks (shape-ticket 5 min, spec-roast members 10 min, chair 15 min); shape-ticket mandates two-call dispatch (member fanout, then chair over usable files); mechanical usable-critique probe (`verdict:`/`addresses-problem:` headers, `consensus:` for the chair); targeted single retry of failed members only; quorum salvage (>= 1 usable critique -> chair runs with a `Coverage:` note, rendered to the user at brainstorming's gate and at shape-ticket's confirmation gate when coverage was partial). Spec: `doc/specs/2026-08-23-council-roast-hardening.md`.

## v5.0.0 - 2026-08-23

- **Breaking:** `skills/systematic-debugging/` removed (7 files) with active references cleaned (`dispatching-parallel-agents`, `forge-skill`, README); historical `doc/specs/**` and CHANGELOG references retained. Consumers referencing `/skill:systematic-debugging` must migrate to `/skill:chase-bug` for triage.
- New skill `chase-bug` (explicit-invocation-only): human-driven bug triage - origin intake, prior-report search (open + closed, own resolution ladder), three-phase read-only root-cause discovery with a run-falsification evidence bar, an evidenced verdict menu (real bug: file ticket / brainstorm now / respond-only, exactly one `[recommended]`; five negative verdicts with named citation sources), then a gated response-to-origin (exact `send it` confirmation). Baseline-relative zero-mutation invariant (`git status --porcelain --untracked-files=no` at invocation / pre-menu / end); origin text fenced as untrusted data; exactly two human gates. Exposed via the Claude Code marketplace (4-skill allowlist).
- AGENTS.md gold rule: agent-initiated writes to human-readable channels are gated on exact-text confirmation; obra coverage 12-of-14 -> 11-of-14 (total stays 16).

## v4.13.2 - 2026-08-21

- Review scoping and wave density (execution-latency pass): `spec-reviewer` never executes tests/linters/type-checkers and excludes code-quality opinions (CR's gate); `implementer`/`code-reviewer` run only dispatch-supplied `SCOPED_TEST_COMMANDS` (threaded through every SDD dispatch point, prompt templates, `requesting-code-review`, and the conformance fix loop; TDD skill gates tasks on scoped commands, full suite at verify); `writing-plans` defaults to dense waves - single-task waves require a named-blocker `Solo:` line; SDD binds exactly one initial code review per code-touching wave; `conformance-reviewer` gaps require an origin locator + verbatim quote (quotable notes only, malformed origin triggers a fresh audit; `UNAUTHORIZED` unchanged).

## v4.13.1 - 2026-08-20

- `gatekeep-pr`: dense output protocol - stable append-only finding IDs (`P#` blocking fixes, `L#` requirement/doc drift, `C#` verdict-neutral thread replies, `F#` owned follow-ups), bare-verb action vocabulary with selection grammar (`all`, ranges, exclusions), normative per-cell course table (one `[recommended]`, custom last, push and merge never bundled), fix-wave execution (file-disjoint batches, parallel edit-only implementers, one gate/re-review/push per wave), output done-check for external payloads with a `## comms style` overrides hook.

## v4.13.0 - 2026-08-20

- Claude Code plugin marketplace (gh-11): new `.claude-plugin/marketplace.json` exposes exactly three tracker-facing skills (`shape-ticket`, `gatekeep-pr`, `check-delivery`) to Claude Code in place - plugin `gauntlet`, marketplace `pi-gauntlet`, consumer setting `"enabledPlugins": {"gauntlet@pi-gauntlet": true}`. Exclusivity rests on `source: "./"` + `strict: false` + specific subdir paths; `"agents": []` suppresses the default `agents/` scan so pi personas never register as CC agents. Zero skill-body edits; the directory is excluded from the npm tarball and never read by pi.
- `scripts/ci.mjs`: new marketplace guard - identity pins (`gauntlet`@`pi-gauntlet`), source/strict/agents assertions, scan-leak entry ban, allowlist path + frontmatter existence checks, bundle-local `.md` reference integrity for allowlisted skills, and a negative npm-pack assertion for `.claude-plugin/`.
- README: new "Use from Claude Code" section - consumer settings snippet, register/install/enable distinction, `CLAUDE.md` symlink advice, folder-trust gotcha, and an 11-step smoke-test cookbook.
## v4.12.2 - 2026-08-19

- New `skills/shape-ticket/reference/split-axes.md`: the shared split test for tickets and specs - identity test (same precipitating failure / mooted outcome = one concern), user-observable outcome test, closed axis list with pass/fail examples, Never-axis list (fix location, service/repo/layer/team, "keep tickets small"), discovery-conversion exemption, fail-closed release-timing precondition gated on a documented `## Deployment` overrides section.
- `shape-ticket`: split rule rewritten around that test - one ticket is the default; each proposed slice carries a three-line justification block (root cause / outcome / axis) at the gate; roast brief gains a split-soundness axis with a `split-axis:` finding marker the parent scans from member files directly (the chair cannot clear it; merge auto-applied, pre-merge bodies kept for gate resurrection); two-tier sticky human override (deterministic failures need evidence, member-flag withdrawals resurrect on a plain yes). "Vertical/horizontal" vocabulary retired.
- `brainstorming`: scope check defaults to one spec; a multi-spec offer must render the three-line justification per spec and pass the shared test; failing splits are never offered.
- `writing-plans`: scope check splits on documented deploy topology (fail closed) or review-risk isolation - never service/contract/schema count.
- README: new `## Deployment` gauntlet-overrides section documented (deploy topology is a looked-up fact, never inferred; absent or monolithic topology disables the release-timing split axis).

## v4.12.1 - 2026-08-19

- `check-delivery`: two new `## Delivery` overrides slots - `synthesized AC gaps: block|soft` (default `soft`; `block` runs synthesized ACs through the same verdict matrix as authored ones, so an unexplained gap blocks) and `descope edits: strikethrough` (default none; on gate approval, ratified `proposed descope` AC lines are struck in the ticket body with an evidence-drafted reason, write order body -> comment -> status, surgical patch against the re-fetched body, whole-write manual degradation when no edit-body verb resolves). Single-ticket scope boundary recorded in the skill: sweep/reconciliation passes stay consumer territory.
- `shape-ticket`: the batched write may include one optional gated Reporter-note comment per approved issue (overflow of demoted Idea material; verbatim at the same single confirmation gate; missing post-comment verb degrades to manual posting, never silently dropped). Roast dispatch failure now retries once with fresh artifacts; a second failure is surfaced inline at the gate (`roast unavailable (dispatch failed twice: <reason>)`) instead of a silent note.
- README: both skills' contracts synced (slot docs, five-verb custom-tracker contract incl. `post comment`).

## v4.12.0 - 2026-08-18

- New skill: `check-delivery` - explicit-only post-merge detective control: proves an issue actually shipped (SHA-bound squash-aware default-branch landing, optional deploy-watch + delivery-target check, per-AC evidence with a 6-verdict table and reviewer script) before its tracker status advances; never writes a terminal state; single human-gated batched write with `Delivered: <sha>` marker idempotency; generic across `gh`/`linearis` with a 7-slot `## Delivery` overrides contract so consumer closeout prompts reduce to an overrides block plus a one-line wrapper.
- README: run narrative, flowchart node, and `## Delivery` overrides documentation; `finishing-a-development-branch` gains a one-line post-merge pointer.
- Historical spec docs: consumer-name occurrences replaced with neutral references.

## v4.11.0 - 2026-08-18

- New skill: `gatekeep-pr` - consent-gated pre-merge PR verification: read-only three-role brief, `REVIEW.md` rubric convention with a shipped baseline, deterministic authorship-aware consent menu, thin-wrapper contract.
- `plan_tracker`: additive `failed` task status (terminal-negative `✗`), excluded from the complete count.

## v4.10.0 - 2026-08-18

New skill: `shape-ticket` - the tracker-facing entry stage ahead of brainstorming.

- `shape-ticket` (user-invoked only, `disable-model-invocation: true`): creates or repairs exactly one tracker issue per run - Context/Problem/Idea/AC template, AC integrity gate (wishful/tautological hard stops, unspecified/external-input parking, deploy-window relocation, discovery-ticket conversion), vertical-only split rule, metadata audit, evidence gate, cheap council roast (`:low` model-suffix over the xhigh pin; worker fallback; failure never blocks), and a single human-gated batched write with post-approval re-fetch. Zero-config on `gh`/`linearis`; other trackers via the overrides `## Issue tracker` section.
- Overrides discovery ladder: the gauntlet overrides file is now found at `.pi/gauntlet-overrides.md` -> `<repo root>/gauntlet-overrides.md` -> `<repo root>/doc/gauntlet-overrides.md` (first found wins) - migrated across all skills' "Project overrides" blocks and inline references (Claude Code prep for #11).
- Shared AGENTS core v2: the "Ticket convention" section now points at `/skill:shape-ticket` (roast applied to the ticket body pre-write; no roast comments); propagated to pi-quiver, pi-cohort, pi-condense.
- `spec-council-member`/`spec-council-synthesizer` gain shape-ticket as a second sanctioned dispatcher (docs).

## v4.9.0 - 2026-08-14

Review fix rounds parallelize when the reviewer certifies disjoint findings.

- `plan_tracker`: new `add` action - appends tasks as `pending`, preserving existing statuses; fix sub-waves extend the tracker instead of re-initializing it (conformance fix rounds no longer wipe the implement phase's completed task list).
- `dispatching-parallel-agents`: new "Fix fan-out" section - reviewer-certified `disjoint` finding groups fix in one parallel wave (one implementer per finding, verbatim finding blocks, serial integration, one re-review); silent sequential degradation when no certificate is present.
- Reviewer contracts (`spec-reviewer-prompt`, `code-reviewer` template + persona, `conformance-reviewer`): global finding IDs (`F<n>`/`G<n>`), per-finding `touched-files`/`touched-resources`, and a shared `Parallel-safe:` partition grammar (drift-guarded copies across templates and personas).
- `subagent-driven-development`, `requesting-code-review`, `verification-before-completion/conformance-check`: fix loops reference the shared fan-out rule; `requesting-code-review` gains a minimal fix loop (2 rounds, then escalate); severity vocabulary unified on Critical/Moderate/Minor.

## v4.8.2 - 2026-08-14

Tracker-neutral skill wording - Linear is an example, not the canonical vocabulary.

- `brainstorming`: `## Linear Ticket Handling` renamed to `## Ticket Handling` (consumer overrides matching by name/topic keep working - the substring survives); filename convention now `With ticket: YYYY-MM-DD-<ticket-id>-<topic>.md` with `<ticket-id>` defined as a filename-safe slug of the tracker reference (Linear keys verbatim, e.g. `gh-123` for GitHub issue `#123`); plan headers and commit messages use the tracker's native reference form.
- `writing-plans`: plan header field `**Linear:** E-XXXX` -> `**Ticket:** <ticket-id>`; "same Linear ID" -> "same ticket ID"; commit example `(ref E-XXXX)` -> `(ref <ticket-id>)`.
- `finishing-a-development-branch`: squash-commit example `(ref E-XXXX)` -> `(ref <ticket-id>)`.
- AGENTS core: no-new-machinery rule added to the shared Code & Documentation Discipline section.

## v4.8.1 - 2026-08-12

Fix-loop escalation now tracks convergence, not just round count (#7).

- `subagent-driven-development`: new `## Fix-Loop Rounds` section - the reviewer, not the orchestrator, judges fix-loop trajectory. On every re-review the prior report is passed verbatim under a fixed marker and the reviewer ends with `TRAJECTORY: CONVERGING | DIVERGING | STAGNANT`; the orchestrator pattern-matches that line only. One extra fix round is granted at review 3 iff the verdict is `CONVERGING` with no Critical remaining (spec loop: `CONVERGING` alone); `STAGNANT` escalates immediately, even before the ordinary budget is spent; a missing/malformed line never grants. Escalation reports name reviews run, the final verdict, and whether the convergence exception fired. Applies uniformly to the spec-compliance and code-quality loops in sequential and wave modes; `When a Subagent Fails` and the conformance fix loop are unchanged.
- Both SDD reviewer prompt templates gain a `## Re-review: trajectory verdict` block with pick-first verdict precedence (STAGNANT > DIVERGING > CONVERGING) - any new finding makes the round DIVERGING even when the count fell.
- Validated on a small model (RED: old prose reproduced the rubber-stamp escalation and continued past stagnation; GREEN: 6/6 scenarios correct against the new section).

## v4.8.0 - 2026-08-12

- `writing-plans`: mandatory plan-time recon (fixed one-variable scout template writing a draft to the plan path); plan header `**Verification:**` command set (tests + style + format, header-only); per-task format-and-lint step; scoped-test and header-only-entrypoint Self-Review checks.
- `subagent-driven-development`: wave test gate runs the wave's declared commands only; SR-per-task + CR-per-wave stated as a commit precondition with a doc-only (SR-only) exemption; full verification set runs once at verify before the conformance dispatch; new Red Flags (SR+CR fusion; full run during implement).
- `phase-tracker`: advisory review-cadence flow guard - implement-phase parent commits warn when the last implementer postdates both reviewers. Presence-only, never blocks, honors `flowGuards.enforce`.
- **Behavior change** - `verify-before-ship` no longer watches `git commit` (still watches `git push` / `gh pr create`): local wave commits are not ship events, and warning on them trained per-wave full-CI runs.
- `verification-before-completion`: evidence-proportionality rule (scoped commands prove scoped claims; the full entrypoint proves phase completion, once at verify).
- `implementer`: REFACTOR runs task-declared tests, not "the full relevant test suite".

## v4.7.0 - 2026-08-07

Sanction the spec-in-hand resume gesture and guard the implement phase (#6).
Sessions that start with an approved spec from a handoff doc previously ran
fully unarmed - the observed incident implemented an entire plan inline in the
main loop with every enforcement surface dormant.

- `writing-plans` gains a "Resuming with a spec in hand" subsection: a
  state-detected handoff entry (branch on `phase_tracker status`) that verifies
  the spec, confirms approval, sets up the worktree, and arms `gauntletEntered`
  via the existing `start brainstorm -> skip brainstorm -> start plan`
  sequence, plus guidance for writing handoff docs. Prose only - no new skill,
  no new tracker action.
- Fourth flow guard in `phase-tracker`: a warn-once advisory on parent
  `write`/`edit` in the armed implement window (`implement` in progress, or
  `plan` complete with `implement` still pending), exempting
  `flowGuards.specDirs` plus each spec dir's sibling `plans` dir. Advisory,
  never blocks (merge-conflict resolution between parallel waves proceeds past
  it); subagent children (`PI_SUBAGENT_DEPTH` >= 1) never trip it; disabled
  with the other guards via `flowGuards.enforce: false`. No new settings key.
- Regression coverage: resumed-session replay arming, recovery edge, and
  closure gate; test stub `SettingsManager` now reads the repo settings layer.
- The 2026-07-19 sole-entry-point spec carries a supersession banner scoped to
  its sole-arming claim.

## v4.6.2 - 2026-08-07

Trim the always-shipped tool descriptions of the gauntlet-internal tools to
one-liners: `gauntlet_setting` -> "Resolve merged piGauntlet.* settings (repo
over preset); for skill use only.", `phase_tracker` -> phase arrow + "ad-hoc
calls do not arm gates. Not for ad-hoc use." Every call site is a skill body
already in context, so the cut prose was pure duplication (~120-200
tokens/request). Parameter schemas/descriptions and `plan_tracker` (whose long
description deters ambient TODO-list misuse) are untouched.

## v4.6.1 - 2026-08-04

Lazy-load the conformance disposition protocol (#5). The carried-open disposition
grammar (dense render, response grammar, execute order) moves out of
`finishing-a-development-branch/SKILL.md` Step 3.5 into a new GAPS-only
`reference/disposition-protocol.md`, so the common CONFORMS fast path no longer
pays that grammar's token cost. The human decision menu and the CONFORMS/summary
render stay inline. Byte-for-byte relocation, behavior unchanged. Also
single-sources the `maxFixRounds: 0` / precondition-unavailable carry-OPEN rule
in `conformance-check.md` (one authoritative statement plus four
back-references), retaining every distinct contract.

## v4.6.0 - 2026-07-30

Default supersession marking (#4). When a new spec replaces a known predecessor,
brainstorming's spec-writing step edits the old spec to add a
`> **Superseded by:** [<path>](<href>) - <scope>` banner under its title —
append-only, mark-never-delete, no transitive rewrite, no corpus sweep. The scout
task template in gatherer.md follows such banners during context gathering. Syntax
is overridable via `.pi/gauntlet-overrides.md`; placement and retention semantics
are fixed. No new settings key.

## v4.5.1 - 2026-07-30

Fix the v4.5.0 package startup regression that exposed the new top-level
`extensions/phase-tracker.test.ts` file to Pi's directory-wide extension discovery.
`package.json#pi.extensions` now names only the three runtime factory files, and the
release validator enforces that exact entrypoint set so tests and helpers cannot be
loaded as extensions again.

## v4.5.0 - 2026-07-30

Recover stalled automatic handoffs without weakening gauntlet gates (#3). The existing
phase-tracker now sends one branch-local, fire-and-forget continuation nudge when an
`agent_settled` event leaves either `plan -> implement` or `verify -> ship` pending. The
handler requires brainstorming entry, no active phase, a non-aborted stop, an exact
recognized edge, an unspent ancestry-local attempt, and a final idle check. Recovery
messages persist their edge in custom-message details, so repeated settlements and session
reconstruction do not re-trigger the same unchanged handoff.

The implementation remains deliberately narrow: no transition engine, retry loop, timer,
settings key, phase mutation, or older-host fallback. Prompt wording now reinforces both
automatic handoffs, while specification approval and the final branch disposition remain
human gates. Pure classifier tests and real extension event tests cover edge selection,
persistence, abort/idleness guards, competing-handler ordering, and one-shot behavior.

## v4.4.3 - 2026-07-19

Brainstorming is the sole gauntlet entry point (#2): gate all three phase-tracker
enforcement surfaces (closure completion gate, closure-model guard, flow guards) on a
durable `gauntletEntered` marker so the gauntlet is dormant unless brainstorming started
the flow. A reflexive `phase_tracker start verify` on an ad-hoc one-liner no longer trips
the closure gate or forces a spurious conformance dispatch.

The marker is derived in `reconstructState` from the session branch (mirroring
`conformanceDispatched`: reset on reconstruct, threaded through replay, updated in the live
start/reset handlers via one `nextGauntletEntered` transition), so it survives pi-condense
pruning and `--session` resume. All three surfaces gate marker-first, so a dormant
out-of-flow session short-circuits before any settings load; in-flow behavior is unchanged
(`brainstormActive` implies `gauntletEntered`). New pure helpers `nextGauntletEntered` /
`closureGateBlocks` / `closureModelGuardApplies` / `flowGuardApplies` are unit-tested; the
two settings-dependent surfaces inline-match their predicate (the `markerGuardApplies`
convention) to preserve marker-first laziness. Docs (README, configuration.md, AGENTS.md,
conformance-check.md, the `phase_tracker` tool description) reworded: enforcement is opt-in
by brainstorming entry, not ambient.

## v4.4.2 - 2026-07-15

Condense the finish-time conformance disposition gate to a dense, human-readable
decision list - the corrective second pass over v4.4.1's disposition work, which
delivered the right behavior but bloated the render and the freshness protocol.

- **Finish gate (`finishing-a-development-branch`):** carried-open conformance
  findings now render as a dense one-line-per-decision list - each line carries a
  plain-language title, the unresolved point, its question, and an inline recommended
  choice - with a two-option reply (`1` = every recommendation; `2:` =
  recommended-except comma-separated `<handle>=<choice>` overrides). Replaces the
  terse `Gn` tokens and the flat D1-D5 per-gap menu. Single-concern gaps show no
  `/Cn` symbol; `UNAUTHORIZED` items note availability deviations inline; the
  zero-gap path still goes straight to branch options with no sign-off.
- **Freshness (`verification-before-completion/reference/conformance-check.md`,
  `finishing-a-development-branch`, `subagent-driven-development`):** the four-field
  audit-identity/hash protocol (duplicated across three files) collapses to a
  `status`/`audited-base` sentinel plus a two-command working-tree drift check;
  any change or doubt re-audits. The durable `## Closure / conformance` handoff
  header drops `audited-spec-path`/`audited-diff-hash`/`audited-spec-hash`.
- **De-duplication:** the disposition-availability table, the `UNAUTHORIZED`
  question, the `recommended: none` preflight, and the fix loop now live only in
  `conformance-check.md`; the finish gate and SDD consume them by link.

## v4.4.1 - 2026-07-13

Gates ratify, not ceremony: two gauntlet gates now auto-apply mechanical/drafting
changes and stop the human only for a load-bearing decision, not ritual confirmation.

- **Conformance gate (`verification-before-completion/reference/conformance-check.md`,
  `subagent-driven-development`, `verification-before-completion`):** GAPS handling is
  a deterministic verdict-then-`recommended` partition, no menu. `fix` gaps auto-close
  through an isolated SDD-mirror fix loop (per-gap `implementer` + `spec-reviewer` on a
  gap-block contract, `plan_tracker` fix-wave progress, per-round `code-reviewer`, delta
  re-audit with regression guard, `maxFixRounds` cap -> escalate). `accept`/`rescope`/
  `UNAUTHORIZED` gaps carry OPEN to the finishing gate. New `## Closure / conformance`
  handoff schema + `conformance fix Gn` commit convention.
- **Spec council (`roasting-the-spec`, `brainstorming`):** the main-loop model applies
  the chair's apply-set before the single brainstorming review gate; a gate-only
  Applied/Deferred/Rejected audit is recorded in the spec commit body. The verbatim
  summary now reflects the final post-apply spec on both worker and council paths;
  checklist item 10 reduced to a re-scan; revert valve at the gate.
- **`finishing-a-development-branch` Step 3.5:** enforced per-gap disposition gate
  (accept-into-spec / rescope-into-spec / fix-now / custom disposition / revert) with
  three-tier revert semantics.
- **`agents/conformance-reviewer.md`:** deterministic `UNAUTHORIZED` recommendation
  (harmless -> accept, else fix).
- **Extensions (`phase-tracker.ts`, `plan-tracker.ts`):** `SHIP_ADVISORY` and the
  `plan_tracker` tool description reworded to allow carried-open deferred gaps and
  verify-phase fix waves (description strings only, no logic change).
- **`README.md`:** conformance gate auto-fixes requirement-restoring gaps, defers
  spec-rewriting decisions to the finishing gate.

## v4.4.0 - 2026-07-12

Add an unconditional parallel context-gather step to `/skill:brainstorming`. Step 3's
inline exploration (raw whole-file reads polluting the main session, pruned by
pi-condense right before spec-writing, serialized for no reason) is replaced by a
recon fan-out whose output persists on disk as a context draft at the spec path,
fully overwritten by the real spec at spec-writing.

- **`brainstorming/gatherer.md` (new):** the gather procedure - one parallel-tasks
  `subagent` call: `scout` always, `context-builder` only when the request carries
  external refs (URL, tracker ID with a fetch path, GitHub issue ref). Outputs land
  in a temp dir; the main loop assembles them into a draft headed by a line-1
  marker (`# CONTEXT DRAFT - NOT A SPEC - fully replaced at spec-writing`) with
  `## Codebase recon` / `## External context` / `## Appended during questionary`
  sections. Builder failure degrades to a noted thin draft, never blocks, never
  surfaces at gather time. Foreground, no user interaction - the first thing the
  operator sees after gather is questionary question one.
- **`brainstorming/SKILL.md`:** checklist gains the gather step; step 3 rewritten
  around the draft (unconditional `Read` before question one; helper-not-fence -
  load-bearing claims still verified against real code; append bar for citable
  findings); spec-writing gains a 3-step overwrite discipline (re-read draft
  immediately before, `write`-tool full replacement, line-1 marker-gone check
  before any downstream dispatch); slug minted once at gather, rename-with-delete
  at spec-writing; 4 new Red Flags.
- **`phase-tracker.ts`:** new `substep` action - `phase_tracker({ action: "substep",
  phase, substep })` labels an `in_progress` phase in the widget
  (`brainstorm(gather)`), `null`/omitted clears, any transition drops it. New
  marker commit guard between the branch-op block and the mutation warning: during
  brainstorm, `git commit` (incl. `git -C` / `cd X &&` forms) is blocked while any
  file under `flowGuards.specDirs` still begins with the marker line; skipped
  entirely when `piGauntlet.flowGuards.enforce` is `false`.
- **`extensions/lib/phase-tracker-helpers.ts` (new):** pure, injected-fs logic for
  the above (commit-form parsing, repo-dir resolution, line-1 marker scan, substep
  transition contract) with 17 `node --test` cases registered in `scripts/ci.mjs`.
- **`doc/configuration.md`:** documents the `substep` action and the third flow
  guard.

## v4.3.1 - 2026-07-06

Fix spec-summary pruning at the brainstorming user-review gate. The gate's
`spec-summarizer` dispatch now writes to a temp file via `outputMode: "file-only"`
and the main loop reads it back verbatim, so the ~9KB summary survives pi-condense
instead of being pruned to a paraphrase before render.

- **`brainstorming` gate transport:** dispatch `spec-summarizer` with an absolute
  temp-dir `output:` path + `outputMode: "file-only"`, `Read` it back as the last
  content-producing tool call before the gate, and degrade to a one-line note on a
  stub / truncated / missing file. The temp path is outside the worktree, so it is
  never committed.
- **`spec-summarizer` persona:** stays `tools: read`; a directive tells it not to
  attempt the injected "write your findings" instruction (the harness persists its
  final text for it), dodging the documented stub/stall failure on weaker models.
  Adds a length-proportionality directive so summaries scale with spec size.
- **`AGENTS.md`:** `outputMode` added to the call-site-overridable knobs list.

Restore the per-task spec gate in `subagent-driven-development` Parallel-Wave mode.
Wave-mode step 3 reviewed spec compliance inline instead of dispatching the
`spec-reviewer` agent (sequential mode already dispatched it), silently collapsing
the gate.

- **`subagent-driven-development` wave step 3:** fan out one `spec-reviewer` per
  accepted patch (fresh context, `cwd` worktree, diff-based); pin the two-stage
  line to "dispatched spec-reviewer - not inline"; add a Red Flag.

## v4.3.0 - 2026-07-06

DRY gauntlet settings resolution. All `piGauntlet.*` settings reads now route
through one shared resolver (`extensions/lib/gauntlet-settings.ts`), consumed by
a new `gauntlet_setting` tool (for skills) and by the extensions directly.

- **New `gauntlet_setting` tool** (registered by `phase-tracker`, gauntlet-internal):
  returns the resolved `specCouncil` or `closureReview` value from pi's merged
  settings. Five skill call sites (`brainstorming`, `roasting-the-spec`,
  `subagent-driven-development`, `conformance-check`, `settings-precedence`)
  replace their hand-rolled two-file bash/prose merge with this tool. This fixes
  an observed failure where the repo-only read fell back to the fresh `worker`
  critique and silently skipped a configured spec council.
- **Behavior change (latent-bug fix):** extensions previously read `pi.settings`,
  which does not exist on the extension API - so every `closureReview`,
  `flowGuards`, and `verifyBeforeShip` config read was dead (always `{}`) and
  consumer overrides were silently ignored. These settings now take effect for
  the first time. Most visible: `closureReview.model` now actually pins the
  conformance-gate model (and the phase-tracker guard can block a mismatched
  dispatch). If you set any of these keys expecting the prior no-op, review them.
- `scripts/ci.mjs` now type-checks `extensions/lib/`, runs the resolver unit
  tests, asserts the lib files are packed, and enforces a no-`pi.settings`
  invariant.

## v4.2.3 - 2026-07-05

Branding, funding, and gallery preview. No behavior change.

- **Logo + pi.dev gallery preview.** Repo-root `pi-gauntlet.png` (640x640), shown in the README and wired as `pi.image`.
- **Buy Me a Coffee funding.** `funding` in `package.json`, `.github/FUNDING.yml`, and a README badge.
- **`author` field** added to `package.json` (was missing).
- Added `subagents`, `tdd`, `code-review` keywords.
- README reframed product-first; obra/superpowers + coctostan attribution kept as credit (copyright preserved in LICENSE).

## v4.2.2 - 2026-07-04

Hardens the `release-notes` job so it is byte-identical across all four pi repos (pi-gauntlet, pi-cohort, pi-condense, pi-quiver).

- **Version-matching CHANGELOG extraction.** The `release-notes` job now selects the section matching the pushed tag rather than the first `##` heading, skips any `## [Unreleased]` block, and fails the job (rather than publishing empty notes) when no section matches. The awk boundary `([^0-9.]|$)` prevents substring collisions (e.g. `3.0.1` vs `3.0.10`). Behaviorally unchanged for pi-gauntlet (its top section is always the released version); required for repos that keep a permanent `[Unreleased]` heading.

## v4.2.1 - 2026-07-04

Each tagged release now gets GitHub Release notes automatically, sourced from the
CHANGELOG rather than an LLM or external API.

- **`release.yml` posts release notes.** A new `release-notes` job (`needs: publish`,
  `contents: write`) extracts the top `CHANGELOG.md` section with `awk` and publishes
  it as the GitHub Release body via `gh release create` (falling back to `gh release
  edit`). Deterministic and key-free - the curated summary + key-takeaways bullets
  already live in the CHANGELOG. Takes effect on the next tag push.
- **Docs.** `README.md` gains a `## Why` section; `AGENTS.md`'s release-workflow
  description now covers the notes job.

## v4.2.0 - 2026-07-04

Documents become first-class origin requirements, the post-execution review stack
is deduplicated, and this repo now dogfoods its own workflow (GitHub #1 + folded-in B/C/D/E).

- **Part A - docs as first-class origin.** New shared reference
  `skills/brainstorming/reference/documentation-impact.md` defines a materiality
  bar (seven inclusion categories + a litmus test, an anti-flooding exclusion list,
  and amend-over-create) so only meaningful docs earn a place. `brainstorming` gets
  a required `## Documentation impact` spec section (three classes: introduced /
  materially amended / derived-memory invalidated); `writing-plans` turns doc updates
  into real tasks + a trailing doc-only wave; `conformance-check.md` names spec docs
  as origin requirements the existing pass already verifies. No new pass or agent.
- **Part B - review-stack dedup.** `subagent-driven-development`'s post-execution
  stack collapses from a duplicated whole-diff review to one `requesting-code-review`
  plus the separate `conformance-reviewer`; the auto-fired project-audit supplement
  is removed (consumers re-wire via `.pi/gauntlet-overrides.md` or run it manually).
  `agents/code-reviewer.md` severity and `README.md` are decoupled from the example
  self-audit skill. Execution-phase per-task/per-wave reviews are untouched.
- **Part C - ephemeral-plan parity.** `finishing-a-development-branch` now strips the
  plan doc before the PR push (guarded `git ls-files --error-unmatch`), symmetric with
  the squash-merge path; the plan never lands on base.
- **Part D - self-hosting mandate.** `AGENTS.md` mandates the full gauntlet for this
  repo's own non-trivial changes and reframes the direct-edit recipes as implement-phase
  mechanics.
- **Part E - file-placement convention.** `forge-skill` codifies dispatch-payload
  templates as `SKILL.md` siblings vs deep guidance in `reference/` (destination, not format).

## v4.1.0 - 2026-07-02

- **`closureReview` now resolves repo-local first.** The verify-step skills
  (`subagent-driven-development`, `verification-before-completion/reference/conformance-check.md`)
  resolve `piGauntlet.closureReview.model`/`maxFixRounds` from a repo's
  `.pi/settings.json` over the agent preset, **whole-object** - matching how the
  `phase-tracker.ts` guard already reads `pi.settings` (pi replaces the whole
  `closureReview` block when a repo defines it). Previously they read the preset
  only, so a repo-local `closureReview.model` was silently ignored and the
  conformance gate ran on the parent's model.
- **New shared reference `skills/verification-before-completion/reference/settings-precedence.md`.**
  States the two-file source order and the whole-object merge rule once; `specCouncil`
  and `closureReview` both resolve the same way and both point at it. `roasting-the-spec`
  and `brainstorming` replace their duplicated lookup prose with a pointer.
- **Closure guard upgraded from presence-check to match-check.** A
  `conformance-reviewer` dispatch that omits `model:` is still blocked; one whose
  `model:` differs from the configured `closureReview.model` now gets a non-blocking
  warning appended to the result. Gated by `closureReview.enforce` as before.

## v4.0.1 - 2026-07-02

No content change. Smoke-tests the tag-triggered CI publish path (OIDC trusted publishing to npm) added in v4.0.0's release machinery commit.

## v4.0.0 - 2026-07-02

**Breaking: public identity.** First public npm release. The package is renamed and re-homed for its own identity as a diverged reinterpretation of obra/superpowers (via coctostan/pi-superpowers-plus); see the README `Lineage` section. No skill, agent, or extension *behavior* changes in this release - it is a rename + credits + publish-readiness pass. Consumers must update their `.pi/settings.json` and any override file.

- **Package renamed `@jjuraszek/pi-superpowers` -> `pi-gauntlet`** (unscoped, published to npm as public). Install becomes `pi install npm:pi-gauntlet` (`-l` for project scope). `repository`/`homepage`/`bugs` now point at `jjuraszek/pi-gauntlet`; `keywords` gain `pi-package` and drop `superpowers`.
- **Settings namespace renamed `piSuperpowers.*` -> `piGauntlet.*`** across all extensions and skills. Every configured key moves: `piGauntlet.closureReview` (`enforce`, `model`, `maxFixRounds`), `piGauntlet.flowGuards` (`enforce`, `specDirs`), `piGauntlet.verifyBeforeShip` (`testCommands`, `warningReference`). A preset still using `piSuperpowers.*` gets defaults silently - update every preset's `settings.json`.
- **Override filename renamed `.pi/superpowers-overrides.md` -> `.pi/gauntlet-overrides.md`.** Every skill's "Project overrides" block reads the new path; consumers must rename their override file.
- **Env override renamed `PI_SUPERPOWERS_AGENT_DIR` -> `PI_GAUNTLET_AGENT_DIR`** in `bin/install-agents.mjs`.
- **Dispatch peer is now `pi-cohort`** (the package providing the `subagent()` tool) in all references - README peer-dependency, AGENTS.md ground-truth, skill bodies. pi-gauntlet requires `pi-cohort >= 1.4.5`; the two packages release together whenever dispatch semantics change.
- **Added `LICENSE`** (MIT) with obra/superpowers copyright preserved; README gains a `Lineage` section; AGENTS.md `Upstream inspiration` is reframed from an active re-sync workflow into a historical lineage/credits record (SHA table kept).
- **Docs scrub.** Internal consumer-project identifiers removed from `doc/specs/`; the flow-guards spec file is renamed `2026-06-17-superpowers-flow-guards.md` -> `2026-06-17-gauntlet-flow-guards.md`.

## v3.5.0 - 2026-07-02

Turn the conformance gate from a detector into a closer. It found gaps well (50% of measured full-flow sessions got `GAPS`) but closed them badly - no enumerated issue list, no disposition menu, and only 3/29 gapped sessions ever re-audited after a fix. Post-gap handling was ad hoc and one session looped 7 rounds unbounded.

- **Machine-addressable reviewer output** (`agents/conformance-reviewer.md`). Each non-DELIVERED row now emits a structured gap block (`id`/`verdict`/`origin`/`evidence`/`remediation`/`touched-files`/`touched-resources`/`recommended`) plus a `Parallel-safe:` disjointness certification line, so the orchestrator can drive disposition and fix concurrency mechanically. Frontmatter unchanged.
- **Remediation-loop protocol** (`verification-before-completion/reference/conformance-check.md`). The "When the check finds gaps" section now specifies a numbered disposition menu (apply-all-recommended, with accept/rescope confirmation), isolated fix-wave dispatch reusing `dispatching-parallel-agents` mechanics (fresh context + `worktree: true` + serial integrate + one `code-reviewer` pass + test gate), and a bounded delta re-audit with a regression guard. `subagent-driven-development` Parallel-Wave Mode is deliberately **not** reused - its `phase_tracker({ phase: "implement" })` open errors during the verify phase - so the loop targets the lower-level fan-out primitive and leaves execution machinery untouched.
- **New `piGauntlet.closureReview.maxFixRounds`** (default `2`). Caps the fix/re-audit loop; `0` = audit-only. Enforced by protocol prose, not the phase-tracker extension.
- **Call-site pointers** in `subagent-driven-development` and `finishing-a-development-branch` replace their inline disposition prose; the finishing skill notes fix dispatch is unavailable on non-worktree / detached-HEAD finishes.

## v3.4.3 - 2026-07-01

Enforce the conformance gate's configured model at dispatch time. `conformance-reviewer` ships model-free and the verify-step skills are instructed to inject `piGauntlet.closureReview.model` call-site - but nothing checked it. An orchestrator that read the reminder yet omitted `model:` had its closing gate silently inherit the parent session's builder model (e.g. Opus) instead of the pinned independent model, defeating the point of a cold cross-model gate. The failure was invisible: the run succeeded and satisfied the existing "a conformance-reviewer ran" completion guard.

- **New `tool_call` guard in `phase-tracker.ts`.** When `closureReview.model` is set, a `subagent` dispatch of `conformance-reviewer` that omits `model:` is blocked before it runs, with a corrective reason naming the configured model. Walks the single / `tasks` / `chain` / `parallel` dispatch shapes. The documented "retry once inherited" fallback is preserved - an *explicit* model (even the inherited one) passes; only a bare omission is blocked. Gated by the same `closureReview.enforce` toggle (default `true`). Management/control dispatches (`action:` list/get/create/update/delete/status/...) execute nothing and are exempt, so they are never blocked.
- **Docs synced** (`README.md` conformance-gate section, `AGENTS.md` settings-key table).

## v3.4.2 - 2026-06-29

Sharpen the `code-reviewer` Simplicity dimension with an over-engineering tag taxonomy borrowed from the ponytail-review skill (a project-specific, aggressively-themed code-review skill in a consumer repo - not shipped here). Priority #6 was a single vague bullet ("Can the same outcome be reached with less code?") that produced soft, unactionable findings.

- **Tag taxonomy on `code-reviewer` priority #6** (`agents/code-reviewer.md`). Each simplicity finding now carries one of `delete:` / `stdlib:` / `native:` / `yagni:` / `shrink:`, each pairing the cut with what replaces it (name the stdlib function, name the native feature, show the shorter form). Tags are explicitly independent of the Critical/Moderate/Minor severity axis. The `delete:` line carries an exception so a single smoke test / `assert`-based self-check is never flagged as bloat.
- **`Complexity: net -<N> lines` added to the output format**, omitted when nothing is cuttable. Composes with (does not duplicate) consumer `AGENTS.md` liability discipline, which is inherited at runtime; the taxonomy supplies output format, not philosophy. The rest of ponytail (persona theming, intensity levels, gain/debt skills) was assessed and deliberately not ported - redundant with existing context and a poor fit for `implementer`'s fixed-scope rule.

## v3.4.1 - 2026-06-25

Force the brainstorming user review gate to render the `spec-summarizer` output verbatim. A session dispatched the summarizer, received a full structured summary, then presented a self-authored paraphrase at the gate instead - dropping the summarizer's Scope/Outputs/Algorithm/Acceptance sections and three of four gap-footer entries.

- **`brainstorming` gate now pastes the summarizer's returned text verbatim** (`skills/brainstorming/SKILL.md`). Checklist item 11 and the User Review Gate section now forbid paraphrasing, condensing, re-sectioning, or merging the summary with council output; "fold into the gate" is redefined as *place inside the message*, not *rewrite*. Council outcome, unresolved ambiguities, and **every** gap-footer entry are appended as their own adjacent lines. A new Red Flag flags presenting a rewritten summary as equivalent to not rendering it. If the summary looks wrong, re-dispatch or note the discrepancy adjacently - never silently rewrite.

## v3.4.0 - 2026-06-23

Add a spec-only summary at the brainstorming user review gate, and a flag-not-inline external-ref path so specs stay self-contained.

- **New `spec-summarizer` agent** (`agents/spec-summarizer.md`). Fresh context, read-only (`tools: read`), `inheritProjectContext: false` - reads only the spec it is given and returns a tight, decision-layer-first human summary. Dispatched only by `brainstorming` at the existing gate; output is ephemeral (rendered, never committed). Model-free - set `subagents.agentOverrides.spec-summarizer.model` per preset.
- **`brainstorming` renders the summary at the gate** as part of the existing single human gate (no new gate). New checklist item 11; the gate message leads with the summary.
- **External-ref path (C).** `spec-council-member` gains an `external-ref` finding kind; `spec-council-synthesizer` surfaces it as an `external-ref:`-prefixed cluster so it survives synthesis; `brainstorming` scans the critique return for the flag and inlines the referenced context (it holds the ticket; the critics do not) before summarizing. The worker fallback path carries the same flag.

## v3.3.3 — 2026-06-22

Re-add a verify->ship advisory to `phase-tracker`, narrower than the Guard 1 nudge removed in v3.3.0. A main-loop flow was observed stalling at the verify->ship boundary: conformance returned CONFORMS, verify completed, then the model stacked a redundant "Want me to proceed to finishing now?" prompt and ended the turn — exactly what `subagent-driven-development` step 5 forbids, but only as advisory prose with nothing enforcing it.

- **Advisory injected on `complete verify` when ship is still pending.** The phase-tracker now appends a nudge to the successful verify-complete result: if the conformance verdict is resolved, invoke `finishing-a-development-branch` immediately without a redundant "ready to finish?" prompt; if a requirement decision is still open, reopen verify and surface it instead.
- **Keyed on the phase state, not the verdict.** The conformance-gap human decision happens *before* `complete verify` (verify stays `in_progress`), so the advisory — which fires only on `complete verify` + ship pending — cannot clobber that legitimate pause. The extension never parses the conformance verdict (it only sees the dispatch `exitCode`), so the resolved-vs-open classification stays with the model; the advisory is a nudge, not an auto-transition or a block. Distinct from the v3.3.0-removed Guard 1 nudge: that was phantom signal (subagent-child exits mistaken for stalls); this targets a confirmed main-loop stall and is conditional on `ship` still pending.

## v3.3.2 — 2026-06-18

Resolve `piGauntlet.specCouncil` from two settings files instead of one. A session skipped the council because the agent read the repo-local `.pi/settings.json` (which had no `specCouncil`) as if it were the preset file, fell back to the single-`worker` critique, and reported it as a config problem. The council was correctly configured in `$PI_CODING_AGENT_DIR/settings.json` the whole time.

- **Two-file council resolution with repo precedence** (`brainstorming`, `roasting-the-spec`). Lookup order: (1) `<repo-root>/.pi/settings.json` (worktree root via `git rev-parse --show-toplevel`) — wins if it **defines** `specCouncil`, including an empty `members` as an explicit "no council for this repo"; (2) `$PI_CODING_AGENT_DIR/settings.json` — consulted only when the repo file does not define the key. First file that defines `specCouncil` wins; no cross-file merge.
- **Explicit anti-footgun note.** Both skills now warn to expand `$PI_CODING_AGENT_DIR` and never substitute a hardcoded project path for it — the repo-local `.pi/settings.json` and the preset file are different files. Reading one as the other was the original miss.

## v3.3.1 — 2026-06-18

Revert the v3.2.0/v3.3.0 removal of `bash` from the spec-council personas. The removal regressed council runs from 363/363 historical synthesis-reach to 0/2.

- **Restored `bash` on `spec-council-member` and `spec-council-synthesizer`** (`tools: read, grep, find, ls, bash`). `roasting-the-spec` dispatches members with an `output:` path, and pi-cohort injects a `Write your findings to: <path>` instruction into every such task. With no write-capable tool the member was ordered to write a file it could not write: observed failures were 87-byte preamble stubs (glm-5) and stalls (gpt-5.5 at `xhigh`), with critique content lost before the chair saw it. The v3.3.0 rationale ("critiques are response text so `bash` was never in the output path") was empirically false - `bash` IS the output path: members do read-only verification (`grep`/`wc`/`find`) then `cat > <output>`. Forward fix only; the v3.3.0 flow-guard changes are untouched.

## v3.3.0 — 2026-06-18

Refine the v3.2.0 flow guards based on observed behavior: Guard 1 was phantom signal (main-loop implement sessions already ship; the original non-completion count was subagent children, not stalled flows), Guard 2 advisory warning was too weak for branch-switch drift, and two bugs were found in Guards 2 and 3.

- **Removed Guard 1 (finish/verify nudges).** The `complete implement` and `complete verify` next-step nudges are removed. In practice, main-loop implement sessions do ship; the sessions that appeared stalled were subagent children (implementer, reviewer) whose exit is not a flow halt. The nudge text was phantom signal.
- **Guard 2 promoted to a hard block.** In-place `git switch` / `git checkout -b`/`-B` during `brainstorm`/`plan`/`implement` now blocks the bash call entirely (does not run), rather than warning after the fact. Branch-switch drift was not corrected by an advisory; a hard block is the minimum effective enforcement.
- **Removed `bash` from both council personas.** `spec-council-member` and `spec-council-synthesizer` frontmatter `tools` no longer includes `bash`. Deterministic tool removal replaces the v3.2.0 best-effort read-only-bash persona clause: static spec-claim checks are covered by `read`/`grep`/`find`/`ls`; critiques are response text so `bash` was never in the output path.
- **Fixed Guard 2 quoted-substring regex false positive.** The branch-command detection regex was matching quoted substrings (e.g. a commit message containing `git switch`) as a trigger. Fixed to anchor on command position, not substring presence.
- **Fixed Guard 3 scratch-path exemption on the tee/sed/apply path.** The scratch exemption (`/tmp`, `/var/folders`, `/dev`) was applied only on the redirect (`>`/`>>`) path; `tee`/`sed -i`/`git apply` commands targeting scratch paths still warned. Exemption is now applied uniformly across all Guard 3 bash-mutation forms.
- **Added execSync timeout to inPrimaryCheckout startup git call.** The `git rev-parse` call that determines primary-vs-worktree at extension init now carries an `execSync` timeout, preventing a hung git process from stalling the extension indefinitely on misconfigured repos.

## v3.2.0 — 2026-06-17

Add three advisory flow guards to `phase-tracker`, harden the spec-council personas to read-only bash, and pass explicit `cwd` on council/worker dispatches - mitigating worktree-discipline, finish-handoff, and spec-phase-mutation drift observed in session history, without adding skill-body prose.

- **`phase-tracker` flow guards (advisory, default-on, `piGauntlet.flowGuards.enforce`).** (1) Finish handoff: `complete implement` / `complete verify` (and the plan-tracker auto-complete) append a next-step nudge toward `start verify` and `/skill:finishing-a-development-branch`. (2) Worktree discipline: in-place `git switch` / `git checkout -b` during brainstorm/plan/implement warns, gated by an init-time primary-checkout-vs-worktree check (`--git-dir` vs `--git-common-dir`), exempting `git worktree` and plain file checkout; warns once per phase. (3) Spec-phase confinement: `write`/`edit` or bash mutation (`>`/`>>`/`tee`/`sed -i`/`git apply`) outside `flowGuards.specDirs` (default `["doc/specs"]`) during brainstorm warns; warns once per brainstorm. All three never block.
- **Spec-council personas pinned to read-only bash.** `spec-council-member` and `spec-council-synthesizer` bodies now forbid mutating via `bash` (write/redirect/edit/stage/commit/build) - closing the gap where a member "ignores its tools" and mutates through bash. Best-effort: council sessions have no runtime guard.
- **Explicit `cwd` on council/worker dispatches.** `roasting-the-spec` (member fan-out + chair) and `brainstorming` (fresh-worker critique) now pass `cwd: <worktree>` (from `git rev-parse --show-toplevel`), so subagents stop inheriting pi's primary-checkout launch dir. `subagent-driven-development` already pins `cwd` and is unchanged.

## v3.1.0 — 2026-06-16

Collapse the redundant end-of-flow gate and make documentation a spec-owned decision, so the chain has one human gate at finish instead of two stacked stops.

- **`subagent-driven-development` no longer asks "Ready for finishing?".** Once the conformance verdict is `CONFORMS` (or every gap is dispositioned), it auto-invokes `/skill:finishing-a-development-branch`. That skill's Step 4 menu (squash / PR / keep / discard) is the genuine human gate; the prior "ready?" prompt only stacked a second stop in front of it. Open gaps are already owned by the step-3 conformance check, which surfaces them and waits. Manual testing is reframed as an always-follow-up (post-squash on base, or on the PR branch), never a reason to hold the gate.
- **`finishing-a-development-branch` drops Step 1.5 (Documentation and Learnings).** The docs question is now redundant — doc impact is decided at spec time and ships in the diff — and the learnings question had no consuming memory system (dead output). Step references renumber accordingly.
- **`brainstorming` makes documentation a first-class spec output.** Section 6 design coverage gains a "Documentation impact" item (name each doc that changes, or "none"); the self-review lint gains a "Documentation named" check (now five bullets, first three inline). This closes the loop: docs flow spec -> plan task (`writing-plans` already forces "which doc, or no") -> implementation -> conformance gate, so finishing never needs to re-ask.
- **Skill-only.** No agent or extension changes.

## v3.0.2 — 2026-06-16

**Fix:** `roasting-the-spec` now passes `control: { needsAttentionAfterMs: 600000 }` on both the member fan-out and the chair dispatch, suppressing false-positive "needs attention (no observed activity for Xs)" notices on the spec council.

- **Root cause.** pi-cohort's subagent-control derives `needs_attention` from `now - lastActivityAt`, and `lastActivityAt` advances only on discrete child events (`tool_execution_start/end`, `tool_result_end`, `message_end`) — there is no in-turn/streaming signal. Council members and the chair each run one long, tool-less reasoning turn, so they cross the 60s default with zero activity events and get flagged stale despite being healthy (observed 180 false positives; one real turn ran 506s).
- **Fix placement.** `control` is a **run-level** param: `resolveControlConfig` reads only top-level `effectiveParams.control`, and the parallel per-task schema (`TaskItem`) has no `control` field. So the override sits beside `tasks` on the member call (not inside `members.map(...)`, where it would be silently dropped) and beside `agent`/`model`/`reads` on the single chair call.
- **10 min, not disabled.** Raising the idle threshold to 600000 ms keeps attention tracking on so a genuinely wedged run can still surface.
- **Skill-only.** No pi-cohort change.

## v3.0.1 — 2026-06-15

**Fix:** `plan-tracker` snapshots no longer alias live `Task` objects. The stored `details.tasks` is now a deep copy (`tasks.map((t) => ({ ...t }))`) at every result site, and `reconstructState` clones on read instead of binding the module array to a persisted snapshot.

- **Root cause.** `details: { tasks: [...tasks] }` was a shallow copy: the array was cloned but the `Task` objects were shared by reference. A later `update` mutated `tasks[i].status` in place, retroactively corrupting the already-persisted `details` of every prior result. Two updates in one turn (e.g. mark task N complete + task N+1 in-progress) wrote the *final* state into the earlier snapshot, so the persisted history diverged from the rendered text.
- **Impact.** Live widget on a clean reload was unaffected (it reads the last result, which is correct). The corruption bit branching/rewind — the feature the file comment advertises ("stored in tool result details for proper branching support") — because reconstructing to a mid-plan point replayed a snapshot that had been mutated to a later state.
- **No behavior or API change** beyond correct per-step snapshots.

## v3.0.0 — 2026-06-15

**Breaking:** deletes the `executing-plans` skill. Consumers that invoked it for separate-session batch execution must switch to `subagent-driven-development`.

- **Collapse the plan-handoff gate into a deterministic auto-select-and-proceed seam.** `brainstorming` now auto-proceeds to `writing-plans` on spec approval (no next-step menu); `writing-plans` auto-selects the execution mode from wave structure (any wave ≥2 tasks → parallel-wave, else sequential) and auto-invokes `subagent-driven-development` (no 3-way picker). The four human gates become three: spec approval, in-flight STOPs, end gate. The removed gate was a mechanical lookup that asked the human to decide something with no new information.
- **Delete `executing-plans`.** Unused in practice; its closing-loop conformance logic was duplicated in `subagent-driven-development`, so deletion removes a divergence tax. No escape hatch or config flag is retained — one opinionated happy path.
- **Strengthen the wave-grouping contract to parallel-safety.** A multi-task wave now requires disjoint files **and** disjoint shared mutable runtime resources (DB/schema, port, fixture, external service, shared temp path), making the auto-selected parallel mode safe by the planner's grouping rather than a downstream judgment. `subagent-driven-development`'s independence check and Red Flags carry the same contract.

## v2.2.1 — 2026-06-13

Harden the v2.2.0 lint/critique split against the two runtime-legibility regressions it introduced. The four self-review bullets stay byte-identical to the obra ancestor (re-sync constraint intact); the fixes are anchors around them.

- **Inline-vs-dispatched boundary made explicit at the bullets.** A lead-in above the four `Spec Self-Review` bullets now states that only the first two run inline and that scope + ambiguity are the dispatched critique — a model reading the imperative bullets top-down no longer applies scope/ambiguity edits inline (the exact behavior v2.2.0 set out to remove).
- **Post-critique placeholder re-scan promoted to a durable anchor.** Previously prose-only (easy to drop under context pruning), it is now checklist item 10 and a Red Flag, so correct behavior no longer depends on reading three sections together.
- **No bullet text, agent, or extension changes.**

## v2.2.0 — 2026-06-13

Split brainstorming's spec self-review into an inline lint and an auto-dispatched critique, so the judgment half runs with fresh eyes off the main loop while the mechanical half stays cheap and inline.

- **`brainstorming` self-review is now two stages.** Placeholder scan + internal consistency stay **inline** at the main loop (the lint). Scope + ambiguity become the **critique pass**, never run inline.
- **The critique is auto-dispatched, not offered.** When `piGauntlet.specCouncil.members` is configured, brainstorming auto-invokes `/skill:roasting-the-spec` (the council *is* the critique pass — the prior numbered offer is gone; config = consent). When no council is configured, it dispatches a single fresh `worker` that applies the scope + ambiguity checks and auto-applies fixes in place. The worker surfaces any ambiguity it could not safely resolve to the user gate.
- **`brainstorming` owns the config gate.** `roasting-the-spec` drops its offer block and is invoked only after brainstorming confirms `members` is non-empty; absent/empty/malformed config never reaches it.
- **`worker` model is documentation-only.** The dispatch passes no `model:`; it resolves from `subagents.agentOverrides.worker.model` (unset → inherits the main loop). Fresh context isolates the critique regardless; cost offload depends on the consumer's override.
- **No agent or extension changes.** `spec-reviewer` was explicitly rejected as the wrong persona (its prompt targets implementation-vs-spec compliance, and no code exists at brainstorm time). Scope/recon delegation was considered and dropped (no real gain — brainstorming recon is adaptive and feeds the interactive loop).
- **Docs:** README spec-council section (auto-dispatch + worker fallback).

## v2.1.0 — 2026-06-11

Enforce the closing loop deterministically. A consumer session completed the verify phase off a code-reviewer verdict alone after a context pruner dropped the skill text mandating the conformance-reviewer dispatch — prompt-level compliance is not enough for the last correctness gate.

- **`phase_tracker complete verify` now rejects** unless a successful `conformance-reviewer` dispatch (child result with `exitCode: 0`) has been observed since the last `reset`. Management-mode calls and async dispatches never qualify. The rejection message instructs: dispatch the reviewer, or record an explicit user waiver via `skip` — no `force` bypass on `complete`.
- **Config:** `piGauntlet.closureReview.enforce` (default `true`). Default-on is deliberate: pi-cohort is mandatory for consumers, and opt-in enforcement would let a preset silently re-inherit the observed failure.
- **`executing-plans` Step 5 wired to the phase tracker.** It dispatched the reviewer but never called `start`/`complete verify`, so the gate could not fire on that path. The mandate is unchanged; the step now enters and closes the phase explicitly.
- **Docs:** README phase-tracker gate + `closureReview.enforce`; AGENTS.md extension table.

## v2.0.0 — 2026-06-11

Make the thinking budget a per-preset config knob for the working agents. pi-cohort `agentOverrides` only fill fields the frontmatter left **unset** (`agents.ts` fill semantics), so the previous frontmatter pins silently swallowed any `subagents.agentOverrides.<agent>.thinking` a preset supplied — and made it impossible to run the personas on non-thinking models.

- **Breaking: `thinking:` removed from `implementer`, `code-reviewer`, `spec-reviewer` frontmatter.** Presets now own the budget via `subagents.agentOverrides.<agent>.thinking`; `false` → provider default (non-thinking models). Unset → provider default for the resolved model.
- **Migration:** add to each preset's `settings.json` — recommended `implementer: medium`, `code-reviewer: high`, `spec-reviewer: medium`. Without overrides the agents no longer run at the previously pinned levels.
- **`conformance-reviewer` and council personas unchanged.** All three stay frontmatter-pinned at `xhigh` — intentional: the gate often inherits the main session's model (`closureReview.model` unset) and must still run at max budget; the council is defined by max-budget critique. v1.2.1's "thinking stays frontmatter-pinned" guarantee for the gate still holds.
- **Docs:** README "Thinking budgets" section; AGENTS.md knobs table + rationale.

## v1.3.0 — 2026-06-09

Make phase tracking explicit and scoped to superpowers flows, and reset both trackers when a new brainstorm begins.

- **Phase tracker no longer fabricates the `implement` phase from `plan_tracker` activity.** The plan→phase derivation now only *completes* an `implement` phase a skill explicitly started; it never auto-starts one. Effect: ad-hoc `plan_tracker` use outside a superpowers flow no longer lights up a lone, misleading `implement` phase — the phase widget stays dormant until a phase-owning skill starts a phase. Tasks (`plan-tracker`) are unaffected and still track standalone.
- **Executors enter the implement phase explicitly.** `subagent-driven-development` (sequential **and** parallel-wave) and `executing-plans` call `phase_tracker start implement` before the first task/wave, replacing the removed auto-start; `plan_tracker` still auto-completes the phase when every task is done. `test-driven-development` already did this.
- **`brainstorming` resets both trackers on entry.** Step 1 now calls `phase_tracker reset` **and** `plan_tracker clear` before `start brainstorm` — a new brainstorm is a new flow, so stale phases and tasks from earlier work in the same session are cleared.
- **Docs:** README phase-tracker note. No config or API changes.

## v1.2.1 — 2026-06-09

Move the `conformance-reviewer` model config from `subagents.agentOverrides.conformance-reviewer` to `piGauntlet.closureReview.model`, injected **call-site** by the verify-step skills — the same mechanism the spec-council chair uses. Consolidates all pi-superpowers quality-lever model config under the `piGauntlet.*` namespace (council + closure gate discoverable in one place) and gives the gate's model call-site precedence.

- **Config key changed.** Pin the gate via `settings.json#piGauntlet.closureReview.model` (was `subagents.agentOverrides.conformance-reviewer`). The verify steps of `subagent-driven-development` / `executing-plans` / `verification-before-completion` read it from `$PI_CODING_AGENT_DIR/settings.json` and pass `model:` call-site; unset → omit → inherit the parent's model; unreachable → retry once inherited.
- **`thinking` stays frontmatter-pinned** at `xhigh` (not call-site overridable), so the config supplies only `model` — the dedicated persona is what guarantees max reasoning + fresh context regardless of the model pin.
- **Migration:** consumers replace `subagents.agentOverrides.conformance-reviewer` with `piGauntlet.closureReview.model` in each preset. No persona or dispatch-shape change; `conformance-reviewer` still ships model-free.
- **Docs:** README (`Conformance gate model`), `AGENTS.md` rationale.

## v1.2.0 — 2026-06-09

Add a dedicated `conformance-reviewer` persona for the closing-loop intent gate, replacing the reuse of `code-reviewer` for conformance. Session audits showed the closure check was being **fused into the whole-PR code review** on a single `code-reviewer` dispatch: the code-quality system prompt dominated, the conformance result was compressed to a one-line afterthought, and the gate ran on whatever model `agentOverrides.code-reviewer` pinned (mid-tier) rather than the strongest available.

- **New agent `conformance-reviewer`** (`agents/conformance-reviewer.md`): the reviewer profile (fresh context, read-only, skeptical) at `thinking: xhigh`, framed for **requirement coverage and intent fidelity** — confront the delivered code+docs against the *origin* (spec + verbatim prompt), skipping the plan. Output is a per-requirement coverage verdict (`DELIVERED/PARTIAL/MISSING/DRIFTED/UNAUTHORIZED` → `CONFORMS`/`GAPS`), not a bug-severity list. Ships **model-free**: pin per preset via `settings.json#subagents.agentOverrides.conformance-reviewer` so each profile uses the strongest reasoning model its providers can reach. **Consumers must add this override after upgrading** — with no override the agent falls back to the harness default model.
- **Gap protocol (propose, don't dispose).** The reviewer reports gaps plus a remediation *direction*; it never edits and never decides. On `GAPS` the orchestrator surfaces each gap to the user, who chooses per gap: fix now / accept + record in spec / rescope. No completion claim stands over an unreconciled gap. Documented in `reference/conformance-check.md`.
- **Dispatch is now its own call, never fused with code review.** `subagent-driven-development` (After-All-Tasks step 3), `executing-plans` (Step 5), and `reference/conformance-check.md` dispatch `conformance-reviewer` separately from the whole-PR `code-reviewer`.
- **Closure gets its own section before finishing.** `subagent-driven-development` step 4 summary and a new `finishing-a-development-branch` Step 3.5 surface the conformance verdict as a first-class line *before* the merge/PR/keep/discard menu; unreconciled gaps block the options rather than hiding in them.
- **Docs:** README (6 personas + per-preset `Conformance gate model` config) and `AGENTS.md` (roster, knobs table column, divergence rationale).

## v1.1.6 — 2026-06-08

Extend the v1.1.5 conformance close-out to `executing-plans` for parity. Its per-task verification already routes through `/skill:verification-before-completion` (so per-slice conformance was covered), but its Step 5 self-audit before finishing was plan-vs-code only — no fresh-reviewer pass confronted the *assembled* deliverable against the origin.

- **executing-plans:** Step 5 now adds the same closing-loop conformance check — dispatch a fresh-context `code-reviewer` against the origin (spec + verbatim prompt + full diff vs `main`) per `verification-before-completion/reference/conformance-check.md`, reconciling drift before finishing. `dispatching-parallel-agents` needs no change; it routes its whole verify gate through `/skill:verification-before-completion`, which already contains the check.

## v1.1.5 — 2026-06-08

Close the conformance gap on the `subagent-driven-development` (SDD) path. v1.1.3 had SDD run its own inline verify gate (test + plan-vs-code review) and emit `phase_tracker verify` itself, instead of routing through `/skill:verification-before-completion`. But the **closing-loop conformance check** added in v1.1.0 and sharpened in v1.1.1 (`reference/conformance-check.md` — confront the deliverable against the *origin* spec + prompt, not the plan) lives only in `verification-before-completion`, so the SDD path marked `verify ✓` having run exactly the "plan-vs-code review, tests passing" that v1.1.1 declares *not sufficient* for "intent delivered (loop closed)."

- **subagent-driven-development:** the *After All Tasks Complete* gate now adds a conformance step between the audit and `phase_tracker complete verify` — dispatch a fresh-context `code-reviewer` against the origin (spec + verbatim prompt + full diff) per `verification-before-completion/reference/conformance-check.md`, reconciling drift before completion. Cites the reference directly rather than routing the whole skill, so SDD keeps `phase_tracker` ownership (no v1.1.3 regression) and avoids importing a direct-execution protocol into an orchestrator. Closing-loop steps renumbered (5→6 items in the gate).

## v1.1.4 — 2026-06-07

Fix `plan_tracker` leaking into non-execution phases, which produced an impossible phase state in v1.1.3.

Root cause: `plan_tracker` is execution-only by intent, but nothing enforced it. The brainstorming checklist said "Create a task for each item," so the model init'd a 10-item `plan_tracker` plan *during brainstorm* — both misrepresenting open-ended brainstorming as a bounded `(2/10)` process **and** tripping v1.1.3's `implement`-phase auto-derivation, which flipped `implement → in_progress` while `brainstorm` was still active (`→ brainstorm → ○ plan → → implement`, two phases at once, `plan` skipped).

- **plan-tracker:** tool description now scopes the tracker to the implement phase explicitly and forbids brainstorming/research/planning checklists.
- **brainstorming skill:** the checklist is now framed as an internal list to follow, not a `plan_tracker` plan, with a note that `plan_tracker` is execution-only.
- **phase-tracker:** defense in depth — the `implement` auto-derivation now honours the single-`in_progress` invariant that manual `start` enforces, activating `implement` from `plan_tracker` activity only when no earlier phase is still `in_progress`. The `in_progress → complete` transition stays unguarded, so the v1.1.3 direct-execution and SDD completion paths (including verify starting before the final task) are unchanged.

## v1.1.3 — 2026-06-06

- **phase-tracker:** fix the intermittent stall where the workflow finished showing `✓ brainstorm → ✓ plan → ○ implement → ○ verify → ○ ship`. Root cause was routing, not extension logic: execution paths (`subagent-driven-development`, `executing-plans`) dispatch the work to `implementer` subagents and drive `plan_tracker` (task granularity) but never invoke the `phase_tracker`-owning skills, so `implement`/`verify` were orphaned and only advanced if the model spontaneously reconciled at the end. The extension now **derives the `implement` phase from `plan_tracker` activity** (first task → `in_progress`; all tasks `complete` → `complete`), folded into both the live `tool_execution_end` path and `reconstructState` so it survives fork/switch/restore. Guidance-free — it piggybacks on a signal the model already emits reliably across every execution path.
- **subagent-driven-development:** emit `phase_tracker start/complete verify` around the "After All Tasks" gate. SDD runs its own inline test+review gate instead of routing through `/skill:verification-before-completion`, so `verify` was orphaned on the SDD path specifically (executing-plans already routes correctly). Disjoint from the `implement` auto-derivation above, so the two never double-advance the same phase.
- **roasting-the-spec:** render the council offer as an indexed choice (`1. Roast with the council` / `2. Skip to review`) to match the User Review Gate's numbered style, instead of free-form `(y/n)` prose. Still gated to appear only when the council is configured; lenient parsing keeps `y`/`yes`/`n`/`no`/`skip` working.

## v1.1.2 — 2026-06-05

- **executing-plans / subagent-driven-development:** project-specific audit skills now **supplement** rather than **replace** the generic `requesting-code-review`. Both flows run `/skill:requesting-code-review` first (still REQUIRED), then run the project audit skill (e.g. `.agents/skills/self-audit/`) as an optional follow-up that adds project-specific checks/fixes. Previously the hooks said to "prefer that — its rules supersede this baseline" / "follow that instead", which made the project skill a full replacement and forced it to re-implement generic review. Generic review now lives in exactly one place; the project skill stays optional and never becomes mandatory.

## v1.1.1 — 2026-06-04

- **verification-before-completion:** sharpen the conformance gate added in v1.1.0. (1) Frame it explicitly as the **closing loop** distinct from code review: work flows `prompt/spec → plan → code/doc`, each hop lossy; plan-vs-code review (`requesting-code-review`) is single-step and inherits any drift the plan introduced, whereas this check confronts the outcome against the *origin* (spec + prompt), skipping the plan. Renamed the Common Failures row to `Intent delivered (loop closed)` and its not-sufficient cell to `Plan-vs-code review, tests passing`; Key Patterns block reworded to audit against ORIGIN, not the plan. (2) Make **prompt + spec a first-class requirement source** when no ticket exists — the coverage rule is now "1 requirement source = 1 spec" (ticket if present, otherwise spec + prompt), removing the ticket-mandatory wording. (3) Dropped the unfounded `~90%` precision from the coverage rule.

## v1.1.0 — 2026-06-04

- **verification-before-completion:** add a deliverable-vs-spec conformance gate. New `reference/conformance-check.md` instructs the verify phase to confront deliverables (code **and** docs) against the requirements, with a fresh-context reviewer (`code-reviewer`) as the primary path — it reads the spec + verbatim original prompt + diff cold, sidestepping the main session's build-it-then-bless-it bias. Source-of-truth priority: written spec (canonical) → original prompt (inline requirements) → ticket re-fetch as fallback only when no spec exists. Spec↔prompt/ticket drift is a red flag that must be reconciled, not silently absorbed. Default coverage contract is 1 ticket = 1 spec = code satisfying every AC (explicit + implicit notes from body/comments); multi-spec efforts are allowed only when the spec explicitly declares its subset and names deferred ACs. SKILL.md changes are purely additive (one Common Failures row, one Key Patterns block) so obra-sync stays conflict-free; ticket-resolution mechanics stay in the consumer's `gauntlet-overrides.md`.

## v1.0.3 — 2026-06-02

- **roasting-the-spec / spec-council-synthesizer:** stop the chair stalling at synthesis. The member critiques live in a shared temp dir and rode to the chair only via `reads:`, but the synthesizer's prompt told it that it "receives the paths" — which the task never enumerated, so it scanned the tree for `*.md` and hung. The skill now lists the exact `<tmpdir>/member-<i>-<slug>.md` paths in the chair's task text (flagged as already-injected via reads), and the synthesizer persona is instructed not to run find/grep/ls to discover critique files.

## v1.0.2 — 2026-06-01

- **brainstorming:** phase tracking now starts unconditionally on skill entry. The `phase_tracker({ action: "start", phase: "brainstorm" })` call was previously gated behind a `status`-probe conditional ("if status returns pending across the board") and buried inside *Worktree First* under the worktree-setup step — the exact step the model defers when a conversational prompt arrives, so a question-heavy entry could answer the user and never start tracking. Hoisted it to **checklist item 1** as the first action on entry (before reading code, worktree setup, or replying), documented its idempotency (re-entry while in-progress is a safe no-op), and removed the status-probe guard. Checklist renumbered (10→11 items); spec-council reference updated to item 9.

## v1.0.1 — 2026-06-01

- **brainstorming:** harden the anti-jump-to-implementation gate after an implementation-heavy prompt slipped straight past spec/council/plan. HARD CONSTRAINT reframed from a file-write boundary into a behavioral gate — no implementation action until the design is approved, and an imperative request ("test it end-to-end", "run the service") explicitly does not lift it. Drew the research/implementation line: running the system to observe **current** behaviour is allowed research (feeds the spec); building, deploying, or validating the **proposed change** is implementation and waits for the gate. Added an ordered **Checklist** (terminal state = user gate → `/skill:writing-plans`) so steps can't be silently skipped, made the spec-council offer a required checklist item when configured, and added matching Red Flags.

## v1.0.0 — 2026-05-31

- **writing-plans:** tasks can be grouped into dependency **waves** under `## Wave N` headers; the per-task `Files:` block now doubles as a file-ownership contract (within a wave, task file sets must be pairwise disjoint). Self-review gains a wave-disjointness check; ordering guidance updated for waves.
- **subagent-driven-development:** new **Parallel-Wave Mode** — independent tasks in a wave run concurrently in isolated worktrees (`worktree: true`), integrated serially via `git apply` behind the same two-stage review, committed per wave. `plan_tracker` wave encoding documented (init-once, wave-prefixed names, multiple concurrent `in_progress`). Dispatching a wave from inside a worktree requires passing the worktree path as the top-level `cwd` so children branch from the right base. Sequential remains the default.
- **dispatching-parallel-agents:** generalized from debugging-only to any independent file-disjoint tasks (including plan waves); established as the canonical fan-out + worktree-isolation + patch-integration mechanic home; conflict policy now leads with sequential re-dispatch over manual hunk-merge, and documents textual vs semantic conflicts.
- **Naming:** retired “parallel session” (which meant the separate `executing-plans` session) in favor of “Separate Session”; “parallel” now refers only to task-level concurrency (waves).

## v0.5.0 — 2026-05-31

- **roasting-the-spec:** new skill — an optional, per-preset multi-model spec critique that runs inside `brainstorming` between self-review and the user gate. Each council member runs on a different model (`piGauntlet.specCouncil.members`), a neutral chair (`spec-council-synthesizer`) consolidates and adjudicates their critiques, the parent proposes dispositions, and the user approves what lands. Off unless configured.
- **agents:** add `spec-council-member` (adversarial single-model spec critic, `thinking: xhigh`) and `spec-council-synthesizer` (neutral consolidating chair, `thinking: xhigh`). Both are model-free; `roasting-the-spec` injects the model per task. Brings the shipped persona count to five.
- **brainstorming:** add a one-section hook offering the spec council before the user review gate when configured; unchanged when not.

## v0.4.1 — 2026-05-30

- **using-git-worktrees:** worktrees are now the announced default for skill-driven work (was a blocking consent gate). Canonical home is `<repo>/.worktrees/<branch>`, created if missing, with the gitignore check folded into creation. Dropped the global `~/worktrees/` prompt and the bare `worktrees/` location; `~/.worktrees/<project>/` is used only when there is no enclosing repo. Project setup and baseline examples now prefer `pnpm`/`yarn`.
- **finishing-a-development-branch:** worktree-cleanup provenance synced to the new paths (`.worktrees/`, `~/.worktrees/<project>/`); removed the stale `worktrees/` and `~/.config/superpowers/worktrees/` entries this fork never creates.
- **verification-before-completion:** documented default test commands now list `pnpm test`/`yarn test`, matching the `verify-before-ship` extension and README.
- **test-driven-development:** prerequisite is an active worktree, not just a non-`main` branch.
- **brainstorming:** First-Feature Oversight and single-source-of-truth guidance made stack-agnostic (removed Rails/Django-specific vocabulary).
- **dispatching-parallel-agents:** replaced the session-specific narrative with a dense pi-cohort integration reference (parallel mode, fresh context, `worktree: true` isolation, agent choice, output capture).

## v0.4.0 — 2026-05-30

- **install-agents:** user installs now symlink personas into `getAgentDir()/agents` (`$PI_CODING_AGENT_DIR/agents`, default `~/.pi/agent/agents`) instead of the global `~/.agents/`. This is pi-cohort's profile-scoped user dir, so each pi profile (`agent`, `agent.anthropic`, `agent.bedrock`, …) gets its own personas and stops sharing one global dir. Project installs are unchanged (copy into `<repo>/.pi/agents/`).
- **install-agents:** migration — older versions symlinked into `~/.agents/`, which pi-cohort still discovers and which *wins* over `getAgentDir()/agents` on name collisions. User installs now remove stale `~/.agents/<name>.md` symlinks that resolve into a pi-superpowers package so they no longer shadow the profile-scoped install. Real files and unrelated symlinks in `~/.agents/` are left untouched.
- **install-agents:** `PI_GAUNTLET_AGENT_DIR` override now expands a leading `~`/`~/`.

## v0.3.0 — 2026-05-30

- **install-agents:** project installs now copy personas into `<repo>/.pi/agents/` (project scope) instead of symlinking into the global `~/.agents/`. Previously every install — user or project — wrote to the shared `~/.agents/` keyed by filename, so personas were effectively global across all pi profiles and the last install to run won the symlink. The installer now detects whether the package lives under `<repo>/.pi/...` (project → copy, install-managed, gitignored) or `<home>/.pi/<profile>/...` (user → symlink into `~/.agents/`, unchanged). Local-path dev installs and `PI_GAUNTLET_AGENT_DIR` keep symlink behavior. Project scope wins over user scope on name collisions, so per-repo installs are now independent.

## v0.2.0 — 2026-05-28

- **writing-plans:** drop `plan-document-reviewer-prompt.md` subagent dispatch from the Self-Review step. Align with obra v5.0.6 — inline self-review only. The dispatch added ~25 min/run with no measured quality gain and contradicted the repo's no-belt-and-suspenders rule.
- **using-git-worktrees:** port obra v5.1.0 Step 0 improvements — robust path resolution via `cd && pwd -P` wrapping, submodule guard via `git rev-parse --show-superproject-working-tree` (replaces fragile `.git is a file` heuristic), branch-state reporting after detection.
- **using-git-worktrees:** port obra v5.1.0 Step 1a improvements — explicit native-tool name anchors (`EnterWorktree`, `WorktreeCreate`, `/worktree`, `--worktree`). Upstream TDD showed compliance jumped from 2/6 to 50/50 with explicit names.
- **forge-skill:** fix dead reference to `examples/CLAUDE_MD_TESTING.md` in `reference/testing-skills-with-subagents.md`. File was never ported; replaced with pointer to upstream `obra/superpowers` repo.
- **README:** fix broken link — `mariozechner/pi` → `badlogic/pi-mono` (was 404).
- **AGENTS.md:** improve verification grep example — replace meaningless `specific.company.name` placeholder with realistic patterns (`jjuraszek`, `/Users/[^/]+`, `<your-org-name>`).
- **extensions:** add `phase-tracker.ts` — tracks workflow phase (brainstorm → plan → implement → verify → ship) with a TUI widget. Session-state only, no disk persistence.
- **skills:** rewire `brainstorming`, `writing-plans`, `test-driven-development`, `verification-before-completion`, and `finishing-a-development-branch` to call `phase_tracker` for phase progress instead of (mis)using `plan_tracker`. `plan_tracker` is now used correctly — only for per-task progress in `subagent-driven-development` and `executing-plans`.

## v0.1.2 — 2026-05-28

- **Agents:** add `thinking`, `defaultContext`, `inheritSkills` frontmatter to all three personas. Previously these knobs were documented in `AGENTS.md` but missing from the agent files, so dispatch fell back to pi-cohort defaults (typically `thinking: high`, no defaultContext override). Now: reviewers use `thinking: high` + `defaultContext: fresh`; implementer uses `thinking: medium` + `defaultContext: fork`. All three use `inheritSkills: false` to prevent recursive skill discovery in dispatched children.
- **AGENTS.md:** correct false claim that `plan-tracker.ts` accepts settings — it has no configurable knobs. Tighten the package-conventions section. Document the divergence from `obra/superpowers` v5.1.0 (they dropped `agents/`, we keep them as pi-cohort profiles) and explain why `using-superpowers` is intentionally absent.
- **README.md:** rewrite for human readability, expand the project-overrides section with a concrete example, fix the version pin from `v0.1.0` to `v0.1.1`.
- **skills/forge-skill/SKILL.md:** drop project-specific references; broaden the "Where Skills Live in Pi" table to include the package-distributed path; update extension references to reflect package distribution.

## v0.1.1 — 2026-05-28

- Drop `peerDependencies` from `package.json`. The relationship is informational only — pi loads this package via its own package manager (not via `require()` / `import`) so npm's peer-dep auto-install pulled ~138 transitive packages with no runtime benefit. The host requirement is still documented in `README.md` and `AGENTS.md`. `npm install` now does effectively zero work (just runs `postinstall` to relink agents).

## v0.1.0 — 2026-05-28

Initial extraction of the obra/superpowers-inspired workflow framework into a standalone package.

Includes 13 skills, 3 agents (implementer, code-reviewer, spec-reviewer), 2 extensions (plan-tracker, verify-before-ship).
