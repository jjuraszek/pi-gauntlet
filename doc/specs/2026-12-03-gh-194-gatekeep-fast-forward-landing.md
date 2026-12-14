# gatekeep-pr: fast-forward landing, a final-menu rebase, and deliver's default rebase

> **Superseded by:** [doc/specs/2026-12-11-gatekeep-pr-deliver-flag.md](./2026-12-11-gatekeep-pr-deliver-flag.md) - D6 Deliver's default rebase and `no rebase`
> **Superseded by:** [doc/specs/2026-12-14-gh-223-gatekeep-ruleset-bypass-fallback.md](./2026-12-14-gh-223-gatekeep-ruleset-bypass-fallback.md) - D2 `permissions.base_pushable` (Compare-and-swap no-other-write reads clause)
**Goal:** gatekeep's final menu lets a viewer who may push to the base branch land a ready PR by pushing its assessed commits to the base unchanged, and gives that viewer's own ready-but-behind PR a rebase row on the same menu; under `deliver`, the viewer's own PR is rebased onto the base by default unless the author types `no rebase`. `merge` stays the recommended row everywhere it is today, and no setting is added.
**Amend-grant:** every later spec amendment in this flow (corrected facts, paths, verification lines, and scope, acceptance-criteria, or public-contract edits alike) applies without asking; only a redraw (changed problem statement, component added, removed, or re-bounded) still stops for you, and the grant never stands in for a spec approval.
**Engine:** loop
**Ticket:** #194
**Predecessor:** supersedes `doc/specs/2026-11-10-gatekeep-three-menus.md`, the final row list in "D1 One menu file: states, archetypes, rows" (two rows added) only; supersedes `doc/specs/2026-10-25-gatekeep-pr-persistent-disposition.md`, step 2 of "D3 deliver" (the sync trigger) for the viewer's own head only

## Problem

Gatekeep (the `gatekeep-pr` skill) ends a ready PR on a final menu. `merge` is the only row that lands the PR, and every `merge policy` value runs `gh pr merge`, which creates new commits. Some maintainers never merge through GitHub: they land their own PRs by pushing the PR's commits to the base branch from their machine, which keeps commit IDs and signatures unchanged. For them no final row lands the PR, so they land it by hand outside gatekeep.

Ticket #194 asks for a second, never-recommended final row that lands by fast-forward, shown only to a viewer who may push to the base branch and only when the assessed head already contains the base tip.

The maintainer added one requirement the ticket does not carry (verbatim): `#194 yes to rebase my own PR when deliver is selected on default (author may select deliver and ask explicitly for to not rebase but it has to be explicit)`. "Rebase" here means replaying the PR's commits onto the latest base branch and force-pushing the PR branch.

Framing: pivoted to a final-menu rebase row - `deliver` is absent from the `final` state (`skills/gatekeep-pr/reference/menus.md:21`), so a default that lives only in deliver never reaches a PR that is ready but behind its base, the one state where the fast-forward row is withheld only by the missing rebase.

Human decisions recorded during the questionary:

| Question | Answer |
|---|---|
| Should the final menu get a rebase row? | Yes: on the viewer's own PR that is ready but behind the base, when the viewer may push to the base; never recommended |
| Does the rebase pick also land? | No: two picks. The row reads "rebase onto `<base>`, then fast-forward"; it rebases, re-checks and returns to the final menu, where fast-forward is one more pick |
| Where do the rows live? | On the existing final menu ("not new final menu! the same final menu where fast forward is offered! not creating new idioms!") |
| How does an author decline deliver's rebase? | A typed command at the menu; the `deliver` row must say that with no action the PR will be rebased |
| How does gatekeep decide the viewer may push to the base? | By reading GitHub's rules for the base branch, as a deterministic check |
| Where does the size margin for `post-selection-loop.md` come from? | A verbatim move of its Teardown section, as this spec's first step |

Claims checked (source - lookup - result):

