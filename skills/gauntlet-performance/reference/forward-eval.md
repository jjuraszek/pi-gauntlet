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
3. Use `selected` (up to three newest usable cases per slot, verified first) or the requested IDs. Pin each ID, inputDigest and judgeOutcomeRef with the full request and effective plan for revalidation. Count only pre-change diffs or drafts paired with a traceable later repair or applied finding from that round as verified. Downgrade unrelated or untraceable pairs. Landed or post-council work can still contain carried-open gaps or deferred findings; it cannot prove catch-rate for repaired defects.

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
