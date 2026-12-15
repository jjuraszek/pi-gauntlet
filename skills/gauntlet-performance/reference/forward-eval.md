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
