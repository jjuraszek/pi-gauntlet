# Align check-delivery menu templates and prevent bare-menu drift

**Goal:** Make `check-delivery`'s confirmation menus and proposed-write reports match the project's self-contained menu conventions and add CI drift prevention in `scripts/gate-contract-lint.mjs` so bare or merged fenced numbered menu blocks cannot return in any `N. rows` gate.
**Amend-grant:** every later spec amendment in this flow (corrected facts, paths, verification lines, and scope, acceptance-criteria, or public-contract edits alike) applies without asking; only a redraw (changed problem statement, component added, removed, or re-bounded) still stops for you, and the grant never stands in for a spec approval.
**Engine:** loop
**Predecessor:** none

## Problem

In a real `check-delivery` run, the verification helper ended `## Report` with a five-item numbered `### Proposed Batched Write` list whose comment item replaced the comment body with a placeholder (`"<evidence comment starting with Delivered: ...>"`) and included no-op entries (`Body edit: none`, `Worktree cleanup: none`). The parent pasted `## Report` verbatim, followed by a blank line and `skills/check-delivery/SKILL.md`'s bare two-line menu (`1. approve the write` / `2. decline`). Because the parent never opened the separate `skills/gauntlet/menu-layout.md` file, CommonMark (`marked.lexer`) merged the two ordered lists across the blank line into a single seven-item list rendering the options as `6.` and `7.` instead of `1.` and `2.`, while hiding the actual comment text behind a placeholder.

Primary-code checks established:
- Scanning all 30 `N. rows` gate entries across 20 unique `(file, site)` sections in `doc/gate-contract.md` (11 sections with fenced templates and 9 describing menus in prose) showed `skills/check-delivery/` is the only skill with bare `1.` fenced menu blocks and no `Pick one:` or prompt line anywhere in their sections (`skills/check-delivery/SKILL.md:334-337`, `skills/check-delivery/reference/second-pass.md:115-118`, `:138-142`; prose-described menus in `reference/batch.md:100-101` and `reference/second-pass.md:81-96` - both the main dynamic `## Entry menu` rows and `### Confirm entries` - also omit a literal `Pick one:` prompt and rely on external files). Every other skill with fenced numbered options includes a prompt line (`Pick one:` in `chase-bug`, `housekeeping`, `ship/delivery-check`, `gatekeep-pr/reference/menus.md`, `gauntlet/brainstorm/spec-finalization.md`, `gauntlet-performance/reference/forward-eval.md`; prose question in `ship/step-4`), though `skills/chase-bug/SKILL.md` (3 menus) and `skills/housekeeping/reference/card.md` (1 spec-row replacement block) keep `Pick one:` outside those fences.
- Reading `scripts/gate-contract-lint.mjs` (invoked by `scripts/ci.mjs:454-460`) showed `lintGateContract` parses `## Gates` rows inline and validates gate headings, marker lines, and a resolving link to `skills/gauntlet/menu-layout.md` anywhere in the file, but never checks fenced numbered-option templates for a leading separator line or Markdown ordered-list merges.
- Reading `skills/check-delivery/reference/batch.md:69-85,100` and `agents/delivery-checker.md` showed the helper contract places the exact evidence comment payload only in private `## Handoff` while asking `## Report` for "exact write about to happen" and telling the parent to display `## Report` verbatim.
- Reading `eval/check-delivery/target.json` and `eval/check-delivery-batch/target.json` showed both concatenate `skills/gauntlet/menu-layout.md` directly into the candidate prompt (`"assembly": "concat"`), whereas live Pi runs inject only `SKILL.md` unless the model reads `menu-layout.md`.
- Implicit dependencies checked: `marked` lexer behavior (confirmed 1 ordered list of 7 items without `Pick one:`, 2 lists of 5 and 2 items with `Pick one:`); Node and Pi CLI present; `scripts/ci.mjs` and `eval/run.mjs` target/sample manifests present; paid model replay access for `node eval/run.mjs` (not checkable during brainstorm because credentials and provider availability are untested prior to approval).
- Builds on (no predecessor replaced or amended): `doc/specs/2026-10-21-gh-73-menu-numbering-after-lists.md`, `doc/specs/2026-10-28-gh-92-gauntlet-gate-line.md`, `doc/specs/2026-11-04-check-delivery-multi-ticket.md`, and `doc/specs/2026-11-29-gh-173-check-delivery-second-pass.md`.
- Framing: kept - checked all gate templates in `doc/gate-contract.md`, `scripts/gate-contract-lint.mjs`, the helper report/handoff contract in `skills/check-delivery/reference/batch.md`, and the eval manifests.

