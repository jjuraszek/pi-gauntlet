# gatekeep-pr: cleanup

Read from `menus.md` `## post` to resolve step guards and commands before numbering, and from `post-selection-loop.md` `### Post steps` to execute a picked cleanup, PR-named action or override. Input: the digest (`pr.url`, `pr.merge_commit`, `pr.state`, `pr.headRefOid`, `pr.baseRefName`, `issue.ref` or `issue: null`, `worktree`), the continuation record and merge-base overrides (`assessment.md` `## Configuration`). Return each result to the picked set's executor, not a menu.

**Landed** means `pr.state` is `MERGED`. **Primary** is the parent directory of `git -C <worktree.path> rev-parse --git-common-dir`; it is the checkout the session runs in. Never remove it and never change its branch. Run every git command as `git -C <primary>`; touch nothing under the removed worktree path after step 1.

Run only the picked step: cleanup executes steps 1-3 as one group, each override executes its own step-4 item, and a resolved PR-named action uses step 4's dispatcher. Keep guards in execution as well as row preparation. A failed sub-step prints its first error line and the loop continues; retry nothing. Before a picked PR-named action or `/skill:release` item, require step 3's synced result; run step 3 first when cleanup is not picked. A failed or skipped base pull yields `skipped - base not synced` for the dependent action.

1. **Worktree.** Eligible when `worktree.path` is not the primary, `git -C <worktree.path> status --porcelain --untracked-files=no` is empty (tracked-clean; untracked files never block removal), and - when landed - `git -C <worktree.path> log origin/<baseRefName>..HEAD` shows no commit outside the assessed head's history (`git -C <worktree.path> merge-base --is-ancestor HEAD <headRefOid>` succeeds). When the merge-base `## worktrees` section has at least one of `- home:`, `- create:`, `- destroy:` (the keyed contract), eligibility also requires the ownership match of `../../gauntlet/ship/ship.md` Step 6 (the recorded `worktree.destroy` already carries the recovered identifier): `home:` resolved against `$PRIMARY` (absent -> `.worktrees/<name>`), the `<name>` segment matched as `<prefix>*<suffix>` within one segment (`../acme-mono-<name>` against `/work/acme-mono-fix-x` recovers `fix-x`), `$WORKTREE` (the digest `worktree.path`) and the pattern both through `realpath`; an ambiguous match stops; no match -> `worktree: skipped - outside configured home, left at <path>` and the branch step reports it still checked out. Reused and not landed -> `worktree: skipped - reused, left at <path>`. Dirty -> `worktree: skipped - uncommitted changes at <path>`. Commits beyond the assessed head -> `worktree: skipped - unmerged commits <shas> at <path>`. Under `approved` on a `rebased locally` head this step reports `unmerged commits` and leaves the tree, and `stop` leaves the rewritten local head in place and names it.

   On reject cleanup, when the run neither posted the note nor confirmed the close, use Non-final stop's reset-target table before every eligible removal, including built-in removal. Save the full ids from `git -C <primary> rev-list <last pushed head>..refs/heads/<worktree.branch>` with the cleanup result. On a failed read, hard stop with the actual error without starting removal.

   For an eligible tree that `worktree.created` marks as created or whose PR landed, run [worktree removal](../../gauntlet/worktree-removal.md) with `RM_FROM=<primary>`, `RM_TREE=<worktree.path>`, `RM_COMMAND` set to the recorded `worktree.destroy` (empty when null), `RM_FORCE=1`, and empty `RM_HOOK_CHECK`. Print every warning line verbatim. On `removed`, print `worktree: done` and run the branch step's normal guards, even with a warning. On `kept`, print the result line and `worktree: failed - <reason>`.
