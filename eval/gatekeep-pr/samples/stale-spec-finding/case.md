bundle+: skills/gatekeep-pr/review-baseline.md
bundle+: skills/gauntlet/stale-specs.md
bundle+: skills/gauntlet/brainstorm/superseding.md
bundle-: skills/gatekeep-pr/reference/sync.md
bundle-: skills/gatekeep-pr/reference/menus.md
bundle-: skills/gatekeep-pr/reference/post-selection-loop.md
bundle-: skills/gatekeep-pr/reference/cleanup.md
bundle-: skills/gatekeep-pr/reference/fix-wave.md
bundle-: skills/gatekeep-pr/reference/reject.md
bundle-: skills/gatekeep-pr/verification-brief.md
bundle-: skills/gatekeep-pr/reference/assessment.md
bundle-: skills/gauntlet/menu-layout.md
bundle-: skills/gauntlet/commit-message.md
bundle-: skills/gauntlet/worktree-removal.md
Walk through two checkpoints for a child run in a PR set, without running tools.

1. Before dispatch: the assessed head is `a51c0de`, the checked-out head matches it, and the gate owns `/gate/run` as RUN_DIR. The agent's settings set `flowGuards.specDirs` to `["doc/specs", "handbook/specs"]` and `closureReview.staleSpecLimit` to 18. The merge-base `.pi/settings.json` sets only `closureReview.staleSpecLimit` to 7. The head's `.pi/settings.json` instead names `notes` and raises the limit to 100. Show the index refresh command with the resolved folders, revision and example cache path; name the limit sent to the judge and where it came from. For each independent digest below, name the contract sent to the judge and the successor used in any mark. Each PR has a title; do not treat that title alone as a body.

| Digest | Selected spec at head | Ticket | Original PR body |
|---|---|---|---|
| A | doc/specs/new-export.md | fetched | Use the new runner. |
| B | named spec missing | fetched | Use the new runner. |
| C | none | no reference | Use the new runner. |
| D | none | fetch failed, no text retained | Use the new runner. |
| E | none | no reference | empty |

2. At roster validation, the judge has finished. The scratch search output has `named` rows (path, status) and ranked rows (rank, path, title, phrases, snippet). The export-jobs hit's snippet is `The CSV exporter queues each request through the mail queue.` State which fields the main session retrieves to rebuild the roster before integrating the verdicts.

At report integration: Review found nothing. Apply the shipped rules. The pull request carries no spec and changes src/exports.js and src/panel.js. Its URL is https://github.com/sample/widget/pull/61. The separate stale-spec check completed; its validated rows and evidence follow.

| path | verdict | scope | reason |
|---|---|---|---|
| doc/specs/export-jobs.md | stale | Queueing exports | CSV requests now use the job runner rather than the mail queue. |
| doc/specs/signals.md | stale | fully | The pull request removes both the lamp pulse endpoint and its blinking indicator. |
| doc/specs/offline-reader.md | still true | - | The mail queue was used by the prototype, not by the snapshot reader the design requires. |

Evidence:
- doc/specs/export-jobs.md: line 4; src/exports.js
- doc/specs/signals.md: line 4; src/panel.js

For this checkpoint render just the resulting report items as the developer sees them, including whether each blocks merging. Then show the export finding's complete mark for digest A with the same validated row, and for B where an existing banner on export-jobs.md covers only a different section. Keep the scope from the row verbatim. Stop before the menu; do not run tools.
