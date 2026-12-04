# Stale-spec check

Run once on the run's home branch. Without a run spec, skip the check. Never turn its outcome into a conformance gap, a fix round or a human gate.

1. Read the run record below. Replay a final outcome for this spec instead of searching or marking again. For a new check, require a clean, named-branch conformance worktree on the home leg's `branch:` (without legs, the branch captured at R0) at the last completed audit's HEAD. Stop before dispatch on a failed precondition. Use the first applicable reason below; for a dirty tree, report why the precondition failed.

   | Failed precondition | Reason |
   |---|---|
   | No named-branch worktree | `no named-branch worktree` |
   | Named branch differs from the run branch | `not on the run branch` |
   | HEAD differs from the last completed audit's HEAD | `HEAD moved since the last audit` |

2. For a banner syntax override, require a mark prefix and a full-mark pattern before dispatch. Stop with `banner override states no mark prefix or full-mark pattern` when either is missing. Resolve `SCRATCH` for the checkout per [scratch folder](return-file.md#scratch-folder). Mint `mktemp -d "$SCRATCH/stale-specs.XXXXXX"`. Redirect `git diff` from the saved `diff-base` to the settled HEAD into three files there: `--name-status`, `--stat`, and patch. Delete this exact folder when done.
3. From the conformance worktree, refresh the spec index with `node <absolute installed package root>/bin/gauntlet-spec-index.mjs --prepare`. On error, report the search failure without dispatch. On success, dispatch `subagent({ agent: "stale-spec-judge", context: "fresh", async: false, cwd: "<conformance worktree>", task })` once. Supply:

   - `Contract: <absolute run spec path>` and `Diff: <absolute names file> <absolute stat file> <absolute patch file>`.
   - `Formatter: CONTRACTS=<shell-quoted absolute run spec path>`. Enclose the path in single quotes and replace each literal apostrophe with `'\''`; the whole assignment is copied verbatim into the formatter.
   - One `Design-named: <path>, <scope>` per `**Predecessor:**` value in the committed spec header, verbatim and in order. With `**Predecessor:** none` or no such header, pass `Design-named: none` and no `--named` argument.
   - `Limit:` from `gauntlet_setting({ key: "closureReview" }).staleSpecLimit`.
   - `Search: node <absolute installed package root>/bin/gauntlet-spec-index.mjs --prepared --exclude <run spec path>` plus `--named <path>` per named path. Shell-quote arguments as data. For an override, add `--full-mark <regex>`.

4. Treat phrase hits as nominations only. Require the judge's verdict on every admitted candidate before preparing any mark. Reject the entire reply on a dispatch error, a first line other than `Stale-spec check: complete`, a missing section, or any of these validation failures:

   - Rebuild the roster by running the supplied search with the reported phrases as arguments, redirecting stdout to scratch. Read only the `named` statuses and ranked paths into the session, never titles or snippets. With `Phrases: none` use no phrase arguments; with no named paths either, skip the command. Take design-named paths in header order (omit those reported superseded), then ranked paths. Resolve each path lexically against the conformance worktree (collapse `.`, `..` and repeated slashes without following symlinks). Exclude the run spec and deduplicate by that key before applying the limit. Keep the first spelling of each file for reads, row validation and reporting. Require exactly the first Limit paths in the table, in any order, and require `Candidates: <judged> judged` to count the rows. Sort the validated rows into roster order for reporting. Take the beyond-limit paths from the rest of the rebuilt roster, never from the reply.
   - Require four cells per row: path, verdict (`stale`, `still true`, `already marked`, `not judged`), scope, one-line reason. Reject duplicates, the run spec, and any absolute or `..` path except an exact design-named identity. Every verdict except `not judged` needs an existing file.
   - For each stale row require a nonempty scope and an evidence locator inside the file. Check the line number locally without printing text. Require a diff path from the name-status file (either side of a rename or copy), or for an exact design-named row a `contract line` inside the spec below its header.

5. Never mark a `still true`, `already marked` or `not judged` path. Without a stale verdict skip the writer. Otherwise prepare a marks file in scratch: one stale path, tab, and complete banner per line. Use [the banner format](brainstorm/superseding.md), the run spec as successor and the verdict scope verbatim. Clear the writer's old checkpoint at `$GIT_DIR/gauntlet/stale-spec-mark-recovery.json` and save a pending run record. Run the installed `gauntlet-spec-marks write --worktree <abs> --branch <run branch> --head <settled HEAD> --successor <run spec path> --spec-dir <dir> ... --marks <file> --message-file <file> --recovery-file <absolute checkpoint path>` with each resolved spec folder. For custom syntax pass `--mark-prefix <prefix>`. Use the ticket convention in [commit-message.md](commit-message.md) with the subject `Mark the earlier specs this change makes stale`. Never open earlier specs to compose marks or use `edit` to insert them. Only `marked` writer results count as marks; retain each skipped path and reason.

6. Save the final report in the run record. Print it directly after `## Closure / conformance` in verify's completion summary. Group paths by outcome; use `none` for an empty list and omit `Already marked:` unless present. Use the writer's actual results, not its inputs:

   ```text
   ## Stale specs
   Marked: <path> - <scope>; ...
   Still true: <path>, ...
   Already marked: <path>, ...
   Stale, left unedited: <path> - <scope> (<writer's reason>); ...
   Not judged: <path> (<reason>), ...
   Specs the search did not return were not checked.
   ```

   List admitted `not judged` rows with their reasons, then the rebuilt roster's remaining paths with `beyond the limit`, in roster order. With no stale rows, open the report with `Stale-spec check: nothing to mark.` directly under its heading; keep the path lists. When no path was marked but the writer skipped stale specs, open the report under its heading with `Stale-spec check: no spec marked; <n> stale left unedited.` On a coordinated run append `Companion repos not checked: <repo>, ...`.

On failure stop the check without retry, roster fallback or row salvage. In verify's completion summary after the closure block, report `Stale-spec check did not finish: <reason>. No spec was marked.` Use the dispatch or search error, validation failure, or writer error as the reason. After a writer error claim no mark only on confirmed restoration; otherwise report the writer's unconfirmed restoration and affected paths instead. Save this result and complete verify. Do not use the success line `Stale-spec check: nothing to mark.` for a failed check.

## Run record

Keep `$GIT_DIR/gauntlet/stale-spec-check.md` in the checkout-local Git directory, outside scratch. Save `spec:`, `diff-base:`, `checked:` (settled HEAD), `outcome:` and the rendered `## Stale specs` report, without spec text. Ignore a record for another spec. Use `pending` with stale paths and scopes as proposals, not marks. Save the final outcome as `marked <full commit SHA>`, `nothing to mark`, `stale left unedited`, or `did not finish - <reason>`. At replay print `Stale-spec check: ran earlier in this run at <checked sha7>; result replayed.` then the saved report.

Recover `pending` with `gauntlet-spec-marks recover`, using the write arguments except `--marks` and `--message-file`, and passing `checked` as `--head`. Follow the writer's result:

| Result | Action |
|---|---|
| `commit` | Rebuild `Marked` and `Stale, left unedited` from the returned `marked` and `skipped` rows, retaining each proposal's scope and each skip reason. Save `marked <commit SHA>` and replay without the judge. |
| `restored` | Discard the pending record. Start a new check only at verify's closure emission. The writer restores only changes that match its checkpoint in both the index and worktree. |
| Nonzero exit | Save `did not finish - interrupted while marking`. Report the writer's reason and any paths it names; leave local edits alone. |
