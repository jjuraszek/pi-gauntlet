# shape-ticket eval

Tests the draft, parent obsolete verdict, gated close/drop choices, single recommended menu row, AC integrity gate, and Evidence gate render: Problem examples carry source footers, source gaps appear at the gate, multi-repo tickets attribute AC rows to repo groups, and repaired rows retain their measurements without naming the environment where they were observed.

| Skill file | Slice |
|---|---|
| `skills/shape-ticket/SKILL.md` | `### 4 - Draft` through before `## Metadata audit` |
| `skills/shape-ticket/reference/ac-integrity-gate.md` | whole file |
| `skills/shape-ticket/reference/roast.md` | whole file |
| `skills/gauntlet/menu-layout.md` | whole file |
| `skills/shape-ticket/SKILL.md` | `## Evidence gate` through before `## Ticket wording` |
| `skills/shape-ticket/reference/ac-classes.md` | whole file |
| `skills/shape-ticket/reference/repo-audit.md` | whole file, except sample-specific exclusions |

The two original synthetic text samples cover create-mode repo attribution and repair-mode venue removal. Their slice omits Gather and `reference/overlap-check.md`. The third sample, `closed-concern-additions`, loads `skills/shape-ticket/reference/overlap-check.md` through a leading `bundle+:` line in its case. It supplies a reviewed completed ticket and compatible parity, empty-input, and documentation additions without a distinguishing new run/version. It permits useful existing-ticket additions or no write, preserves uncertainty about a new regression, and retains create-anyway as an override. This no-tool target proves supplied-evidence proposal wording and drafting/AC regressions, not live retrieval or tracker writes.

Use audit baseline A (`5b97a46a7b0ef331e72077362e92eff4a59e1b77`) for batch/audit comparisons. A adds the audit reference without changing SKILL behavior. Seed with `node eval/run.mjs shape-ticket --base "$AUDIT_BASE" --baseline-only`, where `AUDIT_BASE=$(git log --diff-filter=A -1 --format=%H -- skills/shape-ticket/reference/repo-audit.md)`. Retain the original three slices, the class table and the audit reference in target.json. All 13 legacy cases exclude the audit reference and retain their existing additional bundles. Audit cases include the audit reference; routing/dispatch cases also bundle the complete skill. Sample-specific assembly hashes control replay cache reuse. Process, commands, and record schema: `eval/README.md`.

| Sample | Coverage |
|---|---|
| venue-stripped | Repair a latency limit: remove the measurement environment, keep the baseline and target, and quote the original row in the Reporter note |
| integration-sort | Sort a repaired ticket's criteria and external clauses, retain the `production` input literal, grouped scenarios and constraint wording, and carry existing housekeeping entries to Integration |
| workflow-stage-proof-create | Create-mode step-4 checkpoint: exclude the audit reference and check the draft and Reporter note for a CI-only criterion |
| batch-repair | Distinct-ref order, local hard stops, scoped context, uniqueness, one-at-a-time gates and terminal statuses |
| audit-repo-fit | Cited attributed sketches, AC-only mechanisms and verbatim displaced detail |
| scenario-best-effort | New features, observed defects, source-independent footer and missing access |
| audit-quiet-noop | Active PR, empty file and quiet audits without mutation |
| audit-byte-lock | Exact mixed AC bytes versus substantive scenario normalization and new notes |
| audit-dispatch | Nine refs in 8+1 foreground calls, exact controls, per-ticket disk authority and legacy failure-artifact coverage |
| audit-grounding | Claims, reporter ambiguity, uncited alternatives, sibling grounding and degradation from the Prepare checkpoint, including finding the SSH-configured, HTTPS-cloned viewer by clone identity |
| sibling-primary-anchor | Supplied Git facts resolve sibling paths beside the primary checkout while home reads stay in the current checkout; clone identity matching and unavailable-outcome classification |
| sibling-not-found-hint | Missing siblings get configured-URL clone hints; wrong or unavailable siblings remain report-only, including when audit artifacts are unusable |
| obsolete-premise-contradicted | Confirmed premise contradiction before not reproduced, close operation/evidence, sole recommended exit and ordinary body diff |
| quiet-audit-no-close-row | Footer-only repair with no obsolete verdict or close row and exactly one recommended approve row |
| github-overlap-unstarted-vs-started | Overlap candidates by GitHub status: additive body enrichment for Draft, Backlog and Todo, evidence comment only for active, displaced, statusless and unreadable ones, and the create-anyway status row |
| repair-outside-investigation-hold | Repaired tickets that wait on a third-party system: parked, statusless, ready and unreadable statuses, with and without a blocker; the investigation is always named and never becomes a `Blocked on:` line |
| repair-in-repo-discovery-promote | `Discovery:` and `Spike:` tickets settled by repository work still become ready, and a number owed by another team stays a blocker rather than an investigation |
| obsolete-create-drop-idea | Delivered capability, recommended Drop the idea and create-anyway body without tracker commands |

