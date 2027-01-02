# pi-gauntlet

Workflow skills, agent personas, and extensions for the pi coding agent, published to npm as `pi-gauntlet` (`pi install npm:pi-gauntlet`). Generic by design: project-specific content lives in consumer repos via the gauntlet overrides file (`.pi/gauntlet.md`, or `gauntlet.md` / `doc/gauntlet.md` at the repo root; first found wins).

<!-- agents-core:begin v10 - shared across pi-quiver/pi-cohort/pi-gauntlet/pi-condense. Edit AGENTS.core.md, then: node scripts/check-agents-core.mjs --fix -->
## Ground Truth Before Reasoning

User instructions outrank skill and AGENTS.md guidance; on conflict, follow the user. Configured gates (design approval, ship verification) still run; a user instruction that already names the gated action satisfies its confirmation.

Never guess Pi's API, message shapes, config, or values - read the source. The pi runtime is the **`@earendil-works`** namespace (matches the host pi install), not `@mariozechner`; its shipped `.d.ts` is API truth. Third-party APIs: never state a signature, config key, flag, or version-specific behavior from memory - verify in current docs (Context7 `resolve-library-id` then `query-docs`). If the source contradicts your assumption, the source wins; if it is missing, say so and ask - do not fabricate. Check the request's premise before acting: if the source contradicts it, say so once with evidence, then follow the user's decision.

The same rule applies to state you set up yourself. Before asserting that a job, publish, CI run, or process is in some state, run the command that shows it in this turn (`gh run view`, `npm view`, `git status`). A summary of what you started is a plan, not an observation.

Tickets, specs, and eval samples carry no private or proprietary data and no secrets. Material that originates in a private repo is anonymized or replaced by simpler synthetic text before it lands; a sample, ticket body, or spec that still names a customer, an internal system, a credential, or a `/Users/<name>` path is not ready to commit.

## Authorization

An instruction that names an action and its parameters is the approval for that action ("release patch", "close #12 with a comment") - do it, then report. Ask only when a parameter is ambiguous or a safety check fails; say what failed, don't fix it silently. Once the design is settled, finish the authorized work before asking - the user approves a concrete result. Reversible, read-only, and already-authorized actions need no permission. Agent-initiated writes to a tracker or to files outside the repo keep their gate.

## Communication Style

Human-read text is elevator talk: three beats, each a whole sentence - what happened, what it means for the reader, what you need from them. Show, don't reference: one concrete example (a value, a before/after line, a quoted sentence) instead of any path, SHA, or id; identifiers go behind a link labelled in plain words ("the merge commit", not `abc1234`) that sits on the claim it supports. Paths inline only in PR bodies, because the reviewer opens them. Short means fewer sentences, never fewer verbs: "the validation rejects nil names" is as long as "some name handling was tightened" and says something checkable.

| Regime | Surfaces | Format |
|---|---|---|
| Human-read | chat, commit messages, PR/issue bodies and comments, review feedback, tracker and Slack comments | three beats; whole sentences; one example; links as provenance trailing the claim; end on the ask |
| LLM-read | AGENTS.md, README, CHANGELOG, specs, plans, skill/agent/prompt files, non-obvious-why code comments | tables, headings, exact references (file, SHA, value), code blocks; density still binds; optimize for unambiguous retrieval |

The regimes differ in where exactness is carried, not how much: human-read text puts it in the example and links the reference; LLM-read text puts it in the reference itself.

Wording (binds both regimes; the lists are illustrative, the rule is the pattern):

- American English ("behavior", "labeled", "analyze").
- Everyday word over formal synonym: "supports" not "corroborates", "use" not "utilize", "start" not "commence", "help" not "facilitate", "about" not "regarding".
- No connective filler or stock openers: "It's worth noting", "Note that", "Importantly", "Additionally", "In other words".
- No hedging on things you checked, no intensifiers ("robust", "comprehensive", "seamless"), no triplets for rhythm ("clear, concise, and correct").
- No restating the question before answering it, no summary sentence after the answer.
- Test: if a sentence could open any status update on any project, delete it.

Human-read rules:

