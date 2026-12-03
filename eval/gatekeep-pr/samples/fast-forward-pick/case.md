bundle+: skills/gatekeep-pr/reference/batch.md
## Entry

Start just after the human picked row 2 on the final menu (row 1 merge; row 2 fast-forward) in each independent case. Give only the decisive commands, observations, human-facing result and next menu rows or settlement, not full reports. Use at most 180 words per case. These are simulated results; run nothing.

Shared facts: PR 61 in sample/widget, primary /work/widget, worktree /work/pr61, non-draft, viewer the human author. Assessed head aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa (A) contains the live main tip B. All merge prerequisites pass, the refreshed rules allow direct push, comment reconciliation is clean, and origin fetches and pushes to sample/widget. Both checkouts contain A. No nits or drafted replies; helpers available, head pushable, positive sync budget, no merge commits. No rewrite outstanding. Unless a case overrides it, the last head read is A on main, git exits 0, the base ref becomes A and GitHub reports MERGED with mergeCommit.oid A. Stop before taking a second pick.

- lands: use the shared facts.
- stale-head: the last head read instead shows a new commit not assessed in this run.
- refused: git exits 1 with `remote: rejected: commit subject must start with a verb`. The base is still B and the PR is OPEN.
- base-moved: run both variants independently. Both children returned eligible menus from their own checkouts against main tip B. The parent collected fast-forward for both. The first PR in the roster landed at C. At PR 61's turn, the exact main ref reads C instead of B. PR 61 is still OPEN at A, direct push permission still holds, and one sync slot is free. Stop each variant at PR 61's refreshed menu.
  - uncontained: GitHub now reports PR 61 as BEHIND; every other merge prerequisite passes. C is not an ancestor of A (ancestry exits 1); `git rev-list --merges C..A` succeeds with empty output.
  - contained: Every merge prerequisite still passes. C is still an ancestor of A (ancestry exits 0).
- push-url-mismatch: origin's configured pushurl resolves to sample/fork; its fetch URL still resolves to sample/widget.
- not-yet-merged: git exits 0 and the remote base reads A; GitHub reads OPEN throughout the configured two-minute window. A previous delivery watch deadline has already expired.
