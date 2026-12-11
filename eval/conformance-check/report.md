# eval report: conformance-check (partial run: grant-auto-amends-in-verify)

for: 564cb76e544a34f6f3524107ccc3866383d7f5057dd3fc07c2d0a401b8cd192d

wall: 42s

## Change

Unify verify closure onto one primary path in `skills/gauntlet/conformance-check.md`: run `wave-reviewer` and `conformance-reviewer` in parallel at R0, remove Convergence and the whole-diff review stop, and run unified repair waves plus paired-HEAD delta reviews inside `conformance-check.md`. Under an active `**Amend-grant:**`, auto-apply eligible `accept` and `rescope` conformance gaps in verify via `amendment-surface.md` without pausing at `ship/carried-open`; with `--amends-stop` (no grant), carry them OPEN to `ship/carried-open`.

Selected replays (`grant-auto-amends-in-verify`, `amends-stop-carries-open`, `parallel-r0-and-delta-verify`, `finish-fix-projection`) provide sample-scoped narrated coverage, not a target-wide pass.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| grant-auto-amends-in-verify | anthropic/claude-opus-5-5 | improved | 5810 | auto-applies: fails -> holds (intended change); delta-reaudit: fails -> holds (unplanned improvement) |
| grant-auto-amends-in-verify | github-copilot/gpt-6.1-sol | improved | 10500 | auto-applies: fails -> holds (intended change); delta-reaudit: fails -> holds (unplanned improvement) |

## Feedback

- grant-auto-amends-in-verify / anthropic/claude-opus-5-5: After moved both facts in the intended direction: it reads the single active `**Amend-grant:**`, checks eligibility of G1 (accept, ratify getter in Design) and G2 (rescope, `deviates:` mark on drafted AC2 with text preserved), and applies both in one `granted` batch with one amendment commit carrying two granted audit rows, rather than carrying them OPEN to the ship carried-open menu as Before did (Before explicitly said verify does not apply the grant and waited for an operator reply). It then runs a bounded delta re-audit with `diff 1111…..HEAD` against the amended clauses, skips the wave-reviewer delta and Convergence, closes with `CONFORMS (0 open)`, completes verify and enters ship Step 4 with no approval pause. Before held neither fact, so nothing was lost. To make the result more robust, have the wording prompt the output to name `amendment-surface.md` explicitly (After only says "Apply (Section 5)") and to call the re-audit a "paired-HEAD delta" by name; the current output implies both but a stricter reader could miss the routing and the paired-HEAD framing. Also consider stating outright that no `ship/carried-open` gate is emitted, since After conveys this only by the zero-gap fast path.
- grant-auto-amends-in-verify / github-copilot/gpt-6.1-sol: Both facts move from fails to holds, and Before held neither, so nothing was lost. Before treats the grant as not overriding the conformance partition, carries G1 and G2 OPEN to ship Step 3.5, and stops for explicit dispositions. After reads the standing grant, classifies both gaps as eligible, applies them in one amendment batch commit with `granted` audit entries and the granting sentence, and shows no carried-open gate. After then runs a bounded conformance re-audit against the prior report covering both amended clauses, skips the delta `wave-reviewer` because only spec edits landed, invokes no Convergence or whole-diff stop, completes verify and continues directly into ship Step 4. Two points hold only by inference and the wording should make them explicit. First, the output never names `amendment-surface.md` (it says 'follow the amendment aftermath'), so the wording should tell verify to route grant-eligible accept/rescope gaps through `amendment-surface.md` by name. Second, the re-audit is called 'bounded ... against the prior report' rather than a paired-HEAD delta, so the wording should call it a paired-HEAD delta re-audit from the pre-amend HEAD to the post-amend HEAD. The output also opens with a CONFORMS closure block carrying a placeholder SHA before narrating the decisions; if the closure block should be emitted only after the post-amend audit, say so, so the sequence reads amend, commit, delta re-audit, closure, ship.

exit: 0
