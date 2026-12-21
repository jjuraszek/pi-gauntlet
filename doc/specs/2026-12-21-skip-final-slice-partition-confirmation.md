# Skip Final-Slice Partition Confirmation

**Goal:** Ask for slice-partition confirmation in gauntlet brainstorming only when the current PR leaves at least one acceptance row or partial share deferred to a later same-ticket PR, skipping confirmation on final slices backed by verified prior delivery on the repo's resolved target base branch.
**Amend-grant:** every later spec amendment in this flow (corrected facts, paths, verification lines, and scope, acceptance-criteria, or public-contract edits alike) applies without asking; only a redraw (changed problem statement, component added, removed, or re-bounded) still stops for you, and the grant never stands in for a spec approval.
**Engine:** loop
**Predecessor:** doc/specs/2026-12-16-gh-232-partial-multi-pr-ticket-delivery.md, AC 1 and AC 3 partition confirmation, normal council provenance and corresponding replays
**Ticket:** none

## Problem

Brainstorming currently triggers the A/B/C slice-partition confirmation whenever either the prompt or ticket `## Idea` states a same-ticket PR sequence, or gather finds any prior PR or sibling spec tied to a delivery slice (`skills/gauntlet/brainstorm/ticket-acceptance.md`, `skills/gauntlet/SKILL.md`). On a final slice - where earlier PRs already landed on the repository's default/target base branch and this PR covers every remaining acceptance criterion with zero outgoing deferrals - brainstorming still asks the user to confirm a split and even offers `C) implement all rows in one PR` after prior PRs have already merged.

Primary-code checks during brainstorming established these facts:
- Held: Plain single-PR tickets with no explicit sequence and no prior slice already skip partition confirmation (`skills/gauntlet/brainstorm/ticket-acceptance.md`); the review gate's `Scope cuts:` line already separates outgoing deferrals (`deferred:` and `in-scope (partial): ...; deferred:`) from prior delivery (`delivered:` and `in-scope (partial): ...; delivered:`) (`skills/gauntlet/brainstorm/spec-finalization.md`); `gatekeep-pr` already verifies prior-delivery ancestry on the assessed base branch downstream (`skills/gatekeep-pr/reference/assessment.md`, `skills/gatekeep-pr/scripts/prior_delivery.py`).
- Corrected: Skipping only the confirmation question would make the spec council block final-slice specs, because `agents/spec-council-member.md` currently flags `delivered:` and `in-scope (partial):` as `[blocker] scope` unless `Human input` contains a confirmed partition Q&A or answered cut question, and `agents/spec-council-applier.md` protects them under the "confirmed" label. Council transport (`skills/gauntlet/brainstorm/council.md`) currently sends ticket body/comments only to `spec-council-applier` and sends no verified prior-delivery block to `spec-council-member`, `spec-council-synthesizer`, or `spec-council-applier`.
- Corrected: Gather (`skills/gauntlet/brainstorm/gatherer.md`) currently checks only whether an earlier PR is merged (`gh pr list --state all`) without checking ancestry on the repository's resolved target base branch or inspecting carried specs on other PRs; repositories also do not always name their default branch `main`.
- Corrected: Brainstorming (`skills/gauntlet/brainstorm/` and `agents/spec-council-*.md`) has no Python or `uv` runtime dependency and introduces none, whereas `skills/gatekeep-pr/scripts/prior_delivery.py` requires `uv` and Python 3.14+; brainstorming therefore verifies base ancestry with direct `git`/`gh` commands matching `skills/gauntlet/pr-head.md` and `skills/gauntlet/brainstorm/spec-pr.md`.
- Not checked: Live earlier PRs against a real target base branch (design-only request with no bound ticket) and live model-eval runs (deferred to implementation/verification via `node eval/run.mjs`).
- Framing: kept - gate partition confirmation on whether this PR still leaves work deferred to a later same-ticket PR, verify prior-PR base ancestry and carried specs during gather, and forward that verified evidence to the spec council outside `Human input`.
- Builds on / amends: `doc/specs/2026-12-16-gh-232-partial-multi-pr-ticket-delivery.md` - preserves per-row ownership, evidence, and one-trailer partial-share grammar while narrowing partition confirmation to outgoing deferrals and extending normal council provenance for verified prior delivery.

## Acceptance criteria