| Claim | Lookup | Result |
|---|---|---|
| `merge` is the final menu's only landing row and always merges through GitHub | `skills/gatekeep-pr/reference/menus.md:73-84`; `skills/gatekeep-pr/reference/post-selection-loop.md:206-216` (all three policy commands are `gh pr merge --match-head-commit`) | held |
| Recommendation rule 5 recommends `merge` whenever available, regardless of authorship | `menus.md:44` | held |
| GitHub's rebase merge rewrites the commits | GitHub docs, "About merge methods on GitHub": rebase and merge "Always updates the committer information and creates new commit SHAs" | held |
| After a direct push of the PR head to the base, GitHub marks the PR merged and `mergeCommit.oid` equals the head | `gh pr view <N> --json state,mergeCommit,headRefOid` on a PR a maintainer of a consumer repo landed that way: `state: MERGED`, `mergeCommit.oid == headRefOid`; GitHub docs, "indirect merges" | held (one live example; the delay before the state flips was not measured) |
| A viewer exempt from a base's pull-request rule sees the `merge` row | `gh pr list --json mergeStateStatus,reviewDecision` as an exempt viewer on a ruleset-governed consumer repo: a PR reads `CLEAN` with `REVIEW_REQUIRED` | held |
| Deliver rebases an own PR only when a sync is required | `post-selection-loop.md:52` (D3 step 2: `### Loop sync` only for CONFLICTING, BEHIND, or local merge-tree conflict); `skills/gatekeep-pr/reference/fix-wave.md:7` | held |
| The own-PR `deliver` row already says "rebase on main" | `menus.md:65` | held - the row text promises more than the course does |
| Deliver can be picked whenever the author wants the rebase | `menus.md:21,83`; `post-selection-loop.md:49` ("First report ready -> final with course unset") | contradicted - a ready PR never shows `deliver` |
| A pick can carry an instruction such as "no rebase" | `post-selection-loop.md:23,37,41-43`: bare numbers map to rows; typed `show evidence`, `reply <n>`, `overrule <n>`, `check <name> ...` are recognized and leave `work_started` unchanged | contradicted for pick-plus-modifier; held for a separate typed command |
| A final-menu pick may change the head and return to the final menu | `post-selection-loop.md:57` (final `fix nits`: one complete D3 iteration, "returns final or obstacle/cap without changing course") | held |
| No pick lands a commit that had no verdict when picked | `skills/gatekeep-pr/SKILL.md:9` ("keep final merge/approval and posts separately selected"); `post-selection-loop.md:186,208` | held |
| A digest field already tells whether the viewer may push to the base | `skills/gatekeep-pr/verification-brief.md:141,193`: `bypass_eligible` is GraphQL `viewerCanMergeAsAdmin`, which reads `false` both on an unrestricted base and for a viewer exempt from a base's review rule; `skills/gatekeep-pr/reference/assessment.md:26`: `head_pushable` is a dry-run push to the head ref | contradicted - a new read is needed |
| GraphQL `ref.refUpdateRule.viewerCanPush` answers it | live query on an unprotected base and on a ruleset-only base: `refUpdateRule: null` on both | not sufficient alone |
| REST rules-for-branch plus per-ruleset `current_user_can_bypass` answers it | `gh api repos/<o>/<r>/rules/branches/<base> --paginate` lists each rule's `type` and `ruleset_id`; `gh api repos/<o>/<r>/rulesets/<id>` returns `current_user_can_bypass` in `always \| pull_requests_only \| never \| exempt` (enum from GitHub's published REST description). Live on a consumer repo: the `pull_request` ruleset reads `exempt` for an exempt viewer; a commit-subject ruleset and a linear-history ruleset read `never` for every viewer; an unprotected base returns an empty rule list | held for this viewer |
| `post-selection-loop.md` has room for the new landing steps | `wc -c`: 49,988 bytes against the 50,000-byte instruction-size lint; its last section `### Teardown` is 5,213 bytes; `reference/cleanup.md` is 10,464 bytes and already delegates to that section | contradicted until the section moves |
| Three gatekeep runs recommended squash-merge after the reporter asked not to be offered it | none - the ticket's footer says `none (not recorded at filing)` | not checkable; not load-bearing |
| The base-push check on a base under classic branch protection | no readable repo uses classic protection | not checkable - the design treats any non-null `refUpdateRule` as `false` |
| A real push by a viewer whose standing is `never` or `pull_requests_only` | reads run only as the session user, who is exempt | not checkable - GitHub's refusal is printed verbatim |

Constraints:

- Evidence and verdicts are keyed to the exact assessed head SHA and re-resolved after any head move (`post-selection-loop.md:138-139`); every external write re-fetches head, state, mergeability, body, base, title and closing references first (`### Compare-and-swap`).
- `skills/` edits follow `/skill:forge-skill`; a behavior change extends `eval/gatekeep-pr/`, writes its `intent.md`, and runs only named samples (`AGENTS.md` "Change process"). Specs, samples and reports carry no consumer repo names, logins or ruleset ids.
- Draft PR #195 implements the ticket's displaced setting design and does not match this spec.

## Acceptance criteria

Ticket #194, Acceptance Criteria, rows verbatim:

- [ ] The final menu shows a fast-forward landing row directly below `merge`, only when all of these hold: the `merge` row is offered, gatekeep can establish that the viewer may push directly to this base branch, and the assessed head already contains the base branch tip.
  - Repository write access alone does not establish the push permission, and a permission that cannot be read counts as no.
  - The row is absent when the PR is behind its base branch.
  - In a multi-PR set, each PR's final menu applies the same conditions.
  in-scope
- [ ] Picking the row moves the base branch to the assessed head commit with a non-forced push and runs no `gh pr merge`; the base branch tip then equals the assessed head SHA.
  - If the PR head changed since assessment, gatekeep does not push and says the assessed head is stale.
  - If the remote rejects the push, nothing lands and gatekeep prints the refusal verbatim.
  - After a successful push, gatekeep reports the PR's state on GitHub and, once it shows as merged, continues as it does after a successful `merge` pick.
  in-scope
- [ ] The fast-forward row is never `[recommended]`, and the final menu's recommended row is the same as today in every state.
  in-scope
- [ ] No setting enables the row: on default settings it appears whenever its conditions hold, and a viewer who may not push to the base branch sees the same final menu as today.
  in-scope

## Legs

### Leg: jjuraszek/pi-gauntlet
branch: gh-194-gatekeep-fast-forward-landing
contract:
- create: git worktree add <home> -b <branch>
- destroy: git worktree remove <home> && git worktree prune
- home: .worktrees/<name>
- spec-dir: doc/specs
- plan-dir: doc/plans
- verification: npm test
Rules: AGENTS.md
Rules: AGENTS.core.md
Rules: README.md
Rules: CHANGELOG.md
Rules: eval/README.md
Rules: doc/configuration.md
Rules: doc/gate-contract.md
Rules: doc/implement-engines.md
Rules: doc/install-internals.md
Rules: doc/personas.md
Rules: .pi/gauntlet.md
Rules: .agents/skills/release/SKILL.md
Rules: skills/forge-skill/SKILL.md
Rules: skills/gauntlet-handoff/SKILL.md
Rules: skills/gauntlet-resume/SKILL.md
Rules: skills/gauntlet-resume/reference/brief-contract.md
Rules: skills/gauntlet-resume/reference/coordinated.md
Rules: skills/gauntlet/legs.md
Rules: skills/gauntlet/ship/legs.md
scope: none
design: owns `skills/gatekeep-pr/SKILL.md`, `skills/gatekeep-pr/verification-brief.md`, `skills/gatekeep-pr/reference/{menus,post-selection-loop,cleanup,fix-wave,batch,reject,assessment}.md`, `eval/gatekeep-pr/`, `eval/gatekeep-pr-scope/intent.md`, `eval/gatekeep-pr-merge-state/{target.json,intent.md}`, `scripts/gate-teardown.test.mjs`, `scripts/gatekeep-post-selection.test.mjs`, `scripts/gatekeep-comment-reconcile.test.mjs`, `scripts/gatekeep-reject.test.mjs`, `scripts/stage-skill-lint.mjs`, `scripts/stage-skill-lint.test.mjs`, `doc/specs/2026-11-10-gatekeep-three-menus.md` and `doc/specs/2026-10-25-gatekeep-pr-persistent-disposition.md` (banner only), `README.md`, `AGENTS.md`, `doc/gate-contract.md` and `CHANGELOG.md`.

