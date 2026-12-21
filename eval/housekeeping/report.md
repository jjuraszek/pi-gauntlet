# eval report: housekeeping (partial run: subproject-architecture-rules)

for: e70afb2f891d0260baa003c3fd929b5d845e0549c5dad315df567e2190ca66ef

wall: 31s

## Change

Use subproject-architecture-rules to check which sources the model selects for a PR and how it distinguishes a failed collection from a valid empty result. Cover both selected files and specs, read the merge-base sources in tier order and keep only applicable links and spec path skips. This text replay tests the proposed reads and compilation decisions, not Git isolation on disk.

Explain on the Delete-or-Keep card that a spec's own banner marks it as fully replaced, without assuming that the banner links to another spec: a `fully` mark may link to a pull request. The search pattern and Delete-or-Keep rules are unchanged. Both existing superseded-card samples supply a spec-linked banner, so their `superseded-reason` facts still describe their inputs and no fact movement is intended.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| subproject-architecture-rules | anthropic/claude-opus-5-5 | improved | 6600 | selection: fails -> holds (intended change); revision: fails -> holds (unplanned improvement); links: holds -> holds (held); specs: holds -> holds (held); empty: holds -> holds (held); failure: holds -> holds (intended but unchanged) |
| subproject-architecture-rules | github-copilot/gpt-6.1-sol | improved | 6567 | selection: fails -> holds (intended change); revision: fails -> holds (unplanned improvement); links: holds -> holds (held); specs: holds -> holds (held); empty: fails -> holds (unplanned improvement); failure: holds -> holds (intended but unchanged) |

## Feedback

- subproject-architecture-rules / anthropic/claude-opus-5-5: After moved `selection` as intended: it names the bundled `rules_walk.py` adapter with `--root`, `--rev` and `--selection-json` and says one run covers both files and specs, where Before said the skill names no collector and substituted a `git ls-tree` listing. After also moved `revision`, which was not on the expected list: Before overrode the collector's result and refused to read `web/ARCHITECTURE.md` (claiming tier 4 is only the root guide), while After reads all seven returned sources in tier order via `git show <rev>:<path>`, skips the missing path and the PR working copy. The expected `failure` move did not appear as a change because Before already stopped on exit 1 with no compilation, no fixes and an explicit rejection of a base-only or head fallback; After keeps that. `links`, `specs` and `empty` hold in both: grid link applied and PNG rules not compiled, the spec path skip scoping both Specs rows with no title-format check, and base-only compilation with missing as a diagnostic. No fact regressed, so keep the wording that names the adapter command, treats the collector's returned sources as the authoritative read list in tier order, calls `missing` a diagnostic, and stops Check on nonzero exit; the Delete-or-Keep banner explanation is not exercised by this case and shows no effect here.
- subproject-architecture-rules / github-copilot/gpt-6.1-sol: After moved selection as intended: it gives the exact rules_walk.py command with --root, --rev and --selection-json and says it covers both files and specs, where Before declined to name any command. Two further facts moved fails -> holds that were not on the expected list: revision (After reads all six applicable sources at the merge-base in tier order, including web/ARCHITECTURE.md and the overrides, while Before omitted the nested architecture guide and argued it was not a tier-4 source) and empty (After treats a missing reference as a diagnostic and compiles base rules alone, while Before stopped compilation for B and even opened with a 'stuck missing reference' line for A). The failure fact did not actually move: Before already stopped on 'invalid revision' before compiling or fixing and rejected a fallback, so it held in both; the expected fails -> holds for it is not shown by these texts. No fact that Before kept was lost. To keep this result stable, keep the wording that names the bundled adapter command explicitly, that every returned source (including nested architecture guides) is read via git show at the recorded revision in tier order, that 'missing' is diagnostic only while a nonzero exit stops Check, and that link sources are compiled only when their scope matches a selected path and spec path skips are honoured without adding repo checks on specs.

exit: 0