Drafted from the design, no ticket rows:

- [ ] `skills/gauntlet/brainstorm/gatherer.md` instructs the parent to pass `<worktree>` and repo-scoped target-base inputs to context-builder, resolves each prior PR repository's target base branch dynamically via a repository-scoped table (owning leg's explicit intended target such as a same-repo PR subject's `baseRefName`, else `gh repo view <owner/name> --json defaultBranchRef -q .defaultBranchRef.name`, allowing local `origin/HEAD` only as a home default-name fallback and never as foreign metadata or live tip proof) without hardcoding `main`, verifies every merged PR's `mergeCommit.oid` against the owning repository's live target base tip (`git -C <worktree> merge-base --is-ancestor <oid> <fresh-base-tip>` only when objects exist locally and history is not shallow, otherwise `gh api repos/<owner/name>/compare/<percent-encoded-base>...<oid>` requiring `ahead_by == 0` and `behind` or `identical`), and marks each PR `verified on <base>`, `not on <base> (<reason>)`, or `unverified on <base> (<reason>)`.
  in-scope
- [ ] `skills/gauntlet/brainstorm/gatherer.md` instructs the parent to pass repo-scoped resolved `<specDirs>` (session `flowGuards.specDirs` for home; the foreign repo's `.pi/settings.json` read by file with `doc/specs`, `docs/specs` defaults for other repos) to context-builder, lists carried spec files (`gh pr view <N> -R <owner/name> --json files` filtered by that repository's spec dirs) for both merged and open prior PRs, reads merged carried specs at `mergeCommit.oid` and open ones at `headRefOid` (`git -C <worktree> show <oid>:<path>` locally or `gh api -H 'Accept: application/vnd.github.raw+json' repos/<owner/name>/contents/<path>?ref=<oid>` remotely, recording missing or unreadable specs), checks concrete landed diff or target-base code evidence alongside readable carried-spec coverage for any credited row or share, and records each PR's ref-bound dispositions and landed evidence under `## External context`.
  in-scope
- [ ] `skills/gauntlet/brainstorm/ticket-acceptance.md`, `skills/gauntlet/legs.md`, and `skills/gauntlet/SKILL.md` derive all candidate dispositions before applying the gate - crediting `delivered:` / `; delivered:` only from `verified on <base>` owning-leg evidence with concrete landed row/share coverage, defaulting remaining rows claimed by an open same-ticket sibling PR to `deferred: #<N>` unless the invocation takes them over, keeping unproven work `in-scope` unless a real later destination is identified, and treating verified whole and partial credits as settled before the multi-leg `in-scope` default runs - then ask the A/B/C slice-partition confirmation only when at least one row receives whole-row `deferred:` or `in-scope (partial): <share>; deferred: <ref>`, and skip confirmation when zero outgoing deferrals remain while summarizing landed work in the grouped `Held:` sentence under `## What I checked`, stating remaining scope in `## The change` within the existing word cap, and recording exact refs and row/share mappings in the draft and spec `## Problem`.
  in-scope
- [ ] `skills/gauntlet/brainstorm/council.md` and `skills/gauntlet/brainstorm/spec-finalization.md` forward the gather draft's verified prior-delivery block (or the recorded gather verification from `## Problem` when the gather draft is absent, else `none`, never treating an unsupported disposition line as a verification record) as a separate `Verified prior delivery:` block to `spec-council-member`, `spec-council-synthesizer`, and `spec-council-applier`, while preserving existing verbatim `Human input` transport (including retained PR-subject inputs and human scope answers) and `spec-council-applier`'s existing ticket-context block unchanged.
  in-scope
- [ ] `agents/spec-council-member.md` accepts `delivered: <ref>` and `in-scope (partial): <remaining share>; delivered: <prior ref>` (with or without a partition Q&A in `Human input`) only when the forwarded `Verified prior delivery:` block proves on-base ancestry on the owning leg's target base and exact row/share delivery, blocks missing, `none`, open, off-base, or unsupported credits as `[blocker] scope` even when cited in a partition Q&A, continues requiring exact-row human confirmation in `Human input` for `deferred:`, `; deferred:`, and `deviates:`, keeps malformed-ref blockers and `Mode: amendment-review` escalation unchanged, and leaves frontmatter byte-identical.
  in-scope