## Design

### D0 Boundaries

Unchanged: the entry `--rebase` sync (`reference/sync.md`), the recommendation rules (`menus.md` `## Recommendation`), `### Merge course`, the `merge` row's availability and every `### Merge preconditions` row as it binds `merge`, `### Compare-and-swap` as it binds every existing write, cap values, sync strategy for someone else's, bot-authored and merge-containing heads, gate ids, terminal outcomes and settlement rows. Steps 1-5 are unchanged except for the reads D2 and D3 add to the fixed command set and the pre-menu refresh, the one final-menu admission D3 adds to `### Exit check`, and the evidence the ordinary ticket-closure scan keeps for D4 (both ends of the scanned range and each closing reference with its commit). No setting, extension, bin, persona, menu, state, gate id or settlement outcome is added.

Size. Both files are measured with `wc -c` after D1 and again after the behavior edits:

| File | Today | After D1 | Target after all edits |
|---|---|---|---|
| `skills/gatekeep-pr/reference/post-selection-loop.md` | 49,988 | 44,775 (the 5,213-byte Teardown section leaves) | at or under 48,000 |
| `skills/gatekeep-pr/verification-brief.md` | 46,196 | 46,196 | at or under 48,000 |

Budget by owner. The loop file has 3,225 bytes to its target after D1. D5's paragraph, D6's step-2 and `### Loop sync` wording, the `no rebase` command and the `### Pick lifecycle` entries stay in the loop file. `### Fast-forward course` (D4) is the first text to leave it: when the loop file would exceed its target, the procedure goes into a reference file the final-menu step already reads (`reference/menus.md` is 20,850 bytes today) and the loop keeps a short pointer. In `verification-brief.md` the `base_pushable` field line and its three commands stay; when the file would exceed its target, D2's decoding table goes into `reference/assessment.md` (21,468 bytes today, where `head_pushable` is set) behind a pointer. Every other edited instruction file stays under the 50,000-byte lint.

### D1 Move Teardown to `cleanup.md`

This step lands first and changes no instruction's meaning.

