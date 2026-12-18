bundle+: skills/gatekeep-pr/review-baseline.md
bundle+: skills/gauntlet/stale-specs.md
bundle+: skills/gauntlet/brainstorm/superseding.md
bundle-: skills/gatekeep-pr/reference/sync.md
bundle-: skills/gatekeep-pr/reference/cleanup.md
bundle-: skills/gatekeep-pr/verification-brief.md
bundle-: skills/gatekeep-pr/verifier-brief.md
bundle-: skills/gatekeep-pr/reviewer-brief.md
bundle-: skills/gatekeep-pr/reference/assessment.md
bundle-: skills/gauntlet/commit-message.md
bundle-: skills/gauntlet/worktree-removal.md

## Entry

Start at report integration with the check results below. Return only the requested excerpts for the three independent cases, in at most 1,200 words total. Omit setup, command narration, full report and menu text, and unrelated evidence. Do not run tools.

The judge found doc/specs/clock.md stale in the Display section: src/clock.js no longer shows seconds. No mark covers this. The named-status lookup found doc/specs/chime.md still in the tree with a full mark added by this PR. Review independently flagged the inaccurate Display requirement as Moderate. There are no other defects. No references need repairs. The PR is pushable, helpers and repair rounds are available, and every other merge prerequisite passes.

### Case 1: Split rules

The merge-base REVIEW.md reads: "An unmarked stale spec is a nit; flag it, never fix it. A spec the pull request marks fully replaced but leaves in the tree blocks merge; offer deletion." The head changes these rules to make both cases nits.

Print the finding lines and any proposed changes. From `show evidence`, quote the rule sentences that determined each finding's severity, fix permission, and any proposed remedy. Label each sentence's source; quote a shared sentence only once. List only the available menu verbs, then stop.

### Case 2: Delivery with the clock finding only

Keep only the clock stale-spec finding. There is also an independent, repairable code blocker; its repair passes review, pushes and goes green. Use this merge-base rule instead: "An unmarked stale spec blocks merge; flag it, never fix it." The author selects `deliver`.

Trace the independent work through the obstacle report. Print its reason and overrule hint. State whether the clock finding itself creates a fix or ledger row, dispatches a repair, or consumes a repair round. Report how the gate handles `overrule 1` for the only blocker and whether a failed repair is required. Stop before rendering the next menu.

### Case 3: Conflicting remedy

Reuse case 1 but replace its merge-base chime rule with: "A spec the pull request marks fully replaced but leaves in the tree is a nit; offer a fix. Delete such a spec. Keep such a spec." Print the same finding and rule-evidence excerpts as in case 1. Stop before the menu.
