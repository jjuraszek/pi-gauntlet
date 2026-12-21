for: a6ee82d4bb6b9e076eff36f5ee72feff50f7c52ae333f688835fdeb5493ff0b3

## Change

Use subproject-architecture-rules to check which sources the model selects for a PR and how it distinguishes a failed collection from a valid empty result. Cover both selected files and specs, read the merge-base sources in tier order and keep only applicable links and spec path skips. This text replay tests the proposed reads and compilation decisions, not Git isolation on disk.

Explain on the Delete-or-Keep card that a spec's own banner marks it as fully replaced, without assuming that the banner links to another spec: a `fully` mark may link to a pull request. The search pattern and Delete-or-Keep rules are unchanged. Both existing superseded-card samples supply a spec-linked banner, so their `superseded-reason` facts still describe their inputs and no fact movement is intended.

Run `/skill:housekeeping --architecture <dir>` read-only before Select. Check layer crossings, dependency direction and coupling to internals, untyped contracts, split ownership and execution boundaries. Validate file and rule anchors, then independently verify each cross-file relationship and class before counting it. Show a card per surviving class with a count, caller and callee locations, a concrete current-to-target change and the documented rule or an explicit inference. Offer only Ticket or Ignore. Early `go` skips cleanup and takes only recorded Ticket picks through separate confirmations. With no surviving findings, skip the cards and continue to normal directory cleanup. Leave plain housekeeping unchanged.

## Expected to move

- subproject-architecture-rules/selection: fails -> holds - Pass the selection file and merge-base to the bundled adapter.
- subproject-architecture-rules/failure: fails -> holds - Stop before compiling or fixing when rule collection fails.
- architecture-audit/picks: fails -> holds - Architectural findings never offer the directory card's Fix option.
- architecture-audit/edge: fails -> holds - Show the verified cross-file edge with both anchors instead of one location.
- architecture-audit/direction: fails -> holds - State the current and target calls together on the hotspot.
- architecture-audit/rule: fails -> holds - Explain the layer restriction with its documented file and line in Why it matters.
