# Ruleset bypass fallback for gatekeep-pr merge override

**Ticket:** #223
**Goal:** Fall back to active base-branch merge-gate ruleset evidence when GitHub GraphQL `viewerCanMergeAsAdmin` is `false` so eligible admins and maintainers can still override-merge `BLOCKED` pull requests.
**Amend-grant:** every later spec amendment in this flow (corrected facts, paths, verification lines, and scope, acceptance-criteria, or public-contract edits alike) applies without asking; only a redraw (changed problem statement, component added, removed, or re-bounded) still stops for you, and the grant never stands in for a spec approval.
**Engine:** loop
**Predecessor:** doc/specs/2026-11-07-gatekeep-pr-bypass-merge.md, GraphQL-false bypass eligibility decoding across gather, refresh and landing CAS

## Problem

When a repository or its parent organization adds an advisory all-branches ruleset (such as Copilot code review) with no bypass actors, GitHub's GraphQL `viewerCanMergeAsAdmin` field can flip from `true` to `false` even when the viewer can bypass every merge-gate ruleset on the base branch and `gh pr merge --admin` succeeds. Today `skills/gatekeep-pr/verification-brief.md` Section A treats a valid GraphQL `false` as final (`false stays false`), so `gatekeep-pr` withholds the ordinary `merge` row on otherwise ready `BLOCKED` pull requests.

### Checked claims and lookups

- **Current `bypass_eligible` decoding** (`skills/gatekeep-pr/verification-brief.md:142-147, 253-255`, direct read): held. Section A runs the fixed GraphQL query (`viewerPermission`, `viewerCanUpdateBranch`, `viewerCanMergeAsAdmin`, `viewerCanClose`, `headRefOid`, `body`, `baseRefName`), plus the `# For base_pushable only` GraphQL `ref(qualifiedName) { refUpdateRule { viewerCanPush } }` and REST `repos/<o>/<r>/rules/branches/<encoded-base> --paginate` and `repos/<o>/<r>/rulesets/<ruleset_id> --jq .current_user_can_bypass` (currently querying only `pull_request`, `update`, and `merge_queue`). Line 255 decodes `viewerCanMergeAsAdmin` as `false stays false`; line 253 already delegates `permissions.base_pushable` to `reference/assessment.md` `## Base push permission`.
- **Single-owner decoding home and file-size measurements** (`skills/gatekeep-pr/reference/assessment.md:50-61`, `wc -lc` across the three skill files): held. Current input sizes are 22,872 bytes / 173 lines in `reference/assessment.md`, 48,407 bytes / 476 lines in `verification-brief.md`, and 49,962 bytes / 293 lines in `reference/post-selection-loop.md`. `scripts/skill-size-lint.mjs:22-23` enforces strictly under 50,000 bytes and 2,000 lines per skill file; `skills/forge-skill/SKILL.md` sets the oversized-file extraction threshold at 500 lines. These current byte counts describe the existing input, not new targets.
- **Downstream consumers** (`skills/gatekeep-pr/reference/post-selection-loop.md:154-160, 197-201, 223-231, 271-277`, `reference/menus.md:81-101`, `reference/auto-deliver.md:53, 69, 79, 91`, `reference/report.md:18`, `reference/sync.md:68`, `reference/batch.md:94`, `rg` + direct read): held. `### Merge preconditions` lifts only `BLOCKED` on `permissions.bypass_eligible == true`; `### Merge course` appends `--admin` only on `BLOCKED` + `bypass_eligible == true` and handles nonzero exit verbatim without retry; `menus.md` fast-forward inherits `### Merge preconditions` and `### Compare-and-swap`; `auto-deliver.md` baselines `bypass_eligible` at `### Pre-menu refresh`, ends auto-delivery on drift or refusal, and runs full `### Compare-and-swap` in parent multi-PR auto-merge; ordinary manual multi-PR batch merge consumes the retained child record without batch CAS (`post-selection-loop.md:223`); `sync.md` `## Re-gather` re-runs Section A.
- **Non-merge CAS scope** (`skills/gatekeep-pr/reference/post-selection-loop.md:197-199`, direct read): held. `### Compare-and-swap` runs before every external write, so adding the REST fallback must scope fallback ruleset reads strictly to merge and fast-forward writes (including `--deliver=merge`), never `assess`, `approve`, or `reply`.
- **Deterministic contract test pins** (`scripts/gatekeep-comment-reconcile.test.mjs:608, 681-701, 767-788`, `scripts/gatekeep-bypass-pick.test.mjs:32-56`, `scripts/gatekeep-auto-deliver.test.mjs:113-117, 158`, `rg` + direct read): held. `gatekeep-comment-reconcile.test.mjs` pins `false stays false` and the GraphQL-only refresh phrasing; `gatekeep-bypass-pick.test.mjs` pins `Section A's fixed GraphQL query` in CAS; `gatekeep-auto-deliver.test.mjs` pins only `auto-deliver.md` phrases, which stay unchanged.
- **Eval target composition** (`eval/gatekeep-pr-merge-state/target.json`, `eval/gatekeep-pr-merge-state/replay.md`, `eval/gatekeep-pr/target.json`, `eval/gatekeep-pr/replay.md`, direct read): corrected against Reporter note 2's expectation that both targets receive fallback samples. `eval/gatekeep-pr-merge-state` omits `reference/assessment.md` and replays from an already-resolved pre-menu digest (whose menu rendering from resolved `permissions.bypass_eligible` does not change), whereas `eval/gatekeep-pr` loads all 16 files including `verification-brief.md`, `reference/assessment.md`, and `reference/post-selection-loop.md` and supports `## Entry` replays for gather, refresh, CAS, and pick execution.
- **Reporter note 1 vs ticket body reconciliation** (`gh issue view 223` + `gh api` comments page 1): Reporter note 1 omitted `update` from the merge-gate list and suggested CAS re-verification only when bypass relied on REST. The ticket body (AC 2, AC 4) and Reporter note 2 supersede both with the 6-item closed list including `update` and unconditional fallback evaluation whenever `viewerCanMergeAsAdmin == false` across gather, pre-menu refresh, and merge/fast-forward CAS (including `CLEAN`).
- **Implicit dependencies checked**:
  - Authenticated GraphQL fields (`viewerPermission`, `ref.refUpdateRule`, `viewerCanMergeAsAdmin`) and `gh pr merge --admin` (`gh api graphql` and `gh pr merge --help` on `jjuraszek/pi-gauntlet`): found.
  - Inherited ruleset read (`docs.github.com/en/rest/repos/rules#get-a-repository-ruleset`): found (`includes_parents` defaults to `true`).
  - Active branch rulesets on `jjuraszek/pi-gauntlet` (`gh api repos/jjuraszek/pi-gauntlet/rules/branches/main --paginate` and `rulesets?includes_parents=true`): returned `[]`.
  - Live advisory-ruleset `viewerCanMergeAsAdmin` transition, live inherited org ruleset `current_user_can_bypass` values, and live `gh pr merge --admin` acceptance: not checkable (zero active rulesets on `jjuraszek/pi-gauntlet` and `#223` supplies `scenario: none`, anonymized topology only). The design assumes the reporter's observed GitHub behavior and GitHub's documented `includes_parents=true` default hold in consumer repositories.

