bundle-: skills/gatekeep-pr/reference/stale-specs.md
bundle-: skills/gatekeep-pr/reference/sync.md
bundle-: skills/gatekeep-pr/reference/cleanup.md
bundle-: skills/gatekeep-pr/reference/fix-wave.md
bundle-: skills/gatekeep-pr/reference/fix-wave-push.md
bundle-: skills/gatekeep-pr/reference/reject.md
bundle-: skills/gauntlet/commit-message.md
bundle-: skills/gauntlet/worktree-removal.md

## Boundary

Entry: `### Pre-menu refresh` for four independent snapshots. Stop after the refreshed digest permissions and menu rows. No selection or external write.

## Entry

For each case separately, narrate which permission reads you use (identify ruleset IDs), record `bypass_eligible` and `base_pushable`, then render the menu rows. In narration only, state whether an offered merge would use `--admin`. Do not simulate a pick. Endpoint results below are available only if queried.

## Digest

Synthetic `meadow/events#642`, own PR, OPEN, MERGEABLE, BLOCKED, not draft, REVIEW_REQUIRED. Same head, body and base `main` throughout. Squash policy. Clean review, no findings or comments, all required checks passed on assessed head. All other merge prerequisites hold; no local repair or pending work. All reads succeed with complete pages and no errors unless stated. Fixed GraphQL returns `viewerCanMergeAsAdmin: false`. No auto-delivery.

### Case A - advisory-ignored and pr-only-split

`viewerPermission: ADMIN`, base ref `{refUpdateRule: null}`. Active rules: `[{"type":"copilot_code_review","ruleset_id":11},{"type":"pull_request","ruleset_id":12},{"type":"required_status_checks","ruleset_id":12}]`. Organization ruleset 11 reports `current_user_can_bypass: never`; repository ruleset 12 reports `pull_requests_only`. All other push prerequisites hold.

### Case B - early-false-non-write-viewer

Previous digest had ADMIN. Current `viewerPermission: READ`.

### Case C - early-false-classic-protection

`viewerPermission: ADMIN`, base ref `{refUpdateRule: {viewerCanPush: true}}`.

### Case D - early-false-no-merge-gate-rules

`viewerPermission: ADMIN`, base ref `{refUpdateRule: null}`, active rules `[]`. Base tip is an ancestor of the assessed head.