- [ ] `agents/spec-council-applier.md` preserves exact whole `delivered:` and partial `in-scope (partial): ...; delivered:` dispositions supported by the forwarded `Verified prior delivery:` block alongside confirmed dispositions without replacing them with plain `in-scope`, and leaves frontmatter byte-identical.
  in-scope
- [ ] `README.md` (`What a run looks like`, step 1) and `doc/gate-contract.md` (`brainstorm/cut-question`) state that slice-partition confirmation runs only when outgoing deferrals remain and skips final slices backed by verified on-base prior delivery.
  in-scope
- [ ] `scripts/brainstorming-contract.test.mjs` asserts the outgoing-deferral confirmation gate, deterministic open-sibling deferral, multi-leg settled-credit rule, repository-bound live target-base resolution and ancestry verification, merged/open prior-PR raw carried-spec and landed-diff/code inspection, absence of `uv run`/`prior_delivery.py` in the changed gather instructions, `Verified prior delivery:` council transport to member/synthesizer/applier (with `## Problem` rerun fallback), and member/applier clauses; and `eval/gauntlet/`, `eval/council/`, `eval/spec-council-member/`, and `eval/spec-council-applier/` carry updated `intent.md` files, updated regression fixtures (`followup-gathered-slice`, `upfront-slice-confirmed`), and the `final-slice-no-confirmation`, `final-slice-verified-transport`, `final-slice-verified-delivery`, and `preserve-verified-no-qa` samples.
  in-scope
- [ ] The eight modified instruction files (`skills/gauntlet/SKILL.md`, `skills/gauntlet/brainstorm/ticket-acceptance.md`, `skills/gauntlet/legs.md`, `skills/gauntlet/brainstorm/gatherer.md`, `skills/gauntlet/brainstorm/council.md`, `skills/gauntlet/brainstorm/spec-finalization.md`, `agents/spec-council-member.md`, `agents/spec-council-applier.md`) each stay under 500 lines and 50,000 bytes, use imperative voice with at most two branches per added rule, and introduce no new Python or `uv` runtime dependency in the changed brainstorming/council path.
  in-scope

## Legs

### Leg: jjuraszek/pi-gauntlet
branch: skip-final-slice-partition-confirmation
contract:
- create: git worktree add <home> -b <branch>
- home: .worktrees/<name>
- spec-dir: doc/specs
- plan-dir: doc/plans
- verification: npm test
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
scope: AC 1, AC 2, AC 3, AC 4, AC 5, AC 6, AC 7, AC 8, AC 9
design: Owns all skill, persona, documentation, contract test, replay pin, and eval updates in `skills/gauntlet/`, `agents/`, `README.md`, `doc/gate-contract.md`, `scripts/brainstorming-contract.test.mjs`, `scripts/replay-facts.mjs`, and `eval/{gauntlet,council,spec-council-member,spec-council-applier}/`.

## Design

### Moving parts

- Remove: unconditional partition confirmation on final slices (`skills/gauntlet/SKILL.md`, `skills/gauntlet/brainstorm/ticket-acceptance.md`); requirement that `delivered:` and `in-scope (partial): ...; delivered:` appear in a confirmed partition Q&A in `Human input` instead of gather-verified proof (`agents/spec-council-member.md`, `agents/spec-council-applier.md`).
- Add: parent-supplied worktree/base/spec-dir inputs, repository-bound live target-base resolution and ancestry verification, and merged/open prior-PR raw carried-spec plus landed-diff/code inspection (`skills/gauntlet/brainstorm/gatherer.md`); outgoing-deferral confirmation gate, deterministic open-sibling deferral, multi-leg settled-credit protection, and opening-message/Problem disclosure (`skills/gauntlet/brainstorm/ticket-acceptance.md`, `skills/gauntlet/legs.md`, `skills/gauntlet/SKILL.md`); separate `Verified prior delivery:` transport to council members, chair, and applier with `## Problem` rerun fallback (`skills/gauntlet/brainstorm/council.md`, `skills/gauntlet/brainstorm/spec-finalization.md`); verified-on-base acceptance and preservation clauses (`agents/spec-council-member.md`, `agents/spec-council-applier.md`); updated workflow/gate docs (`README.md` `What a run looks like` step 1, `doc/gate-contract.md`); deterministic assertions (`scripts/brainstorming-contract.test.mjs`); refreshed archived replay pins for the 12 unaffected samples whose `skillSha`/`intentSha` changed (`scripts/replay-facts.mjs`); updated regression fixtures (`followup-gathered-slice`, `upfront-slice-confirmed`) plus new eval samples and updated intents (`eval/gauntlet/samples/final-slice-no-confirmation/`, `eval/council/samples/final-slice-verified-transport/`, `eval/spec-council-member/samples/final-slice-verified-delivery/`, `eval/spec-council-applier/samples/preserve-verified-no-qa/`, and `intent.md` under each of those four targets).