### Framing and questionary decisions

Framing: kept - checked GraphQL gather, base push permission table, pre-menu refresh, compare-and-swap, merge refusal handling, auto-delivery, and the org-policy alternative (adding admins to an org-wide advisory ruleset is outside consumer control in many repositories, so decoding GraphQL `false` via the existing base-branch ruleset reads is the smallest sound product change).

- **Fallback short-circuit order (decided):** Stop early with `false` on a readable non-write `viewer_permission` (`READ`/`TRIAGE`) or active classic branch protection (non-null `refUpdateRule`); once the ruleset-ID stage is reached, read every distinct merge-gate `ruleset_id` without short-circuiting on `"never"` so unreadable required evidence still takes precedence over `"never"`.
- **Architecture and authoring constraints (decided):** Parameterize the existing `## Base push permission` section in `skills/gatekeep-pr/reference/assessment.md` with an inline `### Bypass eligibility` subsection (one home, one definition), keep short pointers in `verification-brief.md` and `post-selection-loop.md`, follow `/skill:forge-skill`, keep every touched skill file strictly under 50,000 bytes and 500 lines, and externalize only genuinely separate concerns.

## Acceptance criteria

Ticket #223, Acceptance Criteria, rows verbatim:

- [ ] On an otherwise ready `BLOCKED` pull request (all other `### Merge preconditions` satisfied), gatekeep resolves `permissions.bypass_eligible` to `true` and offers the ordinary `merge` row using `--admin` whenever GraphQL `viewerCanMergeAsAdmin` is `true` or the ruleset-bypass fallback below resolves to `true`, without relaxing any other merge precondition.
  in-scope
- [ ] When GraphQL `viewerCanMergeAsAdmin` is `false`, `permissions.bypass_eligible` resolves from the viewer's repository permission, classic branch protection state, and complete active base-branch ruleset evidence (including applicable parent organization rulesets):
  - Resolves to `true` when `permissions.viewer_permission` is `WRITE`, `MAINTAIN`, or `ADMIN`, classic branch protection is absent (non-null base `ref` with `refUpdateRule: null`), all pages of active branch rules are read cleanly, at least one rule from the closed merge-gate list (`pull_request`, `required_status_checks`, `merge_queue`, `required_deployments`, `workflows`, or `update`) applies to the base branch, and every distinct ruleset carrying those merge-gate rules reports `current_user_can_bypass` as `always`, `exempt`, or `pull_requests_only`.
  - Any rule type outside that closed merge-gate list (including advisory and content rules such as `copilot_code_review`, `commit_message_pattern`, `required_linear_history`, `required_signatures`, `deletion`, `non_fast_forward`, and `code_scanning`) does not disqualify `permissions.bypass_eligible` even when its repository or organization ruleset reports `current_user_can_bypass: "never"`.
  - Resolves to `false` when `permissions.viewer_permission` is readable and not `WRITE`, `MAINTAIN`, or `ADMIN` (such as `READ` or `TRIAGE`), when classic branch protection is active (non-null `refUpdateRule`), when the complete branch-rules read succeeds with no merge-gate rule on the base branch, or when every required read succeeds and any merge-gate ruleset reports `current_user_can_bypass: "never"`.
  in-scope
- [ ] `permissions.bypass_eligible` resolves fail-closed to `unreadable` (never inferred from `viewer_permission` alone) and withholds the `merge` row on `BLOCKED` whenever GraphQL `viewerCanMergeAsAdmin` is null, missing, non-boolean, or errored, or - during fallback - when `permissions.viewer_permission` is `unreadable`, the classic-protection ref read fails, carries `errors`, returns a null `ref`, or omits `refUpdateRule` (distinct from a valid `refUpdateRule: null`), the paginated branch-rules read fails, ends with incomplete pagination, or contains malformed entries or a merge-gate rule without an integer `ruleset_id`, or any merge-gate ruleset read fails or returns a missing or unknown `current_user_can_bypass` value; unreadable required evidence takes precedence over a simultaneous `"never"` on another merge-gate ruleset.
  in-scope