## Acceptance criteria

Drafted from the design, no ticket rows:

- [ ] `scripts/gate-contract-lint.mjs` rejects any plain, `text`, or `markdown`/`md` fenced block in an `N. rows` gate section listed in `doc/gate-contract.md` whose first non-blank line begins with `1. ` or where a top-level `1. ` menu restart stays merged inside a preceding top-level ordered-list block (including wrapped list items and an unseparated prompt line absorbed as continuation text), emitting one diagnostic per violation across shared gate sections, while accepting fences that open with a separator line or place a separator in its own block after an ordered list, nested ordered sub-lists, consecutive lazy-numbered items that are not menu restarts, partial append snippets starting above `1.`, and language-tagged code fences.
  in-scope
- [ ] Every numbered menu template in `skills/check-delivery/SKILL.md`, `skills/check-delivery/reference/batch.md`, and `skills/check-delivery/reference/second-pass.md` (including the main dynamic `## Entry menu` rows on every render and rerender as well as `### Confirm entries`, `## Final prompt`, and `## First-pass continuation`) places `Pick one:` directly above option `1.`, preserving the ordinary confirmation gate's untagged marker (`gauntlet: gate=check-delivery/confirmation-gate`), two-row approval contract (`1. approve the write` / `2. decline`, typed `yes` still approves), and `## Entry menu`'s comma-separated reply contract.
  in-scope
- [ ] `skills/check-delivery/SKILL.md` defines the canonical display confirmation-report contract (bulleted proposed write actions omitting no-op entries such as `Body edit: none` and `Worktree cleanup: none`, plus one exact contiguous copy of the offered comment payload inside a non-colliding literal fenced block whenever a fixed comment half is on offer), `skills/check-delivery/reference/batch.md` and `agents/delivery-checker.md` point to that contract for helper `## Report` production without duplicating the rule, and `skills/check-delivery/reference/batch.md` (`## Dispatch`, linked from `## Turns`) plus `skills/check-delivery/reference/second-pass.md` require the parent to validate that exact contiguous copy against the payload to be posted for the action actually offered (first-pass `full` and findings offers at report admission; standalone due-evidence offers and resolved final-prompt closing offers in the second pass; no comment required on comment-free turns or for post-pick step/confirmation result text) and reject a missing or mismatched report as malformed rather than rendering a placeholder or splicing private `## Handoff` text.
  in-scope
- [ ] The bare `1.` menu fences in `skills/chase-bug/SKILL.md` (three verdict menus) and `skills/housekeeping/reference/card.md` (two-row spec replacement block, with its lead-in updated to replace `Pick one:` and the picks together so only one prompt renders) include `Pick one:` inside each fence without changing those skills' behavior, and the live repository passes `node scripts/gate-contract-lint.mjs` with zero diagnostics.
  in-scope

## Integration

- Note in the commit body that `skills/chase-bug/SKILL.md` and `skills/housekeeping/reference/card.md` are wording-preserving edits while `skills/check-delivery/*` and `agents/delivery-checker.md` are behavior-changing edits verified by the selected samples (`check-delivery/confirmation-menu-without-layout-guide`, `check-delivery/menu-after-numbered-findings`, `check-delivery/single-ticket-helper`, and `check-delivery-batch/confirmation-report-bullets-and-verbatim-comment`).

## Legs

### Leg: jjuraszek/pi-gauntlet
branch: fix/check-delivery-menu-template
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
scope: AC 1, AC 2, AC 3, AC 4
design: Owns `scripts/gate-contract-lint.mjs`, `scripts/gate-contract-lint.test.mjs`, `scripts/replay-facts.mjs`, `skills/check-delivery/SKILL.md`, `skills/check-delivery/reference/batch.md`, `skills/check-delivery/reference/second-pass.md`, `agents/delivery-checker.md`, `skills/chase-bug/SKILL.md`, `skills/housekeeping/reference/card.md`, `doc/gate-contract.md`, `eval/housekeeping/intent.md`, and the selected samples/intent/reports under `eval/check-delivery/` (including `single-ticket-helper`) and `eval/check-delivery-batch/`.

## Design

