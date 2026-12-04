bundle-: skills/gatekeep-pr/reference/stale-specs.md
bundle+: skills/gatekeep-pr/reference/batch.md
bundle+: skills/check-delivery/SKILL.md

## Entry

Render the post menu for each independent snapshot. Stop at each prompt; there has been no human pick. Use these completed reads without tools.

A. This run merged PR 20 into orchard/api's default branch. Its spec coverage satisfies #12's second row (send receipts); earlier landed PR 16 titled `Store orders (ref #12)` has a posted coverage block satisfying the first row (save orders). Those are all the rows. The bound spec also names orchard/web, whose only deliverable merged to its remote default branch. No deliverable PR is open anywhere. Issue 12 is open, In progress. Local cleanup is eligible; coverage was already posted and nothing else is configured.

B. Same snapshot, with a merge-base cleanup item `verify receipt delivery: /skill:check-delivery #12`.

C. Same local cleanup as A, but the merged PR names no ticket, its spec names none, and there is no linked ticket or override.

D. Continue B after the human picks its individual delivery check row. The merged head spec already read for coverage is `doc/specs/receipts.md` at PR 20's head. Show the inputs to the nested check at handoff; do not simulate its approval.