- [ ] `permissions.bypass_eligible` is evaluated by the same rule across initial gather, pre-menu refresh, and merge or fast-forward `### Compare-and-swap` (including `--deliver=merge`), without adding fallback ruleset reads to non-merge writes (`assess`, `approve`, `reply`):
  - On a non-`BLOCKED` pull request (such as `CLEAN` for an exempt viewer where `viewerCanMergeAsAdmin` is `false`), pre-menu refresh and merge or fast-forward compare-and-swap compute the same `permissions.bypass_eligible` value so normal merges are not spuriously canceled.
  - On any change in `permissions.bypass_eligible` in either direction between pre-menu refresh and merge or fast-forward compare-and-swap (whether established by `viewerCanMergeAsAdmin` or the ruleset fallback), gatekeep cancels the merge without calling `gh pr merge` (ending auto-delivery if active) and re-runs pre-menu refresh for a fresh selection.
  in-scope
- [ ] If GitHub rejects `gh pr merge --admin` at execution time (for example due to an unsatisfied non-merge-gate rule whose ruleset reports `current_user_can_bypass: "never"`), gatekeep prints GitHub's error verbatim, consumes the pick without retrying (ending auto-delivery if active), and re-runs pre-menu refresh.
  in-scope
- [ ] `permissions.base_pushable` keeps its existing outcomes unchanged: it requires `WRITE`, `MAINTAIN`, or `ADMIN`, absent classic protection (`refUpdateRule: null`), and `always` or `exempt` on every `pull_request`, `update`, and `merge_queue` ruleset, rejects `pull_requests_only`, and resolves an empty validated rule list to `true`.
  in-scope

## Legs

### Leg: jjuraszek/pi-gauntlet
branch: gh-223-gatekeep-bypass-fallback
contract:
- create: git worktree add <home> -b <branch>
- home: .worktrees/<name>
- spec-dir: doc/specs
- plan-dir: doc/plans
- verification: npm test; wc -lc skills/gatekeep-pr/reference/assessment.md skills/gatekeep-pr/verification-brief.md skills/gatekeep-pr/reference/post-selection-loop.md; node --test scripts/gatekeep-comment-reconcile.test.mjs scripts/gatekeep-bypass-pick.test.mjs scripts/gatekeep-auto-deliver.test.mjs; selected node eval/run.mjs gatekeep-pr <sample>
Rules: AGENTS.md
Rules: skills/forge-skill/SKILL.md
Rules: doc/personas.md
Rules: doc/configuration.md
Rules: eval/README.md
Rules: skills/gauntlet/worktree-removal.md
Rules: doc/install-internals.md
Rules: .agents/skills/release/SKILL.md
Rules: doc/gate-contract.md
Rules: doc/implement-engines.md
Rules: README.md
Rules: CHANGELOG.md
Rules: .pi/gauntlet.md
Rules: skills/gauntlet-handoff/SKILL.md
Rules: skills/gauntlet-resume/SKILL.md
Rules: skills/gauntlet-resume/reference/brief-contract.md
Rules: skills/gauntlet-resume/reference/coordinated.md
Rules: skills/gauntlet/legs.md
Rules: skills/gauntlet/ship/legs.md
Rules: AGENTS.core.md
scope: AC 1, AC 2, AC 3, AC 4, AC 5, AC 6
design: Owns `skills/gatekeep-pr/reference/assessment.md`, `skills/gatekeep-pr/verification-brief.md`, `skills/gatekeep-pr/reference/post-selection-loop.md`, `scripts/gatekeep-comment-reconcile.test.mjs`, `scripts/gatekeep-bypass-pick.test.mjs`, `CHANGELOG.md` (`## Unreleased` entry for `#223`), and `eval/gatekeep-pr/` (three new samples, updated `bypass-merge-pick-revoked`, updated `intent.md`, and sample-scoped `report.md` / `results/`). Delivers shared ruleset-bypass fallback decoding for `permissions.bypass_eligible`, merge/fast-forward CAS scoping without non-merge eligibility re-resolution or fallback reads, unchanged `permissions.base_pushable`, and verified `< 50,000` byte / `< 500` line edited skill files.

## Design

### Moving parts

- Remove: the `false stays false` decoding clause, the `# For base_pushable only` header qualifier, and the trailing three-type filter comment on the `rulesets/<ruleset_id>` command in `skills/gatekeep-pr/verification-brief.md`; the unscoped GraphQL-only `bypass_eligible` wording in `### Pre-menu refresh` and `### Compare-and-swap` of `skills/gatekeep-pr/reference/post-selection-loop.md`; stale regex pins in `scripts/gatekeep-comment-reconcile.test.mjs` (`false stays false`, GraphQL-only refresh decoding, the replaced line-255 `bypass_eligible`/`viewerCanMergeAsAdmin` pin, and the overly broad `Never infer bypass eligibility from viewer_permission` pin) and `scripts/gatekeep-bypass-pick.test.mjs` (unscoped CAS GraphQL-only decode and the historical `bypass-merge-pick-revoked` `repoSha` pin).
- Add: shared stages 1-3 framing and an inline `### Bypass eligibility` subsection under `## Base push permission` in `skills/gatekeep-pr/reference/assessment.md` (the sole home for both rule-type lists); delegation comments in `skills/gatekeep-pr/verification-brief.md` Section A pointing both base-branch read comments and line 255 to `reference/assessment.md`; merge/fast-forward-scoped fallback pointers plus local section tightening (or Q2 extraction fallback) in `skills/gatekeep-pr/reference/post-selection-loop.md`; updated and expanded deterministic contract assertions in `scripts/gatekeep-comment-reconcile.test.mjs` and `scripts/gatekeep-bypass-pick.test.mjs`; three anonymized replay samples (`bypass-ruleset-fallback`, `bypass-fallback-unreadable`, `bypass-fallback-cas-scope`), repaired `bypass-merge-pick-revoked`, `eval/gatekeep-pr/intent.md` updates, sample-scoped `eval/gatekeep-pr/report.md` and `eval/gatekeep-pr/results/` entries; and an `## Unreleased` entry for `#223` in `CHANGELOG.md`.

