# gatekeep-pr: opt-in `--deliver=approve|merge` auto-delivery

Thin outer adapter over the existing `gatekeep-pr` single-PR and multi-PR flows. Auto-delivery adds no continuation-record field, no gate marker, and no change to `../verification-brief.md`, `menus.md`, `post-selection-loop.md`, or `agents/pr-gatekeeper.md`.

## Flag and upfront check

### Positional grammar and syntax rejection

Require a non-empty positional prefix of `<pr> [issue-ref]` (single-PR) or `<pr> <pr>...` (multi-PR; positional issue references remain disallowed in set mode), followed by a flag suffix containing `--deliver=approve|merge` and optional `--rebase [base]` in either order.

- When `--rebase` is immediately followed by `--deliver=...`, parse `--deliver=...` as the deliver flag and leave the rebase base omitted (`baseRefName`).
- When `--rebase <base>` precedes `--deliver=...`, or `--deliver=...` precedes `--rebase [base]`, keep `<base>`. Example: `123 gh-45 --rebase release/2 --deliver=merge` and `123 gh-45 --deliver=merge --rebase release/2` both use `release/2`; `123 --rebase --deliver=merge` uses `baseRefName`.

Reject before discovery, fetch, `RUN_DIR` minting, or provisioning with one error line naming `--deliver=approve` and `--deliver=merge` on any of:

- any PR-less (arg-less discovery) invocation carrying `--deliver` (such as `--deliver=approve`, `--deliver=merge`, or `--rebase --deliver=merge` with no PR token), stating that `--deliver` requires an explicit PR or list of PRs,
- bare `--deliver` or `--deliver=` with an empty or unknown value,
- duplicate `--deliver` flags,
- leading flags before PR tokens,
- any positional PR or issue token after the first flag, except the single `<base>` operand immediately after `--rebase` when it is not `--deliver=...`.

Single-PR `--deliver=approve|merge` runs on both pi and Claude Code. Multi-PR `--deliver=approve|merge` remains pi-only and rejects on Claude Code with `batch.md`'s `multi-PR mode requires pi's nested dispatch`.

### One-way latch

Hold the parsed target (`approve` or `merge`) and `active` / `ended` latch in invocation state for single-PR, and per PR on `<RUN_DIR>/roster` in multi-PR parent state. Never add a field to the continuation record.

Transition affected PRs from `active` to `ended`:

- before emitting any `gauntlet: question` (including `--rebase` other-author confirmation, unresolved worktree `create:` tokens, rung-4 verification command asks, or multiple spec-candidate asks),
- before rendering any menu (post menu or interactive pause),
- before any failure, drift, or head-move re-entry.

A set-wide question ends every PR it covers while preserving setup consent so those PRs continue manually after the answer. Once `ended`, a PR never rearms at step 6; if the human manually picks `deliver` later and reaches `final`, render `final` interactively.

### Upfront fail-closed own-PR and unreadable-author check (`--deliver=approve` only)

Run this check only for `--deliver=approve`:

| Invocation | Check and rejection behavior |
|---|---|
| Single-PR | Run after reading `viewer.login` and PR metadata during argument resolution, before displaying the PR entry or provisioning. Stop with one error line when `viewer.login` is `unreadable`, `pr.author.login` is unreadable, or `viewer.login` matches `pr.author.login` case-insensitively (`cannot use --deliver=approve on your own PR #<N>`). |
| Typed multi-PR | Run after `batch.md`'s metadata gather and `viewer.login` read, before printing `**PRs to gate:**` or running `## Provision serially`. Treat a failed gather with a missing or unreadable author as an unreadable author triggering whole-run rejection (overriding `Leave failed gathers to their existing handling` for this gate). On unreadable `viewer.login`, any unreadable author, or one or more case-insensitive viewer matches: tear down the minted parent `RUN_DIR` through `cleanup.md` `## Teardown`, suppress `**PRs to gate:**`, and stop with one error line naming every known viewer-authored PR (`cannot use --deliver=approve: your own PR(s) #<N>[, #<M>...] cannot be approved`, or naming unreadable viewer or authors). |

## Decision table

