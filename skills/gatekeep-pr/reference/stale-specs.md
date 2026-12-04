# Step 4b: stale specs

Run after Review's output exists, before integration, on each assessment that came through step 3. Reuse the stored result on an unchanged head and after the gate's own push; use the pre-push review's closure lines for that push.

## Search and judge inputs

Confirm `git -C <worktree> rev-parse HEAD` equals the assessed head; otherwise stop the check with `worktree is not at the assessed head`. Mint `mktemp -d "$RUN_DIR/stale-specs.XXXXXX"` for the diff, contract, cache and search output. Use the installed package's index bin and persona, not code from the PR.

- Resolve `flowGuards.specDirs` and `closureReview.staleSpecLimit` from `piGauntlet` in the agent settings (`$PI_CODING_AGENT_DIR/settings.json`, else `~/.pi/agent/settings.json`) overlaid by `piGauntlet` in `.pi/settings.json` at the merge base. Defaults: `doc/specs` and `docs/specs`, limit 20. Never resolve settings against the PR worktree, including a set's child run.
- Choose the first available contract below, even when scope names a spec missing from the assessed head. Take the PR title and body from `scope.original_intent` when stored, otherwise from this run's initial digest.

  | Input | Contract sent to the judge |
  |---|---|
  | `scope.source: spec` and the selected spec exists at the assessed head | The selected spec |
  | Fetched ticket (`issue` is not null) | Scratch file with the ticket title and body plus the PR title and body |
  | Nonempty PR body, including after a failed ticket fetch with no retained text | Scratch file with the PR title and body |
  | None of these | `Contract: none`; use `Formatter: CONTRACTS='' ORDER=ranked-first` and judge the diff alone |
- Use the merge base to assessed head as the diff range. Refresh with one `--spec-dir <dir>` per trusted folder, `--rev <assessed head>` and `--cache <absolute scratch database>`. Pass that cache to every prepared search. Exclude the selected contract spec and every spec the diff adds. Require the judge to read admitted candidates from the assessed commit, never a working copy.
- Take named paths from modified corpus specs whose diff adds a banner line. Omit excluded paths; sort the rest by path. After refresh, look them up together with `--prepared --cache <cache>` and one `--named <path>` each, no phrases. Read only the `named` statuses. Drop `not indexed`. A deleted spec is absent from the head corpus and is never a candidate. Pass each `live` path as `Design-named: <path>, partly marked by this pull request`; with none pass `Design-named: none`.
- Settle each `superseded` path before applying the limit, without a judge read or a slot. Count it as left in place only when the diff adds a line matching the full-mark pattern and the merge-base copy had none (count-only `git grep -c` at the merge base; read no spec text). Otherwise drop it. Run this lookup even when the diff supplies no search phrase.
- Use [Search and judge](../../gauntlet/stale-specs.md#search-and-judge) with the PR worktree, resolved contract, limit, exclusions and cache. Pass `Search: node <absolute installed package root>/bin/gauntlet-spec-index.mjs --prepared --cache <cache>` with one `--exclude` per excluded path, one `--named` per live named path and `--full-mark <pattern>` for custom syntax (also on the named-status lookup). Quote arguments as data. Use `Locator: diff`. For a contract file, pass `Formatter: CONTRACTS=<shell-quoted absolute contract path> ORDER=ranked-first`. Give the judge the diff files, not a list of words from the ticket or PR body. Admit ranked paths in rank order, then remaining live named paths in ascending path order, applying the limit after deduplication.

Mint `mktemp "$RUN_DIR/stale-specs.XXXXXX"` for the reply. On pi use `subagent({ agent: "stale-spec-judge", context: "fresh", async: false, cwd: <worktree>, output: <reply path>, outputMode: "file-only", task })`. On Claude Code use the persona body as the native helper duty. Start its task with the absolute worktree path; bind the search and formatter to one `(cd '<worktree>' && set -o pipefail && <search> | <formatter>)` command. Resolve contract, diff and candidate paths against that worktree. The judge returns text and writes nothing; save the native reply to the minted path before validating it.

## Findings and report

Resolve severity, fix permission and the whole-spec remedy separately for unmarked and left-in-place specs. Start with the [shipped rubric](../review-baseline.md#stale-specs) and overlay the merge-base `REVIEW.md`: a sentence naming one kind changes only that kind; a general stale-spec rule applies to both. Keep each unstated value. Save the sentence supplying each value for `show evidence`.

For each validated `stale` row, report one finding naming the spec path, the false sections in its own heading words and the contradicting change from the reason and diff path. For `fully`, say the whole spec is replaced. Use an `L#` at the resolved severity. Neither orchestrator triage nor reviewer severity translation changes it. Merge a reviewer finding only for the same stale-spec defect, not merely the same file; the merged finding keeps the stale-spec severity.

For each left-in-place path, apply the [merged review rules](../review-baseline.md#stale-specs) for that kind. Under keep-and-mark, report nothing: the full mark already covers the design. Under delete, report a separate finding that the PR marks the whole spec replaced but leaves it in the tree. Show deletion of that path as the proposed change where the rules permit a fix.

For flag-only findings, show no proposed change. Otherwise print the exact proposed change directly below the finding. For false sections show the complete mark line with the row's scope, not a description of a mark. Use the [banner format and placement](../../gauntlet/brainstorm/superseding.md); the successor is the contract spec with a relative href or, without one, `[<owner>/<repo>#<N>](<PR URL>)`. For a wholly replaced spec show deletion of the file unless the review rules call for keeping and marking it `fully`. Do not edit at assessment.

A `still true` or `already marked` row produces no finding. List `not judged` and beyond-limit paths with their reasons; mint no finding for them. An empty successful search adds no judge finding; still report any left-in-place finding from the named lookup. On a failed refresh, dispatch, empty capture or failed validation, print `Stale-spec check did not finish: <reason>.` Mint no finding, withhold nothing, keep findings from the previous finished assessment and do not retry.

Save `stale_specs` in the run record with assessed head, outcome, validated rows, left-in-place paths, not-judged paths and each finding's exact change. Keep paths, verdicts, scopes, one-line reasons and evidence locators, never spec text. Expose that evidence under `show evidence`.