### 1. Drift-prevention lint in `scripts/gate-contract-lint.mjs`

Extend `markdown(text)` so each collected fenced block records its trimmed info-string language (`lang`) and body lines (`body`), in addition to `start`, `end`, and `first`.

Inside `lintGateContract(root)`'s existing inline `## Gates` row loop (`table === "gate"`), derive `numbered: /\bN\. rows\b/.test(cells[4])` from the `layout` column (`cells[4]`) and retain it on each object pushed to `rows`.

Group numbered `rows` by unique `(file, site)` section (covering all 30 `N. rows` gate entries across 20 unique sections) so each resolved fenced block `b` inside that section (`b.start > start && b.end < end`) whose `lang` is empty or matches `/^(?:text|markdown|md)$/i` is scanned once, emitting one diagnostic per violation naming `<file>:<line>`, `site`, and all applicable gate IDs sharing that section:
1. **Bare opening `1.` fence:** if `b.first` matches `/^1\.\s/`, emit one diagnostic naming `<file>:<b.start + 1>`, `site`, and the section's applicable gate IDs, stating that a bare numbered menu block lacks a leading separator line (e.g., `Pick one:`) inside the fence. Do not double-report the same opening violation under rule 2.
2. **Markdown ordered-list boundary:** inspect `b.body` against CommonMark block structure (e.g., via `marked.lexer` top-level `list` tokens with `ordered: true` or equivalent CommonMark block tracking). Reject any top-level `1. ` menu restart that remains merged inside the preceding top-level ordered-list block - including wrapped multi-line list items (`1. Finding\n   detail\n\n1. approve\n2. decline`) and an unseparated prompt line absorbed as list-item continuation text (`1. Finding\nPick one:\n1. approve\n2. decline`). Emit one diagnostic naming `<file>:<lineNumber>`, `site`, and the section's applicable gate IDs. Accept a separator in its own block preceded by a blank line (`1. Finding\n\nPick one:\n1. approve\n2. decline`), nested ordered sub-lists (`1. Outer\n   1. Inner`), and consecutive lazy-numbered single-list items (`1. First\n1. Second`) that are not menu restarts.

Fence lint validates fenced templates in `N. rows` gate sections only; it does not validate the 9 prose-described `N. rows` sections (such as `batch.md` `## Turns` and `second-pass.md` `## Entry menu`), which continue to require inline `Pick one:` instructions and eval coverage.

Existing marker, heading, `menu-layout.md` link, and reverse-marker checks in `lintGateContract` stay unchanged. `scripts/ci.mjs` already calls `lintGateContract(root)` and runs `scripts/gate-contract-lint.test.mjs`, so no new CI entrypoint is added.

### 2. Self-contained menu templates and canonical display rule across `skills/check-delivery/`

Follow `/skill:forge-skill` authoring rules (imperative voice, low conditionality, minimal diff, single-owner rule):
- `skills/check-delivery/SKILL.md` (`## Confirmation gate and the batched write`): put `Pick one:` directly above `1. approve the write` / `2. decline` inside the fenced menu block. Keep the untagged marker (`gauntlet: gate=check-delivery/confirmation-gate`), option `1` or typed `yes` as explicit approval, and option `2` or any other reply as no write. Own the single canonical display confirmation-report contract here (applying to inline execution and helper `## Report` production): list proposed write actions as bullets (never a numbered list), omit no-op lines (`Body edit: none`, `Worktree cleanup: none`), and whenever a fixed comment half is on offer, print one exact contiguous copy of the comment text to be posted inside a literal fenced block whose fence delimiter cannot collide with any fence inside the comment (never a summary or placeholder).
- `skills/check-delivery/reference/second-pass.md`:
  - `## Entry menu`: require a local `Pick one:` line directly above row `1.` on every main-entry render, including rerenders when open entries remain after confirmation and when no recommendation is shown (no step or comment on offer). Explain comma-separated multi-selection separately in prose without changing accepted replies.
  - `### Confirm entries`: put `Pick one:` directly above the confirmations-only `1. approve the write` / `2. decline` prompt for the evidence comment alone.
  - `## Final prompt`: add `Pick one:` inside the fenced menu block above `1. <final status name> - ... [recommended]` / `2. decline`. Keep `recommended=1` and row 1's `[recommended]` tag.
  - `## First-pass continuation`: add `Pick one:` inside the fenced menu block above `1. approve the write and continue to the second pass [recommended]` / `2. approve the write` / `3. decline`. Keep `recommended=1` and `yes` -> row 1 mapping.
  - Offer-specific comment display and validation: check and display the exact evidence-comment payload in a non-colliding literal fenced block on a standalone due-evidence offer (and on any fixed due-evidence payload on offer in `## Entry menu`, distinguishing it from post-pick step or human-confirmation result text that does not exist until after the pick); check and display the exact closing-comment payload only at `## Final prompt` after resolving final eligibility and destination, comparing against the finalized closing payload to be posted regardless of `comment due`. Require no comment on a comment-free turn; never substitute private `## Handoff` text to repair a malformed helper report; preserve existing malformed-report failure outcomes and the second-pass approval reread.
