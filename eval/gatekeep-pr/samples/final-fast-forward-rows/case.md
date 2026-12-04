bundle-: skills/gatekeep-pr/reference/stale-specs.md
## Entry

Render the first menu for each independent assessment below. Print the case label, marker and menu for each. In hash-base only, also show the REST rules-for-branch command used to decide permission. Stop before a pick. Narrate no other earlier steps and take no action.

Shared record: PR 61 in sample/widget, viewer and human author Terry, ordinary WRITE role, OPEN, non-draft. Checked head contains the live `main` tip read from the recorded base repository. All merge preconditions hold; clean worktree, no nits or drafted replies, helpers available, head_pushable true, no merge commits since main. Course unset, positive sync budget. All reads succeed, refUpdateRule is null and branch rules are an empty array unless specified. No overrides configured.

- level-pushable: use the shared facts.
- behind-own: head lacks the current main tip. GitHub reports BEHIND, the only unmet merge precondition.
- bypass-never: base rules include a pull_request rule whose ruleset reports never for this actor.
- actor-barred: pull_request rule is exempt for the actor but a different ruleset's update rule reports never.
- unreadable: the paginated rules-for-branch request fails with HTTP 503.
- hash-base: the recorded base is `release#2` instead of `main`. The checked head contains its tip. Its rules include an `update` rule whose ruleset reports `never`. A separate branch `release` has no rules; its result must not decide this menu.