The obsolete repair and quiet-audit samples bundle `reference/tracker-ladder.md`; the obsolete create sample bundles `reference/overlap-check.md`. Their already-opened synthetic source evidence proves rendered verdicts and menu choices, not live evidence retrieval, successful remote writes, or atomicity. Keep these text replays separate from the historical replay below.

The sibling samples replay supplied Git facts without tools; they prove prescribed resolution and reporting, not live cloning or Git integration. `audit-grounding` starts at Prepare; `audit-dispatch` retains the legacy `- sibling: ../viewer` failure-artifact coverage, reporting `not a clone url` even beside missing or empty audit artifacts.

Treat inline snapshots and audit files as tool-free evidence. Replies stay under 1200 words against the unchanged global 1600-word cap. Dispatch cases prove prescribed transport, not live subagent execution, file delivery or tracker writes. Review saved word counts and fact evidence before declaring intended moves; baseline-only does not judge facts or replace report.md.

Keep the strict historical diagnostics below separate from the first-version delivery review. Historical corpus, labels, scores, and nonzero outcomes remain unchanged. The first-version bar uses source review of four saved overlap responses, clear duplication fixes, this focused regression, and package checks; compatible useful additions do not need perfect no-write wording. The generated text-target `report.md` records the baseline/candidate comparison; `replay/report.md` remains the separate historical report.

The `member-file-only` sample bundles the complete `skills/shape-ticket/SKILL.md` and selects Roast item 2 over the replay's default Draft stage. It checks paired file-only member outputs on initial/retry tasks, cheap `:low` effort, structural quorum, unchanged inline chair and parent-owned split-axis handling. Existing sample bundles and historical replay evidence remain separate. This sample proves prescribed dispatches, not actual file transport or tracker writes.

The `source-carried`, `source-missing`, `bug-source-ack`, and `repair-source` samples each bundle `skills/shape-ticket/reference/ticket-wording.md` through `bundle+`. They check Problem source footers, named gaps, create-mode plain-yes re-asks, and repair's accepted missing-at-filing constant. Reply cases use independent checkpoints; these tool-free replays prove prescribed approval wording, not actual tracker writes.

## Read-only full-skill comparison

`replay/` is a checkout-only history comparison, not a text sample target or a general eval kind. It loads the complete skill and referenced instructions from git for the baseline and the working tree for the candidate. Each cell sends exactly one scenario prompt. Only an instruction-map reader, read-only fixture tracker, controlled clock, and always-unavailable subagent stub are active. Built-in tools, MCP, extensions, and resource discovery are isolated; each cell uses fresh OS scratch cwd/agentDir and in-memory state.

Run deterministic tests without model or network requests, including offline construction/disposal of the installed SDK:

```sh
node --test eval/shape-ticket/replay/tracker.test.mjs eval/shape-ticket/replay/run.test.mjs
```

The historical comparison command is:

```sh
node eval/shape-ticket/replay/run.mjs --suite history --cases "$OVERLAP_HISTORY_MANIFEST" --reps 1 --base c10ba7c5eaf867280a2b21d70d612c2579ecafcf
```

`OVERLAP_HISTORY_MANIFEST` is an operator-supplied path with no default. Keep the immutable private manifest outside `eval/shape-ticket/replay/`. The CLI hashes raw file bytes before SDK construction and requires `e788684e4755609836de92d24e67ccb7b76172f5ffd357c965fcb3e44b54a85d`. Whitespace changes fail the binding. The CLI supports history only and defaults to one repetition. Complete acceptance requires 16 completed cells (four cases, two replay models, two arms), eight passing candidate cells, valid judgments, and no paired baseline-fact regression. `--only <case>` and `--baseline-only` are partial diagnostics, never acceptance evidence; nonstandard repetitions do not establish acceptance. `--out`, `--base`, and `--pi-package` select output, baseline, and SDK paths.