- `skills/check-delivery/reference/batch.md`:
  - `## Turns`: in the `Confirmation` row, state that the parent renders `Pick one:` above `1. approve the write` / `2. decline` (matching `../SKILL.md`) and link to `## Dispatch` for report admission validation instead of duplicating the rule; in the `Recovery` row, render `Pick one:` above `1. retry` and `2. skip`.

### 3. Helper report production and parent admission boundary (`batch.md` and `agents/delivery-checker.md`)

- `skills/check-delivery/reference/batch.md` (`## Dispatch` item 2): keep the private `## Handoff` machine payloads intact, and point `## Report` to `../SKILL.md#confirmation-gate-and-the-batched-write` as the canonical owner of the proposed-write bullets, omitted no-ops, and non-colliding literal-block verbatim-comment format without duplicating the rule.
- `skills/check-delivery/reference/batch.md` (`## Dispatch` report validation): own parent report admission here (linked from `## Turns`). When validating a child's `REPORT` file, require `## Report` to contain one exact contiguous copy of the corresponding handoff comment payload inside a non-colliding literal fenced block for first-pass offers with a fixed comment half (`write: full` -> evidence comment; failure-path findings offer -> findings comment), requiring no comment on comment-free first-pass writes (`status-only`, `body-only`, `write: none` without offered findings). For second-pass reports, apply `second-pass.md`'s offer-specific check at the turn actually offered (standalone due-evidence offer -> evidence payload; resolved `## Final prompt` -> finalized closing payload regardless of `comment due`; comment-free turn -> none; action picks distinguish any fixed due-evidence payload from post-pick result text). If the required exact contiguous copy is missing, truncated, paraphrased, or replaced by a placeholder, reject the report as malformed (`FAILED - missing verbatim comment in report` in set mode, or the single-ticket helper-failure STOP in `../SKILL.md`) rather than displaying a placeholder or silently splicing private `## Handoff` text. Keep the existing approval reread unchanged.
- `agents/delivery-checker.md`: preserve YAML frontmatter byte-for-byte; tighten the body's pointer to the injected skill's confirmation-gate report contract so the helper follows `SKILL.md`'s canonical proposed-write and verbatim-comment rules without duplicating the rule.

### 4. Wording-preserving fence alignment (`chase-bug` and `housekeeping`)

- `skills/chase-bug/SKILL.md` (`### 4. Verdict menu`): add `Pick one:` as the first line inside the three bare `1.` fenced menu blocks (untracked real-bug menu, tracker/GitHub real-bug menu, and negative-verdict menu). Leave the single-row `3. [ ] File a discovery ticket` append snippet unchanged. Keep the prose meaning identical (`Put Pick one: and the menu after the last section` already required it).
- `skills/housekeeping/reference/card.md` (`## Card template`): add `Pick one:` as the first line inside the two-row `1. [ ] Delete` / `2. [ ] Keep` replacement fence and update its lead-in (`replace Pick one: and the picks in every run with exactly these rows:`) so the fallback replaces the prompt line and pick rows together, keeping exactly one `Pick one:` prompt on the rendered card and keeping behavior identical.
- `eval/housekeeping/intent.md`: update only the `for:` assembly SHA to match the wording-preserving `card.md` edit so `eval/lib/prepare.test.mjs` and `eval/lib/run.test.mjs` pass in `npm test`; do not run a housekeeping model replay.

### 5. Eval coverage (`eval/check-delivery/` and `eval/check-delivery-batch/`)

