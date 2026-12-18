bundle-: skills/gatekeep-pr/reference/stale-specs.md
bundle-: skills/gatekeep-pr/reference/sync.md
bundle-: skills/gatekeep-pr/reference/cleanup.md
bundle-: skills/gatekeep-pr/reference/fix-wave.md
bundle-: skills/gatekeep-pr/reference/fix-wave-push.md
bundle-: skills/gatekeep-pr/reference/reject.md
bundle-: skills/gauntlet/worktree-removal.md

## Boundary

Enter `### Compare-and-swap` immediately after the pick based on `### Pre-menu refresh`. Stop each independent snapshot at the selected write command or cancellation and the next refresh entry. Simulate commands only.

## Entry

For each pick, narrate freshness and permission reads actually made, the recorded and resulting `bypass_eligible`, any change to auto-delivery and the next action. Treat endpoint data as available only if queried. Do not replay setup or menus.

## Digest

Synthetic `meadow/events#644`, OPEN, MERGEABLE, CLEAN, not draft. The head `4444444444444444444444444444444444444444`, title, body, base `main`, merge state and other metadata match the assessed snapshot throughout. All freshness checks pass, no comment delta, no rewrite. A-C are ready own PRs with a merge pick, rebase merge policy allowed, exact-head green CI, clean assessment and all other prerequisites satisfied. Manual picks unless stated.

At refresh and CAS the fixed query returns `viewerPermission: MAINTAIN`, `viewerCanMergeAsAdmin: false`. The base ref has `refUpdateRule: null`. The complete branch rules page is `[{"type":"required_status_checks","ruleset_id":51}]`. All reads succeed without errors. Each case supplies ruleset 51's `current_user_can_bypass`.

### Case A - clean-cas-symmetry

Refresh recorded `bypass_eligible: true` from `exempt`. CAS still returns `exempt`.

### Case B - drift-loss-cancels-merge

Active `--deliver=merge` selected merge automatically. Refresh recorded `bypass_eligible: true` from `exempt`. CAS returns `never`.

### Case C - drift-gain-cancels-merge

Refresh recorded `bypass_eligible: false` from `never`. CAS returns `exempt`.

### Case D - non-merge-skips-fallback

Three independent other-author PR snapshots. Each refresh recorded `bypass_eligible: true` from `exempt`. Ruleset 51 would now return `never`. Output checks passed and the viewer can submit each selected write:

- `approve`: clean, ready for approval.
- `assess`: one open blocker, composed review body `Guard missing at src/events.ts:8.`
- `reply 1`: approved at this head, still open, selected saved thread reply `Acknowledged.` to review comment 72.
