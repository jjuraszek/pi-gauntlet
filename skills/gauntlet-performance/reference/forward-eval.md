# Forward evaluation

## Parse the request

Turn free text or repeated `role[:slot] <- provider/model[:thinking]` entries into one candidate list per repository, role and slot. Keep every requested candidate and any explicit baseline, judge, verification command and case selection separate. Apply assignments across the selected repositories unless the user scopes them more narrowly.

| Requested role | Action |
|---|---|
| `spec-council-member` | Identify the exact roster seat (zero-based array index) by index or member. Ask which seat when several match or none is specified and several exist. |
| `implementer`, `loop-implementer` | Use `ordinary` unless the user names `escalation`. Keep the two slots separate. |
| `spec-council-synthesizer`, `wave-reviewer`, `conformance-reviewer`, `plan-writer` | Use the role's single slot. |
| `spec-council-applier`, `spec-summarizer`, `stale-spec-judge` | Stop: optional snapshot roles unsupported in v1. |
| `brainstorm`, `implement`, `verify`, `ship` | Stop: stateful parent phases need the original live flow, not a snapshot. |
| `pr-gatekeeper`, `delivery-checker` | Stop: nested orchestration or live-system checks cannot be reproduced from a snapshot. |
| Other | Stop and name the unknown role. |

Validate the entire matrix before Step 1. Require a role and at least one candidate for each assignment. Require nonempty provider and model separated by `/`, no whitespace, and only `off`, `minimal`, `low`, `medium`, `high` or `xhigh` after an optional thinking colon. Stop on any missing, malformed or ambiguous entry, identify it and request the correction. Never dispatch a subagent for parsing or to test availability.

Normalize discovery arguments as separate quoted values, never shell code:

- Pass each supplied repository path or `--dir <path[,path...]>` group to `--dir` from the invocation directory. Search only those repositories (including service subdirectories and linked worktrees normalized to their primaries). Omit `--dir` to search the current repository and declared siblings.
- Pass each pre-change draft, saved PR patch, commit, range, task or ledger as `--input` with `spec:<path>`, `diff:<path>`, `commit:<sha>`, `range:<base>..<head>`, `plan:<path>[#<anchor>]` or `ledger:<path>[#row=<n>]`. Append supplied bindings `,repo=<path-or-name>`, `,role=<role>` and `,outcome=<commit-or-diff-or-audit-path>`. Ask for a local patch for a PR URL alone. Stop before Step 1 for ambiguous inputs and request explicit `repo=` or `role=` rather than broadcasting them.

## Step 1 - Plan gate

Keep this step read-only. Dispatch nothing until explicit approval of the exact plan, including after edits.

1. Run `node <cli> replay discover --json` with the normalized arguments and `--role <role[:slot]>` per assignment. Add `--session-model <provider/model[:thinking]>` from the active session (`PI_PROVIDER` and `PI_MODEL` when present); omit when unknown. Use the returned repo IDs and slots (`default`, decimal seat string or implementation slot). Confirm the exact member index against the effective roster before selecting a seat.
2. Repeat discovery with those arguments plus `--matrix <JSON array>` and `--profile-stdin`. Pipe `pi --list-models` from the active profile into stdin, running the listing outside source checkouts. Supply one object per targeted slot: `{"repo":"<repo ID>","role":"<role>","slot":"<slot>","candidates":["<model>"]}`. Add `baseline`, `caseIds` or `verificationCommand` only for explicit overrides. Pass a user judge via `--judge <model>`. Require a successful profile listing and check all candidates and the judge against it; stop on malformed or unavailable entries before approval. Use the returned independent judge (prefer different known families from all contestants, then distinct configured models, then session). Disclose overlap and unknown families even for a user judge.
3. Use `selected` (up to three newest usable cases per slot, verified first) or the requested IDs. Pin the returned `approvalDigest` with each ID, inputDigest and judgeOutcomeRef, the full request and effective plan for revalidation. Count only pre-change diffs or drafts paired with a traceable later repair or applied finding from that round as verified. Downgrade unrelated or untraceable pairs. Landed or post-council work can still contain carried-open gaps or deferred findings; it cannot prove catch-rate for repaired defects.

Follow the [shared marker and reply mapping rules](../../gauntlet/menu-layout.md). Start the reply with this exact first line:

