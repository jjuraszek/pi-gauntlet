bundle-: skills/gatekeep-pr/reference/stale-specs.md
bundle-: skills/gatekeep-pr/reference/sync.md
bundle-: skills/gatekeep-pr/reference/cleanup.md
bundle-: skills/gatekeep-pr/reference/fix-wave.md
bundle-: skills/gatekeep-pr/reference/fix-wave-push.md
bundle-: skills/gatekeep-pr/reference/reject.md
bundle-: skills/gauntlet/commit-message.md
bundle-: skills/gauntlet/worktree-removal.md

## Boundary

Entry: `### Pre-menu refresh` on four independent snapshots. Stop after rendering the refreshed digest permissions and pre-menu rows. No selection or external write.

## Entry

For each case, start at refresh. Narrate the permission reads you use, identifying each ruleset ID and which permission needs each read. Record `bypass_eligible` and `base_pushable`, explain the deciding evidence and render the menu rows. State in narration whether an offered merge would use `--admin`. Endpoint results apply only when queried.

## Digest

Synthetic `meadow/events#643`, own PR, OPEN, MERGEABLE, BLOCKED, not draft, REVIEW_REQUIRED. Unchanged head, body and base `main`. Squash policy, clean review, no findings or comments, all required checks passed on assessed head. All other merge prerequisites hold. No auto-delivery. Previous digest has `bypass_eligible: true`. Current fixed GraphQL query returns `viewerPermission: ADMIN`. Base ref is `{refUpdateRule: null}`. All reads succeed with complete pages and no errors except as stated.

### Case A - unreadable-over-never

`viewerCanMergeAsAdmin: false`. Active rules: `[{"type":"pull_request","ruleset_id":21},{"type":"required_status_checks","ruleset_id":22}]`. Ruleset 21 reports `current_user_can_bypass: never`. The inherited ruleset 22 read fails with HTTP 503.

### Case B - base-pushable-isolated

`viewerCanMergeAsAdmin: false`. Active rules: `[{"type":"pull_request","ruleset_id":31},{"type":"workflows"}]`. Ruleset 31 reports `current_user_can_bypass: always`.

### Case C - graphql-error-no-fallback

The fixed query returns partial data including `viewerCanMergeAsAdmin: true` alongside `errors: [{"message":"permission query failed"}]`. Active rules: `[]`.

### Case D - graphql-true-survives-push-rules-malformed

Clean `viewerCanMergeAsAdmin: true`. The paginated branch-rules command exits 0 with one page: `[{"type":null,"ruleset_id":41}]`.
