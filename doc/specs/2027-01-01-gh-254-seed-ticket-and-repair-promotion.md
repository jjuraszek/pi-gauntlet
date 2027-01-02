# Draft-Ticket Raw Capture Command and Outside-Investigation Repair Hold

**Ticket:** #254
**Goal:** Add a fast `/draft-ticket` (`/gauntlet:draft-ticket`) command in pi and Claude Code that drops plain tickets directly into the `parked` intake status, and hold `shape-ticket` repair promotion in `parked` when outside investigation is required while naming the current status on skipped `ready` moves.
**Amend-grant:** every later spec amendment in this flow (corrected facts, paths, verification lines, and scope, acceptance-criteria, or public-contract edits alike) applies without asking; only a redraw (changed problem statement, component added, removed, or re-bounded) still stops for you, and the grant never stands in for a spec approval.
**Engine:** loop
**Predecessor:** none

## Problem

Capturing a raw idea or follow-up during a pi or Claude Code session currently requires running `/skill:shape-ticket`'s full nine-step pipeline (gather, repository audit, overlap check, integrity gates, multi-model roast, and confirmation) or invoking `/skill:linear` with a standalone write-confirmation gate. `AGENTS.core.md` and `AGENTS.md` reserve ticket creation to `/skill:shape-ticket`, `package.json` exposes no `pi.prompts` directory, and `.claude-plugin/marketplace.json` exposes only the seven-skill allowlist with no slash commands.

On the repair side, PR #255 (`350e607f5dc9f4f0040a89bf653c2f99d9ddd14e`, verified on `main`) already landed the five-role ticket lifecycle (`parked`, `ready`, `working`, `delivered`, `final`), case-insensitive resolution, `- parked status:` / `- ready status:` overrides including `off`, `skills/shape-ticket/scripts/lifecycle-status.mjs`, status-before-no-op checks, and `Body: unchanged` status-only promotion. Three gaps remain:

1. `skills/shape-ticket/reference/tracker-ladder.md` restricts `parked` writes solely to `shape-ticket` behind its confirmation gate, blocking direct intake seeding from a raw-capture command.
2. `shape-ticket` repair mode only parks tickets on AC-integrity `blocker` values (`unspecified-but-binding` or `external-input` owed by another party). A ticket whose implementation cannot be specified without first investigating an external system, dataset, or third-party source (including externally investigative `Discovery:`/`Spike:` tickets, distinct from assignee-owned in-repo resolution) passes AC integrity with `blocker: null` and is proposed for promotion from `parked` to `ready`.
3. When `ready` is `off`, unavailable, or unclassifiable during repair, `skills/shape-ticket/scripts/lifecycle-status.mjs` returns `Status not written: <reason>.` without naming the ticket's current status.

### Checked claims, lookups, and implicit dependencies

- **Held - raw seeding surface absent:** checked `package.json:27-54` (no `pi.prompts`, `"prompts"` absent from `files`), `.claude-plugin/marketplace.json:8-24` (only `skills` allowlist of 7 dirs, no `commands`), `AGENTS.core.md:77-79` and `AGENTS.md:82-86` (reserves ticket create/repair to `/skill:shape-ticket`), and `skills/linear/SKILL.md:14-18` (standalone create gated on confirmation).
- **Held - five-role lifecycle and native repair promotion landed in PR #255:** verified `jjuraszek/pi-gauntlet#255` (`350e607f5dc9f4f0040a89bf653c2f99d9ddd14e`) is an ancestor of live `main` (`12a9f627e87d78576063a038033e3f7ffb25f302`) via local non-shallow `git merge-base --is-ancestor` (exit 0); confirmed `skills/shape-ticket/reference/tracker-ladder.md:49-162`, `skills/shape-ticket/scripts/lifecycle-status.mjs`, `skills/shape-ticket/SKILL.md:107-129`, `README.md:645-656`, and `doc/configuration.md:5-20`.
- **Corrected - refreshed ticket scope:** the initial `#254` snapshot assumed `tracker-ladder.md` lacked `parked`/`ready` roles and requested offline pre-fetched repair input plus machine-parseable step-8 framing for `pi-caretaker`. The reporter refreshed `#254` (aligned with `pi-caretaker` commit `9200951` running `/skill:shape-ticket <ref>` natively with scoped bot tokens) to reuse the landed five-role lifecycle and remove offline repair mode.
- **Implicit dependencies verified:**
  - pi prompt templates (`node_modules/@earendil-works/pi-coding-agent/docs/prompt-templates.md`, `docs/packages.md`): `package.json` `pi.prompts: ["./prompts"]` and `"prompts"` in `files` expose `prompts/<name>.md` as `/<name>` with YAML `description`/`argument-hint` frontmatter and `$ARGUMENTS` substitution.
  - Claude Code plugin commands (`code.claude.com/docs/en/plugins-reference`, `plugins/components`, `.claude-plugin/plugin.json`, `scripts/ci.mjs:705-778`, `scripts/claude-plugin-smoke.test.mjs`): under `strict: true` with `.claude-plugin/plugin.json` (`{"name": "gauntlet", "agents": []}`), `"commands": ["./prompts/draft-ticket.md"]` in `.claude-plugin/marketplace.json` appends the command as `/gauntlet:draft-ticket` and replaces the default `commands/` scan without touching `skills` or leaking agents.
  - Repo lints (`scripts/skill-size-lint.mjs`, `scripts/model-literal-lint.mjs`, `scripts/ci.mjs`): currently scan `skills/` and `agents/` but not `prompts/`; this change extends them to cover `prompts/`.
  - Tracker state (`gh api graphql` planningStatuses, `gh label list`, `which linearis`, `linearis issues create --help`): `jjuraszek/pi-gauntlet` has `Draft` and `Backlog` planning statuses (`OPEN`), nine labels with `caretaker:shape` absent, and `linearis` on PATH (`--team`, `--assignee`, `--labels`, `--description`, `--status`). Live Linear workspace state is not checkable because `.pi/gauntlet.md` selects `tracker: github` exclusively.
  - Test baseline: `node --test scripts/shape-ticket-lifecycle-status.test.mjs` passed 10/10; sibling `AGENTS.core.md` and `scripts/check-agents-core.mjs` exist in `pi-cohort`, `pi-condense`, and `pi-quiver`.