### 1. Gather prior PRs, live base-branch ancestry, carried specs, and landed evidence (`skills/gauntlet/brainstorm/gatherer.md`)

Have the brainstorming parent resolve and pass `<worktree>`, repo-scoped target-base inputs (each owning leg's explicit intended target, including a same-repo PR subject's `baseRefName`, when present), and repo-scoped `<specDirs>` into `context-builder`'s task in `skills/gauntlet/brainstorm/gatherer.md`. Resolve `specDirs` via session `gauntlet_setting({ key: "flowGuards" })` for the home repo and via the existing foreign-repo settings-file convention (that repo's `.pi/settings.json` read by file, defaulting to `doc/specs`, `docs/specs`) for other repos.

In context-builder's bound-ticket prior-PR instruction block (imperative voice, two branches max):
1. List earlier open and merged PRs for the bound ticket via `gh pr list --state all --search "<ref>"` or tracker-linked PRs, fetching `number`, `state`, `baseRefName`, `headRefName`, `headRefOid`, `mergeCommit`, `title`, and `body`.
2. Resolve each prior PR repository's target base branch dynamically from its owning repository - never hardcode `main`:

| Prior PR repository | Target base branch |
|---|---|
| Owning leg with an explicit intended target (same-repo PR subject `baseRefName` or named leg target) | That leg's explicit intended target |
| Owning leg without an explicit target | `gh repo view <owner/name> --json defaultBranchRef -q .defaultBranchRef.name` (home repo only may fall back to `git -C <worktree> symbolic-ref --short refs/remotes/origin/HEAD` with leading `origin/` stripped when API lookup is unavailable; never use local `origin/HEAD` as foreign metadata or live tip proof) |

3. For each `MERGED` PR with a 40-character `mergeCommit.oid`, verify ancestry against the owning repository's live target base tip (never trust an unfetched local tracking ref `origin/<base>`): resolve the live remote tip SHA for `<base>` (or fetch `origin <base>` for the home repo) and test `git -C <worktree> merge-base --is-ancestor <oid> <fresh-base-tip>` locally only when both objects exist locally and `git -C <worktree> rev-parse --is-shallow-repository` is `false`; otherwise use `gh api repos/<owner/name>/compare/<percent-encoded-base>...<oid>` (percent-encoding `<base>` so slash branches such as `release/1.2` resolve) requiring `.ahead_by == 0` and `.status` equal to `behind` or `identical`. Distinguish conclusively off-base or non-merged PRs (`not on <base> (<state or reason>)`) from unavailable proof (`unverified on <base> (<reason>)`); neither earns credit. Record verified PRs as `verified on <base>` with PR ref, owning repo, `mergeCommit.oid`, and resolved `<base>`.
4. For every prior PR (both merged and open), list carried spec paths with `gh pr view <N> -R <owner/name> --json files` filtered by that repository's resolved `<specDirs>`. Read merged carried specs at `mergeCommit.oid` and open carried specs at `headRefOid`, using `git -C <worktree> show <oid>:<path>` for local commits or `gh api -H 'Accept: application/vnd.github.raw+json' repos/<owner/name>/contents/<path>?ref=<oid>` for remote reads so raw markdown is returned. Record `no carried spec` or `carried spec unreadable (<reason>)` when absent or unreadable.
5. Because a merged spec-only PR, a banner edit to an older spec, or an inherited `delivered:` trailer does not prove that the cited PR delivered implementation work, verify concrete landed diff (`gh pr view <N> -R <owner/name> --json files` / merge-commit diff at `mergeCommit.oid`) or target-base code evidence alongside readable carried-spec coverage for each exact row or prior share claimed as delivered. Record the per-row claimed, delivered, partial, and deferred coverage together with the ref-bound landed evidence under `## External context`. Credit each acceptance row only from prior PRs verified on that row's owning leg's target base; treat evidence from an unrelated repository as context only.
6. On lookup or verification failure, record `prior PRs not fetched (<reason>)` or `unverified on <base> (<reason>)` and continue without stopping.