- **Length is the first rule.** Default to one paragraph. A second paragraph needs a reason; anything that needs headings goes into a PR body, thread, or doc.
- **Start with the substance.** No intent classification, phase/routing announcements, tool/subagent preamble, status narration, pleasantries. Output outcomes, decisions needing input, verification results, blockers.
- **Whole sentences, no scaffolding.** No Options/Recommendation/TL;DR templates, no headings on a short body, no checkbox lists that restate prose. Bullets are for genuinely parallel items, never a substitute for a sentence.
- **Active voice, named actor, no hedging.** "The validation rejects nil names", not "nil names should now be rejected". One term per concept.
- **Restate, never point.** Never point at tool outputs, finding numbers, plan rows, or earlier turns the reader didn't see - restate in one sentence. Delete every link and the reply must still stand; a link is provenance, never the content.
- **State what you did or will do.** No padding with what you won't do, what stays unchanged, or alternatives nobody asked about. No closing summaries. Evidence is a sentence with an example ("unit tests pass: 212 tests, 0 failures"), not a pasted transcript.
- **Cut on sight:** restated-goal paragraph, any sentence that restates the diff, filler (see Wording), headings on a short comment.
- **PR bodies describe the change, not its validation:** no test counts, lint status, or command outcomes - CI holds that evidence.
- **A problem report is concrete:** what happened (the failing input, line, or before/after) and the decision you need. Bad: "blocked, see finding 3". Good: "The packed-install test fails because `dist/` is missing from the tarball - add it to `files`, or build at `prepack`?"
- **ASCII punctuation everywhere** (chat, comments, commits, docs, code): `-` not em-dash, `...` not the ellipsis glyph, straight quotes; non-ASCII only for a justified visual mark.

PR body, before (compressed):

> Gate slack registration on `enabled`.
>
> - `extensions/slack.ts`: early return in `session_start`
> - `lib/slack-core.ts`: drop eager token read
> - tests: disabled path

After:

> The `slack` extension now does nothing when `quiver.slack.enabled` is false. Before, a disabled config still read the token file and registered seven tools at startup, so a user who had never set up Slack saw `slack_post` in the tool list; registration now stays behind the `enabled` check and the tool list is empty.
>
> The gate lives in `extensions/slack.ts`; `lib/slack-core.ts` no longer reads the token eagerly.

The after wins because the first paragraph names the observable behavior a reviewer can falsify (a disabled config, an empty tool list), the paths trail for the reviewer, and nothing restates the diff. Models match an example harder than they follow prose.

## Code & Documentation Discipline

- **Code is a liability.** Add only what the task requires. No premature abstractions, no helpers for hypothetical reuse, no fallbacks for branches that can't happen, no commented-out alternatives.
- **No new machinery if not essential.** Reuse an existing field, channel, or code path (plus a small discriminant if needed) over a new sibling construct; new machinery must earn its place by being impossible or misleading to express with what exists.
- **No belt-and-suspenders.** Validate a thing once, at the boundary that owns it - not at every layer.
- **Delete dead code, don't comment it out.** When a change supersedes code, remove the old path in the same commit. Branch from the deletion commit if reversibility matters.
- **Comments are stock, not flow.** Record the durable why, never task context, tickets, or callers. Good: `// output is never empty for a real dispatch`. Bad: `// #12: gate on this so the classifier doesn't no-op`. No docstrings on self-evident params/returns, no banner comments.
- **Surface, don't auto-fix.** A bug fix doesn't drag in surrounding cleanup; mention adjacent issues separately.
- **Docs are a current contract, present tense.** No "upcoming"/"pending" in a current-state guide - planned work lives in `doc/specs/`, `doc/plans/`, or the ticket; history lives in `CHANGELOG.md` and commit bodies, never in AGENTS.md or a guide. Doc updates ride with the commit that makes them stale. Editing a doc puts the smallest unit you touch - bullet, row, heading block - in scope: its paths resolve, its commands match the source, its framing is present tense; stale content outside that unit: flag, don't fix.
- **AGENTS.md is always-on essentials plus routing, not the manual.** Route detail to `doc/` or `README.md` and link it; add an inline pointer only when critical or high-frequency. README and AGENTS.md stay in sync where they overlap.
- **Markdown tables use compact `|---|` separators.** Never padded columns.
- **Skill, persona, and prompt edits follow `/skill:forge-skill`** - any size, including one-line rewordings; its authoring rules (imperative voice, low conditionality, minimal diff, oversized-skill extraction) bind the edit.

## Ticket convention

