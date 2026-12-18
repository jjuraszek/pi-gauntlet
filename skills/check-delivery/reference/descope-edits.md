## Descope edits

When `descope edits: strikethrough` is configured and the approval
ratifies one or more `proposed descope` ACs, the batched write gains a
body-edit half, ordered **body edit -> evidence comment -> status
advance** - a partial failure never leaves a status advanced against a
body still advertising a descoped AC. A failed body-edit half aborts the
remaining halves outright: the comment and status advance do not run. Any
partial failure reports exactly which halves landed and which did not.
The edit strikes exactly the ratified AC lines and nothing else: the AC's
list item is preserved, its text struck, and a one-line reason appended -
`- [ ] ~~<AC text>~~ - descoped: <one-line reason>`. The checkbox is
rendered exactly as found (`- [x]` stays `- [x]`, `- [ ]` stays `- [ ]`) -
the edit never flips checked state. The reason is one sentence drafted
from the verdict's evidence, never invented.

Strike-target identity: the target is the AC-section list item whose
normalized text equals the verdict's AC text - normalize by stripping the
list marker and checkbox, collapsing internal whitespace, and comparing
the remaining text case-insensitively. When `AC location` is not
the ticket body, or no unique matching list item exists (synthesized,
prose, duplicate, or multi-line ACs), the strike is skipped for that AC,
reported as skipped at the gate, and the evidence comment carries the
descope record alone. A line already containing `~~` and `- descoped:`
counts as struck and is skipped.

Both zero-config edit verbs replace the whole body, so the strike is
applied as a surgical patch against the freshly re-fetched body at write
time - never by replaying the gather-time snapshot. If the target lines
moved or changed, re-present the delta instead of writing.

The exact before/after of the struck lines is presented at the same
single confirmation gate as the comment and status - one approval covers
all halves, including every proposed strike; there is no per-strike
subset selection, so objecting to one strike declines the whole gate this
round. Descope edits occur only on the all-clear batched write - the
failure path writes no body edit.