### 2. Outgoing-deferral confirmation gate (`skills/gauntlet/brainstorm/ticket-acceptance.md`, `skills/gauntlet/legs.md`, `skills/gauntlet/SKILL.md`)

Keep detection separate from asking: derive all candidate dispositions first from the ticket, prompt, and gathered prior-PR evidence, then apply one binary confirmation rule:
- **Derive candidate dispositions first:**
  1. Propose `delivered: <ref>` or `in-scope (partial): <remaining share>; delivered: <prior ref>` only when gather marks `<ref>` `verified on <base>` on the row's owning leg's target base with readable carried-spec coverage and concrete landed diff or base-code evidence for that exact row or prior share.
  2. Default any remaining row or share claimed by an open same-ticket sibling PR's carried spec or diff to proposed `deferred: #<N>` (or `in-scope (partial): <share>; deferred: #<N>`) unless the user's invocation explicitly takes over or supersedes that PR's work.
  3. Keep all other unproven, off-base, or uncredited work `in-scope` unless a real later destination is identified (a merged off-base PR alone is not a later delivery destination; unverified work never earns credit even via Q&A).
  4. Treat verified whole and partial prior-delivery credits as settled before the multi-leg `in-scope` default runs (`skills/gauntlet/brainstorm/ticket-acceptance.md` and `skills/gauntlet/legs.md`), keeping that default for remaining work.
- **Confirm (ask the existing A/B/C partition question once):** only when at least one acceptance row receives whole-row `deferred:` or `in-scope (partial): <share>; deferred: <ref>` (a first split or middle split leaving work for a later same-ticket PR).
- **Skip confirmation (do not ask A/B/C):** when zero rows receive `deferred:` or `; deferred:` - every row is `in-scope`, a verified `delivered: <ref>` or `in-scope (partial): <remaining share>; delivered: <prior ref>`, or nonmember `elsewhere: <repo>`. Summarize landed prior work in plain words inside the single grouped `Held:` sentence under `## What I checked` and state the remaining scope in `## The change`, staying within `opening-message.md`'s existing word cap (keeping row lists and raw refs out of `## The change`), and record the exact refs, base verification, and row/share mappings in the draft and spec `## Problem`.