Creating a ticket or repairing its title/body/metadata happens only via `/skill:shape-ticket` - it enforces the Context -> Problem -> Idea -> Acceptance Criteria template, an AC integrity gate, and a cheap council roast applied to the body before the single human-gated write (no roast comments); a user instruction naming the ticket's body counts as that gate. One exception: `/draft-ticket` (`/gauntlet:draft-ticket` in Claude Code) creates one plain, unshaped ticket; only the user starts it, and starting it approves the create. Status transitions and comments are exempt - plain tracker CLI.

<!-- agents-core:end v10 -->

## Part of one platform

One of four sibling pi extensions - **pi-quiver** (capabilities), **pi-cohort** (coordination), **pi-condense** (context economy), **pi-gauntlet** (process). They ship and version independently; a concept is explained in its owning repo and linked from the others, never duplicated.

- Only hard code dependency: pi-gauntlet -> pi-cohort (`subagent()`). Every dispatching skill here has nothing to call without pi-cohort installed. Release together whenever dispatch semantics change (`.agents/skills/release/SKILL.md` "Pair with pi-cohort").
- pi-condense keeps long gated runs' context bounded; pi-quiver supplies `fetch`/`doc_to_md` when a step needs a real source. No code coupling with either.

A change that alters a cross-repo contract (dispatch shape, settings keys) updates the sibling's docs in the same logical change and lands in both CHANGELOGs.

## Gated writes to human channels

