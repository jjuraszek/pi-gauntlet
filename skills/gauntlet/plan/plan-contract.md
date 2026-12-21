# Plan contract

The grammar `plan_check` enforces. Each section names its check(s). Resolve findings in [Self-review](#self-review-before-handoff): fix and re-run `plan_check`.

Read and execute this contract only as the `plan-writer` child, never in the main loop.

Write concrete file paths, exact commands, expected output, and test design so an engineer with zero prior context can execute each task directly.

## File structure

Before drafting tasks, map every file the implementation will create, modify, or delete, grouped by component.

**Happy-path row selection.** When `# gauntlet` holds a `## happy-path` table, match the union of every task's `Files:` paths against the table's `Paths` prefixes (a path matches when it starts with a listed prefix). Two or more non-`cross-cutting` rows matched, or a path inside the `cross-cutting` row's `Paths` and inside no other row's, selects the `cross-cutting` row (omit the line when no `cross-cutting` row exists). Otherwise one matched non-`cross-cutting` row selects that row. No match or no table omits the line. Copy the selected row into `**Happy path:**` in `## Plan header`.

```markdown
## Files

**Create:**
- `src/services/foo.py`
- `tests/services/test_foo.py`

**Modify:**
- `src/controllers/bar.rb` (add `create` action)

**Delete:**
- `src/services/legacy_foo.ts`
```

If the files cannot be mapped from the spec, record the gap in `## Open Questions` or route to [Amending an approved spec](../SKILL.md#amending-an-approved-spec).

## Legs (`leg-unknown`, `leg-scope`, `wave-leg`)

Read the home spec's `## Legs` using [the leg contract](../legs.md) before recon. Write `Leg: <repo>` immediately after each task heading, before `**Files:**`; absence means home. Keep the plan and its `**Spec:**` header at home, citing the home spec. Repair a `leg-unknown` task in the plan, never by adding spec membership.

Resolve `Modify:`/`Create:`/`Test:`/`Delete:` paths and globs against the admitted leg checkout from [Locate a leg tree](../legs.md#locate-a-leg-tree), keeping home at the session's home worktree; admit task ownership through `plan_check`, never from `design:` prose. Stop plan writing on a failed lookup and report its reason. Key file overlap and cross-task created anchors on `(leg, path)`.

Split mixed waves into consecutive leg-homogeneous waves, preserving dependencies. Run the [ordinary walk](../rules-walk.md#ordinary-walk) on each task's `Files:` under its leg. Append task `Rules:` for files missing from the spec list; resolve `Rules: root only - paths unresolved`; retain missing-link evidence.

## Waves and tasks

Create no tasks for `delivered:`, `deferred:`, `deviates:`, or `elsewhere:` rows. For `in-scope (partial):`, task only this PR's declared share, excluding the deferred remainder or prior delivered share.

Give `## Integration` entries no plan task. For an acceptance row or Design clause that pairs repository work with an external action, task only the repository-delivered functionality and keep the external command out of every task step and `Tests:` block.

Group tasks into nonempty **waves** (`## Wave N - <label>`). Every `### Task N` sits inside a wave; an empty wave or an orphan task outside any wave fails `plan_check`. A wave is a maximal set of tasks that (a) have no ordering dependency on each other, (b) own **pairwise-disjoint files**, and (c) contend on **no shared mutable runtime resource** (same DB/schema, port, fixture file, external service, shared temp path).

- Group independent tasks into the same wave by default.
- Group a pure dependency chain into one task per wave.
- State each later wave's dependency on prior waves.
- Record shared runtime-resource serialization in an inline note on the later wave.
- Put task-local docs with the task that touches their files; put cross-cutting or hub docs (package README, agent instructions, topic guides) in a trailing doc wave, merging tasks that touch the same file into one task.
- Write an optional single-line `Orchestrator: <instruction>` in a task body only for coordination the main session runs after that wave's commit; the first line matching `^Orchestrator: (.+)$` wins.

```markdown
## Wave 1 - Foundations

### Task 1: ...
### Task 2: ...

## Wave 2 - Wire-up

Depends on Wave 1: Task 3 consumes the API from Task 1.

### Task 3: ...
```

## Files (`wave-file-disjointness`, `paths-exist`, `files-block`)

Each task's `**Files:**` block declares its ownership. Within a wave, every task's declared writer paths must be pairwise disjoint.

- Treat `Create:`, `Modify:`, and `Delete:` as writers and `Test:` as a run anchor.
- Allow `Test:`/`Test:` on the same path across same-wave tasks; reject every other same-path pair.
- Globs are allowed for `Modify:` when exact paths are unknown, provided they do not overlap another same-wave task's paths.
- Require `Modify:` paths to exist.
- Declare `Delete:` with a literal path and no existence requirement; list a deleted file under `Delete:` in one task only, never also under `Modify:`.
- Reject any other `- <token>:` line inside `**Files:**` (`files-block`).

## Plan header

```markdown
# [Feature Name] Implementation Plan

**Goal:** [one sentence]

**Architecture:** [2-3 sentences]

**Tech Stack:** [key tech/libraries]

**Spec:** `<project>/doc/specs/<same-filename-as-this-plan>.md`

**Verification:** `<full verification command set - tests + lint + format; a single bundling entrypoint or the listed commands from recon or parent verification instructions>`

**Happy path:** <row label> - `<command from the selected row>` (~<Timeout from the row>)

**Ticket:** `<ticket-id>` (omit if none)

---
```

`plan_check` requires a non-empty `**Verification:**` header. In a repo with per-service commands, list the command of every service the change affects.

## Header-only entrypoint (`header-entrypoint`)

`**Verification:**` is the only place the full verification entrypoint appears - never in any task or wave step. The verify phase reads it from the plan; wave execution runs scoped commands only.

The header value's backtick spans (else the raw value) split on `&&`, `||`, `;`, `,` into segments. No `Run:` step payload segment and no `Tests:` bullet segment may equal a header segment, and wave prose may not contain the whole header value.

The optional `**Happy path:**` backticked command joins the header segment set under the same rule.

## Happy path line (`header-happy-path`)

Optional: include only when `## File structure` selected a row, formatted as `**Happy path:** <label> - \`<command>\`` with an optional ` (~<duration>)` suffix (`\d+(s|m|h)`). A malformed line fails `plan_check`; absence passes.

## PR-subject verification

Detect this specialization only from `## Rework record` in the approved spec. Put only the lint and format commands from the parent's verification instructions in `**Verification:**`, or the sentinel `none - PR subject, scoped` when neither is documented. Treat the sentinel as no shell command. Keep scoped tests in task `Tests:` blocks without copying them into the header or disguising their spelling. At verify, the parent runs the union of task `Tests:` commands plus the header's lint and format commands, excluding `none:` entries and the sentinel. Without `## Rework record`, use the full verification entrypoint.

## Task structure

Use `- [ ]` checkbox steps so execution tracks progress. Keep steps concise and TDD-ordered (failing test -> confirm red -> minimal implementation -> confirm green -> scoped format/lint). Do not add `git commit` steps: the parent commits each wave after tests and `wave-reviewer` pass using [commit wording](../commit-message.md).

**PR-subject tasks.** Read the approved spec's `## Rework record` and select Task 1 by its recorded form:

| Record | Task 1 |
|---|---|
| `merge: unresolved` | Merge the named base and resolve the listed files; preserve the original commits. |
| `sync: unresolved - <files>` | Run `git rebase --no-rebase-merges origin/<base>` and resolve `<files>`. |
| `Member replay: #<N> unresolved - <files>` | Replay #<N> onto home and resolve `<files>`. |

Place a rebase-form Task 1 alone in Wave 1 marked `in-place`; keep the merge-form Task 1 as an ordinary wave task. Keep Task 1 alone in Wave 1 and place thread fix tasks in Wave 2 or later. For both rebase forms, consume every `pending` member in listed order, run `git update-ref refs/gauntlet/rework-base/pr-<home> HEAD`, and persist `Rework base: <sha>` plus final `Member replay:` outcomes through the existing [amendment path](../SKILL.md#amending-an-approved-spec) before finishing. Follow [pr-head's sync and helper contract](../pr-head.md) without duplicating it. Make each `fix` thread one task whose title carries that thread id, naming its scoped command and `via:` seam in `Tests:`; keep `keep open` and `decline: <reason>` as recorded dispositions, not tasks.

```markdown
### Task N: [Component Name]

**TDD scenario:** [New feature - full TDD cycle | Modifying tested code - extend existing tests first | Trivial change]

**Files:**
- Create: `exact/path/to/file.py`
- Modify: `exact/path/to/existing.py:123-145`
- Delete: `exact/path/to/removed.py`
- Test: `tests/exact/path/to/test.py`

**Tests:**
- `uv run pytest tests/exact/path/to/test.py`
- via: `function()`

- [ ] **Step 1: Write the failing test** - name the test case and assertion.
- [ ] **Step 2: Run test, confirm failure** - `uv run pytest tests/exact/path/to/test.py::test_name -v`.
- [ ] **Step 3: Implement minimal change** - concrete code changes in the listed files.
- [ ] **Step 4: Run test, confirm pass** - re-run the scoped command.
- [ ] **Step 5: Format & lint the task's files** - run the repo's scoped formatter/linter when configured.
```

## Tests (`tests-block`)

Every `### Task N` carries a `**Tests:**` block directly after the last `Files:` entry (blank lines allowed). Use either command groups or the no-tests form:

- `- ` + backtick + command + backtick, followed by zero or more `- via: <entry point>` bullets naming the seam tested.
- `- none: <category>` when no tests apply (docs, config, fixtures, generated assets) with no `- Test:` path in `Files:`.

Absence fails `plan_check`. A `- [ ]` step or any non-bullet line ends the block. Prefer the existing test file as `Test:`; declare a new test file as both `Create:` and `Test:`.

Write commands repo-relative. Each command splits on `&&`, `||`, `;`, `|`; every segment must contain, as a whitespace-delimited token, a `Test:` path of the same task (alone or with `::`, `#`, or `:` filter). A `Test:` value containing `*`, `?`, `[`, or ending in `/` never anchors; other argument tokens with those shapes are broadening selectors and fail. `cd `, `sh -c`, `bash -c`, `eval `, `$(` are unsupported. Each `Test:` path must exist or be a `Create:` path of some task. Any segment matching a `**Verification:**` or `**Happy path:**` header segment fails `header-entrypoint`.

## Placeholders (`placeholder-scan`)

Reject incomplete task prose and banned placeholder tokens (`BANNED_TOKENS` in `../../../extensions/lib/plan-check.ts`):

- Write concrete validation rules, edge cases, file paths, and call sites instead of `# TODO`, `Implement the rest`, `Add tests for edge cases`, `Wire it up`, or `Similar to Task N`.
- Define every referenced type, function, or field in an earlier task or cite its existing `file:line`.
- Never write `[fill in]`, `<example>`, or `xxx` markers anywhere in the plan.
- Backticked or quoted literals that appear verbatim in the spec are exempt from `placeholder-scan`.

## Open Questions (`open-questions`)

Bound the section from `## Open Questions` to the next `## ` heading or EOF. Use `- ` rows with indented continuations when needed. Omit the section or write `- none` when no contract questions remain; every substantive row produces an `open-questions` finding and blocks stamping. Prose or tables inside `## Open Questions` are malformed; normalize them into `- ` rows without changing substantive content. Only fenced output continuing a well-formed row is exempt from `placeholder-scan`.

## Self-review (before handoff)

Run the deterministic checker, then verify the judgment checks before replying:

1. **Deterministic checker.** Run `plan_check({ planPath: "<abs plan path>" })`. Fix every finding and re-run up to 3 rounds. Convert any finding surviving 3 rounds into an `## Open Questions` row and reply `OPEN QUESTIONS <abs plan path>`. Omit an empty questions section and reply `PLAN WRITTEN <abs plan path>` once `plan_check` passes.
2. **Contract decisions.** For any boundary the spec leaves unsettled, derive the decision from code, the harness contract, or a sibling task and note `Decision: <what> - <source>` in the task text. Record genuinely unresolved contract questions in `## Open Questions`.
3. **Type and API consistency.** Confirm shared function signatures and field names match across tasks.
4. **Runtime-resource disjointness.** Confirm no two tasks in a multi-task wave contend on a shared mutable runtime resource (DB/schema, port, fixture, external service, shared temp path); split or re-order if they do.
5. **Documentation-impact mapping.** Confirm every non-none entry in the spec's `## Documentation impact` section maps to a plan task.