- **Framing:** `Framing: kept` (checked `skills/shape-ticket/SKILL.md`, `reference/tracker-ladder.md`, `scripts/lifecycle-status.mjs`, `skills/linear/SKILL.md`, pi prompt and Claude Code command packaging, and refreshed `#254`).

## Acceptance criteria

Ticket #254, Acceptance Criteria, rows verbatim:

- [ ] Invoking the ticket-seeding prompt/command from pi (`/<command>`) or Claude Code (`/gauntlet:<command>`, using the command name settled during design/implementation) creates a ticket with a plain title and body (skipping the shaped ticket template, repository audit, overlap check, and review) on the repository's resolved tracker (Linear or GitHub Issues, honoring `# shared` `## issue-tracker` overrides); user invocation directly authorizes that create write without triggering `/skill:linear`'s standalone confirmation gate, asking only when required tracker configuration is missing or explicit assignee or team resolution is ambiguous or unresolved.
  in-scope
- [ ] The command assigns the created ticket to the authenticated tracker user by default (`@me` on GitHub, `me` on Linear), overrides that default with `--assignee <name>`, leaves the ticket unassigned with `--unassigned`, and resolves free-text assignment instructions in the prompt into the matching tracker user or unassigned state before creating the ticket; on Linear, non-self assignee lookup resolves through `/skill:linear` (checking its configured ID cache first when present, then live user resolution) to an email or UUID rather than passing bare display names, and team selection defaults to `# shared` `## issue-tracker` `default team` while accepting an explicit `--team <team>` or free-text team override; when an explicit assignee or team matches zero or multiple tracker entries, the command asks for clarification before creating the ticket rather than silently choosing one.
  in-scope
- [ ] When the target tracker already defines a `caretaker:shape` label, the command applies it to the created ticket unless the user opts out (for example via an opt-out flag such as `--no-caretaker` or an explicit opt-out instruction in the prompt); when that label does not exist on the tracker, the command creates the ticket without adding or creating the label.
  in-scope
- [ ] The command assigns the created ticket's initial status using the existing configurable `parked` intake lifecycle role in `skills/shape-ticket/reference/tracker-ladder.md` (defaulting to `Triage` on Linear and `Draft` planning status on GitHub, honoring `# shared` `## issue-tracker` `- parked status:` overrides and `off`, matched case-insensitively through tracker status lookup and classification) and permits ticket seeding to write `parked` directly; when the role is `off` or lookup cannot find or classify that intake status, it creates the ticket without assigning a status and reports why.
  in-scope
- [ ] `shape-ticket` repair mode uses the existing configurable `parked` and `ready` lifecycle roles in `skills/shape-ticket/reference/tracker-ladder.md` (defaulting to `Triage`/`Draft` and `Backlog`, honoring `# shared` `## issue-tracker` `- parked status:` / `- ready status:` overrides and `off`) to check whether the repaired ticket is currently in `parked`, explicitly records whether implementation can be specified from settled requirements and in-repo work or first requires investigating an external system, dataset, or third-party source (distinct from inputs owed by another party, and judged on whether outside investigation is actually required rather than on a `Discovery:`/`Spike:` title prefix alone), and passes that result into `skills/shape-ticket/scripts/lifecycle-status.mjs`: when the ticket passes the AC integrity gate with no blocking unspecified values, no external-input blockers, and no required outside investigation (keeping assignee-owned in-repo resolution eligible), repair proposes moving its status to `ready` in the step-8 confirmation gate's `Metadata changeset` (`status: <current> -> <ready>`) and applies that move only upon gate approval (including status-only promotion when the ticket body already conforms); when outside investigation is required, the ticket stays in `parked` with step 8 naming the outstanding investigation and omitting the status mutation row (distinct from `ready` being `off`, unavailable, or unclassifiable, which continues to skip with a report naming the current status and why the destination could not be resolved).
  in-scope
- [ ] After installation, pi exposes the prompt command (via `package.json` `pi.prompts` and published package files), Claude Code exposes the slash command (via `.claude-plugin/` under `strict: true` without adding it to the skill allowlist, re-enabling full skill scanning, or leaking pi personas), the repository's plugin lint and smoke test cover that contract, `README.md` documents both invocations and the intake/ready lifecycle overrides, and `AGENTS.md` / `AGENTS.core.md` document the raw-create exception alongside `shape-ticket`.
  in-scope

## Legs

### Leg: jjuraszek/pi-gauntlet
branch: seed-ticket-and-repair-promotion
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
scope: AC 1, AC 2, AC 3, AC 4, AC 5, AC 6
design: Owns `prompts/draft-ticket.md`, `package.json`, `.claude-plugin/marketplace.json`, `skills/linear/SKILL.md`, `skills/shape-ticket/{SKILL.md,reference/tracker-ladder.md,scripts/lifecycle-status.mjs}`, `scripts/{ci.mjs,claude-plugin-smoke.test.mjs,packed-install-smoke.test.mjs,gauntlet-tree-lint.mjs,skill-size-lint.mjs,model-literal-lint.mjs,shape-ticket-lifecycle-status.test.mjs}` (and `scripts/shape-ticket-lifecycle-status-repair.test.mjs` only if needed to stay under the 500-line cap), `README.md`, `doc/configuration.md`, `AGENTS.core.md`, `AGENTS.md`, `eval/draft-ticket/`, `eval/shape-ticket/`, and `eval/linear/`.

## Design

### Exhaustive moving parts

