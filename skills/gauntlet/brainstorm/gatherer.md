# Context Gather (brainstorming supplementary)

Consumed only by `../SKILL.md`. Runs unconditionally between worktree
setup and the questionary. **Foreground, no user interaction** - the first thing the
operator sees after gather is questionary question one. Do not announce, do not ask.

## Dispatch

Read [scratch folder](../return-file.md#scratch-folder) with `CHECKOUT` = the home worktree. Mint this stage's directory in its Git metadata:

```bash
SCRATCH="$(git -C "$CHECKOUT" rev-parse --path-format=absolute --git-dir)/gauntlet/tmp" || exit 1
mkdir -p "$SCRATCH" || exit 1
GATHER_DIR=$(mktemp -d "$SCRATCH/gather.XXXXXX") || exit 1
```

For each companion scout, resolve `SCRATCH` from that leg's checkout and mint its own `GATHER_DIR` with the same template. Pass each scout its leg-local absolute output path; keep context-builder in home's directory. Retain all minted paths for cleanup.

Read [../legs.md](../legs.md) for the settled member order and rules walk.
Expand the scout task below once per leg, home first, using that leg's worktree
as `cwd` and a distinct `<GATHER_DIR>/scout-<index>.md` output. Preserve one scout
for a single-member run. Keep context-builder home-owned and conditional.

For a bound ticket, pass context-builder each leg's absolute `<worktree>`, explicit intended target and resolved `<specDirs>` keyed by `<owner/name>`, home first. Use the same-repo PR subject's `baseRefName` or the target named for that leg; pass `none` without an explicit target.
For home take `gauntlet_setting({ key: "flowGuards" })`'s `specDirs`. For each other repo read its `.pi/settings.json` by file per [leg settings](../legs.md#resolve-each-member); default `flowGuards.specDirs` to `doc/specs`, `docs/specs`.

Before dispatching the scouts, run `date -u +%s` and retain its output as `LOOKUP_AFTER` for draft assembly.

Set the substep, then dispatch one foreground parallel-tasks `subagent` call (`async: false`; no
`model:` - pi-cohort `agentOverrides` owns builder models). Preserve the parallel batch and await
its terminal result before assembling the draft:

```
phase_tracker({ action: "substep", phase: "brainstorm", substep: "gather" })
subagent({
  async: false,
  tasks: [
    { agent: "scout", cwd: "<abs worktree path>", phase: "context-gather",
      output: "<GATHER_DIR>/scout.md",
      task: "<scout task, template below>" },
    // include ONLY when the trigger rule below fires:
    { agent: "context-builder", cwd: "<abs worktree path>", phase: "context-gather",
      output: "<GATHER_DIR>/external.md",
      task: "<context-builder task, template below>" }
  ]
})
```

Absolute `output:` paths are mandatory: relative paths in parallel mode resolve
against the worktree and would get committed.

Before pasting the scout task, resolve `../../../bin/gauntlet-spec-index.mjs` from the directory of this installed file and pass the absolute path as `<SPEC_INDEX>`. Resolve `../../../bin/gauntlet-rules-walk.mjs` there too and pass its absolute path as `<RULES_WALK>` for ordinary scouts only. Paste just the matching policy line below. For ordinary scouts, include the Gather rules paragraphs from `../legs.md` starting at "Read the returned".

## Task templates

Scout (always dispatched):

> Recon for an upcoming design discussion. The request: `<initial prompt verbatim>`.
> Owning leg: `<repo>`; touched paths in this leg: `<paths or unresolved>`.
> Use only index output for specs. Open no spec file, before or after nomination, including during the rules walk and code read. Keep every content search, file find and listing outside the resolved spec folders. Never root one inside a spec folder, and exclude the spec folders from every search rooted above one. Use a tool that supports those exclusions, or split the operation across roots that do not contain spec folders. Discard any result line from a spec file. Record rules-file links into resolved spec folders by path without opening them.
> Ordinary scout: follow `../legs.md`'s Gather rules procedure with `node <RULES_WALK> --worktree . [--path <p> ...]` for this leg's touches. Read the returned rules including `ARCHITECTURE.md` and emit the `Rules:` lines with missing-link evidence and the leg fallback.
> Rework PR scout: skip the checkout walk. Use only the supplied `BASE_SHA` constraints below as policy, never PR-head rules. Emit `Rules:` from the base walk alone, preserving `missing:` entries and the `root only - paths unresolved` marker for unresolved paths or an empty result.
> Put governing `Rules:` and sound structural boundaries ahead of neighboring code even when no written rule covers the pattern. Recommend idioms only where they conform; flag out-of-scope surrounding debt instead of extending it.
> Map code flow and conforming examples: relevant files with line ranges, test conventions, integration
> points, and whether the codebase or ecosystem already solves any of this. Trace retained
> loaders and call paths, and every repro and verification step, for dependencies the
> request relies on without naming: files, binaries, extensions, fixtures, and data
> subsets. Check each with the lookup the repo or spec names; a named path or
> capability is a claim to check, not proof it exists. Emit one line per item:
> `Implicit dependencies: <item> - <how checked> - <found | not found | not checkable: <why>>`
> or `Implicit dependencies: none found - traced <components, steps>`.
> Then one required line:
> `Framing: <the strongest cited case that the request as framed is the wrong change - a path that already covers it, a sound convention it cuts across, an existing convention it would extend that is itself the debt, a band-aid where the root cause is reachable, or a smaller change with the same outcome>`
> or `Framing: no objection - checked <what was read>`; this line is
> evidence for the design discussion, not a verdict - the main loop decides. Cite
> exact paths and line ranges. Predecessor check: after the code read, list every code name the request carries or the touched code defines: classes, functions, tables, settings, flags, file names and ticket ids. Keep broad names; pass no ordinary word.
> For a ticket-only request, also take names from its title, body and every `Reporter note:` section when a fetch path exists; otherwise use the code read alone. Fetch comments independently through the resolved tracker CLI in pages of 50 until a short page. Match sections anywhere regardless of author; accept either ordering with `Overlap evidence:` and leave that evidence part out. Keep literal file paths whole.
> Run `node <SPEC_INDEX> --read --phrase '<name>' ... --named '<path>' ...` from the worktree root. Pass every name and every spec path the request names; single-quote each value and omit absent selectors. With neither selector skip both lookups and write `Predecessor: none` judged from the code read and `Docs touched: none`, without an unavailable line.
> Request a spec by path through `--named`. The index nominates every searchable body hit. Run page 1, read the page count from its last row (`page`, page number, page count), then run pages 2 through that count in order with the same selectors and `--page <n>`. Read each result as printed. Read no tool-saved output file and write none. If the shell tool reports truncating a spec page, stop the spec lookup, use only predecessors cited by the code read, and write `Spec lookup unavailable: page <n> truncated`.
> When a name is refused for having no letter or digit, drop it and retry once, skipping the command if no selector remains. On failure write `Spec lookup unavailable: <first error line>` and use only predecessors cited by the code read.
> Copy no `not read` rows from either lookup and write no lookup selector lines in the handoff.
> Write one entry per spec read that the change builds on, replaces or amends, and none for any other spec read. Also enter, as builds on, a spec whose read passage states a decision the change must respect. Use `replaces` when the request discards the earlier decision, `amends` when it changes part of the decision and keeps the rest. Copy each `Spec:` entry path from a `doc` row and write no `Spec:` entry without one. Use `Spec: <path> - <builds on | replaces | amends> - <decision contributed or sections replaced or amended>`; state what the decision means for this request in one sentence of your own. Keep passage text out of the draft and omit unrelated hits silently, including from notes. Under the entry, write one `  Superseded: <scope> -> <successor path>` line for every `mark` row under that spec's `doc` row; copy both the scope and the successor path, and cite that successor for the superseded scope.
> For a bound ticket, include its ID in the index lookup. Report each earlier sibling slice in `## Codebase recon` as `Spec: <path> - builds on - earlier slice for <ticket>`. Never put a sibling in `Predecessor:` unless this change actually replaces or amends it; then use the corresponding relation above.
> Write `Predecessor: <path>, <scope>` for each replaced or amended spec, or `Predecessor: none`. Keep the `Predecessor:` line for each request-named replacement or amendment with the request's stated scope even when unread, superseded or not indexed; without a `doc` row for that path, write no `Spec:` entry.
> Judge by topic; shared file paths never decide.
> Use the `files` rows of named predecessors for their `;`-separated modified paths or `missing`; do not recompute them from git or telemetry. After the `Predecessor:` line(s),
> and only when at least one predecessor is named, render a `Predecessor anchors`
> section: list every attributed path exactly once, attributed to the first named
> predecessor in index output order whose cell lists it, with no per-path commentary
> (bookkeeping paths such as `CHANGELOG.md` are listed like any other); for each named
> predecessor whose cell is `missing`, write one line
> `<spec>: modified file list missing for this spec`, where `<spec>` is the path exactly
> as written in its `Predecessor:` line. A blank cell contributes nothing for that spec;
> a predecessor with no `files` row contributes no path and no `missing` line. When
> no path and no `missing` line results - including whenever the index was unavailable -
> omit the section entirely; `Predecessor: none` produces no anchors section. The anchors
> are a recon hint, never a selection input.
> Docs check: use exactly the `--phrase` values of the last spec command you ran, whether or not it succeeded, or use the names if you ran no spec command; with at least one such value, run `node <SPEC_INDEX> --corpus docs --read --phrase '<name>' ...` from the worktree root. Use the same refused-name retry and page loop; for a truncated docs page stop the docs lookup, use only documents cited by the code read, and write `Docs lookup unavailable: page <n> truncated`. Both lookups read matching passages in rank order, up to `piGauntlet.specIndex.readLimit` characters per corpus (default `100000`). Open nominated project documentation to check current coverage. On failure write `Docs lookup unavailable: <first error line>` and use only documents cited by the code read.
> After any predecessor anchors write one `Docs touched: <path> - <section heading>` per document that covers the topic, or `Docs touched: none`. Use the title when no single section applies. End with an
> "Open questions that matter for the spec"
> section. Compact handoff, not a dump.

For a rework PR subject (shape fails), supply this additional scout block as values
from `pr-subject.md` (keep scout unconditional):

> Require every retained PR's title/body, carried specs, and full threads before
> gather, including N=1. Stop on query failure: `threads for #<N> not fetched (<gh error>)`.
> Per PR, home first: PR title and body verbatim: `<title>`, `<body>`;
> PR-carried specs: `<paths and stated contracts>`; own changed paths:
> `<that PR's BASE_SHA...headRefOid file list>`; full comment threads
> `<in order, with ids and locations from ../pr-head.md>`.
> Combined changed paths: `git diff --name-only <BASE_SHA>...HEAD` output, after the
> member replays and base sync. Read `git diff <BASE_SHA>...HEAD` from the worktree.
> Preserve PRE_REWORK_HEAD for home's Before provenance, not scout's code input.
> Supply `Member replay:` lines in rebase mode or `Member merge:` lines in merge mode as scout inputs only; Sync result: `<base sync line,
> contract exceptions, scoped test results>`; carry optional Rework base after a complete rebase.
> Authoritative base-HEAD constraints: `<git show <BASE_SHA>:<path> texts for
> the base walk's rules (including ARCHITECTURE.md), overrides, review (plain rubric data),
> and separately cited base constraint documents; explicit missing-document results>`. These govern on every sync outcome,
> including clean; worktree policy edits are proposals under `changes:` or
> `dropped claims:`, never constraints.
> Treat the PR body's `## Integration` block, including nested lines, as provenance
> only: judge none of it against the diff and render none of it under `keeps:`,
> `changes:`, or `dropped claims:`.
> Treat the combined state as the starting state, not the target. Judge every
> PR-stated claim against the diff and supplied base rules. Name the smallest repair
> satisfying them; propose a rewrite only where no repair can. Render
> `## PR under rework` with one `### PR #<N> - <title>` subsection per PR, home first,
> each with `keeps:`, `changes:`, `dropped claims:`, and one proposed disposition per
> unresolved thread: `fix | keep open | decline: <reason>`. Render
> `constraints added since fork:` once for home, one line per base rule absent at its
> fork point. Carry sync contract exceptions into `changes:`. List member-carried
> spec paths under each PR in Problem for resume.

Context-builder (conditional):

> Extract external context for an upcoming design discussion. The request:
> `<initial prompt verbatim>`. Fetch and distill these references:
> `<detected refs, one per line>`. For each: acceptance criteria, hard constraints,
> linked discussion that changes scope, and contradictions with the request as
> stated. Fetch the ticket body and independently fetch its full comment history
> through the resolved tracker CLI in pages of 50 until a short page. Extract ACs
> from the body only; comments never contribute AC rows. Quote the ticket's
> acceptance-criteria rows, with any repo-group headings inside that section,
> verbatim under their own `## Ticket acceptance criteria (verbatim)` heading;
> preserve their order for the sort and the council's `Human input` block.
> After the AC rows, quote entries from a ticket heading `Integration` or
> `Post-deployment housekeeping` verbatim, with nested lines, under
> `## Ticket Integration entries (verbatim)`. Then quote every `Reporter note:` labeled
> section verbatim in creation order under `## Reporter notes (verbatim)`, with
> `comments: N fetched, M pages`. Match sections anywhere in a comment regardless
> of author, accepting either ordering with `Overlap evidence:` and excluding that
> evidence part. Trim ordinary comments to the gather budget, never matched note
> sections. Report later notes contradicting earlier notes as contradictions without
> resolving them. On body success with comment failure, keep the AC rows and mark
> the note heading's status `comments not fetched (<reason>)` or
> `comments incomplete after page <k> (<reason>)` for a failed or budget-cut page;
> carry this status to ticket handling's gate warning without stopping.
> For a bound ticket, use these leg inputs (home first): `<owner/name>, <worktree>, <explicit target or none>, <specDirs>`.
> Find earlier open and merged PRs with `gh pr list --state all --search "<ref>" -R <owner/name> --json number,state,baseRefName,headRefName,headRefOid,mergeCommit,title,body` per repo or fetch the same fields for tracker-linked PRs. Exclude the current PR subject. On lookup failure record `prior PRs not fetched (<reason>)` under `## External context` and continue.
>
> Resolve `<base>` for each prior PR's own repository, not from the earlier PR's destination:
>
> | Repository | Target base branch |
> |---|---|
> | Owning leg with an explicit target | Use that leg's supplied target. |
> | No explicit target | Run `gh repo view <owner/name> --json defaultBranchRef -q .defaultBranchRef.name`. |
>
> On default lookup failure at home only, take the name from `git -C <worktree> symbolic-ref --short refs/remotes/origin/HEAD` and strip `origin/`. Never use `origin/HEAD` for foreign metadata or live tip proof.
>
> For each `MERGED` PR, require a 40-hex `mergeCommit.oid` as `<oid>`. Percent-encode `<base>` including slashes. Read the owning repo's live target tip `<fresh-base-tip>` with `gh api repos/<owner/name>/branches/<percent-encoded-base> --jq .commit.sha`, never an unfetched tracking ref.
> Run `git -C <worktree> merge-base --is-ancestor <oid> <fresh-base-tip>` only when both objects exist locally in that leg and `git -C <worktree> rev-parse --is-shallow-repository` prints `false`. Otherwise run `gh api repos/<owner/name>/compare/<percent-encoded-base>...<oid>`.
>
> Under `## External context`, record each PR ref, repository, slice evidence, merge state, merge OID, target branch and tip with one ancestry result:
>
> | Evidence | Result |
> |---|---|
> | Local exit 0 or comparison with `.ahead_by == 0` and `.status` `behind` or `identical` | Record `verified on <base>`. |
> | Non-merged PR, local exit 1 or comparison proving divergence or commits ahead | Record `not on <base> (<state or reason>)`. |
> | Missing or inconclusive proof, including command errors | Record `unverified on <base> (<reason>)` and continue. |
>
> For both merged and open PRs, list carried specs with `gh pr view <N> -R <owner/name> --json files` filtered to that repository's `<specDirs>`. For a newly linked repo outside the leg inputs, read its `.pi/settings.json` remotely for `piGauntlet.flowGuards.specDirs` (default `doc/specs`, `docs/specs`).
> Read each path at the merged PR's `mergeCommit.oid` or the open PR's `headRefOid`. Use `git -C <worktree> show <oid>:<path>` for local commits or `gh api -H 'Accept: application/vnd.github.raw+json' "repos/<owner/name>/contents/<path>?ref=<oid>"` remotely. Record `no carried spec` or `carried spec unreadable (<reason>)` for missing or failed reads.
>
> Inspect open PR diffs for claims, not delivery. Credit only PRs `verified on <base>` for the row's owning leg: require readable carried-spec coverage and either a concrete landed diff at `mergeCommit.oid` or target-base code tying the exact row or share to that PR. Treat spec-only changes, banner edits, inherited `delivered:` trailers and unrelated repos as context only.
> Under `## External context`, group each PR's ancestry with its ref, spec paths and read OID, claimed, delivered, partial and deferred rows or shares, and cited landed evidence. Label the proven credits and their evidence `Verified prior delivery:`. Keep unsupported coverage marked unverified.
>
> Write ONLY the context handoff to your output path; do NOT
> produce a meta-prompt file. End with an "Open questions that matter for the spec"
> section.
> If a ref is unreadable, say so explicitly and continue.

(The meta-prompt exclusion matters: in chain mode context-builder emits two files -
`context.md` + `meta-prompt.md`; this flow consumes only the context handoff.)

## Context-builder trigger rule

For a resolved PR subject, dispatch context-builder only for the bound ticket of home
using `pr-subject.md`; an unbound PR supplies intent, not ticket ACs.
Title wins a title/body-first-line ticket conflict; carry the other reference into
`## Problem` as context. For other subjects, dispatch context-builder when the initial prompt (or a file it explicitly references)
contains any of:

- an `http(s)://` URL;
- a tracker-style ID matching `[A-Z][A-Z0-9]+-\d+` (Linear/Jira form) **when a fetch
  path exists** (a tracker tool/MCP, or a URL pattern in the gauntlet overrides file,
  see Project overrides). A tracker excluded by an overrides `# shared` `## issue-tracker`
  `tracker:` key has no fetch path regardless of installed tools; its IDs are listed
  as unfetched refs;
- a GitHub-style ref `owner/repo#N`, or a bare `#N` when the repo's tracker is
  GitHub Issues.

Examples: "implement ABC-123" with a Linear tool available → trigger; "add rate
limiting like https://example.com/rfc" → trigger; "rename the settings resolver" →
scout only. An opaque ID with **no** fetch path → do not dispatch; list it in the
draft's `## External context` as an unfetched ref instead of guessing.

## Failure and degradation

A builder **failed** when its task errored **or** its output file is missing or
empty (0 bytes). Degradation never blocks and never surfaces to the user at gather
time:

- scout failed → `## Codebase recon` reads: `Scout recon failed (<one-line reason>).
  Draft is thin; exploration falls to the questionary.` followed by the initial prompt.
- context-builder failed → `## External context` reads: `External refs not fetched
  (<one-line reason>):` followed by the ref list - the critique pass later surfaces
  them as external-ref candidates.

## Draft assembly

Read every leg's temp file in member order, retaining each leg's repo identifier,
Rules lines, recon and degraded status independently. For each leg, prepare its recon fragment in its `GATHER_DIR`, ending with a newline. Set `WORKTREE`, `SPEC_INDEX`, `GATHER_DIR` and `RECON` to the absolute paths of that leg's worktree, the installed index, the stage scratch directory and the recon fragment. Set `LOOKUP_AFTER` to the time retained before dispatch. Run this Bash block to append the unread rows from the last recorded lookup for each corpus in output order. Keep the index output in scratch; do not read it or the appended lists into the session.

```bash
append_unread() {
  local label="$1" error_label="$2" missing="$3" lookup="$GATHER_DIR/lookup.tsv" errors="$GATHER_DIR/lookup.err"
  shift 3
  if (cd "$WORKTREE" && node "$SPEC_INDEX" --read --unread --last --after "$LOOKUP_AFTER" "$@") > "$lookup" 2> "$errors"; then
    awk -F '\t' -v label="$label" -v missing="$missing" '
      $1 == "not read" { printf "%s: %s - %s\n", label, $2, $3 }
      $1 == "last" && $2 == "none" { print missing }
    ' "$lookup" >> "$RECON"
  else
    local first_error
    first_error=$(head -n 1 "$errors")
    printf '%s lookup unavailable: %s\n' "$error_label" "$first_error" >> "$RECON"
  fi
}

append_unread 'Not read' Spec 'Not read: not listed - no spec lookup was recorded'
append_unread 'Docs not read' Docs 'Docs not read: not listed - no docs lookup was recorded' --corpus docs
```

Write the draft **to the spec path** (normal filename convention; slug minted from the initial prompt). Insert each recon fragment with `cat` in member order so every unread row reaches the draft without being transcribed:

```markdown
# CONTEXT DRAFT - NOT A SPEC - fully replaced at spec-writing

## Codebase recon
<recon fragments with appended unread rows, including degraded recon>

## PR under rework
<rework PR subject only: every per-PR scout subsection, ordered original heads, threads,
member-carried spec paths, and supplied Member replay or Member merge/base values per
pr-subject.md; retain these values even when scout failed>

## External context
<context-builder output, degraded text, or unfetched-ref list; omit this section
only when the trigger rule never fired>

## Appended during questionary
<starts empty>
```

The marker line is **line 1, verbatim**. Then clean up and clear the substep:

```bash
rm -rf -- "$GATHER_DIR"
```

```
phase_tracker({ action: "substep", phase: "brainstorm", substep: null })
```

Repeat cleanup for each retained companion directory by its exact absolute path. The questionary runs under plain `brainstorm`.