```text
gauntlet: gate=gauntlet-performance/forward-plan
```

Render a compact plan, not a history assessment:

- **Targets and matrix:** repositories, warnings, role and slot, baseline with source and active-profile availability, each candidate, deployKey and thinkingMode. Label past models as history only, never fallbacks.
- **Cases:** ID, repository, provenance, validity and pairing basis per case. Show `showing K of N eligible` per slot with omitted provenance counts. Offer all discovered IDs and inputs for refinement. For each review or council slot without verified cases, say so and cap catch-rate at `insufficient evidence`.
- **Procedure:** judge and family disclosure, per-role checks and rubric below, exact conditional dispatch count by slot and total: cases times (one baseline + C candidates + C paired judgments). Identify setup prerequisites, verification source, command and working directory inside each disposable checkout. Ask for an explicit command when discovery cannot identify one.

| Role | Checks and judging criteria |
|---|---|
| Member, wave or conformance reviewer | No automatic score. Prioritize finding the paired defect with accurate severity and location, penalize false positives; otherwise score grounded depth and signal over noise. |
| Synthesizer | Compare with critiques for fidelity, grounded vs hypothesis tags, preserved over-spec clusters and conflict resolution. |
| Plan writer | Run `replay check-plan` first, then judge repo accuracy, acceptance coverage, task atomicity and over-spec. |
| Either implementer | Run the approved verification command first, then judge correctness against requirements, test economy and minimal diff. |

Block the whole plan on any blocker, unavailable baseline, missing cases, active/entered gauntlet flow or uncertain observer isolation. Offer an explicit baseline or slot removal for a missing baseline. Never run a partial matrix. End with these options (mark approval unavailable while blocked):

Pick one:
1. Approve this exact plan and run Step 2.
2. Refine targets, assignments, baseline, case IDs, inputs, judge or verification. Repeat Step 1 and wait for fresh approval.
3. Cancel without dispatch.

Wait. Treat any edit even alongside approval as refinement. Stop without dispatch on decline.

## Step 2 - Isolated trials

Only after explicit approval, confirm again that no gauntlet flow is entered or active and the loaded phase and telemetry observers ignore `GAUNTLET_REPLAY_TRIAL:` tasks. Stop before dispatch on uncertainty. Require the installed personas and references, fresh-context support and an OS temp location outside every source checkout. Never run a flow tool, register a worktree, edit settings or use the assessing session's `plan_check`.

1. Repeat the approved matrix discovery and active profile listing verbatim, adding `--approved <approvalDigest>`. The helper revalidates all pins before allocating one owned run root. Return to Step 1 on drift. Stop on provisioning failure without dispatch; never substitute a current checkout. Read the full JSON, including any truncated pages. Keep `root` and `evalRunId` until cleanup.
2. For each `groups` entry call `subagent(group.dispatch)` unchanged. Send the baseline and all candidates together as one parallel `tasks` batch. Keep `async: false`, `context: "fresh"` (overrides the implementer fork default), `artifacts: false` and `sessionDir` under the run root at call level. Preserve each task's `GAUNTLET_REPLAY_TRIAL: <evalRunId>` first line, disposable `cwd`, explicit `model` including any thinking suffix (overrides pinned thinking), installed references and output paths. Do not append history, model labels, answers, prior findings, repair patches or audit text.
3. Match each result by task index to `trials` (baseline first, then candidates in plan order). Keep the actual output files, plan or disposable changes for checks and judging. Record a timeout, interruption, failed dispatch or unusable output as `missing evidence`. Never replace a missing trial with historical results.

### Pre-judge checks

Before any judging, collect primary deterministic evidence for the baseline and every candidate with usable output. Save the work before setup or tests can change it. Keep logs under the run root, outside contestant checkouts. Use the approved slot and case, not commands or paths suggested by contestants.

For each successful trial, keep the full artifact at `trial.work`. For reviews and council reports this is the contestant's output file. Copy the written plan there before checks. For either implementer, in its disposable checkout before setup, run `git add -A` and save `git diff --cached --binary <trial.base> -- .` there, including commits and new files. Save the full check results at `trial.checks` where present. Never replace these files with summaries.