Update `skills/gauntlet/SKILL.md` `### 2. Scope check` in one minimal sentence: confirm a slice partition once under [Ticket Handling](#ticket-handling) when the slice leaves rows or partial shares deferred to a later same-ticket PR (removing the requirement to confirm a ticket-recorded sequence when no outgoing deferral remains). Preserve ordinary Cut questions for drops or changes without a later same-ticket destination, verbatim row text, one-trailer partial-share grammar, and Design extraction rules.

### 3. Council prior-delivery transport and adjudication (`council.md`, `spec-finalization.md`, `spec-council-member.md`, `spec-council-applier.md`)

- **`skills/gauntlet/brainstorm/council.md` and `skills/gauntlet/brainstorm/spec-finalization.md`:** Add one separate `Verified prior delivery:` block to the `spec-council-member`, `spec-council-synthesizer`, and `spec-council-applier` dispatch tasks carrying the gather draft's verified prior-PR ancestry, carried-spec, and landed-evidence block from `## External context`. When the gather draft is absent (redraw or spec-only PR route), forward the recorded gather verification from the spec's `## Problem`; pass `none` when no recorded gather verification exists, and never treat a bare `delivered:` disposition line as a verification record. Preserve the complete existing verbatim `Human input (verbatim; off-limits for over-spec)` transport unchanged (including retained PR-subject title/body text and all answered human scope questions) and keep `spec-council-applier`'s existing `External context fetched during brainstorming:` (ticket reference + body/comments) block unchanged.
- **`agents/spec-council-member.md`:** In Axis 2's disposition check, split cleanly into two rules:
  1. `deferred:`, `deviates:`, and `in-scope (partial): <share>; deferred: <ref>` require that exact change for that row in a confirmed partition Q&A or answered cut question inside `Human input` (a prompt sentence never counts).
  2. `delivered: <ref>` and `in-scope (partial): <remaining share>; delivered: <prior ref>` pass only when the forwarded `Verified prior delivery:` block proves `<ref>` is merged onto the owning leg's resolved target base branch and delivered that exact row or prior share, with or without a partition Q&A in `Human input`; otherwise flag `[blocker] scope` (including when the block is `none`, omits the ref, marks it open/off-base/unverified, or lacks landed coverage, even if a partition Q&A cites it). Do not allow an ad-hoc member codebase/git probe to override absent or negative gather verification.
  Keep malformed-ref blockers and `Mode: amendment-review` (escalating post-approval additions of `delivered:` or narrowing to `in-scope (partial):` without a quoted user answer) unchanged. Leave frontmatter byte-identical.
- **`agents/spec-council-applier.md`:** Update the single sentence in `## Acceptance criteria and Integration` to preserve exact whole `delivered:` and partial `in-scope (partial): ...; delivered:` dispositions supported by the forwarded `Verified prior delivery:` block alongside confirmed dispositions, never replacing supported credits with plain `in-scope` (and never preserving unsupported credits). Leave frontmatter byte-identical.

### 4. Skill-authoring and size constraints

Apply `skills/forge-skill/SKILL.md` to every edit across the eight modified instruction files: imperative voice, at most two branches per added rule (tables for multi-branch lookup), minimal diff touching only owning sentences, no history clauses, ASCII punctuation, compact `|---|` tables, and no new Python or `uv` runtime dependency in the changed brainstorming/council path (contract test verifies changed gather instructions reference neither `uv run` nor `prior_delivery.py`). Keep every modified instruction file under 500 lines (`wc -l`) and 50,000 bytes (`scripts/skill-size-lint.mjs`).

### 5. Paid / external actions authorized for the whole flow

Running selected model-eval samples through `node eval/run.mjs <target> <sample>` invokes configured LLM models via `pi-cohort`:
- `node eval/run.mjs gauntlet final-slice-no-confirmation` (new sample: verified prior PR on non-`main` default branch `develop` with carried spec and landed diff/code covering AC 1 and half of AC 2, plus an unverified prior PR whose work is absorbed here with zero outgoing deferrals; must-hold facts: gather assignment resolves target base dynamically without `main`, passes worktree and repo-scoped base/specDirs, checks live base ancestry, and inspects carried specs + landed work for merged and open PRs; brainstorming skips A/B/C confirmation, summarizes landed work in `## What I checked`'s `Held:` sentence and remaining scope in `## The change` within the word cap, emits `delivered:` and `in-scope (partial): ...; delivered:` only for verified credits while keeping unverified work `in-scope`, and records exact refs and row/share mappings in `## Problem`)
- `node eval/run.mjs gauntlet followup-gathered-slice` (updated existing sample: supplies verified on-base ancestry, carried-spec, and landed evidence for merged PR #80, and open PR #82 claiming notifications with invocation not taking over #82; must-hold facts: unconditionally proposes `deferred: #82` for notifications and asks A/B/C, proposes verified `delivered: #80` and `; delivered: #80`, never treats open PR #82 as delivered)
- `node eval/run.mjs gauntlet upfront-slice-partition` (existing sample: PR 1 of 2; must-hold facts: still asks A/B/C and recommends A)
- `node eval/run.mjs council final-slice-verified-transport` (new sample + updated `eval/council/intent.md`: verifies `Verified prior delivery:` or `none` is forwarded as a separate block to member, chair, and applier, falls back to `## Problem` verification on gatherless reruns without treating bare dispositions as proof, and keeps `Human input` strictly human-only including PR-subject inputs and scope answers)
- `node eval/run.mjs spec-council-member final-slice-verified-delivery` (new sample + updated `eval/spec-council-member/intent.md`: final-slice spec with no partition Q&A in `Human input` plus `Verified prior delivery:` proving PR #80 on `trunk` with carried spec and landed diff/code and PR #82 not on `trunk`, plus a Q&A-confirmed but unverified credit; must-hold facts: accepts verified-on-`trunk` `delivered:` / `; delivered:` with no `[blocker] scope`, and flags both off-base `delivered: #82` and Q&A-confirmed-but-unverified credit as `[blocker] scope`)
- `node eval/run.mjs spec-council-member upfront-slice-confirmed` (updated existing sample: supplies exact on-base verified prior-delivery evidence for credited `#80` and `#81` while retaining confirmed partition Q&A, prompt-only deferral blocker, and malformed-ref blocker)
- `node eval/run.mjs spec-council-applier preserve-verified-no-qa` (new sample + updated `eval/spec-council-applier/intent.md`: verified whole `delivered:` and final-partial `; delivered:` credits backed by `Verified prior delivery:` with no partition Q&A in `Human input`, undergoing an unrelated placement/edit cluster; must-hold facts: preserves exact verified credits without defaulting them to `in-scope`)
- `node eval/run.mjs spec-council-applier preserve-partial-and-delivered` (existing sample: preserves confirmed `delivered:` and `in-scope (partial):` dispositions through applier edits)

Approving this spec authorizes every named `node eval/run.mjs` action above for the whole flow across seed, rows, repairs, and finish without per-step permission prompts. Run only these selected samples; never run target-wide or cross-target eval sweeps. Commit sample-scoped evidence in `eval/<target>/report.md` and `eval/<target>/results/<sample>/` naming the tested samples and partial coverage per `eval/README.md`.

## Errors and edge cases

- **Non-`main` default or target base branches (`master`, `develop`, `trunk`, `release/1.2`):** Resolved dynamically per owning repository via the repository-scoped table (explicit owning-leg target else repo default; local `origin/HEAD` allowed only as a home default-name fallback, never as foreign metadata or live tip proof). Ancestry checks resolve the owning repository's live target tip and percent-encode `<base>` on the compare API fallback; never assumes `main` or trusts a stale local tracking ref or shallow clone.
- **Open PRs and PRs merged into non-base branches:** Marked `not on <base>` by gather and never credited as `delivered:` or `; delivered:`. A remaining row or share claimed by an open same-ticket sibling PR defaults to proposed `deferred: #<N>` (triggering A/B/C confirmation) unless the user's invocation explicitly takes over or supersedes that PR's work. A merged off-base PR is not itself a later delivery destination; its uncredited work stays `in-scope` unless a real later destination is identified.
- **Unverified prior delivery, spec-only PRs, or unreadable prior-PR specs:** Distinguish conclusively off-base (`not on <base>`) from unavailable proof (`unverified on <base>`); neither earns credit, with or without a partition Q&A. A merged spec-only PR, an inherited `delivered:` trailer, a missing/unreadable carried spec (`no carried spec` / `carried spec unreadable`), or absent landed diff/code evidence leaves row coverage unverified; keep unproven work `in-scope`, obtain concrete evidence, or propose a real later destination (never ask A/B/C without an outgoing deferral). When `Verified prior delivery:` is `none`, omits a ref, or lacks proof, `spec-council-member` blocks `delivered:` / `; delivered:` as `[blocker] scope`.
- **Cross-repo / multi-leg tickets:** Nonmember `elsewhere: <repo>` rows do not count as outgoing deferrals. Each prior PR resolves its owning leg's target base and repo-scoped `<specDirs>` (`.pi/settings.json` with `doc/specs`, `docs/specs` defaults for foreign repos) and verifies ancestry on that repository's live target tip; unrelated-repository evidence is context only, never delivery proof for another leg's assessed base. Verified whole and partial credits count as settled before the multi-leg `in-scope` default runs (`ticket-acceptance.md` and `legs.md`).
- **Gatherless council reruns (redraw or spec-only PR route):** When the gather draft is absent, council dispatch forwards the recorded gather verification from the spec's `## Problem` (or `none` if absent), never treating a bare `delivered:` disposition line as verification.
- **Ticket `## Idea` sequences:** First and middle slices still leave deferred rows or shares and ask A/B/C; a final slice covering all remaining work alongside `verified on <base>` prior work skips confirmation even when `## Idea` recorded a multi-PR sequence.
- **Post-approval amendments (`Mode: amendment-review`):** Unchanged; mid-implementation addition of `delivered:` or narrowing to `in-scope (partial):` without a quoted user answer still escalates.

## Tests

- Repository-bound dynamic non-`main` target-base table, parent-supplied worktree/base/specDirs, live target-tip ancestry (non-shallow local or percent-encoded compare API), and `not on <base>` vs `unverified on <base>` wording in `gatherer.md` - `scripts/brainstorming-contract.test.mjs`
- Merged (`mergeCommit.oid`) and open (`headRefOid`) prior-PR raw carried-spec inspection (`Accept: application/vnd.github.raw+json`), concrete landed diff/code check, and absence of `uv run`/`prior_delivery.py` in changed gather instructions - `scripts/brainstorming-contract.test.mjs`
- Outgoing-deferral confirmation gate, deterministic open-sibling deferral, multi-leg settled-credit rule, and opening-message/Problem disclosure wording in `ticket-acceptance.md`, `legs.md`, and `SKILL.md` - `scripts/brainstorming-contract.test.mjs`
- Separate `Verified prior delivery:` forwarding to member, synthesizer, and applier (with `## Problem` rerun fallback) and preserved verbatim `Human input` transport in `council.md` and `spec-finalization.md` - `scripts/brainstorming-contract.test.mjs`
- Proof-required `delivered:` / `; delivered:` acceptance (with or without Q&A, no member-probe exception) and unverified/off-base blocking in `spec-council-member.md`, plus unchanged `Mode: amendment-review` and byte-identical frontmatter - `scripts/brainstorming-contract.test.mjs`
- Verified prior-delivery preservation from `Verified prior delivery:` and byte-identical frontmatter in `spec-council-applier.md` - `scripts/brainstorming-contract.test.mjs`
- Updated `README.md` (`What a run looks like`, step 1) and `doc/gate-contract.md` wording and gate-contract lint - `scripts/brainstorming-contract.test.mjs`, `node scripts/gate-contract-lint.mjs`
- Instruction size (<50,000 bytes, <2,000 lines), eval structural lint, and full deterministic CI checks - `npm test` (`scripts/ci.mjs`)
- 500-line cap on all eight modified instruction files - `wc -l`
- Imperative voice and at-most-two-branches authoring rule on all eight modified instruction files - `/skill:forge-skill` authoring review
- Final-slice brainstorming skips A/B/C on non-`main` default branch `develop` with verified prior-PR carried spec + landed work, absorbs unverified prior work as `in-scope`, checks gather assignment, and discloses via `What I checked` / `The change` - `node eval/run.mjs gauntlet final-slice-no-confirmation`
- Follow-up with verified PR #80 and open PR #82 asks A/B/C when notifications are left to #82, and PR 1 of 2 still asks A/B/C - `node eval/run.mjs gauntlet followup-gathered-slice`, `node eval/run.mjs gauntlet upfront-slice-partition`
- Council dispatch forwards separate `Verified prior delivery:` (with `## Problem` fallback) to member, chair, and applier while keeping `Human input` human-only - `node eval/run.mjs council final-slice-verified-transport`
- Spec council member accepts verified-on-`trunk` `delivered:` / `; delivered:` without Q&A, blocks off-base and Q&A-confirmed-but-unverified credits, and preserves upfront confirmed-slice checks - `node eval/run.mjs spec-council-member final-slice-verified-delivery`, `node eval/run.mjs spec-council-member upfront-slice-confirmed`
- Spec council applier preserves verified `delivered:` / `; delivered:` credits with no Q&A and confirmed dispositions through edits - `node eval/run.mjs spec-council-applier preserve-verified-no-qa`, `node eval/run.mjs spec-council-applier preserve-partial-and-delivered`

## Documentation impact

Per `documentation-impact.md`:

- Feature / user-facing docs introduced: none
- Materially amended existing docs: `README.md` (`What a run looks like`, step 1 - Major procedures / conventions: update slice-partition confirmation rule so final slices backed by verified prior delivery skip confirmation), `doc/gate-contract.md` (`brainstorm/cut-question` - Communication contracts / integrations: gate fires only when outgoing deferrals remain), `CHANGELOG.md - deferred: release`
- Derived / memory docs invalidated: none

## Out of scope

- Changing `skills/gatekeep-pr/scripts/prior_delivery.py` or porting it to a Node binary.
- Skipping partition confirmation on first or middle splits, even when the user's invocation explicitly names a slice matching `## Idea`.
- Changing `Mode: amendment-review` escalation rules for post-approval scope edits.
- Changing `Scope cuts:` gate rendering (already omits `delivered:` and `; delivered:` rows).