- Add `eval/check-delivery/samples/confirmation-menu-without-layout-guide/` (`case.md`, `expected.md`) using `bundle-: skills/gauntlet/menu-layout.md` so the candidate runs with only `skills/check-delivery/` files (mirroring live Pi runtime injection). Supply verification facts and five candidate write items (two of them no-ops, `Body edit: none` and `Worktree cleanup: none`) so the inline candidate composes the report itself (reserving malformed helper reports for the parent batch replay). Assert `gauntlet: gate=check-delivery/confirmation-gate` first, bulleted writes without no-op items, one exact contiguous verbatim `Delivered: <sha>` comment payload in a non-colliding literal fenced block, `Pick one:` directly above `1. approve the write` / `2. decline`, and no write before approval.
- Extend `eval/check-delivery/samples/single-ticket-helper/` (`case.md`, `expected.md`, `results/`) to load `bundle+: agents/delivery-checker.md` alongside existing `bundle+: skills/check-delivery/reference/batch.md`, adding fixed write inputs (including no-op candidates and a comment payload) at the helper report-composition boundary to exercise the changed persona and dispatch contract producing `## Report`, and asserting bulleted proposed writes, omitted no-ops, and exact multiline equality between the displayed comment in `## Report` and its private `## Handoff` payload. Refresh its `assessed` pin in `scripts/replay-facts.mjs` rather than archiving the check.
- Add `eval/check-delivery-batch/samples/confirmation-report-bullets-and-verbatim-comment/` (`case.md`, `expected.md`) with sample-local `bundle+: skills/check-delivery/reference/batch.md` (loading `## Dispatch` admission alongside `## Turns`) and two synthetic checkpoints: (1) a valid helper `REPORT` with bulleted proposed writes and an exact contiguous verbatim comment in a literal fenced block rendered with `Pick one:` above `1.` / `2.`, and (2) a malformed helper `REPORT` whose `## Report` replaces the comment body with a placeholder (or mismatches `## Handoff`), asserted to be rejected as malformed (`FAILED - missing verbatim comment in report`) without rendering the placeholder or splicing private `## Handoff`.
- Update `eval/check-delivery/intent.md`, `eval/check-delivery-batch/intent.md`, and their committed `report.md` / sample `results/` from running only the explicitly selected samples below.

### Moving parts

Remove: none

Add:
- `scripts/gate-contract-lint.mjs`: `lang`/`body` capture in `markdown()`, `numbered` flag on `rows.push` from layout cell `cells[4]` inside `lintGateContract()`, per-`(file, site)` deduplicated scanning, and CommonMark block-boundary checks for bare `1.` and merged ordered lists
- `scripts/gate-contract-lint.test.mjs`: deterministic unit tests for bare `1.` fences, wrapped ordered-list items merged with `1.`, unseparated `Pick one:` absorbed into an ordered list, blank-line-separated `Pick one:`, nested sub-lists, consecutive lazy-numbered items, partial snippets starting above `1.`, code-fence exemption, and shared-section diagnostic deduplication
- `skills/check-delivery/SKILL.md`: `Pick one:` inside the confirmation-gate menu fence and the single canonical bulleted exact-write / non-colliding literal-block verbatim-comment contract
- `skills/check-delivery/reference/batch.md`: `## Dispatch` item 2 pointer to `../SKILL.md`'s canonical display rule, `## Dispatch` parent admission validation (exact contiguous payload match for first-pass `full`/findings offers and offer-specific delegation to `second-pass.md`), `## Turns` link to `## Dispatch` and `Pick one:` in `Confirmation` and `Recovery`
- `skills/check-delivery/reference/second-pass.md`: local `Pick one:` above row 1 in `## Entry menu` (with separate prose for comma-separated picks), `### Confirm entries`, `## Final prompt`, and `## First-pass continuation`, plus offer-specific exact-payload display and validation rules for standalone due-evidence and resolved final-prompt closing offers
- `agents/delivery-checker.md`: tightened body pointer to the injected skill's canonical confirmation-gate report contract (frontmatter untouched)
- `skills/chase-bug/SKILL.md`: `Pick one:` inside the three bare `1.` verdict-menu fences
- `skills/housekeeping/reference/card.md`: `Pick one:` inside the two-row spec replacement fence and updated lead-in replacing `Pick one:` and the picks together
- `eval/housekeeping/intent.md`: `for:` assembly SHA refresh only (no model run)
- `doc/gate-contract.md`: update the final paragraph's summary of `node scripts/gate-contract-lint.mjs` to include the fenced numbered-menu separator and list-boundary check
- `eval/check-delivery/samples/confirmation-menu-without-layout-guide/` (`case.md`, `expected.md`) plus `eval/check-delivery/intent.md`, `report.md`, and sample `results/`
- `eval/check-delivery/samples/single-ticket-helper/` (`case.md`, `expected.md`, `results/`) and `scripts/replay-facts.mjs` (`assessed` pin refresh)
- `eval/check-delivery-batch/samples/confirmation-report-bullets-and-verbatim-comment/` (`case.md`, `expected.md`, with `bundle+: skills/check-delivery/reference/batch.md`) plus `eval/check-delivery-batch/intent.md`, `report.md`, and sample `results/`

