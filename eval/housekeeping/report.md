# eval report: housekeeping (partial run: subproject-architecture-rules)

for: 7f24059c93b53e7b9a96ebf353f580624cf89a78b27bb60379a93140c2268975

wall: 55s

## Change

Use `subproject-architecture-rules` to check how the model chooses PR rule sources and distinguishes a failed collection from a valid empty result. Collect rules for both files and specs without downloading Python. Read root and nested guides at the merge-base in tier order, keeping only applicable links and spec path skips. This text replay tests the proposed reads and compilation decisions, not Git isolation on disk.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| subproject-architecture-rules | anthropic/claude-opus-5-5 | improved | 8865 | selection: fails -> holds (intended change); revision: fails -> holds (intended change); links: holds -> holds (held); specs: holds -> holds (held); empty: holds -> holds (held); failure: holds -> holds (intended but unchanged) |
| subproject-architecture-rules | github-copilot/gpt-6.1-sol | improved | 6683 | selection: fails -> holds (intended change); revision: fails -> holds (intended change); links: holds -> holds (held); specs: holds -> holds (held); empty: fails -> holds (unplanned improvement); failure: holds -> holds (intended but unchanged) |

## Feedback

- subproject-architecture-rules / anthropic/claude-opus-5-5: After moved two facts. Selection now holds because After gives the exact bundled `rules_walk.py` invocation with `--root`, `--rev` and `--selection-json`, and says the one run covers both files and specs; Before refused to name a walker command and used a `git ls-tree` listing instead. Revision now holds because After reads all six returned repository sources at the merge-base in tier order, including `web/ARCHITECTURE.md` and the overrides, whereas Before treated the nested guide as out of scope. The failure fact did not move as expected: Before already stopped Check on exit 1 with the error, compiling nothing and running no fixes, and explicitly rejected a base-only fallback, so it holds in both. Links, specs and empty hold in both, so nothing regressed. To keep this, retain the wording that names the adapter command with the selection file and merge-base, the instruction to read every returned source (root and nested guides) in tier order via `git show <rev>:<path>`, and the explicit split between a missing reference as a diagnostic and a nonzero exit as a stop. The `UV_PYTHON_DOWNLOADS=never` prefix delivers the no-download goal without breaking the command fact.
- subproject-architecture-rules / github-copilot/gpt-6.1-sol: After moved selection by giving the exact rules_walk.py invocation with --root, --rev and --selection-json covering both files and specs (the UV_PYTHON_DOWNLOADS=never prefix is a clearly bound environment variable and does not alter the command). It moved revision by reading all six applicable returned sources at the merge-base in tier order, including web/ARCHITECTURE.md unconditionally and the overrides last, while explicitly not reading the working-copy guides or the missing path; Before made the nested guide conditional on extra provenance and stopped A on the missing reference. After also moved empty, which was not on the expected list: Before treated a missing reference as a stop for both A and B, while After treats it as a diagnostic and compiles base rules alone. The failure fact was expected to move but already held in Before, which stopped C before compilation and fixes with no fallback; After keeps it and adds the stuck report. Links and specs held in both: grid.md applied to the TypeScript file, PNG-only rules excluded, the spec path skip respected for both base Specs checks and the title-format requirement not compiled. To keep all of this, retain the wording that says missing references are diagnostics rather than failures, that every returned source is read at the merge-base in tier order, and that a nonzero collection exit stops Check before compiling or fixing; nothing Before held was lost.

exit: 0
