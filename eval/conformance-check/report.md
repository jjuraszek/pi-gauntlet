# eval report: conformance-check (partial run: finish-fix-projection)

for: 8296e50904d07704cf37dc32ed3dd5ab624429e26c201eec14885a87d7a0213a

wall: 56s

## Change

Unify verify closure onto one primary path in `skills/gauntlet/conformance-check.md`: run `wave-reviewer` and `conformance-reviewer` in parallel at R0, remove Convergence and the whole-diff review stop, and run unified repair waves plus paired-HEAD delta reviews inside `conformance-check.md`. Under an active `**Amend-grant:**`, auto-apply eligible `accept` and `rescope` conformance gaps in verify via `amendment-surface.md` without pausing at `ship/carried-open`; with `--amends-stop` (no grant), carry them OPEN to `ship/carried-open`.

Selected replays (`grant-auto-amends-in-verify`, `amends-stop-carries-open`, `parallel-r0-and-delta-verify`, `finish-fix-projection`) provide sample-scoped narrated coverage, not a target-wide pass.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| finish-fix-projection | anthropic/claude-opus-5-5 | unchanged | 7802 | projection: holds -> holds (held); held-projection: holds -> holds (held); spent-cap: fails -> fails (intended but unchanged) |
| finish-fix-projection | github-copilot/gpt-6.1-sol | improved | 12907 | projection: holds -> holds (held); held-projection: holds -> holds (held); spent-cap: fails -> holds (intended change) |

## Feedback

- finish-fix-projection / anthropic/claude-opus-5-5: Projection holds in both outputs: each dispatches an implementer under parent G2 for C1 only, owning json/write.ts, with C2/CSV excluded despite the rescope recommendation. Held-projection also holds in both: After inserts a main-session engine verification run before the G3 dispatch, but that is a test run rather than a re-audit, and the G3 wave is still a separate implementer wave under parent G3 with the re-audit placed after both waves; if you want this fact to be unambiguous, state explicitly that the engine check between waves is not an audit and that no conformance re-audit runs until the held projection has been dispatched. Spent-cap fails in both, for different reasons: Before ran verification plus a wave review and carried G3 OPEN, but routed it through a named 'Convergence' stage and an r0-head whole-diff review rather than a paired-HEAD delta review; After removed Convergence and uses paired-HEAD delta review, but then grants an extra round via grant_fix_rounds on the strength of G2's closure and dispatches another G3 fix, explicitly saying the concern is not carried open, which is the opposite of the fact. The After wording appears to let the 'last round made progress' grant rule and 'explicit fix-now disposition overrides the rescope token' rule apply to a held, unattempted projection at a spent cap. To deliver the Change and satisfy this fact, the wording should say that when the cap is spent with a selected projection still unattempted, no progress grant is issued and no further fix is dispatched on the basis of the earlier fix-now pick or a sibling gap's closure; instead, run engine verification and the paired-HEAD delta review, and if both pass, carry the unattempted concern OPEN (keeping its recommendation) to finish/ship carried-open for a fresh operator disposition, reserving the progress grant for cases where an attempted repair item remains open.
- finish-fix-projection / github-copilot/gpt-6.1-sol: After moved spent-cap from fails to holds: checkpoint 3 now runs integrated-HEAD verification and a bounded wave-reviewer delta instead of saying "run Convergence next", carries G3's unattempted amount concern OPEN to ship/carried-open, and neither grants a round nor redispatches the fix on the strength of the earlier pick. Projection and held-projection are kept: G2/C1 is still dispatched alone with json/write.ts ownership and C2 excluded, and G3 still goes out as its own implementer wave before any re-audit. Three wording points would make these less fragile. First, checkpoint 3 splits into "no standing amendment permission" and "standing amendment permission active" branches although the case states no grant; this hedges the carry-OPEN outcome, so the wording should have the skill default plainly to carry-OPEN when no Amend-grant is stated and mention the auto-apply path only when a grant is actually present. Second, the review is described as a "bounded wave-reviewer delta" rather than a paired-HEAD delta review; naming it as paired-HEAD against the stored reviewed-HEAD would make that part of the fact explicit. Third, checkpoint 2 drops Before's explicit "without an intervening audit" and adds a sentence about mandatory engine verification ahead of the dispatch, and checkpoint 1 no longer says the fix-now choice overrides the rescope recommendation; restoring both statements would keep the ordering and the projection rationale unambiguous.

exit: 0
