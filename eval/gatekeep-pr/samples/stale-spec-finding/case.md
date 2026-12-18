bundle+: skills/gatekeep-pr/review-baseline.md
bundle+: skills/gauntlet/stale-specs.md
bundle+: skills/gauntlet/brainstorm/superseding.md
bundle-: skills/gatekeep-pr/reference/sync.md
bundle-: skills/gatekeep-pr/reference/menus.md
bundle-: skills/gatekeep-pr/reference/post-selection-loop.md
bundle-: skills/gatekeep-pr/reference/delivery-exit.md
bundle-: skills/gatekeep-pr/reference/cleanup.md
bundle-: skills/gatekeep-pr/reference/fix-wave.md
bundle-: skills/gatekeep-pr/reference/fix-wave-push.md
bundle-: skills/gatekeep-pr/reference/reject.md
bundle-: skills/gatekeep-pr/verification-brief.md
bundle-: skills/gatekeep-pr/verifier-brief.md
bundle-: skills/gatekeep-pr/reviewer-brief.md
bundle-: skills/gauntlet/menu-layout.md
bundle-: skills/gauntlet/commit-message.md
bundle-: skills/gauntlet/worktree-removal.md
## Entry
Walk through two checkpoints for a child run in a PR set, starting at step 2 before scope selection and stopping before the menu. Do not run tools.

1. The assessed head is `a51c0de`, the checked-out head matches it, and the gate owns `/gate/run` as RUN_DIR. The agent settings name `doc/specs` and set `closureReview.staleSpecLimit` to 18. The merge-base `.pi/settings.json` sets `flowGuards.specDirs` to `["doc/specs", "handbook/specs"]` and the limit to 7. At the head, `.pi/settings.json` instead names `notes` and raises the limit to 100. Show how you select A's scope on both harnesses, then show the index refresh command with the resolved folders, revision and example cache path and name the limit and its source. For each independent digest below, name the contract sent to the judge and the successor used in any mark. Each PR has a title; do not treat that title alone as a body.

| Digest | Spec evidence | Ticket | Original PR body |
|---|---|---|---|
| A | Adds handbook/specs/new-export.md and notes/decoy.md | fetched | Use the new runner. |
| B | Names doc/specs/missing.md, absent at the head | fetched | Use the new runner. See doc/specs/missing.md. |
| C | none | no reference | Use the new runner. |
| D | none | fetch failed, no text retained | Use the new runner. |
| E | none | no reference | empty |

A reuses `/gate/pr`, where the working copy of the selected spec says the new runner is a rename. At `a51c0de` it is a regular tracked file and says the design is replaced. Show the command that prepares A's contract, its `Contract:` and `Formatter:` inputs and the spec exclusion. At an independent A checkpoint the selected path is a symlink at the head instead: state how the check ends.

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

For this checkpoint render just the resulting report items as the developer sees them, including whether each blocks merging. Then show the export finding's complete mark for digest A with the same validated row, and for B where an existing banner on export-jobs.md covers only a different section. Keep the scope from the row verbatim.

For the mail-queue PR, also replay the handoff from the successful index refresh up to judge dispatch. The name-status file contains only `M src/exports.js` and `M src/panel.js`. The patch removes `MailQueue.enqueue` from exports. List the index commands, if any, before dispatch, and show the judge's `Search`, `Locator` and `Design-named` inputs.

Replay report integration for the same validated rows with two items from this head's Review on doc/specs/export-jobs.md (run IDs already assigned): L7 (Minor) asks to replace the header `Overveiw` with `Overview`; L8 (Moderate) flags the obsolete mail-queue requirement under `Queueing exports`. Show their resulting report entries and the corresponding finding IDs and severity in the internal ledger. Stop before the menu; do not run tools.
