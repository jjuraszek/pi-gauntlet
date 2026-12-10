# Spec-only PR publication and re-gate

## Shared predicate and marker

Resolve home `gauntlet_setting({ key: "flowGuards" })` and use its `specDirs`. For a companion, read that repo's `.pi/settings.json` by file with [../legs.md](../legs.md)'s preset/default rules (`doc/specs`, `docs/specs` by default), never session `gauntlet_setting`; require the sole added file at its recorded `<spec-dir>/<home spec filename>`. Inspect `git diff --name-status <base>...<head>` and every modified file's hunks against the same pinned endpoints. Require exactly one `A` under a resolved spec dir: the selected spec. Require every other entry to be an `M` under a spec dir that adds only active supersession-banner lines plus adjacent blank lines and removes nothing. Read [superseding.md](superseding.md): use `> **Superseded by:**` by default or the declared override syntax; enforce title-adjacent placement and append-only insertion below existing banners. Reject renames, deletes, multiple additions, non-spec paths, and arbitrary modifications. Evaluate the whole diff, not commit count: earlier implementation, non-default-source changes, and an ignore-file commit all count.

Keep shape separate from approval. Read the added spec with `git show <head>:<spec path>`; match `^\*\*Engine:\*\*[ \t]+deferred[ \t]*$` only in the header before the first `## `. Use that marker plus shape for re-gating. Use shape alone for publication. Ignore draft status, labels, PR body, telemetry, and audit presence as classification proof. Route a list of N>1 PRs through rework; count carried Legs separately.

## Publish row 4