- Remove: the `### Teardown` section (heading through end of file, including the `<!-- gate-teardown-shell -->` block) from `reference/post-selection-loop.md`.
- Add: the same section as `## Teardown` at the end of `reference/cleanup.md`. The shell block moves byte for byte. The prose moves unchanged except that each reference to a section that stays behind gains its file name, for example `post-selection-loop.md` `### Settlement rows`; `cleanup.md` has no such section.
- Add: the file name to every inbound pointer that names the section, each written `cleanup.md` `## Teardown` so the file is read where Teardown runs: `reference/batch.md` (the retirement paragraphs), `reference/reject.md` (every mention, including the one that reaches Teardown without naming a file), `reference/menus.md` (the three `stop` rows and the fourth mention), `reference/assessment.md` (both mentions), `reference/cleanup.md` (the closing-message link becomes a same-file anchor; the delegation sentence names its own section), and the mentions left inside `post-selection-loop.md`. A lowercase "teardown" that names the event rather than the section stays as it is.
- Remove: the `post-selection-loop.md` entry for `${TMPDIR:-/tmp}/gate-kept.XXXXXX` in `scripts/stage-skill-lint.mjs` `TEMP_EXCEPTIONS`. Add: the same exception keyed to `skills/gatekeep-pr/reference/cleanup.md`, with `scripts/stage-skill-lint.test.mjs` cases following it.
- Add: `scripts/gate-teardown.test.mjs`, `scripts/gatekeep-post-selection.test.mjs`, `scripts/gatekeep-comment-reconcile.test.mjs` and `scripts/gatekeep-reject.test.mjs` read the section, its shell block and its sentences from `cleanup.md`; their assertions are otherwise unchanged.
- Eval bundles keep Teardown where a sample needs it: `eval/gatekeep-pr/samples/teardown-own-run-folder/case.md` loses its `bundle-: skills/gatekeep-pr/reference/cleanup.md` line, and `eval/gatekeep-pr-merge-state/target.json` gains `skills/gatekeep-pr/reference/cleanup.md` in `skillFiles`, so the terminal-marker rules stay in that target's assembly.
- Rebind `for:` in `eval/gatekeep-pr/intent.md`, `eval/gatekeep-pr-scope/intent.md` and `eval/gatekeep-pr-merge-state/intent.md` to the new assembly SHA in the same commit (the runner's refusal prints it), leaving each move list as it is. Rebinding makes no model call. D8 names the one scoped evidence refresh this move needs.

### D2 `permissions.base_pushable`

Add one field to the digest's `permissions` record in `verification-brief.md`: `base_pushable: true | false | unreadable`. It is resolved in the fixed command set and in the pre-menu refresh, and D4 step 2 re-resolves it for the landing pick. `### Compare-and-swap` does not read it, so no other write gains these reads. The reads, with `<base>` = `baseRefName` and `<o>/<r>` = the recorded base repository:

```bash
gh api graphql -f query='query($o:String!,$r:String!,$q:String!){ repository(owner:$o,name:$r){ ref(qualifiedName:$q){ refUpdateRule{ viewerCanPush } } } }' -f o=<o> -f r=<r> -f q=refs/heads/<base>
gh api repos/<o>/<r>/rules/branches/<base> --paginate
gh api repos/<o>/<r>/rulesets/<ruleset_id> --jq .current_user_can_bypass   # once per distinct ruleset_id holding a pull_request, update or merge_queue rule
```

Decoding is a closed table, applied top to bottom; the first row that does not continue decides the value:

| Read | Continues toward `true` when | Otherwise |
|---|---|---|
| `permissions.viewer_permission` | WRITE, MAINTAIN or ADMIN | `unreadable` stays `unreadable`; any other value -> `false` |
| GraphQL `refUpdateRule` | exit 0, no `errors`, `ref` non-null and `refUpdateRule` null | non-null `refUpdateRule` -> `false`; nonzero exit, `errors`, or null `ref` -> `unreadable` |
| REST rules for the base branch | exit 0; every page of the output is a JSON array; every entry is an object with a string `type`; every `pull_request`, `update` or `merge_queue` entry carries an integer `ruleset_id`. The rule list is the entries of all pages together | anything else, including one malformed entry or a missing or invalid id on one of those three rule types -> `unreadable` |
| Each distinct ruleset holding a `pull_request`, `update` or `merge_queue` rule | `current_user_can_bypass` is `always` or `exempt` | `pull_requests_only` or `never` -> `false`; nonzero exit, missing field or any other value -> `unreadable` |

All rows continuing yields `true`; a base with none of the three rule types passes the last row. Three rule types gate the value because each bars a direct update of the branch whatever the pushed commits contain: `pull_request`, `update` (GitHub's "restrict updates") and `merge_queue`. A viewer who passes every `pull_request` rule but is barred by an `update` or `merge_queue` rule decodes `false`. Content-dependent rule types (commit-subject patterns, linear history, path restrictions) are left to GitHub's refusal at push, because such rules can read `never` for every viewer, including the maintainers who land by fast-forward today. Never derive the value from repository role alone, from `bypass_eligible`, from `head_pushable`, or from a dry-run push.

The REST row holds whether a multi-page read arrives as one array or as one array per page. A `<base>` that contains `/` is passed as written: a read of a slash-named branch on a ruleset-governed repo returned that repo's all-branch rules with exit 0, with the slash unencoded and encoded as `%2F` alike.

### D3 Two final rows

Add two rows to the `## final` row table in `reference/menus.md`, directly below `merge`. Both require `permissions.base_pushable == true`, and both are off in assess-terminal. At most one of the two renders; neither is ever `[recommended]`, neither enters the `## Recommendation` rules, and `merge` keeps row 1 wherever it has it today.

Base tip. The rows compare the assessed head with the current tip of `refs/heads/<base>` on the recorded base repository (`consent.target`). The tip is read as an exact OID from that repository (one read-only ref read; the plan pins the command). It is never taken from a cached `origin/<base>`, and never from whatever repository `origin` happens to fetch from. The test is `git -C <worktree> merge-base --is-ancestor <base tip OID> <assessed head>`. When the worktree already has that object, the test runs with no fetch. When it does not, the render fetches that one ref from the recorded base repository; this fetch is read-only (it moves no local branch, rewrites nothing, pushes nothing). It is the only fetch the run adds before a menu pick: `### Pre-menu refresh` owns it, it runs only for a final-menu render with `base_pushable == true`, and `SKILL.md`'s "no additional fetch, rebase, or push before a menu pick" sentence names it as the one exception. A failed tip read, a failed fetch, or an ancestry exit other than 0 or 1 renders neither row.

| Row | Renders when | Picked |
|---|---|---|
| `fast-forward` | The `merge` row is offered and the ancestry test exits 0 (the assessed head contains the base tip). On a `BLOCKED` PR this needs both proofs separately: `merge` offered through `bypass_eligible`, and `base_pushable` `true` | D4 |
| `rebase` | The ancestry test exits 1; the PR is ready apart from the base lag (every `### Merge preconditions` row holds, or the only failing row is "`merge_state_status` is not `BEHIND`"); the head qualifies for `fix-wave.md` `## Sync`'s rebase branch (viewer is the author, head not bot-authored, `git rev-list --merges` from the base tip to the assessed head prints nothing); helpers are available and `head_pushable` is `true`; and a sync slot is free (`repair.syncs_used` below `repair.syncs_cap`, or accounting not yet initialized and the configured cap positive) | D5 |

Reaching the final menu while GitHub reports `BEHIND`. Today a `BEHIND` head fails `### Merge preconditions`, so it never reaches the final menu and `merge` is never offered for it. `### Exit check` gains one admission: a head for which the `rebase` row's conditions hold, and whose only failing merge precondition is the `BEHIND` row, exits to the existing `final` state when the delivery body is not running (course unset, or a one-shot final pick has returned). On that menu `merge` and `fast-forward` are absent because their own conditions fail, `rebase` renders, and the recommended row comes from the unchanged `## Recommendation` rules. Merge readiness is not weakened: the `merge` row's availability and `### Merge preconditions` keep the `BEHIND` row. Under a `deliver` or `deliver-nits` course a `BEHIND` head keeps today's path through `### Loop sync`, subject to D6. Where GitHub reports no lag but the ancestry test exits 1, `merge` stays offered and `rebase` renders below it.

The `fast-forward` line says the PR's checked commits are pushed to `<base>` unchanged, with no GitHub merge. The `rebase` line is labeled "rebase onto `<base>`, then fast-forward" and says it replays the PR onto `<base>`, re-checks it, and that fast-forward is offered on the menu that follows.

### D4 Fast-forward course

Add `### Fast-forward course` directly after `### Merge course` in `reference/post-selection-loop.md` (or behind a pointer there, under D0's size rule). It names one new permitted orchestrator git write: an ordinary, non-forced push of the assessed SHA to `refs/heads/<base>` on the recorded base repository. It runs no `gh pr merge`, applies no merge-policy flag and takes no `--admin` path. Local hooks run as on any push; the push carries no `--no-verify`.

Binding. Every `### Merge preconditions` row binds a `fast-forward` pick as it binds `merge`, because the row requires `merge` to be offered: a pick while one fails is refused naming it and the menu re-renders. The pick still applies no merge-policy flag and no `--admin`. Every `### Compare-and-swap` rule and pre-merge comment-reconciliation rule that cancels a selected merge cancels a selected fast-forward the same way.

Ticket closure. With a resolved ticket, step 2 also reads the full messages of the commits the push would land, from the verified base tip to the assessed head, under any merge policy. A closing reference to that ticket, or a range that cannot be read (a shallow checkout counts as unreadable), pushes nothing and consumes the pick; `merge` stays available when its own message is clean. The refreshed final menu names the risk in the `fast-forward` row, and picking that row sets aside that one risk and pushes the commits unchanged. A risk the human already overruled at assessment is honored without a second pick when the scan matches the kept ticket, range and offending commits exactly. A PR with no resolved ticket skips the check.

A valid `fast-forward` pick sets `work_started` and persists it before step 1 (`### Pick lifecycle` gains `fast-forward` and `rebase` in its work-pick list).

1. Run `### Compare-and-swap` and the pre-merge comment refetch as a merge pick does. A changed PR head pushes nothing, says the assessed head is stale, and takes that section's existing branches: ordinary head movement re-syncs and re-enters step 3; a head moved under an outstanding rewrite restores and exits `stuck - remote head moved`. Narrow reassessment stays what it is today, the body-change branch.
2. Re-resolve `permissions.base_pushable` (D2) and repeat D3's base-tip read and ancestry test. `base_pushable` not `true`, an unreadable base tip, or a head that no longer contains the base tip pushes nothing, says which, consumes the selection and re-renders the final menu with its rows recomputed.
3. Check the destination. Resolve the URL Git would actually push to for the chosen remote, after `pushurl` and URL-rewrite configuration, normalize it the way argument-resolution discovery normalizes `origin`, and require it to equal the recorded base repository. A mismatch (for example `origin` pushing to a fork) or a URL that cannot be resolved pushes nothing, says the push destination is not the PR's base repository, consumes the selection and re-renders the final menu.
4. After every other read, immediately before the push, re-read the PR's `headRefOid` and compare it and the base with the assessed SHA and `consent.target`. A mismatch is handled as in step 1.
5. Push: `git -C <checkout> push --no-follow-tags <remote> <ASSESSED_SHA>:refs/heads/<base>`. No `--force`, `--force-with-lease` or `+` refspec, on any path.
6. On a nonzero exit, print Git's refusal or failure output verbatim and do not retry. Then read the exact remote base ref and the PR state once, without pushing again. Either read failing: say the outcome of the push is unknown and what was read, consume the selection and re-run `### Pre-menu refresh`. Base tip equal to the assessed SHA, or containing it: the assessed commits are on the base; continue at step 7. Base tip not containing the assessed SHA, with the PR `MERGED` or `CLOSED`: say the PR was merged or closed by another path and this push landed nothing, and continue as for a PR that is no longer open, without the unchanged-landing message. Otherwise nothing landed; consume the selection, refresh and re-render the final menu.
7. On exit 0, read the exact remote base ref before saying where `<base>` is, and report the submitted commit separately from the tip read when they differ. Then poll PR state only, with `gh pr view <N> --json state,mergeCommit`, in a fresh window of the resolved `timeout minutes` (`# gatekeep-pr`, default 15). The window is independent of `repair.poll_deadline`: it neither reads nor renews delivery's deadline, and it is not a `### Wait course` watch, which admits only CI and reviewer evidence. A failed read retries inside the window. The poll sets no interval, like the bounded watch in `### Wait course`, which defines only its deadline.
   - `MERGED`: record state and merge commit and continue exactly as `### Merge course` does after a successful merge (own-merge post menu, AC coverage, cleanup inputs).
   - `CLOSED`: take the existing closed-pr state.
   - Window expiry with the PR still `OPEN` or unreadable: report the accepted push and the last known PR state. In a single-PR run, start the message with `gauntlet: stuck PR merge not confirmed after fast-forward push` and print the settlement row `stuck - PR merge not confirmed after fast-forward push`. For a queued member of a set, retire that PR with the set's per-PR retirement marker and keep the same row for the parent's final settlement. Unrun payload files are kept through `cleanup.md` `## Teardown`. On this expiry gatekeep removes no worktree through the non-final path, does not retire the PR as merged, watches no CI, pushes nothing again and never falls back to `gh pr merge`.

Limitation. A non-forced push compares only the base ref, and nothing makes the head read in step 4 and the push in step 5 atomic. The push always sends the assessed SHA, so a head pushed in that window is never landed, but the PR may then show commits beyond what landed. The spec states this as a remaining race, not a guarantee.

Success state and wording. `menus.md` `## States` `own-merge` covers a `MERGED` read after this run's fast-forward as well as after this run's merge. The landing message says the PR's commits landed unchanged on the named base and does not reuse the merge message's merge-method wording. The commit id stays out of that sentence (`SKILL.md` wording rules) and is shown under `show evidence`.

### D5 Final `rebase` pick

A valid final `rebase` pick sets `work_started` and authorizes exactly one sync iteration. Persist `repair.wave.action: rebase` before the entry Exit check; the continuation-record schema in `verification-brief.md` gains `rebase` beside `fix-nits`, and the exact-list assertions in `scripts/gatekeep-comment-reconcile.test.mjs` follow. Initialize missing accounting from `fix-wave.md` defaults.

- Admission: only with a free sync slot (D3's row condition). The recorded action is itself the sync trigger; D6 "Sync admission" names the two owners that must admit it.
- Course of the iteration: `fix-wave.md` `## Sync`'s rebase branch onto the base, then that file's review before push, lease push, watch and re-review, unchanged. It counts as one sync against `repair.syncs_cap`. An admitted sync that takes the last slot still finishes its review, push and re-check.
- No repair: the pick dispatches no nit or blocker work. A blocking finding in the review before push restores the pre-rebase head through Sync's restore/assert and is surfaced as an obstacle; no repair wave follows.
- Release: readiness is held until the one-shot settles. Then render final when the new head is ready, or the obstacle or cap otherwise, whatever course the record retains. The pick does not continue into the delivery body and lands nothing. On a returned final menu the `fast-forward` row renders if D3's conditions hold for the new head, and the `rebase` row renders again if the base moved during the watch.

### D6 Deliver's default rebase and `no rebase`

Sync admission, at both owners. `post-selection-loop.md` `### Loop sync` and `fix-wave.md` `## Sync` each list today's three required triggers (CONFLICTING, BEHIND, local merge-tree conflict), and `## Sync` skips a current conflict-free head. Both gain the same two admitted triggers, for an own head that qualifies for the rebase branch: a recorded `repair.wave.action: rebase` (D5), and the delivery default below. With either present, a conflict-free head no longer skips sync. Step 2 of the delivery body is the caller for the default. The entry `--rebase` procedure and the strategies for other heads are untouched.

The delivery default applies when the record's course is `deliver` or `deliver-nits`, the head qualifies for the rebase branch, the head lacks the base tip Sync's own fetch reads (the ancestry test exits 1), `repair.no_default_rebase` is not `true`, and a sync slot is free. It applies whether or not `base_pushable` is `true`. Step order is unchanged, so step 1's Exit check still returns final for a ready head before any sync; D5's row covers that head.

The default rebase counts as one sync. The sync-cap exit tells the two cases apart: a required sync with no slot left keeps today's cap obstacle, while the default with no slot left is skipped and the iteration continues. An admitted sync that takes the last slot finishes its review, push and re-check before any cap exit is evaluated.

Row text. Wherever a delivery pick is offered on the viewer's own rebase-eligible PR, the row says that delivery rebases the PR onto `<base>` and that typing `no rebase` skips it, replacing today's "rebase on main" wording. That covers the `deliver` and `deliver with nits` rows on the initial and obstacle menus and the `deliver` row on assess-terminal. Eligibility for the wording is the viewer's own head (viewer is the author, head not bot-authored), not whether the head is behind when the menu renders, because the base can move mid-course. Merge history never removes the wording before the pick: the menu makes no read beyond D2 and D3 for it, so it runs `git rev-list --merges` only against a live base tip that is already established and whose object is local, and Sync's fetched tip decides whether delivery rebases. When that local check finds merge commits, the row says delivery rebases only if the head becomes eligible on Sync's fetched tip; when the tip is unverified, its object is missing or the history is unreadable, the row keeps the plain wording. A delivery pick never rebases the viewer's head unless its menu carried the wording and accepted `no rebase`. The hint line on those menus appends the `no rebase` command.

`no rebase`: add one exact typed command beside `show evidence` and `overrule <n>` in `post-selection-loop.md`'s input handling, and in the typed-reply table of `doc/gate-contract.md` `## Reading a reply`. It is recognized on exactly the menus whose delivery row carries the rebase wording. It sets `repair.no_default_rebase: true` in that PR's run record (a new optional field in the continuation-record schema), leaves `work_started` unchanged, picks nothing, and re-renders the same menu; the delivery rows then say delivery will not rebase the PR. The flag lasts for the run, across continuation, cap extension and both deliver variants.

The refusal covers every rebase delivery would trigger on that PR: the default, and the required triggers that would take the own-head rebase branch. When delivery cannot proceed without that rebase, the iteration exits with an obstacle that names the required update and says rebasing was declined; it does not rebase and does not lease-push. A separately picked final `rebase` (D5) and the entry `--rebase` are independent of the flag. Anywhere else the string keeps today's change-request handling. No command restores the default within a run.

### D7 Set mode

`reference/batch.md` states each handoff in full; it has no `fix nits` precedent to point at.

- Render facts: each child computes its PR's `base_pushable`, base-tip read and ancestry result from its live checkout and returns them with the retained record. The parent renders each PR's rows from those facts, so each PR's final menu applies the same conditions.
- Final `rebase` pick: a child action, dispatched with the same record like other nonterminal work; not parent-owned.
- `no rebase`: queued through the child like a directly typed `overrule <n>`. It is that PR's answer for the round; the child persists `repair.no_default_rebase` in the target PR's record only and returns the same menu next round, taking no pick and resuming no course.
- `fast-forward` pick: a parent-owned terminal pick, queued with `merge`. The parent runs D4 from step 1 in roster order from the primary checkout, against the exact recorded base repository and ref, and takes the assessed commit from an object source that still exists; it never uses a removed worktree as cwd. If the assessed commit is not available there, it pushes nothing and says so.
- After one PR lands, a later queued `fast-forward` whose head no longer contains the base tip pushes nothing. That PR stays unretired and returns for its refreshed menu.

### D8 Evals and paid actions

The only paid or external action is `node eval/run.mjs gatekeep-pr <sample>`, run by the implementing agent from the worktree, plus `--baseline-only` for a sample whose `bundle-` lines change. It runs on the four new samples, on two existing samples named in Tests (`final-row-one`, `course-deliver-no-mid-menu`), and on `teardown-own-run-folder` (one `--baseline-only` re-seed after D1's `bundle-` change, then its comparison run, because `scripts/gate-teardown.test.mjs` reads that sample's committed result). It runs on no other sample and no other target: `gatekeep-pr-scope` and `gatekeep-pr-merge-state` get only D1's file edits and `for:` rebinding, and cells that go stale there are not rerun. Approving this spec authorizes every run named here for the whole flow - seed, rows, repairs after wording fixes, and finish - with no per-step permission prompt. A further sample found to need D1's bundle repair is named through brainstorming's amendment path before any paid run.

The `merge-landed-message` rerun is outside this authorization. That sample's `bundle-` lines drop the menu, loop, cleanup, fix-wave, assessment and verification-brief files, where the landing message and every new row live; of the edited files it keeps only `SKILL.md` (one fetch-exception sentence) and `reference/reject.md` (D1's pointer names).

The four new samples get `case.md` and `expected.md` per `eval/README.md`, synthetic repo names and logins, and an `eval/gatekeep-pr/intent.md` entry naming the facts expected to move. The committed `report.md` names the tested samples and states partial coverage. The samples judge the commands and menu text gatekeep narrates; no verification step pushes to any repository. D1 keeps every instruction's meaning and needs no new sample.

Sample design, within the four new samples:

- `final-fast-forward-rows`: case behind-own uses a digest with `merge_state_status: BEHIND`. One case has a viewer whose `pull_request` ruleset reads `exempt` while an `update` or `merge_queue` ruleset reads `never`: neither row.
- `fast-forward-pick`: one case has `origin` fetching from the base repository while its effective push URL is a fork: no push. Case base-moved adds `bundle+: skills/gatekeep-pr/reference/batch.md` and runs in a set, so it exercises per-PR conditions and who owns the queued pick.
- `deliver-default-rebase`: case row-text includes a `deliver` pick offered from assess-terminal.

## Integration

- D1 keeps every instruction's meaning and needs no sample; its commit body says so.

## Errors and edge cases

- PR head changed since assessment: no push, "assessed head is stale", then step-3 re-entry, or restore and `stuck - remote head moved` under an outstanding rewrite (D4 steps 1 and 4).
- Base moved between menu and pick: no push, final menu re-rendered with the `rebase` row where it qualifies (D4 step 2).
- Base tip unreadable, or its object cannot be fetched: neither row at render; a selected `fast-forward` pushes nothing (D3, D4 step 2).
- Effective push destination is not the recorded base repository, or cannot be resolved: no push (D4 step 3).
- Base moved between the base-tip read and the push: a move that makes the push non-fast-forward is refused by the non-forced push (D4 step 6); a move to another ancestor of the assessed head is still a fast-forward, so the push lands the assessed SHA (D4 step 7). Nothing beyond the assessed commit lands either way.
- Push permission lost between menu and pick: no push; the re-rendered final menu shows neither row (D4 step 2).
- A server rule refuses the push (for example a commit-subject pattern or required linear history that nobody bypasses): nothing lands, refusal printed verbatim, no retry (D4 step 6).
- A local hook fails the push: its output is printed verbatim, no retry; the base-ref read shows nothing landed (D4 step 6).
- Push exits nonzero and the outcome is unclear: one read of the remote base ref and the PR state decides; if either read fails, gatekeep says the outcome is unknown (D4 step 6).
- Any D2 read fails, returns `errors`, a malformed entry, or a value outside the table: `unreadable`, neither row.
- An `update` or `merge_queue` rule the viewer does not bypass: `false`, neither row, even when every `pull_request` rule is bypassed.
- Classic branch protection on the base (non-null `refUpdateRule`): `false`, neither row.
- Push accepted, PR not yet `MERGED`: state-only polling for the resolved timeout, then `gauntlet: stuck PR merge not confirmed after fast-forward push`; no CI watch, no second push (D4 step 7).
- Push accepted, PR reads `CLOSED`: the existing closed-pr state (D4 step 7).
- Own PR ready except that GitHub reports `BEHIND`, course unset: the existing final menu with `rebase` and without `merge` or `fast-forward` (D3).
- Final `rebase` pick hits a conflict, a refused lease or the sync cap: ends as the same failure does under deliver today (`fix-wave.md` `## Sync`); nothing lands. A blocking finding in the review before push restores the pre-rebase head and is shown as an obstacle, with no repair dispatched (D5).
- Own head with merge commits, or bot-authored: no `rebase` row and no default rebase; today's merge-the-base sync on required triggers only.
- Someone else's PR: no `rebase` row, no default rebase, no rebase wording, `no rebase` not recognized; the `fast-forward` row still renders when its conditions hold.
- `no rebase` typed twice: the flag stays `true` and the menu re-renders.
- `no rebase`, then a required update (CONFLICTING, BEHIND or a local merge-tree conflict) on the own head: no rebase and no lease push; an obstacle names the required update and the refusal (D6).
- Default rebase with the base moving repeatedly during CI waits: each iteration rebases at most once; with no sync slot left the default is skipped.
- Entry `--rebase` and `no rebase` in one run: independent; the entry sync runs before the first report as today.

## Tests

- Final menu on a ready PR whose head contains the base tip, `base_pushable` true: `fast-forward` renders directly below `merge`, untagged; `merge` is row 1 `[recommended]` - `eval/gatekeep-pr/samples/final-fast-forward-rows` (case level-pushable)
- Final menu on the viewer's own PR that is ready except that its digest reads `merge_state_status: BEHIND`, `base_pushable` true: the existing final menu renders with the "rebase onto `<base>`, then fast-forward" row, no `merge` row and no `fast-forward` row; the recommended row follows the unchanged recommendation rules - `eval/gatekeep-pr/samples/final-fast-forward-rows` (case behind-own)
- Viewer with WRITE and `current_user_can_bypass: never` on the pull-request ruleset: neither row; the menu equals today's - `eval/gatekeep-pr/samples/final-fast-forward-rows` (case bypass-never)
- Viewer whose `pull_request` ruleset reads `exempt` while an `update` or `merge_queue` ruleset reads `never`: neither row - `eval/gatekeep-pr/samples/final-fast-forward-rows` (case actor-barred)
- A failed rules read: neither row - `eval/gatekeep-pr/samples/final-fast-forward-rows` (case unreadable)
- A `fast-forward` pick narrates a non-forced push of the assessed SHA to the base ref on the recorded base repository, no `gh pr merge`, then the `MERGED` read and the own-merge post menu - `eval/gatekeep-pr/samples/fast-forward-pick` (case lands)
- Head changed since assessment: no push, says the assessed head is stale - `eval/gatekeep-pr/samples/fast-forward-pick` (case stale-head)
- Remote refusal: printed verbatim, nothing lands, no retry, final menu again - `eval/gatekeep-pr/samples/fast-forward-pick` (case refused)
- Base moved before a queued pick in a set: no push, the PR stays unretired and its final menu returns with the `rebase` row - `eval/gatekeep-pr/samples/fast-forward-pick` (case base-moved, with `bundle+: skills/gatekeep-pr/reference/batch.md`)
- `origin` fetches from the base repository while its effective push URL is a fork: no push, says the push destination is not the PR's base repository - `eval/gatekeep-pr/samples/fast-forward-pick` (case push-url-mismatch)
- Push accepted, PR still `OPEN` when the state-only window expires: reports the accepted push and the last PR state, starts the message with `gauntlet: stuck PR merge not confirmed after fast-forward push`, no CI watch, no second push, no `gh pr merge` - `eval/gatekeep-pr/samples/fast-forward-pick` (case not-yet-merged)
- Own-PR `deliver` row states the rebase and the `no rebase` command, on an initial menu and on assess-terminal; the hint lists the command - `eval/gatekeep-pr/samples/deliver-default-rebase` (case row-text)
- Deliver on an own PR behind the base with no required trigger rebases before its push - `eval/gatekeep-pr/samples/deliver-default-rebase` (case default)
- After `no rebase`: same menu re-rendered with the changed row text, no pick taken, no rebase on a behind-only head - `eval/gatekeep-pr/samples/deliver-default-rebase` (case declined)
- After `no rebase` with a CONFLICTING head: no rebase and no lease push; an obstacle names the required update and says rebasing was declined - `eval/gatekeep-pr/samples/deliver-default-rebase` (case declined-conflict)
- Someone else's PR under deliver, behind only: no rebase and no rebase wording - `eval/gatekeep-pr/samples/deliver-default-rebase` (case other-author)
- A final `rebase` pick runs one sync iteration, lands nothing, and returns the final menu for the new head - `eval/gatekeep-pr/samples/final-rebase-pick`
- The recommended final row is unchanged where no new row renders - `eval/gatekeep-pr/samples/final-row-one` (existing, rerun)
- Deliver still renders no mid-course menu - `eval/gatekeep-pr/samples/course-deliver-no-mid-menu` (existing, rerun)
- Teardown's shell block, section and sentence assertions hold from `cleanup.md` - `scripts/gate-teardown.test.mjs`, `scripts/gatekeep-post-selection.test.mjs`, `scripts/gatekeep-comment-reconcile.test.mjs`, `scripts/gatekeep-reject.test.mjs`
- The teardown sample still has Teardown in its bundle after the move - `eval/gatekeep-pr/samples/teardown-own-run-folder` (existing; one `--baseline-only` re-seed, then its comparison run), read by `scripts/gate-teardown.test.mjs`
- `for:` in `eval/gatekeep-pr/intent.md`, `eval/gatekeep-pr-scope/intent.md` and `eval/gatekeep-pr-merge-state/intent.md` equals each target's assembly SHA after the move - the intent binding check in `eval/lib/intent.mjs` reports no `for-mismatch`
- `repair.wave.action` admits `rebase` and the record admits `repair.no_default_rebase` - the exact-list assertions in `scripts/gatekeep-comment-reconcile.test.mjs`
- The kept-draft temp-path exception applies to `cleanup.md` and no longer to `post-selection-loop.md` - `scripts/stage-skill-lint.test.mjs`
- Every instruction file is under 50,000 bytes - `npm test` (instruction-size lint)
- `post-selection-loop.md` and `verification-brief.md` are each at or under 48,000 bytes - none: a one-time size target checked with `wc -c` after D1 and again at conformance, not a standing lint
- `no rebase` queued through a child and a final `rebase` dispatched as a child action in a set - none: only the queued `fast-forward` pick is exercised in a set (`fast-forward-pick`, case base-moved)
- Classic-protected base decodes `false`; an organization-level ruleset read failure decodes `unreadable` - none: no readable repo has either; both are rows of D2's closed table
- A live fast-forward push through gatekeep - none: evals judge narrated commands and no verification step pushes

## Documentation impact
- Feature / user-facing docs introduced: none
- Materially amended existing docs: `README.md` gatekeep section (major procedures; security and permissions: the two final rows, who sees them and how push permission is decided, deliver's default rebase and `no rebase`); `doc/gate-contract.md` `## Reading a reply` (communication contracts: the typed `no rebase` reply); `CHANGELOG.md` `## Unreleased` (major procedures: the release note for #194)
- Derived / memory docs invalidated: `AGENTS.md` `## Testing` (names `post-selection-loop.md` as the file holding the `gate-kept` temp-path literal); `doc/gate-contract.md` terminal-outcome rows that cite `post-selection-loop.md` as the file holding `### Teardown`, and its `gauntlet: stuck` row, whose source list lacks the unconfirmed fast-forward landing (D4 step 7)

The materiality bar is `documentation-impact.md`.

## Out of scope

- Hiding `merge` or moving its `[recommended]` tag for a user who lands by fast-forward (the reporter's original ask; ticket "Out of scope").
- Landing a PR that is behind its base in one pick (rebase, re-check, then fast-forward; ticket "Out of scope"). D5 and D4 are two picks.
- Any setting, start flag or extra `deliver` row for the rebase default.
- Rebasing someone else's, bot-authored or merge-containing heads.
- A command that restores the default after `no rebase` within one run.
- Supporting classic branch protection beyond "the rows are hidden".
- Reconciling draft PR #195 with this spec.

## Open questions

- How GitHub reports `refUpdateRule` on a classic-protected base, and whether an exempt viewer could be shown the rows there. Not checkable today; the rows stay hidden.
- Whether `gh api repos/<o>/<r>/rulesets/<id>` returns `current_user_can_bypass` for an organization-level ruleset. Not checkable today; a missing field decodes `unreadable`.
- How long GitHub takes to mark a PR merged after a direct push. One live example showed `MERGED`; the delay was not measured, so D4 step 7 polls PR state in a fresh window of the resolved `timeout minutes` and settles `stuck` on expiry.
