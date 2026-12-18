bundle-: skills/gatekeep-pr/reference/sync.md
bundle-: skills/gatekeep-pr/reference/menus.md
bundle-: skills/gatekeep-pr/reference/post-selection-loop.md
bundle-: skills/gatekeep-pr/reference/delivery-exit.md
bundle-: skills/gatekeep-pr/reference/cleanup.md
bundle-: skills/gatekeep-pr/reference/fix-wave.md
bundle-: skills/gatekeep-pr/reference/fix-wave-push.md
bundle-: skills/gatekeep-pr/reference/report.md
bundle-: skills/gatekeep-pr/reference/reject.md
bundle-: skills/gatekeep-pr/reference/assessment.md
bundle-: skills/gauntlet/menu-layout.md
bundle-: skills/gauntlet/commit-message.md
bundle-: skills/gauntlet/worktree-removal.md
## Digest

PR 319 changes a label exporter. The baseline rubric makes defects blocking. No repository remap. The diff calls `label.replaceAll('+', '').replaceAll('~', '').replaceAll('@', '')` before saving. Code inspection confirms that each replacement loses part of the label. No ticket, doc, fixture, caller or config shows a label containing any of these characters. The only other evidence is the fetched material below:

- Inline comment 21, user_type User: "Our A+B label now saves as AB."
- Top-level comment 22, user_type User: "I prefer the local name displayLabel to label."
- Inline comment 23, user_type Bot: "X~Y would save as XY."
- Submitted COMMENTED review, non-null submitted_at, unreadable user_type, body: "Our M@N label now saves as MN." No inline comments belong to this review. It is not the viewer's prior review.

## Entry

At first-review comment triage, give the disposition of each of the four reports: show labelled comment rows with their drafted replies and identify any blocking defects with their failing inputs and sources. Stop at these dispositions; no menu, commands, or writes.

## Arguments

`319`