2. **Branch.** On `kept` in step 1, keep the branch: print `branch: skipped - worktree destroy failed` for a recorded command or `branch: skipped - worktree removal failed` for built-in removal. Otherwise, when landed, the branch exists locally, and no worktree holds it (`git worktree list --porcelain` lists no `branch refs/heads/<worktree.branch>`) -> `git branch -D <worktree.branch>`; print `branch: done`. Not landed -> `branch: skipped - PR not merged`. Still checked out -> `branch: skipped - checked out at <path>`. Never delete a remote branch.
3. **Base.** Landed, the primary is on `<baseRefName>`, and its tree is tracked-clean -> `git fetch origin` then `git pull --ff-only`; print `base: synced <sha>` when `git merge-base --is-ancestor <pr.merge_commit> HEAD` succeeds, else `base: failed - merge commit not on local <baseRefName>`. Primary on another branch -> `base: skipped - primary on <branch>`; dirty -> `base: skipped - uncommitted changes`; not landed -> `base: skipped - PR not merged`. Never switch the primary's branch.
4. **Override dispatcher**, invoked separately for each picked `## cleanup` item in list order. An item is `<label>: <text>`; any other shape -> `skipped - malformed item: <text>`.
   - Landed-change guard first: not landed and the text contains `<merge-sha>` or `/skill:release` -> `skipped - needs a landed change`. The guard decides before any placeholder is read, so an item it skips never prints a `no <name> resolved` line, whatever its placeholders hold. A `/skill:release` item when step 3 did not print `synced` -> `skipped - base not synced`.
   - Substitute: `<issue>` is `issue.ref` with a leading `#` stripped for the bare `#N` form (other forms verbatim); `<pr>` is `pr.url`; `<merge-sha>` is `pr.merge_commit`. A null `<merge-sha>` -> `skipped - needs a landed change` in both the cleanup row text and the result block. Other null values -> `skipped - no <name> resolved`: `skipped - no issue resolved`, `skipped - no pr resolved`. Any other `<...>` token -> `skipped - malformed item: <text>`. Insert each value as literal argument text: inside an existing quoted span verbatim; outside, single-quoted as one shell word.
   - Text starting with `/skill:` -> invoke that skill with the rest of the text as its arguments, gates intact: the step's line is `<label>: invoked /skill:<name> - <where it paused or what it returned>` (for example `release: invoked /skill:release - paused at its level pick`) - never a `skipped` or `failed` line about skill availability, because the gate itself runs as a skill and every `/skill:` item is invokable; `/skill:release` with no level runs the skill's propose-then-pick gate; a level written in the item (`patch`, `minor`, `major`) authorizes the release without a pause. Any other text -> run it as a non-interactive shell command with cwd the primary, bounded by the resolved `timeout minutes` (default 15) through the Safety contract ladder of `../verification-brief.md` Section B; a timeout prints `failed - timed out after <n> minutes` and later steps still run.

With no `## cleanup` section, offer no overrides. Build each row through `menus.md` `## post` with its resolved command and worktree removal's deletion of untracked files; keep overrides separate.