Decode the reply before writes using [User Review Gate](spec-finalization.md#user-review-gate)'s rejected-reply checks. A hidden `4` gets the clarifying question naming rendered choices. Any flag on `4` is malformed: re-present, write nothing. `3` plus `4` prints the audit and re-presents without approval; `4` plus a change request revises and re-presents.

On clean `4`, edit home only: `**Amend-grant:** none` and exactly one `**Engine:** deferred` directly below it. Row 4 never grants. Stage the spec with `git -C <worktree> add -- <spec path>`, then `git -C <worktree> commit --amend --no-edit -q`; verify both lines through `git -C <worktree> show HEAD:<spec path>`. Stop on failure.

Read the committed home spec's `## Legs` in [../legs.md](../legs.md) order. Carry Worktree First paths; treat recorded repo, branch, contract, spec-dir, home and create as authoritative. Keep the one-block and legacy recipe below verbatim (one push/PR/cleanup, no companion prefixes). For N>1 run the coordinated passes below instead of executing the home recipe immediately: they invoke its preflight last, then its push/create after companion publication, and replace its output/cleanup ordering. Keep companion files unchanged.

Resolve the default base once, never substitute the worktree creation ref:

```bash
DEFAULT=$(gh repo view --json defaultBranchRef -q .defaultBranchRef.name)
printf 'Default base: %s\n' "$DEFAULT"
git -C <worktree> fetch origin "$DEFAULT"
git -C <worktree> diff --name-status "origin/$DEFAULT...HEAD"
```

Prove the shared predicate against `origin/$DEFAULT` before pushing. Stop on command errors. On invalid shape print the offending name-status lines and `origin/$DEFAULT`, retain the amended spec and checkout, and redraw with `Withheld: draft PR - diff against origin/$DEFAULT is not spec-only (<paths>)` replacing 4. Keep implementation approvals available.

Resolve `SCRATCH` for the worktree through [scratch folder](../return-file.md#scratch-folder) and run `mktemp "$SCRATCH/pr-body.XXXXXX"`. Use the absolute path it prints as the file writer's destination. Write the gate summary verbatim (the `**Goal:**` line on the degraded-summary path), then the committed home spec's `## Integration` section when present per the [PR body Integration block](../ship/ship.md#option-1-push-and-create-pr). Push once:

```bash
git -C <worktree> push -u origin <branch>
```

After a successful push, run the entire create block in one shell call, including on retry. Substitute each placeholder as one shell-quoted literal: use the observed worktree, recorded branch, repo-relative spec path, printed default base and same printed body-file path. Read the committed H1 as data, including in narrated commands. Before create and every create-only retry, apply the [outgoing text guard](../commit-message.md#no-closing-words) to the body file and the outgoing `TITLE`. When the H1 needs correction, write the corrected title as data to `<scratch-file>.title` and insert `TITLE=$(cat <scratch-file>.title) &&` just before the create subshell. Leave the committed spec and its H1 unchanged:

```bash
TITLE=$(git -C <worktree> show HEAD:<spec path> | sed -n '/^# /{s/^# //;p;q;}') &&
  test -n "$TITLE" &&
  (cd <worktree> && gh pr create --draft --head <branch> --base <base> --title "$TITLE" --body-file <scratch-file>)
```

| Observation | Action |
|---|---|
| Push rejected | Print git output; retain amended spec and checkout; re-present with 4 retryable. |
| Create fails after push | Print error and pushed branch. Keep brainstorm incomplete and checkout intact. Render the create-only retry view below. |
| Retry 4 after published handoff | Refresh origin's branch head; require `origin/<branch>` == HEAD. On mismatch print both full SHAs and stop. On equality repeat the entire create block, no push, no amend. |
| Create succeeds | Print URL, then ``Continue: start a fresh session, then run `/skill:gauntlet #<N>`.`` with the returned PR number before completing brainstorm; then perform ownership-based cleanup below. |

Render the create-only retry view per [../menu-layout.md](../menu-layout.md) at every context reading, including 25% or lower and `Context: unknown`:

```text
gauntlet: gate=brainstorm/user-review-gate recommended=4
4 - retry opening the draft PR [recommended]
Withheld: implementation approvals - the handoff commit is published; an approval would amend it
Recommended: 4 - the handoff commit is published; retrying the draft PR is the only action left.
```

Accept `4` or its label as the create-only retry. For bare `approve`, first print `Taking "approve" as option 4 - retry opening the draft PR`, then take the same retry with no amend and no push. Reject every other reply with one clarifying question naming rendered row 4 and write nothing; engine replies `1` and `2` remain unavailable.

After URL and Continue output call `phase_tracker({ action: "complete", phase: "brainstorm" })`, then run [Draft-PR cleanup](#draft-pr-cleanup) once for home. Start no plan or loop, produce no handoff brief, and leave telemetry unchanged.

### Draft-PR cleanup

Bind `<repo>` and `<branch>` from the recorded block, `<primary>` to that repo's primary, and `<tree>` to the session's home worktree. For a legacy spec without `## Legs`, use the repo and branch just pushed and the recipe's worktree. For companions, locate `<tree>` by [Locate a leg tree](../legs.md#locate-a-leg-tree), not the carried Worktree First path; on lookup failure run no destroy or branch deletion, report `<repo>: kept <branch> - <lookup reason>`, and continue.

1. Require `git -C <tree> branch --show-current` to print `<branch>`. Read `git -C <tree> ls-remote --exit-code --heads origin refs/heads/<branch>`, `git -C <tree> rev-parse HEAD`, and `git -C <primary> rev-parse refs/heads/<branch>`. Pin the SHA only on exit 0 with all three SHAs equal. Otherwise keep tree and branch and report the reason below.
2. Follow only the [cleanup ownership and command selection](../ship/ship.md#select-cleanup-ownership-and-command) in Step 6. Keep host-owned trees and branches. Before using a branch-deleting wrapper, require its source to delete only after the tree is gone and only at the pinned commit or behind a check refusing a tip the remote does not hold; refuse unguarded deletion.
   Run [worktree removal](../worktree-removal.md) with `RM_FROM=<primary>`, `RM_TREE=<tree>`, `RM_COMMAND` set to the selected command or empty, empty `RM_FORCE`, and `RM_HOOK_CHECK=required`. Print every warning line verbatim on each call. On `kept`, print the result line. For `teardown hook <hook path> not checked for ref safety`, nothing ran. Read the hook's source and every script it invokes. Prove the hook cannot delete or move `<branch>`, then rerun once with `RM_HOOK_CHECK` set to that absolute hook path. When the source is unreadable or cannot prove ref safety, keep both tree and branch and report `<hook path> may change <branch>`.
3. After the procedure, read `git -C <primary> rev-parse -q --verify refs/heads/<branch>`. On `kept`, keep any remaining branch and skip step 4.
4. On `removed` with the ref still present, compare its tip to the pinned SHA. Keep a moved ref; otherwise run `git -C <primary> update-ref -d refs/heads/<branch> <pinned SHA>`, never `git branch -D`. Read back the ref after deletion to report its actual state. A guarded wrapper that already deleted it needs no second deletion.
5. Report from the observed tree and branch state:

| State | Report |
|---|---|
| Tree removed, branch deleted | `<repo>: removed <path>, deleted <branch>` |
| Both remain | `<repo>: kept <path> and <branch> - <reason>` |
| Tree removed, branch remains | `<repo>: removed <path>, branch <branch> kept - <reason>` |
| Tree remains, branch gone | `<repo>: kept <path>, branch <branch> deleted - <reason>` |

Use the observed reason: `tree is on <current branch or detached>, not <branch>`, `origin/<branch> is at <sha>, tree is at <sha>`, `<branch> is at <sha>, tree is at <sha>`, `origin/<branch> is missing` (ls-remote exit 2), `remote lookup failed: <output>` (other nonzero exit), `host-owned`, `destroy deletes <branch> unguarded`, `<hook path> may change <branch>`, or `removal failed: <reason>` from the final `kept` line. For a removed tree with a retained branch, report `<branch> moved to <sha>` or the update-ref output.

Attempt every leg regardless of another cleanup outcome, companions in declared order then home. For a retained tree outside a recorded `home:`'s resolved path, explain that later `/skill:gauntlet #N` stops on a branch checked out at another path; a no-`home:` tree is reused by continuation. After home cleanup, call `gauntlet_worktree({ action: "release" })` whether home was removed or kept. On PR creation failure, retain the binding and run no cleanup.

### Coordinated publication passes

Finish preflight for every companion in declared order, then home, before any push:

1. Resolve each companion's default with `DEFAULT=$(gh repo view <owner/name> --json defaultBranchRef -q .defaultBranchRef.name)` (positional repo, not `-R`); require nonempty. Run `git -C <companion worktree> fetch origin "$DEFAULT"` and `git -C <companion worktree> diff --name-status origin/$DEFAULT...HEAD`. Apply the shared predicate with that member's own dirs and recorded added file.
2. Discover remote publication with `git -C <companion worktree> ls-remote --exit-code --heads origin <branch>`. Exit 2 means absent: attempt no branch fetch. Exit 0 means present: fetch `origin <branch>`, then read full `origin/<branch>` and HEAD SHAs for publication. Any other exit is a command failure, never absence; ignore stale tracking refs as discovery proof.
3. Run home's default/fetch/shape recipe last. On any shape failure print the member, offending name-status lines and `origin/<default>`, retain every amended spec and checkout, and redraw with `Withheld: draft PR - <repo> diff against origin/<default> is not spec-only (<paths>)` replacing 4; keep implementation approvals. On gh/default/fetch/ls-remote failure stop naming member and command output. Nothing has been pushed on either preflight failure.

Publish companions in declared order from the preflight observations:

| Observation | Action |
|---|---|
| Absent | `git -C <companion worktree> push -u origin <branch>`; record published member. |
| Present, full remote SHA equals HEAD | Skip with `<repo>: already published`; include it in the published inventory. |
| Present, different full SHA | Print repo, both full SHAs and already-published members; retain every checkout and list paths; re-present 4 retryable after by-hand resolution. Never force or reconcile. |
| Push rejected | Print member and git output, already-published members and retained paths; re-present 4 retryable. Retry both passes; equality skips completed companions. |

Then run home's existing push/create recipe. Home push/create failures keep its failure rows and also list published companions; never roll back. After home create failure freeze the published handoff commit: the create-only retry above does not amend or push any member or rerun publication passes. On first-time success or a successful create-only retry, print `pushed: <repo> origin/<branch>` for each companion before the single home URL, then complete brainstorm.

Run [Draft-PR cleanup](#draft-pr-cleanup) for companions in declared order, then home, retaining each leg's report even after another leg's refusal. Write no receipt, companion PR, telemetry or brief.

### Coordinated marked settlement

Use only the N>1 context observed by pr-subject's marked classifier at the original PR head. Preserve home's provisioned tree on every stop. Read the committed Legs in order; reject missing repo/branch/contract, mismatched shared branches or invalid blocks without falling into ordinary sibling discovery.

1. Settle only recorded companions with [../legs.md](../legs.md)'s first-found home overrides at `BASE_SHA` (`git show <BASE_SHA>:<overrides path>`), sibling parser and `<home PRIMARY parent>/<NAME>` paths. Match repo identifiers before probing paths; validate declaration, checkout and stored origin identity. Canonicalize both PATH and home PRIMARY, compare them explicitly, and stop on equality before any companion provisioning. Never activate unrecorded siblings or infer membership from existing PRs. On no match stop: `leg <repo> matches no sibling declaration in <overrides path>`.
2. Preflight every companion before creating or syncing any companion: run `git -C <PATH> fetch origin` in its primary, then `git -C <PATH> ls-remote --exit-code --heads origin refs/heads/<branch>`. Exit 2 means missing: take the missing-remote stop below even when a stale `origin/<branch>` still resolves. Exit 0 proves live existence; require the recorded shared `origin/<branch>`. On any fetch failure or other lookup exit stop naming member and command output, never diagnose absence. Resolve its own settings/overrides with ../legs.md's preset/default rules. Compare portable values by the table below. Stop on drift: `contract drift for <repo>: recorded <key>: <recorded value>, resolved <current value>; amend the recorded contract or restore the repo convention, then rerun /skill:gauntlet #N`. Never silently choose between them. Resolve a user amendment through the existing home-plus-companion reconciliation path.
3. Permit fetch/tracking-ref updates during preflight, but no worktree add, local branch/ref update or merge. A missing last declaration/remote prevents provisioning even the first companion. On missing remote use pr-head's [Missing remote recovery](../pr-head.md#missing-remote-recovery): check the local branch's file-scoped log in the primary before choosing the push or restore ending.
4. After every companion passes, follow `../worktrees.md` once each with explicit `ROOT` = primary, shared `BRANCH`, `REMOTE_BRANCH=existing`. Use pr-head's companion mode and race backstop; carry each Step 4 report, including `Base sync recovered: <sha7>` and its proof. Never construct companion PR fields, pre-rework refs, thread queries or `MEMBER_HEADS`. Apply pr-head's [Recorded no-home provisioning](../pr-head.md#recorded-no-home-provisioning) for a block without `home:`; keep the `-b`/`-B` native fallback only for a block with `home:`. Invent no second provisioning path.
5. On unresolved companion base merge stop: `base merge unresolved for <repo> (<files>) - merge origin/<base> by hand in <worktree> and rerun /skill:gauntlet #N`. Keep all trees and refs; on every stop print `Preserved created legs:` listing home and every already-provisioned companion, with repo and path. Never remove any on retries. Preserve home's recovered base-sync proof even if a later companion stops; rerun using the same home recovery path.

Compare the recorded contract before provisioning:

| Recorded field | Current value |
|---|---|
| Keyed or built-in `create:` | Step 1a's resolved portable `create:`. |
| Discovered-script `create:` | Step 1b's native-tool/script discovery in that primary, rendered through [Record portable templates](../legs.md#record-portable-templates), not Step 1a's built-in default. |
| Recorded `home:` | The current creator's `home:`; when none, print the drift stop with `resolved absent`. |
| No `home:` recorded | Skip home comparison. |

For a script-placed leg with an unwanted recorded `home:`, require a user-approved amendment dropping that line from both the home block and companion file through their existing reconciliation path. Rewrite nothing automatically.

At gate readiness render each observed Step 4 report in full, home first then companions in recorded order: `Worktree ready at <path>`, `Branch: <branch>`, Base and Base SHA, and the observed `merge:` outcome. Include each returned `create: override skipped (contains -b)` and `Base sync recovered:` line; preserve home's PR and Pre-rework head lines only on home. Inside the rendered gate block, explicitly print `Worktrees: <home repo> <home path>, <companion repo> <companion path>, ...` naming every Worktree First path, home first then each companion in recorded order, never home alone. Render these values, not a promise to include them. Offer the ordinary AC-dependent 1/2 choices and optional pinned audit 3 below, and `Withheld: draft PR - #N already exists`. Keep ordinary pinned-audit and approval persistence below; no companion approval record or second council.

## Re-gate a marked spec PR

Reuse [pr-head](../pr-head.md)'s checkout, base merge, and Step 4 report, not its before-gather thread fetch. Preserve its checked-out-at-another-path stop for recorded `home:` blocks and unmarked subjects; use its no-home provisioning rows for a marked home without `home:`. On observed `merge: unresolved - <files>`, print `base merge unresolved for PR #N (<files>) - merge origin/<base> by hand in <worktree> and rerun /skill:gauntlet #N`; preserve checkout, render no gate, write no approval or repair task.

For observed N>1 carried Legs, finish [coordinated marked settlement](#coordinated-marked-settlement) after home's Step 4 report and before rendering the gate. For zero/one block keep the home-only route unchanged.

Skip ticket binding, context-builder, review threads, gather, questionary, spec-writing, inline lint, council, and worker. Carry trailing intent as `Intent carried from the command: <text>` beside the gate.

Pin the originating audit once on the PR branch:

```bash
AUDIT_SHA=$(git -C <worktree> log -1 --diff-filter=A --format=%H -- <spec path>)
git -C <worktree> show -s --format=%b "$AUDIT_SHA"
```

Recognize an audit only with all `Applied:`, `Deferred:`, and `Rejected:` labels. A drafted-AC repair line alone is not an audit. Count Council from the pinned body; offer row 3 only with that audit and read that same body on 3, never HEAD. Audit absence does not block re-gating.

Reuse [User Review Gate](spec-finalization.md#user-review-gate)'s summarizer dispatch, fresh temp path, settings/context lookup, recommendation, last content-producing Read, verbatim render, degraded path, and unconditional temp cleanup, but skip its unconditional initial spec commit. Reuse its full acceptance-criteria and Integration disclosure from the carried spec. Offer 1/2 and optional 3; with zero AC rows omit 2 and its flags and explain `Loop engine unavailable: this spec has no acceptance-criteria rows.` Withhold 4 with `Withheld: draft PR - #N already exists`; clarify a 4 reply by naming rendered choices.

For a change request, revise and stage the spec; make a new commit without the old audit body (no new council ran). Apply the [carried-part rewrite rule](../legs.md#home-block-and-companion-files) before re-dispatching the summarizer with a fresh temp path and re-presenting. Complete the amendment only when carried parts agree; infer no second council or approval.

For approval 1/2 with their accepted flags, persist on home only; leave companion files untouched. Apply the ordinary gate's rejected-reply checks and accepted mapping before any write. Replace deferred with `waves` for 1 or `loop` for 2, write the decoded `**Amend-grant:**`, and write exactly one `**PR:** <owner/repo#N>` directly below Engine, lowercasing owner/repo parsed from the admitted PR URL. Stage and make a new commit `spec: select engine and grant for PR #N`; never amend a published commit. Verify all three fields through `git show HEAD:<spec path>` before completing brainstorm with the selected engine. For an accepted `--allowance=N`, print `run allowance: N` on its own line before reading the file named by `Instructions:`, even in a narrated approval trace; do not put the carrier in a table or replace it with a promise to print it. Keep the allowance out of the spec and settings. Stop on persistence or verification failure. Apply this same new-commit persistence to the unmarked route's gate approval (1/2 with their accepted flags), never `--amend`.