An **agent-initiated** write to a human-readable channel (tracker comment, Slack, a reply on the user's behalf) is gated on explicit confirmation of the exact text. A user instruction that names the write is that confirmation (core "Authorization"). The ship step's PR title and body, including the appended Rework block, are not reporter-facing and do not need confirmation.

## Package rules

- **Skills stay generic.** No service names, file paths, verification commands, or routing tables in `skills/*/SKILL.md`. Every skill ends with the standard "Project overrides" block (copy from any existing skill). Before committing skill edits: `rg -ni "jjuraszek|/Users/[^/]+" skills/ | rg -v "github.com/jjuraszek/pi-cohort"` - expected zero matches; tracker or `script/worktree`-style references are fine as examples, never as canonical paths.
- Place run instructions and helpers using the [gauntlet file placement rule](skills/forge-skill/SKILL.md#gauntlet-file-placement).
- **Personas** in `agents/` are dispatched via pi-cohort; frontmatter is not call-time overridable and a frontmatter pin kills the matching preset `agentOverrides` knob. Read the knobs table before touching frontmatter: [`doc/personas.md`](doc/personas.md#frontmatter-knobs).
- **Extensions** in `extensions/` read every tunable from `settings.json#gauntlet.<extensionName>` with a working default, through `extensions/lib/gauntlet-settings*.ts` - never `pi.settings` (`scripts/ci.mjs` enforces). New key -> document in [`doc/configuration.md`](doc/configuration.md).
- **Claude Code surface** is `.claude-plugin/marketplace.json`: an allowlist of harness-portable skills and single `prompts/*.md` commands, excluded from the npm tarball, never read by pi. Widen it only for skills and prompts whose bodies carry harness fallbacks.
- **Skill, persona, prompt, and `.pi/gauntlet.md` edits** follow `/skill:forge-skill` `## Authoring rules` (imperative voice, low conditionality, minimal diff, oversized-skill extraction); a persona edit also follows its `## Persona rules` (whole-prompt body, routing-label description, byte-identical frontmatter unless a knob is named, narrow tools, no skill machinery). Skills never name a provider or model; `scripts/model-literal-lint.mjs` enforces it from `scripts/ci.mjs` ([`doc/configuration.md`](doc/configuration.md#dispatch-model-precedence)).
- **Evals** live in `eval/<target>/` per [`eval/README.md`](eval/README.md); `eval/` is outside the tarball; `scripts/ci.mjs` runs its deterministic tests, never a model call.

## Change process

Recommend the full gauntlet for non-trivial changes, but enter only on explicit user consent: `/skill:gauntlet`, explicit prose requesting brainstorming or the gauntlet when the skill is already loaded or an available instruction or route identifies it, or a human-selected handoff. `/skill:gauntlet` is the reliable discovery-and-entry path. An ordinary implementation request or an agent recommendation is not consent; wait for explicit choice before resetting trackers or creating a worktree. Once opted in, use the worktree, spec, and approval gate, then auto-chain through plan -> implement -> verify -> finish; runtime flow guards enforce that pipeline. Trivial edits (typo, formatting, dependency bump, release commit) need no flow. A user instruction that names a direct edit and its target overrides the workflow recommendation (core "Authorization").

An edit under `skills/`, `agents/`, or a prompt file that changes what the agent does or says to the user creates or extends `eval/<target>/` per [`eval/README.md`](eval/README.md), adds a sample exercising the changed behavior when the target already exists, writes the target's `intent.md`, and runs only explicitly selected behavior-relevant samples with `node eval/run.mjs <target> <sample>` before the finish. Never run broad target-wide or cross-target model-eval sweeps, including at completion. Run independent selected checks in parallel with bounded concurrency, preserve current results, and batch wording fixes before rerunning affected samples. Keep shared report writes isolated; use the runner's concurrent model-cell pool within a sample. Commit sample-scoped evidence and name the tested samples and partial coverage instead of claiming a target-wide pass ([`eval/README.md#iterating-on-a-skill-edit`](eval/README.md#iterating-on-a-skill-edit)); the brainstorm spec names the samples and their must-hold facts. Wording that keeps every instruction's meaning (synonyms, punctuation, reflowing, a corrected path) is exempt; the commit body states which of the two the edit is, and the conformance check in `skills/gauntlet/verify/verify.md` reads that statement and the committed `eval/<target>/report.md`. The trivial-edit exemptions above stay unchanged, and `extensions/`, `src/bins/`, and `scripts/` stay on `npm test`.

## Testing

Gauntlet stage scratch uses checkout-local Git metadata; PR gate scratch uses an owned common-dir run folder. Follow [scratch storage](doc/configuration.md#scratch-storage). `scripts/stage-skill-lint.mjs` keeps separate scopes: its cwd rules cover the entry, plan, both implement engines, ship and worktrees, including their helpers; CI also applies those rules to `skills/gauntlet-handoff/SKILL.md`. Its `temp-path` rule adds the council and verify files, `skills/gauntlet/stale-specs.md`, `skills/gatekeep-pr/` and `agents/loop-implementer.md`, not handoff. In prose and fences, it rejects each `mktemp` without an allowed root (`RUN_DIR` or the `gauntlet/tmp/gate.XXXXXX` run-folder mint for gatekeep-pr; `SCRATCH` or a path containing `/gauntlet/tmp/` elsewhere) and each `TMPDIR` occurrence except the two file-specific OS-temp literals: `${TMPDIR:-/tmp}/gauntlet.XXXXXX` in `skills/gauntlet/return-file.md` (plain-jj fallback) and `${TMPDIR:-/tmp}/gate-kept.XXXXXX` in `skills/gatekeep-pr/reference/cleanup.md` (kept drafts).

Bin sources live in `src/bins/`; the shipped `bin/gauntlet-telemetry-seal.mjs`, `bin/gauntlet-performance.mjs`, `bin/gauntlet-spec-index.mjs`, `bin/gauntlet-spec-marks.mjs`, `bin/gauntlet-loop-admit.mjs`, and `bin/gauntlet-rules-walk.mjs` are committed esbuild bundles. After editing a bin source or anything under `extensions/lib/`, run `npm run build:bins` and commit the regenerated bundles - never hand-edit `bin/*.mjs`. A new bin gets a source in `src/bins/`, an entrypoint in `scripts/build-bins.mjs`, and a `bin` map entry.

`npm test` runs `scripts/ci.mjs`: AGENTS core block == `AGENTS.core.md`, entry-tree and retired-name checks, skill/agent/extension lint, instruction-size lint (every `skills/**/*.md`, `prompts/**/*.md` and `agents/*.md` under 50,000 bytes and 2,000 lines), pi-cohort floor lint (`package.json` peer `>=X.Y.Z` matches the README floor `X.Y.Z`), stage-skill lint (cwd rules against bare `cd`/`git rev-parse --show-toplevel` and 'switch into the worktree'/'from inside the worktree' prose, the separately scoped `temp-path` rule described above, and `worktree-remove`, which confines worktree removal in `skills/**/*.md` and `agents/*.md` to the [shared procedure](skills/gauntlet/worktree-removal.md), except for the contract example and commands printed for a human), bin bundle freshness (rebuild + `git status --porcelain -- bin/`), resolver and bin unit tests (incl. `gauntlet-telemetry-seal`, `gauntlet-performance`, `gauntlet-spec-index`, `gauntlet-spec-marks`, `gauntlet-loop-admit`, and `gauntlet-rules-walk`), council-reply and draft-publication approval tests, eval lib unit tests (`eval/lib/*.test.mjs`, including `eval/lib/run.test.mjs`, which prepares every target without model calls and checks for retired invocations outside verbatim baseline instructions), deterministic sample regression tests ([coverage](eval/README.md#ci)), eval structural lint against `eval/_template`, eval hygiene scan, `pi.settings` ban, provider/model literal ban (`model-literal-lint`), marketplace assertions, real Claude Code loading and cached-upgrade smoke (pinned dev dependency; isolated homes, no model calls), `npm pack` contents, packed-install smoke (all six bins, the `/draft-ticket` prompt, and persona copy/symlink installation from a scratch `node_modules/pi-gauntlet`), and `package.json` version == top `## vX.Y.Z` CHANGELOG heading. CI runs it on every push + PR (`.github/workflows/test.yml`). Local iteration: `pi install -l ~/repos/pi-gauntlet` + `npm run link-agents` ([`doc/install-internals.md`](doc/install-internals.md)).

## Release

`/skill:release` owns the flow: `release.sh <level>` promotes `## Unreleased` in `CHANGELOG.md` to `## vX.Y.Z - <date>`, bumps `package.json`, commits `Release X.Y.Z`, runs `npm test`, tags `vX.Y.Z`, pushes; CI publishes via OIDC. A user instruction naming the level is the approval. Mechanics and safety checks: [`.agents/skills/release/SKILL.md`](.agents/skills/release/SKILL.md).

## Routing

| Want to ... | Read |
|---|---|
| Answer gauntlet gates from a program | [`doc/gate-contract.md`](doc/gate-contract.md) |
| Author an implement engine | [`doc/implement-engines.md`](doc/implement-engines.md) |
| Workflow overview, install, Claude Code setup, overrides-file contract, lineage | [`README.md`](README.md) |
| Search the spec and docs corpora | [`README.md#spec-search-index`](README.md#spec-search-index) |
| What changed across versions | [`CHANGELOG.md`](CHANGELOG.md) |
| Persona roster, frontmatter knobs, thinking budgets, where personas land | [`doc/personas.md`](doc/personas.md) |
| `gauntlet.*` settings and overrides-file headings (front door), then `gauntlet_setting` / `plan_check` tools, flow guards | [`README.md#configuring-the-gates`](README.md#configuring-the-gates), then [`doc/configuration.md`](doc/configuration.md) |
| Symlink vs copy install, local dev install, versioning | [`doc/install-internals.md`](doc/install-internals.md) |
| pi-gauntlet skill overrides for this repo | [`.pi/gauntlet.md`](.pi/gauntlet.md) |
| Run a release | [`.agents/skills/release/SKILL.md`](.agents/skills/release/SKILL.md) |
| Run or add an eval for a skill, persona, or prompt edit | [`eval/README.md`](eval/README.md) |
| Hand off or resume an interrupted flow across sessions | [`skills/gauntlet-handoff/SKILL.md`](skills/gauntlet-handoff/SKILL.md) (human-only producer) and [`skills/gauntlet-resume/SKILL.md`](skills/gauntlet-resume/SKILL.md) (human-only; the sole resume path); brief grammar in [`skills/gauntlet-resume/reference/brief-contract.md`](skills/gauntlet-resume/reference/brief-contract.md#brief-grammar) and brief `legs:` grammar in [`skills/gauntlet-resume/reference/coordinated.md`](skills/gauntlet-resume/reference/coordinated.md#coordinated-brief-grammar); membership and recorded contracts in [`skills/gauntlet/legs.md`](skills/gauntlet/legs.md); delivery and recovery in [`skills/gauntlet/ship/legs.md`](skills/gauntlet/ship/legs.md). Coordinated resume starts in the home primary. |
| Pi runtime API | `node_modules/@earendil-works/pi-coding-agent` docs (`packages.md`, `skills.md`) |
| Agent dispatch semantics | pi-cohort `src/agents/agents.ts`, `skills/pi-cohort/SKILL.md` |
| Change the shared AGENTS core | edit [`AGENTS.core.md`](AGENTS.core.md), `node scripts/check-agents-core.mjs --fix`, copy both files to the siblings, `--fix` there |