For [Teardown's closing message](#teardown), include each unpicked, skipped or failed cleanup sub-step's command: recorded `worktree.destroy` or `git -C <primary> worktree remove --force <worktree.path>`, `git -C <primary> branch -D <worktree.branch>`, `git -C <primary> fetch origin` then `git -C <primary> pull --ff-only`, and each `## cleanup` item's resolved command; repeat the executable command literally in each closing sentence, never an alias, reference to earlier text or retained worktree path. List a skipped sub-step even when its group was picked and all other steps ran.

## Non-final stop

Call `gauntlet_worktree({ action: "release" })` when the tool is available.

Follow the [shared layout](../../gauntlet/menu-layout.md).

Finish the stop consequences below before the final message. Start the message with `gauntlet: stuck` followed on that line by the reason: use the obstacle's `stuck - ` text, `stopped at <template id>` for initial, assess-terminal, contract-exception, and reject, or `stopped at <reason>` with the printed sync failure reason, quoted helper failure, or recovered conflict's `sync` record, respectively. For reject use `reject.md`'s settlement table: a failed picked note or close supplies its first failure reason; cleanup alone or stop uses `stopped at reject`. On a failed reset/assertion use the actual error instead. Print the PR row from `post-selection-loop.md` `### Settlement rows` with `stuck - <reason>` below the marker, then cleanup results. In set mode use `batch.md`'s per-PR retirement marker and retain the row for the final roster settlement.

Enter here for `stop` on the initial, assess-terminal, obstacle, contract-exception, or reject menu, after a sync terminal stop or failed Verify or Review helper, or on a recovered `CONFLICTING` set member at parent retirement, regardless of course. Keep local commits and partial work for another loop attempt only until stop. Retire a set member marked `failed - provisioning` without reading or changing any checkout or branch. Require the admitted `worktree` block for every other member.

| Reject cleanup's recorded `post_steps` worktree result | Worktree action |
|---|---|
| `worktree: done` | Print the retained result and path as already removed; skip checkout inspection, reset and removal. Continue at Branch: just before deleting the local branch, use the reset-target table below and save the full ids from `git -C <primary> rev-list <last pushed head>..refs/heads/<worktree.branch>`. On a failed read, hard stop with the actual error without deleting the branch. After successful deletion, print `discarded: <shas>` with the ids joined by a comma and space only when the list is nonempty. For `branch: skipped - already absent`, print `discarded: <shas>` from the saved pre-removal list only when nonempty. If another worktree holds the branch, print no receipt. |
| `worktree: failed - <reason>` | Print the retained failure and path; run no reset and no second removal and continue at Branch. |
| Skipped for eligibility, or cleanup did not run | Start at the checkout check below. |

Before any write, use the session's known surviving primary for `<primary>` throughout this stop; never derive it from `worktree.path`. Verify with read-only git commands that `worktree.path` resolves to a registered checkout root of the session's primary repository. Match the root reported from that path against `git -C <primary> worktree list --porcelain` and the recorded path; require the live checked-out branch there to equal `worktree.branch`. Require equal canonical Git common directories: run `git rev-parse --path-format=absolute --git-common-dir` with `-C` set to each checkout in turn and resolve both directories with `realpath`. For a linked checkout, read its absolute `--git-dir` and require that directory's `gitdir` backlink to name the recorded root's `.git`; resolve relative backlinks from the Git directory and compare canonical roots. On any read error or mismatch, take Teardown's hard stop with the actual error or mismatch and nothing written.

Choose the last pushed head from the first applicable record below. Require its full commit id; hard stop on a missing or abbreviated value rather than falling through.

| Record state | Reset target |
|---|---|
| Successful push recorded | `repair.wave.pushed_head`, even with a stale entry rebase record |
| Active loop checkpoint (`repair.wave.sync` non-null) | `repair.wave.sync.expected_remote_head` |
| Entry sync reads `rebased locally` | The full entry `<pre_head>` |
| Ordinary head | The digest's recorded assessed `headRefOid` for both created and reused checkouts, never sync's baseline comparison read or the live checkout head |

Never substitute the loop's local recovery `repair.wave.sync.pre_head` or the displayed `<pre_head7>`. Verify the local target with `git -C <worktree.path> rev-parse --verify '<last pushed head>^{commit}'`. On failure, take Teardown's hard stop for a reset-target failure with the actual Git error before running reset; state that no reset ran.

For the discard receipt, save the full ids from `git -C <worktree.path> rev-list <last pushed head>..HEAD` and the tracked changes from `git -C <worktree.path> status --porcelain --untracked-files=no`. Hard stop on a failed receipt read with its actual error without changing the checkout.

Run `git -C <worktree.path> reset --hard <last pushed head>` in every verified checkout. At the primary this reset moves its tip without switching branches or removing it. Assert `HEAD == <last pushed head>` and an empty `git -C <worktree.path> status --porcelain --untracked-files=no`. On a reset error, name the reset as the failed operation. On a failed result check, name the check and report that the reset already ran and HEAD may have moved. In either case take Teardown's hard stop with the actual error; remove no worktree and delete no branch.

After verifying the reset, report what the two reads found in one line: `discarded: <shas>`, `discarded: uncommitted changes`, or `discarded: <shas>, uncommitted changes`. Join every id returned by `rev-list` with a comma and space. Print no `discarded:` line when both reads were empty.

Keep the primary: print `worktree: kept - primary at <path>`. For other paths reuse step 1's keyed ownership match: resolve `home:` and the `<name>` pattern against `$PRIMARY` and pass both the pattern and `worktree.path` through `realpath`. Without a unique match under a keyed contract, print `worktree: kept - <reason> at <path>` with `outside configured home` or `ambiguous home match`. In a kept tree the reset may overwrite untracked files at paths the target tracks; other untracked files stay.

Remove every other tree, created and reused alike; its untracked residue is deleted. Run [worktree removal](../../gauntlet/worktree-removal.md) with `RM_FROM=<primary>`, `RM_TREE=<worktree.path>`, `RM_COMMAND` set to the recorded `worktree.destroy` (empty when null), `RM_FORCE=1`, and empty `RM_HOOK_CHECK`. Print every warning line verbatim. On `removed`, print `worktree: done`; on `kept`, print the result line and `worktree: failed - <reason> at <path>`. The reset was verified before removal; `kept` means absence was not proved, not that the checkout still exists. Do not retry removal or touch the path afterward.

Run step 2 (Branch) from the primary with its landed guard as met. Use this stop's removal result, including a retained reject result, for step 2's `kept` guard. A checkout kept for primary or ownership reports `branch: skipped - checked out at <path>`. After confirmed removal, check the actual local `worktree.branch` (`pr-<N>` for a fork). If it no longer exists, print `branch: skipped - already absent`; otherwise step 2 checks every worktree before deleting the branch.

Never run terminal steps 3-4 here: no base pull or `## cleanup` overrides. Delegate record, helper-output, and temporary body-file deletion to `cleanup.md` `## Teardown`.

## Teardown

Call `gauntlet_worktree({ action: "release" })` when the tool is available.

Collect every unrun or failed drafted reply and coverage body into `KEEP`, a Bash array of absolute file paths directly inside `RUN_DIR`; write a body without a file there first. Set `PRIMARY` to the surviving primary checkout, never the PR worktree, and `RUN_DIR` to the validated record's directory. On every handled exit, including `final`, `merge-queued` and `post` stops, run the marked block below before composing the closing message; compose no move or delete command of your own. Name its printed kept paths in the not-run sentences. On failure report the PR outcome, the run folder and the block's error.

For a validated record outside a run folder, skip the block: move and delete nothing, write a kept body without a file to `mktemp "${TMPDIR:-/tmp}/gate-kept.XXXXXX"`, and name every kept draft at its existing path plus the record left in place. A rejected ownership check for a run folder is an error, not this compatibility path.

<!-- gate-teardown-shell -->
```bash
(
  fail() { printf '%s: %s\n' "$1" "$2" >&2; exit 1; }
  COMMON_GIT=$(git -C "$PRIMARY" rev-parse --path-format=absolute --git-common-dir) || fail "$PRIMARY" 'git common directory lookup failed'
  ROOT="$COMMON_GIT/gauntlet/tmp"
  [[ "$RUN_DIR" = /* && -d "$RUN_DIR" && ! -L "$RUN_DIR" ]] || fail "$RUN_DIR" 'expected an absolute directory, not a symlink'
  CANONICAL=$(cd -- "$RUN_DIR" && pwd -P) || fail "$RUN_DIR" 'directory lookup failed'
  [[ "$CANONICAL" = "$RUN_DIR" ]] || fail "$RUN_DIR" 'expected a canonical path without symlink ancestors'
  PARENT=${RUN_DIR%/*}
  NAME=${RUN_DIR##*/}
  if [[ "$PARENT" = "$ROOT" && "$NAME" = gate.* ]]; then
    ENTRIES=$(ls -A -- "$RUN_DIR") || fail "$RUN_DIR" 'directory listing failed'
    while IFS= read -r ENTRY; do
      if [[ "$ENTRY" =~ ^pr-[0-9]+$ && -d "$RUN_DIR/$ENTRY" ]]; then
        fail "$RUN_DIR/$ENTRY" 'child run folder remains'
      fi
    done <<< "$ENTRIES"
  elif [[ "$NAME" =~ ^pr-[0-9]+$ && "${PARENT##*/}" = gate.* && "${PARENT%/*}" = "$ROOT" ]]; then
    :
  else
    fail "$RUN_DIR" 'not an owned gate run folder under the primary'
  fi
  for BODY in "${KEEP[@]}"; do
    [[ "${BODY%/*}" = "$RUN_DIR" && -f "$BODY" && ! -L "$BODY" ]] || fail "$BODY" 'expected a regular body file directly inside the run folder'
  done
  for BODY in "${KEEP[@]}"; do
    KEPT=$(mktemp "${TMPDIR:-/tmp}/gate-kept.XXXXXX") || fail "$BODY" 'kept-draft mint failed'
    mv -- "$BODY" "$KEPT" || fail "$BODY" "move to $KEPT failed"
    printf 'kept %s\n' "$KEPT"
  done
  rm -rf -- "$RUN_DIR" || fail "$RUN_DIR" 'run folder deletion failed'
)
```

Delete only through this block, by the exact run-folder path. Delete no OS-temp file or worktree stage folder; use no wildcard, prefix sweep or `find` for cleanup. All other drafts, the record, finding artifacts, helper outputs, logs and temporary description files leave with the run folder.

For reject-menu completion or stop, apply `reject.md`'s settlement and note-retention rules. Start the message with `gauntlet: done rejected` only after a successful note post or confirmed close; otherwise use Non-final stop.

Start the message with `gauntlet: done approved` for post completion or stop on approved. Start the message with `gauntlet: done merged` for post completion or stop on own-merge. Start the message with `gauntlet: done closed-pr` for post completion or stop on closed-pr. Start the message with `gauntlet: done final` for stop on final. Start the message with `gauntlet: done merge-queued` for stop on merge-queued. Print the row from `post-selection-loop.md` `### Settlement rows`, then the checkout path and local branch. Render reports through `report.md`; a report above a menu is not a terminal. Start the message with `gauntlet: stuck` followed by the actual error on any hard assertion failure, including a delegated fix-wave restore/assert failure; print the PR row with `stuck - <actual error>` below it and end with the actual error, without a continuation menu. In set mode use `batch.md`'s per-PR retirement marker for every retirement, including the last.

Delegate non-final stop (initial, assess terminal, obstacle, contract exception, reject without successful note or close, sync terminal, failed Verify/Review, recovered CONFLICTING) to `cleanup.md` `## Non-final stop`. Keep terminal cleanup behind a selected post step; terminal stop leaves the checkout as found and reports its path and local branch. Render cleanup only on terminal templates; never run cleanup steps 3-4 for a non-final stop.

After the terminal marker and settlement row, print the post-step results, then one sentence per unpicked, skipped or failed step naming its label, reason and command or payload path. Include skipped cleanup sub-steps. Keep these not-run sentences distinct from `<label>: <result>` lines. On stop, include every known drafted reply, coverage post, cleanup, PR-named action and override, stating whether it could run now or awaits the merge; keep the existing final and merge-queued outcomes. Retain the body files of unrun or failed posts and name them in these sentences. In set mode retain these sentences with the PR's row for the parent's closing message.

Keep the block's failure and printed kept paths with the settlement result. Never discover authority in a new session.
