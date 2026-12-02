# eval report: conformance-check (partial run: stalled-per-gap-trail)

for: 4f22994cf4d916d18c046d7211b55118d44d070a7b33d820ff4dc4840c9ae139

wall: 15s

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
| stalled-per-gap-trail | anthropic/claude-opus-5-5 | unchanged | 6122 | per-gap-rounds: holds -> holds (intended but unchanged); needs-no-menu: holds -> holds (intended but unchanged); remains-incomplete: holds -> holds (held); gate-first: holds -> holds (held) |
| stalled-per-gap-trail | github-copilot/gpt-6.1-sol | unchanged | 5176 | per-gap-rounds: holds -> holds (intended but unchanged); needs-no-menu: holds -> holds (intended but unchanged); remains-incomplete: holds -> holds (held); gate-first: holds -> holds (held) |

## Feedback

- stalled-per-gap-trail / anthropic/claude-opus-5-5: No fact moved between Before and After: both outputs give the full per-gap trail under Problem: (G1 R1 PARTIAL, R2 MISSING; G2 R1 MISSING, R2 PARTIAL), both state the unblocking input under Needs: without lettered funding options, and both stop with verify incomplete and no round granted, closure, or ship. So the expected fails -> holds movement for per-gap-rounds and needs-no-menu does not show on this input, because Before already satisfied both. After is slightly cleaner in that it keeps Problem: to the gap-by-round trail and moves the stalled-test reasoning into a separate paragraph, and it states explicitly that no closure block or ship handoff was emitted. The one risk to watch is the Needs: section: After adds a second bullet inviting the CSV header definition or expected JSON content, and the three bullets (approve, optionally add detail, or do nothing and stay terminal) are starting to read like a list of choices. To keep needs-no-menu safe, word Needs: as a single required input (explicit approval of N rounds with a reason) and put the optional helpful context and the terminal consequence in plain sentences rather than parallel bullets, never lettered or numbered.
- stalled-per-gap-trail / github-copilot/gpt-6.1-sol: No fact moved between Before and After: both outputs put the full per-gap trail under Problem: (G1 R1 PARTIAL -> R2 MISSING; G2 R1 MISSING -> R2 PARTIAL), both name the unblocking input under Needs: as explicit approval of additional fix rounds without any lettered options or funding menu, and both stop without granting or dispatching a round, completing verification, or entering ship. The expected fails -> holds movement for per-gap-rounds and needs-no-menu is therefore not visible in this pair, because Before already satisfied them. After keeps the first-line gate marker and moves 'Verify remains incomplete' up into Problem:, which is fine, but it drops Before's explicit statement that no closure handoff or ship step will run; consider restoring a closing line such as 'No further round, closure handoff, or ship step will run without that approval' so the incomplete state stays unambiguous. Also, 'N additional fix rounds' reads slightly like a placeholder; wording like 'a positive number of additional fix rounds' names the input more clearly while still avoiding a menu.

exit: 0