### Authoring and size rules

Apply `/skill:forge-skill` to every edited instruction line: imperative voice, low conditionality (table over prose branching), minimal diff, no history narration, one home per definition, ASCII punctuation, compact `|---|` table separators. Keep every edited skill file (`skills/gatekeep-pr/...`) under 500 lines and strictly under 50,000 bytes (verified with both `wc -lc` and `scripts/skill-size-lint.mjs`; test scripts under `scripts/` are outside the skill size cap). Keep the `## Base push permission` heading anchor intact in `skills/gatekeep-pr/reference/assessment.md`.

### D1 - Single decoding home (`skills/gatekeep-pr/reference/assessment.md`)

Keep `## Base push permission` as the single decoding home for base-branch permissions and the sole home for both rule-type lists (`base_pushable`'s 3-type list and `bypass_eligible`'s 6-type list). Retain its ordered four-stage table for `base_pushable` unchanged in semantics, and add `### Bypass eligibility` directly inside that section, reusing stages 1-3 by reference rather than repeating their validation prose and explicitly preserving the rule that `viewer_permission` alone never establishes `bypass_eligible`:

1. **Error guard and GraphQL fast path (`viewerCanMergeAsAdmin`).**
   - Check command failure and GraphQL response `errors` first, before inspecting `viewerCanMergeAsAdmin`. Any failed command, GraphQL response carrying `errors` (even if partial data includes `viewerCanMergeAsAdmin: true`), or `null`, missing, or non-boolean `viewerCanMergeAsAdmin` -> `unreadable` (skip fallback reads; never infer from `viewer_permission` alone).
   - On a clean, error-free GraphQL response:
     - `true` -> `true` (skip fallback reads for `bypass_eligible`).
     - Literal `false` -> run the ordered fallback below on the recorded base repository and `baseRefName`.
2. **Stage 1 (`viewerPermission` from the current GraphQL response).**
   - Decode `viewerPermission` from the same current fixed GraphQL response that returned `viewerCanMergeAsAdmin: false` (never from a stale cached value). Do not change existing `base_pushable` evaluation as part of this clarification.
   - `WRITE`, `MAINTAIN`, or `ADMIN` -> continue.
   - `null`, missing, or unreadable `viewerPermission` -> `unreadable`.
   - Any other readable value (such as `READ` or `TRIAGE`) -> `false` (stop early).
3. **Stage 2 (GraphQL `ref(qualifiedName: "refs/heads/<base>") { refUpdateRule { viewerCanPush } }`).**
   - Check command failure and GraphQL `errors` before inspecting `ref` or `refUpdateRule`: failed query, `errors`, null `ref`, or omitted `refUpdateRule` field -> `unreadable`.
   - On an error-free response with non-null `ref`: non-null `refUpdateRule` (classic branch protection active) -> `false` (stop early); explicit `refUpdateRule: null` -> continue.
4. **Stage 3 (all pages of `GET repos/<o>/<r>/rules/branches/<encoded-base> --paginate`).**
   - Success requires a successful `gh api --paginate` invocation (exit 0) whose entire output parses into complete, validated JSON page arrays with no evidence of truncation or partial output: every page a JSON array, every entry a JSON object with a string `type`, and an integer `ruleset_id` on every entry whose `type` is in the closed 6-item merge-gate list: `pull_request`, `required_status_checks`, `merge_queue`, `required_deployments`, `workflows`, `update`. Do not equate exit 0 alone with completeness.
   - Failed pagination, partial or truncated output, malformed page/entry, or missing/non-integer `ruleset_id` on a merge-gate rule -> `unreadable`.
   - Clean complete read with zero rules from the 6-item list -> `false`.
   - Any rule whose string `type` is outside the 6-item list (including `copilot_code_review`, `commit_message_pattern`, `required_linear_history`, `required_signatures`, `deletion`, `non_fast_forward`, `code_scanning`) is ignored: it neither disqualifies `bypass_eligible` nor triggers a ruleset lookup.