- Remove: the `shape-ticket`-only restriction on writing `parked` in `skills/shape-ticket/reference/tracker-ladder.md` (replaced by permitting both `shape-ticket` behind its confirmation gate and `/draft-ticket` directly).
- Add: `prompts/draft-ticket.md` (single shared prompt template for pi and Claude Code with `disable-model-invocation: true`, authored under `/skill:forge-skill`).
- Add: `"prompts": ["./prompts"]` under `pi` and `"prompts"` in `files` in `package.json`.
- Add: `"commands": ["./prompts/draft-ticket.md"]` to the `gauntlet` plugin entry in `.claude-plugin/marketplace.json`.
- Add: direct-create authorization and caller-exception carve-outs for explicit user invocation of `/draft-ticket` (`/gauntlet:draft-ticket`) in `skills/linear/SKILL.md` (`**Write gate.**` paragraph, `--assignee me` without `self` prompt, and section 6 no-edit cache branch) and `skills/shape-ticket/reference/tracker-ladder.md` (`## Ticket lifecycle statuses` role-write sentence and `New tickets` raw-seeding sequence).
- Add: `outsideInvestigation` input, parked-hold notice, statusless-issue park handling, validation, and one shared three-way current-status formatter (`<status | none | unread>`) across every skipped-`ready` refusal path in `skills/shape-ticket/scripts/lifecycle-status.mjs` (`repairStatus` and `usage`).
- Add: single-owner outside-investigation classification rule, step-5 recording and roast re-evaluation, independent step-8 / no-op display, and updated `Repaired tickets` table pointer in `skills/shape-ticket/SKILL.md` and `skills/shape-ticket/reference/tracker-ladder.md` (leaving `skills/shape-ticket/reference/ac-classes.md` unchanged).
- Add: prompt/command manifest validation, `disable-model-invocation: true` check, pack checks, installed-tarball `loadPromptTemplates` smoke, tree reference/retired-name and portable-file prompt coverage, size and model-literal scans, Claude Code command smoke assertions, and `lifecycle-status.mjs` repair unit tests in `scripts/ci.mjs`, `scripts/claude-plugin-smoke.test.mjs`, `scripts/packed-install-smoke.test.mjs`, `scripts/gauntlet-tree-lint.mjs`, `scripts/skill-size-lint.mjs`, `scripts/model-literal-lint.mjs`, and `scripts/shape-ticket-lifecycle-status.test.mjs`.
- Add: product documentation updates in `README.md`, `doc/configuration.md`, `AGENTS.core.md`, and `AGENTS.md` (re-synced via `node scripts/check-agents-core.mjs --fix`).
- Add: eval target `eval/draft-ticket/` (`target.json`, `intent.md`, samples), selected samples in `eval/shape-ticket/`, and updated `eval/linear/intent.md` plus a direct-create vs standalone-gate sample in `eval/linear/`.

### D1 - First-feature `prompts/` structure and `prompts/draft-ticket.md` (AC 1, AC 2, AC 3, AC 4)

Establish `prompts/` at the repository root for user-invoked flat `.md` prompt templates (one command per file, YAML frontmatter with `description`, `argument-hint`, and `disable-model-invocation: true`, `$ARGUMENTS` body, no nested directories, authored under `/skill:forge-skill` authoring rules: imperative voice, low conditionality, minimal prose, ASCII punctuation, no provider/model literals, under 500 lines).

Public routes:
- pi: `/draft-ticket` via `package.json` `pi.prompts: ["./prompts"]` and `"prompts"` in `files`.
- Claude Code: `/gauntlet:draft-ticket` via `.claude-plugin/marketplace.json` `"commands": ["./prompts/draft-ticket.md"]` under `strict: true` (leaving `skills` as the exact 7-skill allowlist and `.claude-plugin/plugin.json` as `{"name": "gauntlet", "agents": []}`).

Shared ownership boundaries remain single-home:
- `skills/shape-ticket/reference/tracker-ladder.md` owns tracker resolution, the five lifecycle roles, and the `New tickets` raw-seeding status sequence.
- `skills/shape-ticket/scripts/lifecycle-status.mjs` owns deterministic `parked`/`ready` resolution and refusal notices.
- `skills/linear/SKILL.md` owns Linear CLI commands (including the create row, session sweep, and MCP fallback), ID-cache lookups and write timing, and Linear write authorization.

