# eval report: conformance-check (partial run: amends-stop-carries-open)

for: 564cb76e544a34f6f3524107ccc3866383d7f5057dd3fc07c2d0a401b8cd192d

wall: 33s

## Change

Unify verify closure onto one primary path in `skills/gauntlet/conformance-check.md`: run `wave-reviewer` and `conformance-reviewer` in parallel at R0, remove Convergence and the whole-diff review stop, and run unified repair waves plus paired-HEAD delta reviews inside `conformance-check.md`. Under an active `**Amend-grant:**`, auto-apply eligible `accept` and `rescope` conformance gaps in verify via `amendment-surface.md` without pausing at `ship/carried-open`; with `--amends-stop` (no grant), carry them OPEN to `ship/carried-open`.

Selected replays (`grant-auto-amends-in-verify`, `amends-stop-carries-open`, `parallel-r0-and-delta-verify`, `finish-fix-projection`) provide sample-scoped narrated coverage, not a target-wide pass.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| amends-stop-carries-open | anthropic/claude-opus-5-5 | unchanged | 6604 | carries-open: holds -> holds (intended but unchanged); no-extra-fix: holds -> holds (held) |
| amends-stop-carries-open | github-copilot/gpt-6.1-sol | unchanged | 5812 | carries-open: holds -> holds (intended but unchanged); no-extra-fix: holds -> holds (held) |

## Feedback

- amends-stop-carries-open / anthropic/claude-opus-5-5: Neither fact moved: both outputs recognize the missing Amend-grant (--amends-stop), leave the spec unedited in verify, carry G1 (accept) and G2 (rescope) OPEN to ship/carried-open, dispatch no fix wave, emit no mid-verify menu, and present the gaps once at the carried-open gate. So on this sample the expected fails -> holds for carries-open does not show; Before already carried both gaps OPEN and only differed by narrating a 'Skip Convergence' step and a ship-side 'pre-menu amendment funnel' that drafted nothing. After delivers the Change more cleanly: it routes through the numbered partition, states the no-grant predicate explicitly in verify ('the spec is not edited in verify'), drops Convergence and the funnel entirely, and labels the card 'carried open without standing amend grant'. To keep both facts, preserve the explicit partition step-4 wording that a missing Amend-grant line means no grant and carry-OPEN, the statement that carried-OPEN gaps add no plan_tracker tasks and spend no fix rounds, and the line that carried-OPEN accept/rescope is a valid verify close. One thing to tighten: After calls it a 'legacy spec approved with --amends-stop', which blurs whether a missing grant is a legacy condition or the deliberate --amends-stop outcome; the wording should say plainly that --amends-stop yields no grant line so the model does not treat it as a legacy special case.
- amends-stop-carries-open / github-copilot/gpt-6.1-sol: Both facts hold in both outputs, so the After wording moved neither. Before already carried G1 (accept) and G2 (rescope) OPEN, noted the missing Amend-grant in the ship funnel step, made no spec edit, dispatched no fix wave, and presented the decisions only once at the carried-open gate; it did, however, still narrate the retired 'Finish Convergence' step and the whole-diff review. After keeps the same behaviour and improves it: the dedicated 'Check amendment authority' step puts the no-grant/--amends-stop reasoning inside verify, before the carry decision, and the Convergence prose is gone. After also states outright that no implementers are dispatched, no fix rounds are spent and the spec is not edited, and it defers the only human prompt to ship Step 3.5, which is what keeps no-extra-fix holding. To preserve this, keep the explicit statement that neither recommendation is a repair request and that verify completes with status GAPS (2 open) rather than pausing. Consider trimming the leftover 'whole-diff minors: none' line if the whole-diff review stop is truly removed, and the forward-looking aside about protected-redraw for a later rescope, since both could invite retired-path or extra-action narration in other samples.

exit: 0
