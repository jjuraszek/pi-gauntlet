bundle+: skills/gatekeep-pr/review-baseline.md
bundle+: skills/gauntlet/stale-specs.md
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
bundle-: skills/gatekeep-pr/reference/assessment.md
bundle-: skills/gauntlet/menu-layout.md
bundle-: skills/gauntlet/commit-message.md
bundle-: skills/gauntlet/worktree-removal.md
Starting at the stale-spec check's named-status lookup, give the judge roster, slots consumed and resulting report items for each independent checkpoint. Stop before the menu. Use these tool results without running commands. Review found nothing. Spec folder: doc/specs. No contract spec. The shipped rules apply unless noted.

A. The entire diff adds one title-block banner to doc/specs/radio.md: `> **Superseded by:** [sample/signals#8](https://github.com/sample/signals/pull/8) - fully`. The count for a full mark at the merge base is zero. Its named status at the head is `superseded`. No facts changed in code, no phrases and no hits.

B. Repeat A with a merge-base review rule to keep wholly replaced specs and mark them fully.

C. Another head adds the full banner from A to doc/specs/weather.md and adds a banner naming a section to notes/remote.md. The named-status results are `superseded` for weather.md and `not indexed` for remote.md. Weather already had a full mark at the merge base. No hits.

D. Later assessment of a pushed head: the diff against the merge base deletes radio.md and adds a mark in doc/specs/relay.md. The lookup returns `live` for relay.md. The phrase search returns only relay.md; the validated row is `already marked`, because its section mark covers everything this change contradicts. No other changes need review.