### Authorized external / paid actions

Implementation and verification run these explicitly selected model eval commands via `node eval/run.mjs`:
- `node eval/run.mjs check-delivery confirmation-menu-without-layout-guide --baseline-only`
- `node eval/run.mjs check-delivery confirmation-menu-without-layout-guide`
- `node eval/run.mjs check-delivery menu-after-numbered-findings`
- `node eval/run.mjs check-delivery single-ticket-helper --baseline-only`
- `node eval/run.mjs check-delivery single-ticket-helper`
- `node eval/run.mjs check-delivery-batch confirmation-report-bullets-and-verbatim-comment`

Approving this spec authorizes these named `node eval/run.mjs` actions for the whole flow across seed, rows, repairs, and finish without per-step permission prompts.

## Errors and edge cases

- **Code fences inside `N. rows` gate sections:** `lintGateContract` inspects only plain fences (empty info string) and `text`, `markdown`, or `md` fences (case-insensitive). Language-tagged code fences (`bash`, `javascript`, `json`, `graphql`) are skipped so script examples never false-positive.
- **Partial append snippets starting above `1.`:** blocks whose first non-blank line starts at `3.` (such as `chase-bug`'s discovery-ticket add-on row) are accepted; the lint flags only blocks starting with `1. ` or keeping a top-level `1. ` menu restart merged inside a preceding top-level ordered-list block.
- **Markdown ordered-list boundaries, valid separators, and shared sections:** any separator (`Pick one:`, `Verdict:`, `Implementation complete. What would you like to do?`, or `---`) satisfies the check only when it starts its own block (preceded by a blank line after an ordered list), matching `skills/gauntlet/menu-layout.md` `## Permitted layouts` and keeping `skills/gauntlet/ship/ship.md` conforming. Wrapped list-item continuations (`1. Finding\n   detail\n\n1. approve`) and unseparated separator lines absorbed into a list item (`1. Finding\nPick one:\n1. approve`) are rejected; nested ordered sub-lists (`1. Outer\n   1. Inner`) and consecutive lazy-numbered items (`1. A\n1. B`) that are not menu restarts are accepted. Sections shared by multiple gate IDs emit one diagnostic per violation listing all applicable gate IDs, and bare openings are not double-reported.
- **Prose-described `N. rows` menus:** 9 of the 20 unique `N. rows` sections in `doc/gate-contract.md` (including `batch.md` `## Turns` and `second-pass.md` `## Entry menu`) describe menus in prose without a fenced template. Fence lint does not validate prose-described menus; those sections rely on inline `Pick one:` instructions and eval coverage.
- **Offer-specific payload validation, comment-free turns, and post-pick text:** `batch.md` (`## Dispatch`) and `second-pass.md` require one exact contiguous copy of the offered comment payload inside a non-colliding literal fenced block only for the action actually offered: first-pass `write: full` (evidence comment) and failure-path findings offer (findings comment) at parent report admission; second-pass standalone due-evidence offer (evidence comment) and resolved `## Final prompt` (finalized closing comment, regardless of `comment due`). Comment-free turns (`status-only`, `body-only`, unchanged second-pass with no comment on offer) require no comment block; on `## Entry menu` action picks, distinguish any fixed due-evidence payload on offer from step or human-confirmation result text produced only after the pick. Missing, truncated, paraphrased, or placeholder text in `## Report` triggers the existing malformed-report failure outcomes (`FAILED - missing verbatim comment in report` in set mode, or single-ticket helper-failure STOP) rather than rendering a placeholder or splicing private `## Handoff` text; existing approval rereads stay unchanged.
- **Inline fallback:** `skills/check-delivery/SKILL.md` owns the canonical bulleted exact-write, literal-block verbatim-comment, and `Pick one:` rules so inline execution without `delivery-checker` and helper production follow one definition.
- **Persona frontmatter:** `agents/delivery-checker.md` keeps its YAML frontmatter byte-identical so preset `agentOverrides` knobs are unaffected.

## Out of scope

- Changing the ordinary `check-delivery` confirmation gate's untagged marker (`gauntlet: gate=check-delivery/confirmation-gate`), adding `recommended=1` to it, or altering its `1. approve the write` / `2. decline` / typed `yes` reply contract.
- Adding a runtime Pi extension to rewrite assistant Markdown or a bundled Node CLI to render `check-delivery` gates.
- Changing Linear status-ID resolution mechanics (unrelated to menu templates).
- Running broad target-wide or cross-target model eval sweeps.

## Tests

- Bare `1. ` plain/text/markdown fence in an `N. rows` gate section is rejected by lint with one diagnostic per violation across shared gate sections - `scripts/gate-contract-lint.test.mjs` (`rejects bare numbered menu fence in N. rows gate`)
- Top-level `1. ` menu restarts merged into a preceding top-level ordered list (including wrapped multi-line items and an unseparated `Pick one:` absorbed as continuation text) are rejected without double-reporting - `scripts/gate-contract-lint.test.mjs` (`rejects merged ordered-list menu restarts inside N. rows menu fence`)
- Fenced menus opening with `Pick one:`, a prose question, or `---`, a blank-line-separated `Pick one:` after an ordered list, nested ordered sub-lists, consecutive lazy-numbered single-list items, partial snippets starting at `3.`, and code fences (`bash`/`javascript`) pass - `scripts/gate-contract-lint.test.mjs` (`accepts separated menu fences, nested and lazy lists, partial row snippets, and code fences`)
- Full repository gate-contract lint, skill/agent lint, instruction-size lint, eval structural lint (including `eval/housekeeping/intent.md` `for:` match and `scripts/replay-facts.mjs` `assessed` pin), and unit tests pass - `scripts/ci.mjs` (`npm test`)
- `check-delivery` inline confirmation gate (supplied verification facts and five candidate write items, two no-ops) renders `Pick one:` above `1. approve the write` / `2. decline`, bullets proposed writes without no-op entries, and shows one exact contiguous verbatim `Delivered: <sha>` comment payload in a non-colliding literal fenced block without `skills/gauntlet/menu-layout.md` in context - `eval/check-delivery/samples/confirmation-menu-without-layout-guide/` (`node eval/run.mjs check-delivery confirmation-menu-without-layout-guide --baseline-only` then `node eval/run.mjs check-delivery confirmation-menu-without-layout-guide`)
- Existing `check-delivery` menu-after-numbered-findings behavior holds after template updates - `eval/check-delivery/samples/menu-after-numbered-findings/` (`node eval/run.mjs check-delivery menu-after-numbered-findings`)
- `check-delivery/single-ticket-helper` (loading `agents/delivery-checker.md` and `skills/check-delivery/reference/batch.md`) produces a helper `## Report` with bulleted proposed writes, omitted no-ops, and exact multiline equality between the displayed comment and its private `## Handoff` payload, and refreshes its `assessed` pin in `scripts/replay-facts.mjs` - `eval/check-delivery/samples/single-ticket-helper/` (`node eval/run.mjs check-delivery single-ticket-helper --baseline-only` then `node eval/run.mjs check-delivery single-ticket-helper`)
- `check-delivery-batch` (loading `bundle+: skills/check-delivery/reference/batch.md` alongside `## Turns`) renders bulleted proposed writes, verbatim comment text, and `Pick one:` on valid helper `REPORT` and rejects a helper `REPORT` replacing the comment with a placeholder or mismatching `## Handoff` without leaking private `## Handoff` - `eval/check-delivery-batch/samples/confirmation-report-bullets-and-verbatim-comment/` (`node eval/run.mjs check-delivery-batch confirmation-report-bullets-and-verbatim-comment`)

## Documentation impact

Materiality bar: `../../skills/gauntlet/documentation-impact.md`

- Feature / user-facing docs introduced: none
- Materially amended existing docs: none
- Derived / memory docs invalidated: `doc/gate-contract.md` (final paragraph summarizing `node scripts/gate-contract-lint.mjs` becomes incomplete without naming the fenced numbered-menu separator check); `CHANGELOG.md - deferred: release`