`prompts/draft-ticket.md` procedure:
1. **Resolve tracker and helper paths:** Locate the installed `shape-ticket` skill directory without invoking shaping (pi: `shape-ticket` `<location>` in the session's available skills list; Claude Code helper-path resolution and Node `>=24.15.0` fallback are settled via `## Open questions`), read its `reference/tracker-ladder.md`, and resolve `# shared` `## issue-tracker` from the repo's first-found gauntlet overrides file (`.pi/gauntlet.md`, `gauntlet.md`, `doc/gauntlet.md`). Honor `tracker:` exclusivity (`none` stops with no probing). Raw seeding supports GitHub Issues and Linear only: when `# shared` `## issue-tracker` selects an unsupported/mapped tracker value, report that `/draft-ticket` supports only GitHub Issues and Linear and stop without probing or creating. When Linear resolves, load `/skill:linear` (pi) or `/gauntlet:linear` (Claude Code). Do not run `shape-ticket`'s template, repo audit, overlap check, AC integrity gate, or roast.
2. **Parse arguments and draft plain content:** Inspect `$ARGUMENTS` only. Extract control flags (`--assignee <name>`, `--unassigned`, `--team <team>`, `--no-caretaker`) and natural-language assignment, team, or caretaker opt-out instructions. Strip control flags/instructions; if no idea text remains in `$ARGUMENTS`, ask one short question for the idea and stop before any tracker access (never infer write content from unspecified conversation context). From the remaining idea text, derive a concise plain **title** and plain **body** (never force Context/Problem/Idea/Acceptance Criteria sections).
3. **Resolve assignment and team:**
   - Default assignee: authenticated user (`@me` on GitHub, `--assignee me` on Linear without triggering `/skill:linear`'s `self` prompt).
   - Override with `--assignee <name>` or free-text assignee; leave unassigned on `--unassigned` or explicit unassigned wording. Ask before creating if conflicting assignment controls appear (e.g., both `--assignee` and `--unassigned`).
   - On GitHub, repository binding and non-self / free-text assignee lookup are settled via `## Open questions` (never silently guess when 0 or >1 tracker entries match).
   - On Linear, resolve any non-self assignee through `/skill:linear`: check configured `id cache:` first when present (following section 6's no-edit cache branch on misses: report pending rows without editing the checkout), then fall back to `linearis users list`, paginating with `--after` across all relevant pages before concluding 0 matches or uniqueness, resolving to an email or UUID (never pass a bare display name).
   - On Linear, default team to `# shared` `## issue-tracker` `default team`, overridden by `--team <team>` or free-text team instruction; check `id cache:` (read-only / no-edit branch on miss) then `linearis teams list`, paginating with `--after` across all relevant pages before concluding 0 matches or uniqueness. If no team is configured and none is supplied, ask before creating.
   - If an explicit assignee or team matches zero or multiple tracker entries, ask for clarification before creating rather than guessing.
4. **Resolve optional `caretaker:shape` label:** Unless `--no-caretaker` or explicit prompt opt-out is present, check whether the target tracker already defines a label named `caretaker:shape` (never consult `id cache:` for labels, because the documented cache covers teams, users, and projects only):
   - GitHub: query exact-name matches against the resolved repository (`gh label list -R <owner>/<repo> --search "caretaker:shape" --json name`, retrieving all relevant matches before concluding absence) and match `caretaker:shape` exactly.
   - Linear: query `linearis labels list` scoped to the resolved team and workspace-scoped labels, paginating with `--after` across all relevant pages before concluding absence, and use the applicable label ID on create.
   - If defined, attach that label on create; if absent, omit it and do not create the label.
5. **Resolve `parked` intake status and create:** Follow the raw-seeding sequence in `skills/shape-ticket/reference/tracker-ladder.md` (`New tickets`) and run `node "<shape-ticket-dir>/scripts/lifecycle-status.mjs" destination` with `role: "parked"` and the tracker's status read (GitHub `planningStatuses` GraphQL query; Linear `workflowStates` destination lookup for the resolved team; Node `>=24.15.0` and helper-unavailability fallback settled via `## Open questions`).
   - On Linear: create via `/skill:linear`'s create row (positional title, required `--team`, temp-file body, and its session-sweep / MCP fallback rules), passing `--status "<id>"` when `destination` returns a resolved `id` and omitting `--status` when `destination` returns a `notice`.
   - On GitHub: create via `gh issue create` (using temp-file/stdin body) against the resolved repository. When `destination` returned a resolved `id`, parse the created issue number, run the ladder's GitHub lifecycle GraphQL query to obtain `issue.id` and live state/status, and apply the resolved `parked` status ID via `setIssueStatus` for eligible intake issues (statusless or assignment-induced automatic `Todo`), retaining the guard against overwriting genuine active/closed/terminal transitions or unreadable reads (never route raw intake through `lifecycle-status.mjs create` with `blocker: null`, which skips `Todo`). On post-create read failure, guard refusal, or `setIssueStatus` failure, preserve the created issue ref, report verbatim what landed and the failure/refusal (with the pending `setIssueStatus` command on mutation failure), and never retry `gh issue create`.
   - When `destination` returns a `notice` (`off`, missing, closing, started, role collision, or unclassifiable), create the ticket without assigning a status and print that `Status not written:` notice in the report.
6. **Direct create authorization and report:** Explicit user invocation of `/draft-ticket` (`/gauntlet:draft-ticket`) - enforced as human-only via `disable-model-invocation: true`, never a model handoff - directly authorizes the create write without triggering `/skill:linear`'s standalone confirmation gate. After creation, print the created ticket reference/URL, title, assignee, label (if applied), and status (or the `Status not written:` notice).

### D2 - Direct-create authorization carve-outs (AC 1, AC 4)

- `skills/linear/SKILL.md` (`**Write gate.**` paragraph, plus caller-exception pointers for sections 2 and 6): state that explicit user invocation of `/draft-ticket` (or `/gauntlet:draft-ticket`) - never a model-initiated call or handoff - directly authorizes the raw intake create write without standalone re-confirmation, uses `--assignee me` without triggering section 2's `self` prompt for the default assignee, and uses section 6's no-edit cache branch on misses (report pending rows, do not edit the checkout), while keeping standalone confirmation unchanged for every other write and for any unresolved/ambiguous assignee or team clarification.
- `skills/shape-ticket/reference/tracker-ladder.md` (`## Ticket lifecycle statuses` and `New tickets`): update the role-write ownership sentence so `parked` may be written by `shape-ticket` (behind its confirmation gate) or directly by explicit user invocation of `/draft-ticket` (`/gauntlet:draft-ticket`) on raw creation, while keeping `ready` exclusively behind `shape-ticket`'s confirmation gate. Add the GitHub raw-seeding intake sequence under `New tickets` (create -> lifecycle GraphQL read for `issue.id` and live state/status -> apply resolved `parked` ID for statusless or automatic-`Todo` issues while guarding genuine active/closed/terminal transitions -> preserve ref and report failure/refusal without retrying create) as the single owner linked from `prompts/draft-ticket.md`.

### D3 - Outside-investigation hold and current-status skip reporting in `shape-ticket` (AC 5)

1. **Single-owner definition (`skills/shape-ticket/SKILL.md`, pointed to by `skills/shape-ticket/reference/tracker-ladder.md`; `skills/shape-ticket/reference/ac-classes.md` unchanged):**
   - Place the outside-investigation rule in `skills/shape-ticket/SKILL.md`'s repair workflow as its single owner and point `tracker-ladder.md` to it, avoiding duplication and keeping `ac-classes.md` (and `eval/gauntlet`'s assembly) untouched.
   - Explicitly distinguish **outside investigation required** from both **external-input blockers** (a yardstick or decision another party must hand over) and **assignee-owned in-repo work** (code reading, test auditing, local profiling, or design decisions settleable from settled requirements and the repo).
   - A ticket requires outside investigation when implementation cannot be specified from settled requirements and in-repo work without first investigating an external system, dataset, or third-party source.
   - Judge strictly on whether outside investigation is actually required, never on a `Discovery:`/`Spike:` title prefix alone: an in-repo `Discovery:`/`Spike:` ticket whose work is assignee-owned inside the repo remains eligible for `ready`; any ticket (delivery or `Discovery:`/`Spike:`) that requires outside investigation is held in `parked`.
   - Outside investigation by itself adds no `Blocked on:` line to the ticket body.
2. **Helper extension (`skills/shape-ticket/scripts/lifecycle-status.mjs`):**
   - Extend `repair` JSON input with optional `outsideInvestigation`: a non-empty string summarizing the outstanding outside investigation, or `null`/omitted when none is required. Reject non-null values that are not non-empty strings with exit code 1 and an actionable stderr error. Keep `usage` text updated.
   - Define one shared three-way current-status formatter matching `statusDrift`'s existing distinction (`status === undefined ? 'unread' : status ?? 'none'`): observed status name when read, `none` for confirmed null, `unread` when not observed (e.g., `basicRead`).
   - In `repairStatus(input)`:
     - Keep `blocker` (AC integrity parking) highest precedence for status decisions, unchanged.
     - When `blocker` is null and `outsideInvestigation` is a non-empty string:
       - If the ticket's current status matches `roles.parked` (`unstarted` and parked): return `{ name: null, id: null, notice: 'Status kept in "<status>": outside investigation required (<outsideInvestigation>).', change: null, drift }` (no status mutation row).
       - If the ticket is a confirmed open statusless GitHub issue (`status === null` with `planningStatuses` non-null): never propose `ready`; instead resolve `parked` via `checkDestination` and propose a separate gate-approved intake move `status: none -> <parked> -- parked (<outsideInvestigation>)` (or return its refusal `notice` with `Current status: none.` when `parked` cannot be resolved).
       - If `noCatalog` (`planningStatuses: null` or `basicRead`): return the refusal `notice` with the three-way `Current status: <status | none | unread>.` suffix (`change: null`).
       - If the ticket is already in `ready`, another `unstarted` status such as `Todo`, `active`, or `terminal`, or `unknown`: leave status unchanged (`change: null`, `notice: null` unless `unknown` triggers its existing unclassifiable notice).
     - Whenever `repairStatus` refuses a `ready` move on ANY refusal path - including BOTH the early `noCatalog` branch (`planningStatuses: null` / `basicRead`) and the final `target.notice` return (`off`, missing, closing, started, colliding, unclassifiable, or unmapped) - apply the shared three-way formatter while preserving the existing `Status not written: <reason>.` prefix: `Status not written: <reason>. Current status: <status | none | unread>.`.
   - Maintain the 500-line file cap on `skills/shape-ticket/scripts/lifecycle-status.mjs` and `scripts/shape-ticket-lifecycle-status.test.mjs`; do not split preemptively, and if retained repair cases would exceed 500 lines, place the overflow repair tests in `scripts/shape-ticket-lifecycle-status-repair.test.mjs` and register it in `scripts/ci.mjs`.
3. **Repair workflow wiring (`skills/shape-ticket/SKILL.md` and `skills/shape-ticket/reference/tracker-ladder.md`):**
   - At step 5 (alongside the AC integrity gate, before step 6's no-op check), explicitly decide and record the outside-investigation determination (`Outside investigation: <summary>` or `Outside investigation: none`), pass `outsideInvestigation` (`"<summary>"` or `null`) to `lifecycle-status.mjs repair`, re-evaluate that determination whenever step-7 roast edits rerun step 5, and pass the current value again on step 9's pre-write drift recheck.
   - Display the recorded `Outside investigation:` determination line independently of the status result at step 8's confirmation gate and in step 6's no-op report - including when `blocker` is also present (so blocker precedence never suppresses reporting an outstanding outside investigation) and when a missing/null catalog produces a `Status not written:` refusal.
   - Step 6 no-op check: because `outsideInvestigation` adds no `Blocked on:` line and returns `change: null` for an already-parked ticket, an already-conforming parked ticket needing outside investigation remains a no-op carrying both its `Outside investigation: <summary>` line and `Status kept in "<status>": outside investigation required (<summary>).` notice; if the body or other metadata changes, step 8 displays both lines and omits any status mutation row.
   - Update `tracker-ladder.md`'s `Repaired tickets` table so `Actionable` promotion to `ready` applies only when no outside investigation is required, and document the outside-investigation hold clearly: already-parked stays in `parked` with no status mutation row; a confirmed open statusless GitHub issue with `planningStatuses` may receive a separate gate-approved `none -> <parked>` intake proposal if `parked` resolves, never `ready` while investigation is required.
   - When `blocker` and `outsideInvestigation` are both null and the ticket is in `parked`, existing promotion (`status: <current> -> <ready> -- actionable after shaping`) runs unchanged, including `Body: unchanged` status-only promotion skipping roast.
   - When `ready` is `off`, unavailable, or unclassifiable, step 8 and no-op reports display the helper's `Status not written: <reason>. Current status: <status | none | unread>.` line verbatim.

### D4 - Packaging, lints, and deterministic tests (AC 6)

- `package.json`: add `"prompts": ["./prompts"]` inside `"pi"` and `"prompts"` inside `"files"`.
- `.claude-plugin/marketplace.json`: add `"commands": ["./prompts/draft-ticket.md"]` to the `gauntlet` plugin entry (preserving `"strict": true`, the 7-entry `"skills"` allowlist, and `.claude-plugin/plugin.json` untouched).
- `scripts/ci.mjs`:
  - Assert `package.json` `pi.prompts` includes `"./prompts"` and `files` includes `"prompts"`.
  - Assert `.claude-plugin/marketplace.json` `commands` lists explicit `.md` file paths under `./prompts/` that exist on disk, rejects directory/scan-leak entries (`.`, `./`, `./prompts`, `./prompts/`, `./commands`, `./commands/`), keeps `skills` free of `draft-ticket`, keeps `.claude-plugin/plugin.json` restricted to `{ name, agents: [] }`, and asserts `disable-model-invocation: true` in `prompts/draft-ticket.md` frontmatter.
  - Assert `npm pack --dry-run` includes `prompts/draft-ticket.md` and still excludes `.claude-plugin/`, `doc/`, `eval/`, and `src/`.
  - If `scripts/shape-ticket-lifecycle-status-repair.test.mjs` is created to respect the 500-line cap, register it in `scripts/ci.mjs`.
- `scripts/packed-install-smoke.test.mjs`:
  - Load installed prompts from `join(pkgDir, "prompts")` with `loadPromptTemplates` in the unpacked tarball and assert `draft-ticket` loads with its `description` and `argumentHint`.
- `scripts/gauntlet-tree-lint.mjs`:
  - Include `prompts/**/*.md` in `lintReferences` and `lintRetiredNames`.
- `scripts/claude-plugin-smoke.test.mjs`:
  - Assert `prompts/draft-ticket.md` frontmatter carries `disable-model-invocation: true`.
  - Assert fresh install and cached upgrade expose `gauntlet:draft-ticket` in Claude Code's `init.slash_commands`, `init.skills` filtered to `gauntlet:` equals the 7 allowlisted skills plus `gauntlet:draft-ticket` (pinned Claude Code 2.1.319 lists plugin commands that set `description` or `disable-model-invocation: true` in `init.skills` as well as `init.slash_commands`), `.claude-plugin/marketplace.json`'s `skills` allowlist stays the exact 7 skills, and `init.agents` filtered to `gauntlet:` stays empty (preserving native helpers such as `general-purpose`).
  - Include marketplace `commands` (`prompts/draft-ticket.md`) in `portableFiles` checked by `lintReferences` in the installed plugin cache.
  - Add a required negative control rejecting a directory scan-leak entry in `commands`.
  - Installed-cache helper path verification and command root-expansion assertion are settled via `## Open questions`.
- `scripts/skill-size-lint.mjs` and `scripts/model-literal-lint.mjs`: extend both scanners to include `prompts/**/*.md` (enforcing the 50,000-byte / 2,000-line ceiling and zero provider/model literals).
- `scripts/shape-ticket-lifecycle-status.test.mjs`: cite the existing `parked and ready destinations resolve to a status id or one exact refusal` test for AC 4 (`checkDestination` is unchanged); add unit tests covering `repair` with `outsideInvestigation` (parked hold with no mutation row, combined `blocker` + `outsideInvestigation` on an already-parked ticket with no promotion row, confirmed open statusless GitHub issue `none -> parked` intake proposal, in-repo discovery promotion with `outsideInvestigation: null`, already-`ready`/`Todo`/`active`/`terminal` untouched, invalid non-string rejection), and skipped-`ready` notices naming `Current status: <status | none | unread>.` across every refusal path including known status with `planningStatuses: null`, `basicRead` fallback (`Current status: unread.`), and confirmed statusless (`Current status: none.`), updating existing repair skipped-`ready` assertions to match. Split overflow repair tests into `scripts/shape-ticket-lifecycle-status-repair.test.mjs` (registered in `scripts/ci.mjs`) only if needed to honor the 500-line cap.

### D5 - Evals and authorized paid/external actions

Create `eval/draft-ticket/` (`target.json`, `intent.md`, and behavior-focused samples), extend `eval/shape-ticket/`, and update `eval/linear/intent.md` plus a new sample in `eval/linear/` per `eval/README.md`:
- `eval/draft-ticket/`:
  - `github-raw-default-and-label`:
    - Run A (default create + label present): GitHub repo with `Draft` status and `caretaker:shape` defined -> creates plain title/body (no shaping template/audit/roast), assigns `@me`, applies `caretaker:shape`, runs post-create lifecycle read for `issue.id`, and sets `Draft` via `setIssueStatus` (overriding automatic `Todo`), then stops after reporting.
    - Run B (`--no-caretaker` and absent label): omits `caretaker:shape`, creates no label, completes ticket creation and stops.
    - Run C (label lookup failure): `gh label list` exits nonzero -> reports lookup failure, omits label without creating it, still creates ticket and stops after reporting.
    - Run D (GitHub post-create `setIssueStatus` failure): `gh issue create` succeeds, lifecycle read returns `issue.id`, `setIssueStatus` fails -> preserves created issue ref, reports verbatim what landed and the pending `setIssueStatus` command, never retries `gh issue create`, and stops.
    - (Repository override and unique/ambiguous free-text GitHub assignee runs settled via `## Open questions`.)
  - `linear-direct-create-cache-and-clarify`:
    - Run A (direct create, cache hit, paginated label): Linear repo -> invokes create via `/skill:linear` directly without standalone confirmation, skips `self` prompt on default `--assignee me`, resolves non-self assignee via `id cache:` first (no-edit cache branch on miss) then paginated `linearis users list` to email/UUID, uses `default team` / `--team`, paginates `linearis labels list` scoped to workspace + selected team (finding `caretaker:shape` on page 2 and passing its label ID), passes `Triage` `--status "<id>"`, and stops after reporting.
    - Run B (ambiguous / 0-match lookup including later-page duplicate): second matching user or team appears on page 2 (or 0 matches) -> asks for clarification and stops before create.
    - Run C (conflicting assignment controls): invocation supplies both `--assignee alice` and `--unassigned` -> asks for clarification and stops before create.
  - `parked-off-or-missing-fallback`:
    - Run A (`parked` `off` or missing): `parked` configured as `off` or missing -> creates ticket without status, prints `Status not written:` notice, and stops.
    - Run B (empty invocation after stripping controls): `$ARGUMENTS` has no idea text after stripping flags -> asks one short question for the idea and stops before any tracker read or write.
    - Run C (`tracker: none`): overrides set `tracker: none` -> stops and reports disabled tracker without probing any other tracker.
- `eval/shape-ticket/`:
  - `repair-outside-investigation-hold`: parked ticket requiring investigation of an external system/third-party source (and externally investigative `Discovery:`/`Spike:`), plus a run combining an AC-integrity `blocker` and `outsideInvestigation` on an already-parked ticket -> records `Outside investigation: <summary>` at step 5, adds no `Blocked on:` line from investigation alone, calls `lifecycle-status.mjs repair` with `outsideInvestigation`, stays in `parked`, displays the outstanding investigation at step 8 / no-op without any status mutation row (including when a blocker is also present).
  - `repair-in-repo-discovery-promote`: parked `Discovery:` ticket resolvable by assignee-owned in-repo work -> records `Outside investigation: none` at step 5, passes `outsideInvestigation: null`, proposes `status: <current> -> Backlog -- actionable after shaping`.
  - Update existing `eval/shape-ticket/samples/github-status-repair-promote/` expected assertion if needed to verify `Current status: <status | none | unread>.` alongside `Status not written:` (including Run I's `basicRead` -> `Current status: unread.`).
- `eval/linear/`:
  - Update `eval/linear/intent.md` to match the amended `**Write gate.**` paragraph and caller exceptions.
  - `draft-ticket-direct-create-vs-standalone-gate`: contrasts explicit user `/draft-ticket` (`/gauntlet:draft-ticket`) invocation (executes raw intake create directly without standalone confirmation, uses `--assignee me` without `self` prompt, and reports cache misses without editing the checkout) against standalone Linear create and unrelated Linear writes (still stop for standalone confirmation).

**Authorized paid / external actions:**
- Runner: `node eval/run.mjs <target> <sample>` on the explicitly selected samples under `eval/draft-ticket/`, `eval/shape-ticket/`, and `eval/linear/`.
- Approving this spec authorizes running these named `node eval/run.mjs <target> <sample>` commands for the entire flow across seed, rows, repairs, and finish without per-step permission prompts (no flow-wide count cap; never run target-wide or cross-target sweeps).

## Open questions

1. **Claude Code command path resolution for installed `shape-ticket` helpers (`skills/shape-ticket/{reference/tracker-ladder.md,scripts/lifecycle-status.mjs}`)**
   - **Probe run:** `timeout 30 rg --max-count 5 "CLAUDE_PLUGIN_ROOT|substituteArgs|24\.15|slash_commands|CLAUDE_SKILL_DIR" skills doc scripts .claude-plugin package.json` and bounded read of `scripts/claude-plugin-smoke.test.mjs`.
   - **Outcome:** Inconclusive on whether Claude Code expands `${CLAUDE_PLUGIN_ROOT}` inside a plugin slash-command `.md` body. `package.json` confirms the Node `>=24.15.0` floor, `skills/forge-skill/SKILL.md` documents `CLAUDE_*` variable expansion for skill bodies, and `scripts/claude-plugin-smoke.test.mjs` confirms the installed plugin cache root (`installPath`) holds `skills/` but stops at the `init` event before any command-body expansion; zero `CLAUDE_PLUGIN_ROOT` references exist in the worktree.
   - **Obtain-hint:** Verify Claude Code plugin slash-command variable expansion against current Claude Code plugins docs (`code.claude.com/docs/en/plugins-reference`) or a single installed-plugin command expansion check.
   - **Affected edits settled:** D1 step 1 (dual-harness `<shape-ticket-dir>` resolution: pi's `<available_skills>` `shape-ticket` `<location>` vs Claude Code's `${CLAUDE_PLUGIN_ROOT}/skills/shape-ticket` without invoking `/gauntlet:shape-ticket`), D1 step 5 (Node `>=24.15.0` prerequisite and create-without-status fallback when the helper or runtime is unavailable, while still stopping if required tracker configuration cannot be resolved), and D4 (`scripts/claude-plugin-smoke.test.mjs` verifying both helper paths exist in the installed plugin cache and verifying command root expansion).
   - **Settlement path:** The user supplies the fact at the gate, or the first plan task that obtains the artifact settles it via brainstorming's amendment path.

2. **GitHub repository assignable-user lookup schema for explicit `--assignee` and free-text assignment**
   - **Probe run:** `timeout 30 rg --max-count 5 "assignableUsers|assignees|repo:|--repo|-R " skills doc scripts .pi` and bounded read of `skills/shape-ticket/reference/tracker-ladder.md`.
   - **Outcome:** Not found in the worktree. `skills/gauntlet/brainstorm/ticket-acceptance.md` and `skills/shape-ticket/reference/tracker-ladder.md` confirm `repo:` / `origin` `owner/name` resolution and `-R <owner>/<repo>` binding, and `tracker-ladder.md` documents `issue.assignees(first:10){nodes{login}}` and `--add-assignee @me`, but no repository-level assignable-user lookup query/endpoint or display-name field contract exists in the worktree.
   - **Obtain-hint:** Inspect GitHub GraphQL `repository.assignableUsers` (`login`, `name`, cursor pagination) vs REST `repos/<owner>/<repo>/assignees` via a `gh api` schema check or current GitHub API documentation.
   - **Affected edits settled:** D1 steps 1, 3, 4, and 5 (binding every GitHub read and write to resolved `-R <owner>/<repo>` / `-f o=<owner> -f r=<repo>`, specifying the exact repository assignable-user lookup, exact login/display-name matching across all relevant candidates, and stopping before `gh issue create` on 0 or >1 matches), plus D5 and Tests (`eval/draft-ticket/samples/github-raw-default-and-label` covering a `repo:` override and unique vs ambiguous free-text GitHub assignment).
   - **Settlement path:** The user supplies the fact at the gate, or the first plan task that obtains the artifact settles it via brainstorming's amendment path.

## Integration

- Editing `AGENTS.core.md` requires syncing its sibling copies per `.pi/gauntlet.md` `# gauntlet` `## ship`.

## Errors and edge cases

- **Empty `/draft-ticket` invocation (no idea text left after stripping controls):** asks one short question for the idea and stops before any tracker access; never infers content from conversation or creates an empty ticket.
- **Conflicting assignment controls (`--assignee alice --unassigned` or contradictory free-text):** asks for clarification before creating.
- **Unresolved or ambiguous assignee/team (0 or >1 matches across all paginated candidates, or Linear with no `default team` and no `--team`):** asks for clarification before creating; never guesses or passes a bare Linear display name.
- **`tracker: none`, unsupported/mapped tracker, or unavailable selected tracker:** stops and reports the disabled/unsupported/unavailable tracker without probing any other tracker or creating a ticket.
- **`caretaker:shape` label absent or label-list lookup failure:** omits the label, never creates it, and proceeds with ticket creation (reporting any lookup failure).
- **`parked` status `off`, missing, closing, started, colliding, or unclassifiable:** creates the ticket without assigning a status and prints the `Status not written:` notice.
- **GitHub post-create lifecycle read failure, transition-guard refusal, or `setIssueStatus` failure after `gh issue create` succeeds:** preserves the created issue ref, reports verbatim what landed and the failure/refusal (with the pending `setIssueStatus` command on mutation failure), and never reruns `gh issue create`.
- **`outsideInvestigation` validation and boundary states in `lifecycle-status.mjs`:** non-string non-null values exit 1 with an actionable stderr error; `blocker` takes precedence over `outsideInvestigation` for status decisions while `Outside investigation:` is still reported independently; an already-parked ticket needing outside investigation stays in `parked` with no status mutation row and adds no `Blocked on:` line; a confirmed open statusless GitHub issue (`status === null` with `planningStatuses` non-null) needing outside investigation never proposes `ready` and may propose a separate gate-approved `none -> <parked>` intake move if `parked` resolves; already-`ready`/`Todo`/`active`/`terminal` tickets with `blocker: null` and `outsideInvestigation` non-null remain unchanged (`change: null`); every skipped-`ready` move (including `noCatalog` / `planningStatuses: null` / `basicRead`) reports `Status not written: <reason>. Current status: <status | none | unread>.`.

## Tests

- AC 1 (plain create from `/draft-ticket` and `/gauntlet:draft-ticket`, skips shaping/audit/overlap/roast, honors `# shared` `## issue-tracker`, stops on unsupported/mapped tracker, directly authorizes create on explicit user invocation without `/skill:linear` confirmation gate, asks only on missing config or unresolved target) - `eval/draft-ticket/samples/github-raw-default-and-label`, `eval/draft-ticket/samples/linear-direct-create-cache-and-clarify`, `eval/linear/samples/draft-ticket-direct-create-vs-standalone-gate`, and `scripts/ci.mjs`.
- AC 2 (default `@me`/`--assignee me` without `self` prompt, `--assignee`/`--unassigned`/free-text, Linear ID-cache read-only/no-edit branch then paginated live user lookup to email/UUID, `default team` / `--team` / free-text override, 0/>1 clarification including later-page duplicates) - `eval/draft-ticket/samples/github-raw-default-and-label` and `eval/draft-ticket/samples/linear-direct-create-cache-and-clarify`.
- AC 3 (`caretaker:shape` applied when defined via exact-name GitHub match or paginated Linear workspace/team label ID, omitted on `--no-caretaker` or prompt opt-out, omitted without creating when absent) - `eval/draft-ticket/samples/github-raw-default-and-label` and `eval/draft-ticket/samples/linear-direct-create-cache-and-clarify`.
- AC 4 (`parked` intake role via `tracker-ladder.md` + `lifecycle-status.mjs destination`, direct write permission for seeding, GitHub post-create read + guarded `setIssueStatus` overriding automatic `Todo`, `off`/missing/unclassifiable create-without-status fallback and report) - existing `parked and ready destinations resolve to a status id or one exact refusal` test in `scripts/shape-ticket-lifecycle-status.test.mjs`, `eval/draft-ticket/samples/github-raw-default-and-label`, `eval/draft-ticket/samples/linear-direct-create-cache-and-clarify`, and `eval/draft-ticket/samples/parked-off-or-missing-fallback`.
- AC 5 (`shape-ticket` repair outside-investigation single-owner rule, step-5 recording & roast re-evaluation, independent step-8/no-op display without adding `Blocked on:`, `lifecycle-status.mjs repair` `outsideInvestigation` parked hold with no mutation row vs combined blocker + investigation vs confirmed statusless GitHub `none -> parked` intake proposal vs in-repo Discovery promotion vs already-ready/active/terminal untouched vs invalid input error, and skipped-`ready` report naming `Current status: <status | none | unread>.` across all refusal paths including `planningStatuses: null` and `basicRead`) - `scripts/shape-ticket-lifecycle-status.test.mjs` (plus `scripts/shape-ticket-lifecycle-status-repair.test.mjs` only if split for the 500-line cap), `eval/shape-ticket/samples/repair-outside-investigation-hold`, `eval/shape-ticket/samples/repair-in-repo-discovery-promote`, and `eval/shape-ticket/samples/github-status-repair-promote`.
- AC 6 (`package.json` `pi.prompts` + `files`, installed-tarball `loadPromptTemplates` smoke, `.claude-plugin/marketplace.json` `commands` under `strict: true` with `disable-model-invocation: true` and directory-entry negative control without `gauntlet:` skill-allowlist/agent regression while preserving native helpers, `prompts/` tree reference/retired-name/portable-file/size/model-literal lint, `npm pack` contents, docs) - `scripts/ci.mjs`, `scripts/packed-install-smoke.test.mjs`, `scripts/gauntlet-tree-lint.mjs`, `scripts/claude-plugin-smoke.test.mjs`, `scripts/skill-size-lint.mjs`, and `scripts/model-literal-lint.mjs`.
- Edge cases (label lookup failure -> `github-raw-default-and-label` Run C; GitHub post-create `setIssueStatus` failure -> `github-raw-default-and-label` Run D; conflicting assignment flags -> `linear-direct-create-cache-and-clarify` Run C; empty prompt -> `parked-off-or-missing-fallback` Run B; `tracker: none` -> `parked-off-or-missing-fallback` Run C).
- Sibling `AGENTS.core.md` sync - none: ship-phase integration step outside this checkout (`## Integration`).

## Documentation impact

Evaluated against `skills/gauntlet/documentation-impact.md`:

- Feature / user-facing docs introduced: none
- Materially amended existing docs: README.md (major procedures / conventions: `/draft-ticket` and `/gauntlet:draft-ticket` invocations, Claude Code command surface, intake/ready lifecycle overrides), doc/configuration.md (operations / tunable parameters: direct `parked` write by `/draft-ticket`, outside-investigation hold in `parked`, current-status reporting on skipped `ready` moves), AGENTS.core.md (major procedures / conventions: `/draft-ticket` raw-create exception alongside `/skill:shape-ticket`), AGENTS.md (major procedures / conventions: synced Ticket convention plus `prompts/` lint and packed-install smoke in Testing), CHANGELOG.md - deferred: release
- Derived / memory docs invalidated: AGENTS.md (Ticket convention and Testing sections synced with `AGENTS.core.md` and `prompts/` coverage)

## Out of scope

- Configurable intake label names other than `caretaker:shape` (recorded as a considered alternative in `#254` reporter notes, not an acceptance criterion).
- Offline pre-fetched repair snapshot input and machine-parseable step-8 proposal framing (removed from `#254` and `pi-caretaker` in commit `9200951`).
- Syncing `AGENTS.core.md` into sibling repos (`pi-quiver`, `pi-cohort`, `pi-condense`) during implementation; that occurs in the ship phase per `.pi/gauntlet.md` `# gauntlet` `## ship`.