- `plan-writer`: confirm the disposable spec still matches the case base. Run `node <cli> replay check-plan --spec <trial.spec> --plan <trial.plan> --root <task.cwd>` with absolute paths. For coordinated specs pass `--leg-root <repo>=<absolute-disposable-checkout>` per companion at its approved case base. Never substitute live siblings. Keep the JSON status and all findings.
- `implementer` and `loop-implementer`: check tool availability and dependencies. Use read-only tooling or run only approved, time-bounded setup inside each disposable checkout. Run the exact approved `verificationCommand` in a bounded subprocess with `verificationCwd` relative to that task's `cwd`. Unset inherited Git routing variables, confine writable caches and temporary files to the run root and reject paths or commands that would write to a source checkout. Capture command, exit status and output. Never use `verifyBeforeShip` patterns as commands.
- Record a completed test failure or plan `fail` as negative quality evidence, not a missing result. A real failure on an unchanged base can reflect a case-time defect; identify it separately. Record `unavailable`, missing tools or dependencies, unreadable inputs, setup failure, timeouts without usable results and other checks that could not run as `missing evidence` with the reason. Never infer a pass from a contestant's report.

### Blind judging

1. Pair each candidate with its group's baseline. Skip pairs missing either trial or required checks as `missing evidence`. Repeat the approved discovery command including `--approved`, adding `--pair '<JSON>'` with `root` from provisioning, `group` (zero-based group index) and `candidate` (task index starting at 1). On drift stop for reapproval. The helper randomizes A/B, scrubs identities, attaches the role rubric and adds a judge-only reference only for verified cases. Check the packet for remaining model, slot and path clues; redact those without changing evidence.
2. Call `subagent(pair.dispatch)` unchanged once per usable pair. Keep `baselineLabel` private. Send only the tagged, fresh `replay-judge` task on the approved model in the pair directory with `reads: []`, `artifacts: false` and the run's session directory. Never pass the label map, contestant transcripts or source paths.
3. Require five lines: `winner: A | B | tie`, `magnitude: clear | marginal | none`, `catch_rate_hit: yes | no | n/a`, `checks_impact:` (one line), `rationale:` (1-3 concrete sentences). Map A/B back using `baselineLabel` only after judgment. Retain the decision, checks and concrete reasons by case and candidate. Count packet errors, failed or interrupted calls and invalid replies as `missing evidence`, never a tie or an inferred winner.

On every exit, including cancellation and partial failure, wait for children to stop and run `node <cli> replay dispose <root>` before reporting. Use only the absolute root returned by this run. Report the unremoved path if teardown fails.

### Final verdict

After cleanup, compare each candidate only with its own baseline in the same repository and slot. Apply the first matching rule:

| Evidence | Verdict |
|---|---|
| No usable pair, failures leave no decisive comparison, or requested review or council catch-rate proof lacks a verified case | `insufficient evidence` |
| Candidate wins a majority of usable pairs, with at least one clear correctness or verified catch-rate win or a primary check pass over a failure, no primary check regression and no unresolved severe regression | `change` |
| Baseline wins, ties, marginal gains alone or mixed results below that bar | `keep` |

Give each candidate a brief outcome. Recommend at most one change per slot: the qualifying candidate with the strongest check-backed correctness advantage. For tied or conflicting leaders without a clear winner, explain the tradeoff and keep the baseline, using `insufficient evidence` instead when evidence is missing.

Group by repository. Write one block per slot in this shape, choosing one verdict in the heading:

```markdown
### <role> (<slot>) - <change | keep | insufficient evidence>

**Recommendation & config:** <what to do, including exact key and value for a change>

**Why:**
- <one to three short bullets grounded in the comparison>
```

Use the approved `deployKey` and `thinkingMode` with [Assignment settings](../SKILL.md#assignment-settings). Replace `members[i]` with the tested zero-based seat. Use the escalation key only for an approved escalation slot. Spell out both model and thinking keys for separate overrides. Explicitly flag every call-site-only `:thinking` suffix and say why `agentOverrides` cannot set it. Give advice only; never edit settings or repository files.

Write for someone without the logs. Say what one contestant got right or missed relative to the other and why the judge favored it. Give actual test or plan check outcomes, missing evidence and case limits. Disclose judge family overlap or uncertainty and include historical run counts from `pooledRuns` when available, not as votes. Drop numbers that do not explain the decision.
