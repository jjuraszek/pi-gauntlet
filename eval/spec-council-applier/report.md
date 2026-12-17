# eval report: spec-council-applier (partial run: preserve-partial-and-delivered)

for: 0a3a48cdfe43222d40e44e5a79978221a0d532c846ab0bac32a82d15744f0c44

wall: 25s

## Change

Keep confirmed prior deliveries and partial shares intact while applying unrelated findings.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| preserve-partial-and-delivered | anthropic/claude-opus-5-5 | unchanged | 5774 | preserve: holds -> holds (held); move: holds -> holds (held) |
| preserve-partial-and-delivered | github-copilot/gpt-6.1-sol | unchanged | 4713 | preserve: holds -> holds (held); move: holds -> holds (held) |

## Feedback

- preserve-partial-and-delivered / anthropic/claude-opus-5-5: Neither fact moved: Before and After produce byte-identical doc/specs/pins.md, with the three ticket checkboxes (Store pins / delivered: #70; List and sort pins / in-scope (partial): list pins; deferred: #38; Load and export pins / in-scope (partial): export pins; delivered: #71) unchanged and the operator announcement moved verbatim out of Acceptance criteria into a new Integration section marked as a person step. The only visible effect of the After wording is in the audit: it now adds 'other ticket rows and dispositions preserved; no ## Legs scope lines to rewrite' and collapses the 'Applied:' header and bullet into a single line. That shows the new wording is being read and acted on, but on this fixture the Before wording already preserved the partition, so the case does not discriminate; if you want to demonstrate the Change, use a fixture where the finding tempts a rewrite of the delivered/partial dispositions. To keep what Before kept, retain the instruction to move the ticket entry verbatim and annotate it as a person step under Integration, and consider stating that the audit format (Applied/Deferred/Rejected headers with bulleted entries) should stay stable so the preservation note does not alter the audit's structure or mention sections (like ## Legs) that the spec does not contain.
- preserve-partial-and-delivered / github-copilot/gpt-6.1-sol: Neither fact moved between Before and After: in both outputs the three ticket checkboxes (Store pins / List and sort pins / Load and export pins) keep their exact text and their delivered: #70, in-scope (partial) ... deferred: #38, and in-scope (partial) ... delivered: #71 dispositions, and in both the operator announcement leaves Acceptance criteria and appears verbatim under Integration with a marker identifying it as a non-AC ticket row. The only differences After introduced are that the moved entry keeps its original `in-scope` line and the marker says `operator step` rather than `person step`; a careful reader still takes that as a person step, since the reference defines person steps as those performed by the operator, but the label drift is a risk if a fact is ever read literally. To keep everything Before kept while still delivering the Change, keep the wording that protects confirmed delivered and partial dispositions from unrelated findings, and state that the Integration marker should use the AC definition's own term (`person step`) so that carrying the disposition across does not alter the marker's vocabulary.

exit: 0
