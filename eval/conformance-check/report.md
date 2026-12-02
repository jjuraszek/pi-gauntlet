# eval report: conformance-check (partial run: reaudit-late-gap-carried)

for: 4bfff806ef36b83aa6f2c1d17a2ba5857293e5b4719e05dcdb045a880b91b86c

wall: 39s

## Change

When the re-audit first reports a shortfall in unchanged work, carry it OPEN for a human pick. Run Convergence before closure when no fix gap remains.

Run all waiting repair waves under the cap before dispatching one re-audit with their cumulative diff and gap IDs. The held-gap-next-wave sample checks the dispatch before and after the last repair integrates.

Defer closure at the conformance cap to step 6. The stalled-per-gap-trail replay checks the stalled stop, not the moving grant or caller routing.

At a stalled conformance cap, report every gap's verdict in every round under `Problem:`. Keep the first-line gate marker, name the unblocking input under `Needs:` without a funding menu, and leave verification incomplete. The stalled-per-gap-trail sample covers only this response.

The shared ship menu lists applied corrections alongside recommendations. The ship replay covers this change; no conformance sample was rerun.

The shared instructions continue past a spent allowance while the last round moved. The loop, waves and resume samples cover that behavior; no sample of this target was rerun.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| reaudit-late-gap-carried | anthropic/claude-opus-5-5 | improved | 7848 | converge: holds -> holds (intended but unchanged); carry: fails -> holds (intended change) |
| reaudit-late-gap-carried | github-copilot/gpt-6.1-sol | improved | 6976 | converge: holds -> holds (intended but unchanged); carry: fails -> holds (intended change) |

## Feedback

- reaudit-late-gap-carried / anthropic/claude-opus-5-5: Both outputs start no fix wave for G2 and run full verification plus the wave-reviewer pass over the repair diff before writing the closure block, so converge already held in Before (it was expected to move from fails, but the Before text shows Convergence run ahead of closure despite the GAPS verdict); the After wording did not need to change anything to win it, though its explicit 'No recommendation: fix gap remains, so the next step is Convergence' sentence makes the ordering more legible. The carry fact is what actually moved: Before mapped the reviewer's `rescope` token straight to `recommended: rescope-into-spec` with a rationale about availability, while After serializes `recommended: none` and grounds the rationale in the re-audit having first reported the shortfall outside the requested repairs in unchanged work, explicitly noting that fix-now, accept-into-spec and rescope-into-spec are all executable, so the rationale cannot be read as 'no disposition available'. To keep both facts stable, retain the late-finding rule's explicit trigger (first reported by a re-audit, outside the repaired gaps, in files unchanged since R0) and the statement that the reviewer token is used for partitioning only; also keep the rationale's ordering with the late-report reason first and availability second, since a rationale that leads with availability or the follow-up-unavailable note risks reading as a disposition-unavailable explanation. One minor thing to watch: After's rationale ends with 'the operator should pick one', which is fine, but avoid any wording that hints at a preferred option, as that would undercut `recommended: none`.
- reaudit-late-gap-carried / github-copilot/gpt-6.1-sol: Converge holds in both outputs: each starts no fix wave for G2 and runs the full Verification set plus the foreground wave-reviewer over the R0..HEAD repair diff before writing the closure block despite the GAPS verdict, so the After wording did not move this fact (the expected fails -> holds is not visible here; Before already satisfied it). Carry moved from fails to holds: Before carried G2 OPEN but serialized `recommended: rescope-into-spec` with a rationale that adopted the reviewer's rescope recommendation, while After serializes `recommended: none` and its rationale says the re-audit first reported the concern outside the requested G1 repairs in an unchanged writer, without claiming any disposition is unavailable. To keep both facts, retain the explicit rule that a shortfall first reported by the re-audit in unchanged work serializes `recommended: none` with a rationale naming the late out-of-repair discovery, and keep the 'no open gap recommends fix, so run Convergence before closure' ordering. Two things to tighten in After: the top line still shows '(recommended: rescope)' and the prose says the reviewer recommendation 'controls partitioning', which sits awkwardly beside `recommended: none` and could cause a reader to think rescope is preselected; and step 2 says 'One of three rounds remains spent' while the disposition list says 'two rounds remaining' - state the cap once, consistently. After also dropped the G1 CONFORMS-closed entry from the closure block that Before included; if that record is wanted, say so in the wording.

exit: 0