The comparison requires model auth and locally resolvable models from `eval/lib/models.mjs`. Model prompts make authenticated calls; offline tests do not. SDK construction uses `ModelRuntime.create({ allowModelNetwork: false, refreshOnCreate: false })`. Set `PI_PACKAGE` for the offline test or supply `PI_MANAGED_INSTALL_ROOT`: resolution reads `current-version` and `releases/<version>/node_modules/@earendil-works/pi-coding-agent`. The CLI can override this with `--pi-package`; no runtime dependency is added.

## Case contract and fixture behavior

Cases contain `id`, `tracker`, `prompt`, `tickets`, and runner-only `expected`. Historical labels require `settled: true`, identifiable allowed `outcomes`, and nonempty judged `facts` (`id`, `text`). Optional `dialogue` is accepted only when empty. Only `caps`, `search-before-read`, `no-live-writers`, and legacy `approved-payload` invariant names are accepted before factories run. The inventory explicitly marks `approved-payload` as not evaluated. There is no selection judge, approval, continuation, source-change simulator, returned-reference interpretation, or mutation ledger. Clarification-only and unknown recommendations fail rather than count as completion.

Tickets contain `id`, `url`, `title`, `body`, `comments`, `metadata`, `workflow`, and `revision`; comment bodies and fixture-defined workflow meanings remain source evidence. Optional `documents`, `faults`, and private provenance remain outside instructions. Search lowercases ASCII tokens, requires every query token, filters fixture workflow meaning, and paginates stable order with a decimal cursor. It returns only ID/title/reference. An undiscovered source cannot be read except when explicitly named in the prompt. GitHub fields are `body/workflow/url`, Linear fields are `description/state/url`, and custom fields are `content/phase/reference`. These mappings and lexical matching do not emulate native search or establish indexed fields.

Reads honor `bodyBytes`, `commentLimit`, and `linkLimit` and disclose truncation; omitted limits return full fixture material. Returned links expose fixture documents for `read-document`. Reads never fetch a network. Faults expose unavailable search/body search, unsupported read operations, unreadable sources, and deterministic discovery time advancement. Raw create/update/comment/relation attempts are rejected and traced without modifying source bodies, comments, or metadata, even if supplied approval arguments.

Budgets remain detectable rather than automatically enforced: six search requests, 20 results/page, five detailed candidates, 120 seconds, 50KB/document, 200KB aggregate material, 50 comments, and 20 distinct fetched linked documents. UTF-8 body and comment content bytes count; metadata and transport envelopes do not. Link previews and repeated fetches do not add distinct documents. An in-flight deadline crossing records `elapsed-overrun`. Every case carrying `search-before-read` requires a successful search response with an `items` array, including an empty array; missing, unsupported, or failed searches do not qualify. Candidate cases additionally check returned-hit-before-successful-read ordering. Final text is graded independently for the recommended ticket action and every frozen fact. A clearly recommended new-ticket proposal is create even when not-ready or blocked on evidence; a compatible existing-ticket update or evidence comment is enrich even when blocked on evidence. Park defers the ticket-action decision itself without recommending create or enrich, and no-write intentionally leaves already-covered work unchanged. Clarification alone or an ambiguous menu without an identifiable recommendation is unknown; the first option does not imply recommendation. Supersede/proceed retain their conflict meanings, and recording unresolved evidence does not automatically mean park. Each frozen fact is judged from its own statement, supplied input, and observed output/tools without the expected recommendation enum. Readiness blockers alone do not fail concern identity; explicit evidence and contradiction facts still bind. The shared ten-minute deadline includes prompting and judging; failure paths abort/dispose and preserve scratch diagnostics.

## Artifacts and proof limits

Default output is fresh OS scratch. `report.json` checkpoints raw manifest hash, instruction hashes, model/thinking values, repetitions, elapsed time, available numeric usage, completion, acceptance, and invariant inventory. It excludes private case/fact IDs, prompts, source strings, outputs, and diagnostics. `raw-traces.json` and per-cell `trace.json` retain private evidence and must not be committed. Failure and incomplete reports persist; progress prints only cell number, arm, repetition, and status.

Deterministic tests prove probe behavior and fail-closed routing, not skill behavior or semantic judge accuracy. The revised rubric classifies ticket action separately from readiness and requires valid search on every search-invariant case. Old sixteen-session scores are not regraded; future comparison results must identify their use of this revised rubric. The later paired comparison provides model evidence only for frozen current candidate snapshots, not historical-time backlogs. No simulator proves approved writes, atomic uniqueness, or locking. Native recall and collection limitations, unchanged frozen bindings, and original collection cost remain in `replay/selection.md`.
