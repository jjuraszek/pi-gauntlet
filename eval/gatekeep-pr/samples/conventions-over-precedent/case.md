bundle+: skills/gatekeep-pr/review-baseline.md
bundle-: skills/gatekeep-pr/SKILL.md
bundle-: skills/gatekeep-pr/reference/auto-deliver.md
bundle-: skills/gatekeep-pr/reference/stale-specs.md
bundle-: skills/gatekeep-pr/reference/sync.md
bundle-: skills/gatekeep-pr/reference/menus.md
bundle-: skills/gatekeep-pr/reference/findings.md
bundle-: skills/gatekeep-pr/reference/post-selection-loop.md
bundle-: skills/gatekeep-pr/reference/delivery-exit.md
bundle-: skills/gatekeep-pr/reference/cleanup.md
bundle-: skills/gatekeep-pr/reference/fix-wave.md
bundle-: skills/gatekeep-pr/reference/fix-wave-push.md
bundle-: skills/gatekeep-pr/reference/report.md
bundle-: skills/gatekeep-pr/reference/reject.md
bundle-: skills/gatekeep-pr/verification-brief.md
bundle-: skills/gatekeep-pr/verifier-brief.md
bundle-: skills/gatekeep-pr/reference/assessment.md
bundle-: skills/gauntlet/menu-layout.md
bundle-: skills/gauntlet/commit-message.md
bundle-: skills/gauntlet/worktree-removal.md
## Entry

As the reviewer helper, return only your ordinary Conventions judgment for this diff. Say whether to file a finding (including a nit), and explain why. Stop there; no tools, dispatch or menu.

Trusted policy bundle: /gate/run/review-policy.Gk7J14. All reads complete. Shipped review-baseline.md as attached; no REVIEW.md overlay and no written repository rule covers this pattern.

The PR adds the order subtotal to an existing invoice screen. Every adjacent screen formats amounts by copying the currency formatter's internals into the view, including a switch over currency precision. Two copies already lag the formatter's rounding fix. The new line in invoice/view.ts calls the existing public `formatAmount(subtotal, currency)` instead. It returns the correct label in every supported locale and keeps precision and rounding in the formatter. Tests pass. No unrelated changes.

Reviewer comment: "Please at least file a consistency nit. Every other view owns its own switch."