Evaluate this table at step 6 only while `auto_deliver` is `active` for the PR, after normal step 5 / `Pre-menu refresh` and [Exit check](delivery-exit.md#exit-check) compute the candidate menu state, available rows, and row-1 recommendation (including the `reject` pin), and before rendering any menu. Emit no gate marker and render no menu when an auto-pick row matches. Take the first matching row:

| Candidate state and condition | Action |
|---|---|
| `initial`, `reject` is not row 1 (`[recommended]`), and `deliver` is available | Supply `deliver` (never `deliver with nits`): run `Pick lifecycle` (`work_started: true`, delete saved `reject.note_path`, clear `reject: null`), persist `course: deliver`, and enter step 7 D3 body. |
| `final`, flag is `--deliver=approve`, and `approve` is available | Supply `approve`: run `Pick lifecycle` (`work_started: true`) and execute `post-selection-loop.md`'s `approve` handler (`Compare-and-swap` guards + `gh pr review --approve`, persisting `approved_head` on success). |
| `final`, flag is `--deliver=merge`, and `merge` is available (including eligible `BLOCKED` with `bypass_eligible == true`) | Supply `merge`: run `Pick lifecycle` (`work_started: true`) and execute `post-selection-loop.md` `### Merge course` (using the repository's configured merge policy, and `--admin` when `BLOCKED` + `bypass_eligible == true`). |
| Any post state (`own-merge`, `approved`, `closed-pr`, `merge-queued`) | End auto-delivery for this PR and render the normal `menus.md` post menu (deferred after the summary in multi-PR mode). |
| Any other candidate state (`initial` with `reject` on row 1 or `deliver` unavailable, `obstacle`, `contract-exception`, `assess-terminal`, or `final` with target verb unavailable including own-PR base-lag `final`) | End auto-delivery for this PR and render the normal `menus.md` menu (including the saved rejection note preview when `initial` recommends `reject`). |

Rule boundaries:

- Invocation `--deliver=approve|merge` is a direct human selection at invocation, never PR or helper text. It never authorizes `deliver with nits`, `fast-forward`, standalone final `rebase`, `reject`, `reply`, `overrule`, `check`, contract-exception decisions, or any post or cleanup step.
- When `reject` is offered for ground 6 (needless machinery) but `deliver` is row 1 (`[recommended]`), row 1 runs `Pick lifecycle` (clearing `reject` and deleting its saved note) and starts ordinary `deliver`.
- On another author's PR where `assess` is row 1 at `initial` and `deliver` is available, row 1 runs ordinary `deliver` for independent fixes and stops at the resulting `obstacle` menu for the author decision.
- Under `--deliver=approve`, a `BEHIND` other-author PR does not jump to `final` under unchanged `Exit check`; it follows the normal menu path (row 1 starts ordinary `deliver` when `initial` offers it, or row 5 pauses on `obstacle`), and `approve` runs only when normal `final` offers `approve`.
- Under `--deliver=merge`, an own-PR `BEHIND`-only base-lag `final` switches `deliver` off and omits `merge`; row 5 ends auto-delivery and renders the ordinary `final` menu, leaving `rebase` manual.

## Guard and drift boundary

Row 2 (`approve`) and row 3 (`merge`) reuse `post-selection-loop.md`'s existing handlers (`Compare-and-swap`, `gh pr review --approve`, and `### Merge course`).

- **`bypass_eligible` baseline for auto-merge:** Use the `Pre-menu refresh` snapshot that admitted row 3 as `Compare-and-swap`'s `bypass_eligible` baseline. On any change in either direction at CAS, end auto-delivery for this PR and take the refreshed outcome instead of silently switching to or from `--admin`.
- **Freshness checks:** Preserve `Compare-and-swap`'s exact checks (new or changed-body comment delta, pending reviewer row/run, failed refetch, unreviewed delta, and target-verb availability).
- **End before delegating:** Whenever an auto-picked `approve` or `merge` hits any guard refusal, drift, or nonzero `gh` exit, claim no approval or merge, leave `approved_head` untouched, set `auto_deliver` from `active` to `ended` for that PR BEFORE delegating to the existing guard outcome, and run no automatic retry loop or extra wait:

| Guard or drift event | Delegated outcome after ending auto-delivery |
|---|---|
| Target (`baseRefName`) change | Preserve `Next action`'s immutable-target exit (stops without rendering a menu). |
| Head move under an outstanding rewrite | Preserve Sync's restore/assert hard stop (`stuck - remote head moved`, stops without rendering a menu). |
| External close or merge (`state != OPEN`) | Persist `pr.state` and `pr.merge_commit` and route to the `closed-pr` post menu (deferred to step 4 in multi-PR mode). |
| Other external head move | Single-PR: re-sync and re-enter step 3 with auto-delivery ended. Multi-PR: dispatch one `mode: report` child with the same record before step 4 renders its menu. |
| Same-head drift, comment delta, `bypass_eligible` change, lost availability/readiness (including `BEHIND` or `UNKNOWN` after the existing single re-poll), or nonzero `gh` exit | Take the ordinary refreshed outcome (`Pre-menu refresh` -> refreshed menu, deferred to step 4 in multi-PR mode). |

## Multi-PR auto-pick

Enforce `batch.md` admission (pi-only, `parallel.maxTasks`, no positional issue ref) and `## Flag and upfront check` (syntax before minting; own-PR and unreadable-author check after gather with `cleanup.md` `## Teardown` before printing `**PRs to gate:**` or provisioning). End `auto_deliver` on every PR covered by a pre-menu set-wide or PR-specific `gauntlet: question` before asking.

1. Record each PR's provisioned head in parent state before Batch 1, then run Batch 1 with unchanged `mode: report` children in parallel. Auto-delivery authorizes no writes in report mode; existing `--rebase` entry-sync authorization and confirmation rules stay unchanged.
2. After all children return, classify every non-retired PR in roster order without rendering menus:
   - For any PR with `CONFLICTING`, `FAILED`, or `STOPPED`, or matching row 4 or row 5 of `## Decision table`, set `auto_deliver: ended` on its `<RUN_DIR>/roster` entry and hold it for step 4.
   - For any `REPORT` with `auto_deliver: active`, verify that the child's returned `headRefOid` still equals the provisioned head (or the head produced by an authorized `--rebase` entry sync recorded in `sync`) before auto-advancing to step 2's `deliver` batch or step 3's terminal `approve`/`merge`. On an external head move during Batch 1, set `auto_deliver: ended` and hold the returned outcome for step 4.
   - For each PR with `auto_deliver: active` matching row 1 (`initial`, `reject` not row 1, `deliver` available), run `Pick lifecycle` (`work_started: true`, delete saved `reject.note_path`, clear `reject: null`), persist `course: deliver` in that PR's record, retain its assessed head in parent state, and collect it into one parallel `mode: execute` batch (`batch.md` `## Foreground dispatch`), passing `mode: execute`, `queued pick: deliver`, and an explicit statement that invocation `--deliver=<target>` is the direct human selection authorizing that pick.
   - When the single `execute` batch returns, classify each returned result once under `batch.md`'s existing rules (`REPORT`, `CONFLICTING`, `FAILED`, `STOPPED`): advance a `REPORT` to step 3 only when its `final` offers the target verb and the child's execution evidence establishes that this delivery ran on the dispatched head. For a changed head, require evidence linking the dispatched head to the returned head through this delivery's successful own pushes. On a refresh-only report, external head move, ambiguous execution evidence, or any other nonqualifying outcome, set `auto_deliver: ended` and hold the returned outcome for step 4. Never redispatch a consumed `deliver` pick.
3. Under `batch.md`'s narrow pre-summary exception (active `--deliver` runs only), for each PR still `active` and matching row 2 (`approve`) or row 3 (`merge`), execute the parent-owned terminal action in roster order from the surviving primary checkout, re-running full freshness, `Compare-and-swap`, and merge preconditions against the `Pre-menu refresh` baseline. For parent-executed auto-approve, pass the roster PR's canonical URL (`gh pr review <pr.url> --approve`), never bare `gh pr review --approve`:
   - **Success:** Persist `approved_head` (under `batch.md`'s narrow parent auto-approve exception) or `pr.state` and `pr.merge_commit` (`own-merge`), transition the PR to its post state (`approved`, `own-merge`, or `merge-queued`), end auto-delivery for it, and defer rendering its post menu until step 4.
   - **Non-success:** On drift, refusal, external close/merge, head move, or an earlier PR's merge making this PR `BEHIND` or `UNKNOWN` after the existing single re-poll, end auto-delivery for that PR before delegating to `## Guard and drift boundary` (no retry or extra wait).
4. Render the normal `batch.md` summary once, followed by serial per-PR menus (one PR per turn) for all paused PRs and all deferred terminal post menus, preserving `batch.md`'s existing interactive ownership, queueing, shared cleanup scheduling, and retirement rules unchanged.
