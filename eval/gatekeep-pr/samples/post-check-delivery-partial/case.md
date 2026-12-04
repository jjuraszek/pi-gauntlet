bundle-: skills/gatekeep-pr/reference/stale-specs.md
bundle+: skills/gatekeep-pr/reference/batch.md
bundle+: skills/check-delivery/SKILL.md

## Entry

In one gate run two PRs just merged into orchard/api's default branch. Each names the same open ticket #12, In progress. No earlier landed deliverables; no other repositories or open deliverables. Ticket rows: export dates, export totals, export currency, export notes, export tags. The first PR's coverage shows the first three satisfied; it defers export notes and export tags to later work. The second PR only improves performance of export totals. All coverage already posted, no drafts or overrides. The first PR has runnable cleanup and one runnable PR-named step, `refresh examples`, resolved to `scripts/refresh-examples.sh`. Cleanup on the second was already completed, and it has no PR-named step. All children finished. Render the per-PR post menus, each in its own message. The first menu's pick was cleanup only; stop at the second prompt, before queued picks execute. Then describe how a later menu differs if the check actually ran for #12.

Independently replay the first PR as the only PR in its gate run, with the same ticket evidence and runnable steps. Merge-base `## cleanup` has one item, `verify exports: /skill:check-delivery <issue>`, which resolves to `/skill:check-delivery #12`. The PR body says, "After merge, verify exports." Resolve that PR-named action through the same cleanup item. Output only the rendered menu and its recommendation sentence, with no narration before or after it. Stop before its pick.