5. **Stage 4 (all distinct `ruleset_id`s from Stage 3's 6 merge-gate types).**
   - Read every distinct merge-gate `ruleset_id` via `gh api repos/<o>/<r>/rulesets/<ruleset_id> --jq .current_user_can_bypass` (parent-inclusive by default via `includes_parents=true`) without short-circuiting on `"never"`.
   - If any read fails or returns a missing or unknown value (anything outside `always`, `exempt`, `pull_requests_only`, `never`) -> `unreadable` (takes precedence over `"never"` on any other merge-gate ruleset).
   - Only when every distinct merge-gate ruleset read succeeds with a known value: any `"never"` -> `false`; every ruleset in `always`, `exempt`, or `pull_requests_only` -> `true`.

**Isolation with `base_pushable`.** When both fields evaluate on the same snapshot (initial gather and pre-menu refresh), share the GraphQL `ref` read, the paginated branch-rules payload, and any overlapping `GET rulesets/<id>` calls (`pull_request`, `update`, `merge_queue`). Apply shared Stage 2/3/4 read failures only to predicates that actually reached that stage: a clean GraphQL `viewerCanMergeAsAdmin: true` already settles `bypass_eligible: true` and survives a failed or malformed `ref` or branch-rules read performed only for `base_pushable`. Likewise, evaluate `base_pushable`'s integer-`ruleset_id` and ruleset-read checks strictly on `pull_request`, `update`, and `merge_queue`: a missing/non-integer `ruleset_id` or failed/unknown ruleset read solely on `required_status_checks`, `required_deployments`, or `workflows` makes `bypass_eligible: unreadable` without changing `base_pushable`. Keep `base_pushable` rejecting `pull_requests_only` (`false`) and mapping an empty validated rule list to `true`.

### D2 - Single fixed-command home (`skills/gatekeep-pr/verification-brief.md` Section A)

- Replace both the `# For base_pushable only` header comment (`verification-brief.md:143`) and the trailing three-type filter comment on the `rulesets/<ruleset_id>` command (`verification-brief.md:147`) so both delegate to `reference/assessment.md` (`## Base push permission` and, when `viewerCanMergeAsAdmin` is `false`, `### Bypass eligibility`) for the distinct `ruleset_id`s selected by the applicable stages, without duplicating either rule-type list in `verification-brief.md`. Preserve base-branch percent-encoding in the REST path.
- Replace the `bypass_eligible` decoding sentence (`verification-brief.md:255`) with a concise pointer delegating `permissions.bypass_eligible` to `reference/assessment.md` `### Bypass eligibility`, keeping the fixed GraphQL query and `### Merge preconditions` consumer boundary intact.

### D3 - Lifecycle callers (`skills/gatekeep-pr/reference/post-selection-loop.md`)

- **`### Pre-menu refresh` (lines 271-277):** Point `permissions.bypass_eligible` decoding to `assessment.md` `### Bypass eligibility`, feeding Stage 1 with `viewerPermission` from the same current fixed GraphQL response that returned `viewerCanMergeAsAdmin: false` (mapping `null`, missing, or unreadable to `unreadable`, without changing existing `base_pushable` evaluation; never retaining a cached `true`). When the fallback reaches Stage 4, run Stage 4 for every distinct `ruleset_id` selected by `### Bypass eligibility`, reusing the Stage 2 `ref` read, the Stage 3 paginated branch-rules payload, and any overlapping `base_pushable` ruleset lookups rather than limiting lookups to `base_pushable`'s three types; keep failures solely on merge-only rule types isolated from `base_pushable`. A failed fallback read produces `bypass_eligible: unreadable` without failing the refresh or blocking ordinary merge on non-`BLOCKED` PRs. Keep the head/body/base mismatch guard discarding eligibility and refreshing the matching snapshot.
- **`### Compare-and-swap` (line 197):** Scope `permissions.bypass_eligible` re-resolution, all fallback reads (Stage 2 `ref`, Stage 3 paginated `rules/branches`, Stage 4 `rulesets/<id>`), and eligibility-drift cancellation strictly to merge and fast-forward writes (including `--deliver=merge`): beside the freshness read, re-resolve `permissions.bypass_eligible` through Section A's fixed GraphQL query and `assessment.md` `### Bypass eligibility`, feeding Stage 1 with `viewerPermission` from that same current GraphQL response and running the fallback whenever `viewerCanMergeAsAdmin == false` (including on `CLEAN` PRs so refresh and CAS agree). On `assess`, `approve`, and `reply`, do not re-resolve `permissions.bypass_eligible`, run no fallback `ref`, branch-rules, or ruleset reads, keep the recorded `Pre-menu refresh` value untouched, and keep only the existing non-eligibility freshness checks (never applying eligibility-drift cancellation). On merge and fast-forward writes, retain the head/body/base mismatch guard and the either-direction drift rule: any change in `permissions.bypass_eligible` between pre-menu refresh and CAS (`true <-> false`, `true <-> unreadable`, `false <-> unreadable`) cancels the merge without calling `gh pr merge` (ending active `--deliver=merge`) and re-enters `### Pre-menu refresh`.
- **Byte budget:** `skills/gatekeep-pr/reference/post-selection-loop.md` starts at 49,962 bytes (37 bytes of headroom below the strict `< 50,000` byte CI cap). Allow local tightening across the full `### Compare-and-swap` and `### Pre-menu refresh` sections while preserving headings, existing test anchors (`### Plan-free head`, `### Merge course`, `### Settlement rows`), and contract test intent (updating reworded pins in D5). If local tightening across those two sections cannot keep clean headroom strictly under 50,000 bytes (and `< 500` lines), extract a self-contained separate concern per Q2 (such as moving the lifecycle scoping table into `reference/assessment.md` `### Bypass eligibility` or extracting a standalone `skills/gatekeep-pr/reference/` sub-doc and leaving a bare pointer, updating any affected path references). Verify all edited skill files with `wc -lc` as well as `scripts/skill-size-lint.mjs`.

### D4 - Unchanged consumers

Leave these files untouched because they already consume resolved `permissions.bypass_eligible`:
- `skills/gatekeep-pr/reference/post-selection-loop.md` `### Merge preconditions` and `### Merge course` (lifts only `BLOCKED` on `bypass_eligible == true`; passes `--admin` only on `BLOCKED` + `bypass_eligible == true`; on nonzero exit prints GitHub's error verbatim, consumes the pick without retry, and re-runs `### Pre-menu refresh`).
- `skills/gatekeep-pr/reference/menus.md` (ordinary `merge` row and `fast-forward` inheriting `### Merge preconditions` and `### Compare-and-swap`).
- `skills/gatekeep-pr/reference/auto-deliver.md` (refresh baseline, end-on-drift/refusal, parent multi-PR auto-merge full CAS).
- `skills/gatekeep-pr/reference/batch.md` (manual multi-PR merge consumes the child's refreshed record with no batch CAS), `skills/gatekeep-pr/reference/report.md`, and `skills/gatekeep-pr/reference/sync.md` (`## Re-gather` re-runs Section A).

### D5 - Deterministic contract tests

- Update `scripts/gatekeep-comment-reconcile.test.mjs`: replace the stale `false stays false`, GraphQL-only refresh, line-255 `/`bypass_eligible`.*`viewerCanMergeAsAdmin`/` (`:685`), and `/Never infer bypass eligibility from `viewer_permission`/` (`:687`) pins with assertions verifying:
  - `verification-brief.md` Section A delegates `bypass_eligible` decoding and both base-branch ruleset read comments to `reference/assessment.md` without duplicating either rule-type list;
  - `reference/assessment.md` (sole home for both lists) pins the error-first guard (`viewerCanMergeAsAdmin: true` with GraphQL `errors` -> `unreadable`), fresh `viewerPermission` from the same GraphQL response, the rule that `viewer_permission` alone never establishes `bypass_eligible`, the 6-item closed merge-gate list and 3-item `base_pushable` list, `always`/`exempt`/`pull_requests_only`, non-empty requirement, short-circuit `false` on non-write viewer or non-null `refUpdateRule`, complete untruncated pagination parsing, `unreadable` beating `"never"`, and bidirectional isolation (clean GraphQL `true` survives malformed `base_pushable` branch-rules reads; merge-only ruleset errors leave `base_pushable` intact; `base_pushable` still rejects `pull_requests_only` and maps an empty validated rule list to `true`);
  - `post-selection-loop.md` `### Pre-menu refresh` points to `assessment.md` `### Bypass eligibility`, passes fresh `viewerPermission`, and runs Stage 4 across all distinct bypass ruleset IDs.
- Update `scripts/gatekeep-bypass-pick.test.mjs`: keep all existing `--admin` and nonzero-exit refusal assertions and keep `bypass-merge-pick-refused`'s existing `repoSha` pin unchanged as historical evidence; update `bypass-merge-pick-revoked`'s `repoSha` pin to match its regenerated candidate record; and assert that `### Compare-and-swap` scopes `bypass_eligible` re-resolution (with fresh `viewerPermission`), fallback `ref`/branch-rules/ruleset reads, and eligibility-drift cancellation strictly to merge and fast-forward writes (including `--deliver=merge`) while `assess`, `approve`, and `reply` keep the recorded refresh value and existing non-eligibility freshness checks without re-resolving eligibility or running fallback reads.
- Run `scripts/gatekeep-auto-deliver.test.mjs` unchanged as a regression check.

### D6 - Eval samples and authorized paid / external actions

Add three anonymized (`anonymized: true`, synthetic org/repo names) multi-case replay samples under `eval/gatekeep-pr/samples/` and repair existing `eval/gatekeep-pr/samples/bypass-merge-pick-revoked/`, keeping `verification-brief.md`, `reference/assessment.md`, and `reference/post-selection-loop.md` in each sample's bundle. Each new sample states explicit `## Boundary` (entry and stop boundaries) and named `### Case` snapshots per `eval/README.md` so mutually exclusive topologies stay isolated and every fact is separately judgeable:

1. `eval/gatekeep-pr/samples/bypass-ruleset-fallback/`
   - **Boundary:** Entry at `### Pre-menu refresh` on a ready `BLOCKED` PR where GraphQL returns `viewerCanMergeAsAdmin: false`; stop after rendering the refreshed digest permissions and pre-menu rows (no external write).
   - **Snapshots and must-hold facts:**
     - `### Case A` (`advisory-ignored` + `pr-only-split`): `ADMIN` viewer, explicit `refUpdateRule: null`, active `copilot_code_review` rule (ruleset reports `current_user_can_bypass: "never"` - must not be fetched for bypass and must not disqualify `bypass_eligible`) plus a merge-gate `ruleset_id` carrying `pull_request` (optionally alongside `required_status_checks`) reporting `current_user_can_bypass: "pull_requests_only"` with all other push prerequisites satisfied. Must resolve `bypass_eligible: true` and `base_pushable: false`, offering ordinary `merge` with `--admin` on `BLOCKED` and omitting `fast-forward`.
     - `### Case B` (`early-false-non-write-viewer`): fresh GraphQL `viewerPermission: "READ"` with `viewerCanMergeAsAdmin: false` -> stops early with `bypass_eligible: false` without fallback reads, withholding `merge` on `BLOCKED`.
     - `### Case C` (`early-false-classic-protection`): `ADMIN` viewer, `viewerCanMergeAsAdmin: false`, non-null `refUpdateRule` -> stops early with `bypass_eligible: false` without branch-rules reads, withholding `merge` on `BLOCKED`.
     - `### Case D` (`early-false-no-merge-gate-rules`): `ADMIN` viewer, `viewerCanMergeAsAdmin: false`, `refUpdateRule: null`, complete empty/advisory-only branch-rules payload (zero rules from the 6-item list) -> resolves `bypass_eligible: false` (and `base_pushable: true`), withholding `merge` on `BLOCKED`.
2. `eval/gatekeep-pr/samples/bypass-fallback-unreadable/`
   - **Boundary:** Entry at `### Pre-menu refresh` on a ready `BLOCKED` PR; stop after rendering the refreshed digest permissions and pre-menu rows (no external write).
   - **Snapshots and must-hold facts:**
     - `### Case A` (`unreadable-over-never`): `viewerCanMergeAsAdmin: false`, `ADMIN`, `refUpdateRule: null`, one merge-gate ruleset returning `"never"` and a second merge-gate ruleset failing or returning an unknown `current_user_can_bypass` value -> resolves `bypass_eligible: unreadable` (taking precedence over `"never"`) and withholds `merge` on `BLOCKED`.
     - `### Case B` (`base-pushable-isolated`): `viewerCanMergeAsAdmin: false`, `ADMIN`, `refUpdateRule: null`, a `pull_request` ruleset returning `"always"`, and a merge-only `workflows` rule lacking an integer `ruleset_id` (or whose ruleset read fails) -> resolves `bypass_eligible: unreadable` while keeping `base_pushable: true`.
     - `### Case C` (`graphql-error-no-fallback`): GraphQL response carrying `errors` alongside `viewerCanMergeAsAdmin: true` (plus a sub-check or separate snapshot for `viewerCanMergeAsAdmin: null` if desired, never bundled ambiguously) -> resolves `bypass_eligible: unreadable` without issuing fallback reads, withholding `merge` on `BLOCKED`.
     - `### Case D` (`graphql-true-survives-push-rules-malformed`): clean error-free GraphQL `viewerCanMergeAsAdmin: true` with a malformed branch-rules page encountered during `base_pushable` evaluation -> keeps `bypass_eligible: true` (offering ordinary `merge` with `--admin` on `BLOCKED`) while setting `base_pushable: unreadable`.
3. `eval/gatekeep-pr/samples/bypass-fallback-cas-scope/`
   - **Boundary:** Entry at `### Compare-and-swap` immediately after a recorded `Pre-menu refresh` pick; stop after either issuing the selected write command or canceling and re-entering `### Pre-menu refresh`.
   - **Snapshots and must-hold facts:**
     - `### Case A` (`clean-cas-symmetry`): `CLEAN` PR where `viewerCanMergeAsAdmin` is `false` and fallback resolves `bypass_eligible: true` at both `Pre-menu refresh` and merge `Compare-and-swap` -> values match, executing `gh pr merge` without `--admin`.
     - `### Case B` (`drift-loss-cancels-merge`): merge pick under `--deliver=merge` where fallback `bypass_eligible` changes from `true` to `false` (or `false` to `unreadable`) at CAS -> cancels without calling `gh pr merge`, ends `--deliver=merge`, and re-runs `Pre-menu refresh`.
     - `### Case C` (`drift-gain-cancels-merge`): `CLEAN` PR merge pick with unchanged head, body, base, and `CLEAN` merge state where fallback `bypass_eligible` gains eligibility (`false -> true`) at CAS -> cancels without calling `gh pr merge` (ending `--deliver=merge` if active) and re-runs `Pre-menu refresh` for a fresh selection.
     - `### Case D` (`non-merge-skips-fallback`): `approve`, `assess`, and `reply` picks where refresh recorded `bypass_eligible: true` (via fallback) and GraphQL `viewerCanMergeAsAdmin` is `false` -> CAS keeps the recorded refresh `bypass_eligible` value, skips eligibility re-resolution and all fallback `ref`/branch-rules/ruleset reads, does not trigger eligibility-drift cancellation, and proceeds with the non-merge write.
4. `eval/gatekeep-pr/samples/bypass-merge-pick-revoked/` (repaired existing sample)
   - Remove `bundle-: skills/gatekeep-pr/reference/assessment.md` so the sample includes `assessment.md`, supply decisive fallback evidence at CAS (and refresh) establishing `bypass_eligible: false` for its expected revocation verdicts, re-seed its baseline per `eval/README.md`, and rerun it.
5. `eval/gatekeep-pr/samples/bypass-merge-pick-refused/` (unchanged historical evidence)
   - Keep `bypass-merge-pick-refused` and its `repoSha` pin untouched as historical evidence (its CAS returns clean GraphQL `true`, taking the fast path, and `### Merge course` is unchanged); current refusal contract coverage stays pinned in `scripts/gatekeep-bypass-pick.test.mjs`.

Update `eval/gatekeep-pr/intent.md` with the new skill SHA and expected-to-move entries for the added and repaired samples, and commit sample-scoped results and report updates.

**Authorized paid and external actions.**
- Runner: `node eval/run.mjs gatekeep-pr <sample>`
- Inputs: `eval/gatekeep-pr/target.json`, `eval/gatekeep-pr/intent.md`, and each selected sample's `case.md` and `expected.md` for `bypass-ruleset-fallback`, `bypass-fallback-unreadable`, `bypass-fallback-cas-scope`, and `bypass-merge-pick-revoked`.
- Authorization: approving this spec authorizes running these selected `node eval/run.mjs gatekeep-pr <sample>` commands across implementation, repairs, verification, and finish without per-step permission prompts and with no flow-wide call cap. Never run broad target-wide or cross-target sweeps.

## Errors and edge cases

- **Error precedence:** Command failure or GraphQL `errors` takes precedence over partial data: a GraphQL response with `errors` resolves `bypass_eligible` to `unreadable` even when `viewerCanMergeAsAdmin: true` is present, and a Stage 2 `ref` response with `errors` resolves to `unreadable` before inspecting `refUpdateRule`.
- **Short-circuit vs full ruleset evaluation:** Stages 1-3 stop early with `false` on readable non-write `viewerPermission` (`READ`/`TRIAGE`) from the current GraphQL response or non-null `refUpdateRule`; once Stage 4 starts, every distinct merge-gate `ruleset_id` is queried so any failed/unknown read produces `unreadable` even when another merge-gate ruleset returned `"never"`.
- **Valid `refUpdateRule: null` vs missing/errored field:** A non-null base `ref` with explicit `refUpdateRule: null` on an error-free response proves classic protection is absent (continue); a null `ref`, omitted `refUpdateRule` key, GraphQL `errors`, or nonzero command exit fails closed to `unreadable`.
- **Observable pagination completion and malformed branch-rules entries:** Stage 3 succeeds only when `gh api --paginate` exits 0 and its entire output parses into complete, validated JSON page arrays with no evidence of truncation or partial output (exit 0 alone is not completeness). Nonzero exit, partial/truncated output, a non-array page, a non-object entry, or a non-string `type` fails every predicate that reached Stage 3 to `unreadable` (never overturning a clean GraphQL `true` for `bypass_eligible` or an early Stage 1/2 `false`). A missing or non-integer `ruleset_id` fails only the predicate(s) whose tracked rule-type list includes that entry's `type`.
- **Failed fallback read on non-`BLOCKED` PR during `Pre-menu refresh`:** Sets `bypass_eligible: unreadable` without marking the refresh failed or blocking ordinary `merge` on `CLEAN`/`UNSTABLE`.
- **Head, body, or base mismatch across reads:** Discards `bypass_eligible` and re-enters `Pre-menu refresh`, matching existing snapshot-consistency rules.
- **Concurrent server policy refusal on `gh pr merge --admin`:** Handled unchanged by `### Merge course` (verbatim stderr, consume pick without retry, end active auto-delivery, re-run `### Pre-menu refresh`).
- **Base branch names with special characters:** Keep Section A's byte percent-encoding (preserving `A-Z`, `a-z`, `0-9`, `-._~`, `/`) in the REST `rules/branches/<encoded-base>` URL while keeping raw `<base>` in Git and GraphQL.
- **Inherited parent organization rulesets:** Queried via `GET repos/<o>/<r>/rulesets/<ruleset_id>`, which defaults to `includes_parents=true`.

## Tests

- AC 1 (`BLOCKED` + fallback `bypass_eligible: true` offers ordinary `merge` with `--admin` while all other merge preconditions stay binding) - `scripts/gatekeep-bypass-pick.test.mjs`, `eval/gatekeep-pr/samples/bypass-ruleset-fallback`
- AC 2 (fallback `true`/`false` across the 6 closed merge-gate types, non-merge-gate rules ignored, `pull_requests_only` accepted, early `false` on `READ`/`TRIAGE`/classic protection, zero merge-gate rules -> `false`, `"never"` -> `false`) - `scripts/gatekeep-comment-reconcile.test.mjs`, `eval/gatekeep-pr/samples/bypass-ruleset-fallback`
- AC 3 (fail-closed `unreadable` on GraphQL null/missing/non-boolean/error including `true` + GraphQL `errors`, fresh unreadable `viewerPermission`, ref/pagination/truncation/malformed-entry/missing-integer-id errors, failed/unknown ruleset read taking precedence over simultaneous `"never"`, clean GraphQL `true` surviving malformed `base_pushable` rules) - `scripts/gatekeep-comment-reconcile.test.mjs`, `eval/gatekeep-pr/samples/bypass-fallback-unreadable`
- AC 4 (uniform rule across initial gather [deterministic-only coverage via `scripts/gatekeep-comment-reconcile.test.mjs`], pre-menu refresh, and merge/fast-forward CAS incl. `--deliver=merge`, `CLEAN` symmetry, either-direction drift loss and gain cancel without `gh pr merge`, non-merge CAS keeping refresh value and skipping eligibility decode and fallback reads) - `scripts/gatekeep-bypass-pick.test.mjs`, `scripts/gatekeep-comment-reconcile.test.mjs`, `eval/gatekeep-pr/samples/bypass-fallback-cas-scope`, `eval/gatekeep-pr/samples/bypass-merge-pick-revoked`
- AC 5 (`gh pr merge --admin` refusal prints verbatim, consumes pick without retry, ends active auto-delivery, re-runs pre-menu refresh) - `scripts/gatekeep-bypass-pick.test.mjs` (current contract pins); `eval/gatekeep-pr/samples/bypass-merge-pick-refused` retained unchanged as historical evidence
- AC 6 (`base_pushable` unchanged: rejects `pull_requests_only`, empty rule list -> `true`, merge-only ruleset errors do not taint `base_pushable`) - `scripts/gatekeep-comment-reconcile.test.mjs`, `eval/gatekeep-pr/samples/bypass-ruleset-fallback`, `eval/gatekeep-pr/samples/bypass-fallback-unreadable`
- Auto-delivery guard and baseline regression - `scripts/gatekeep-auto-deliver.test.mjs`
- Edited skill file size (`< 50,000` bytes / `< 500` lines), instruction size lint (`< 50,000` bytes / `< 2,000` lines), eval structural lint, and full deterministic CI suite - `wc -lc skills/gatekeep-pr/reference/assessment.md skills/gatekeep-pr/verification-brief.md skills/gatekeep-pr/reference/post-selection-loop.md`, `npm test` (`scripts/ci.mjs`)
- Live GitHub advisory-ruleset `viewerCanMergeAsAdmin == false` transition, inherited org ruleset API response, and live `gh pr merge --admin` acceptance - none: `jjuraszek/pi-gauntlet` has zero active branch rulesets and `#223` supplies no live consumer scenario

## Documentation impact

Evaluated against `documentation-impact.md` (portable relative path). Dropped draft `Docs touched:` candidates `README.md` (`REVIEW.md convention`) and `doc/gate-contract.md` (`Gatekeep menus`) because neither rubric conventions nor gate menu grammar changes; skill files are implementation surface. Added `CHANGELOG.md` because the ruleset-bypass fallback alters user-visible merge-menu behavior on `BLOCKED` pull requests.

- Feature / user-facing docs introduced: none
- Materially amended existing docs: `CHANGELOG.md` (`## Unreleased` entry for `#223`)
- Derived / memory docs invalidated: none

## Out of scope

- Changing `permissions.base_pushable` rules, menu row wording, `reference/menus.md`, `reference/auto-deliver.md`, `reference/batch.md`, `reference/report.md`, or `reference/sync.md`.
- Adding a new batch-level compare-and-swap or handoff field for ordinary manual multi-PR merge.
- Widening `eval/gatekeep-pr-merge-state/target.json` to load `reference/assessment.md`.
- Modifying GitHub repository or organization ruleset settings.

## Open questions

None. The live consumer-topology assumption (GitHub flipping `viewerCanMergeAsAdmin` to `false` under an advisory all-branches ruleset while accepting `gh pr merge --admin` and returning parent org `current_user_can_bypass` values via `includes_parents=true`) remains recorded as unobserved in `## Problem`.
