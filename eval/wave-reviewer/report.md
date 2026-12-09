# eval report: wave-reviewer (partial run: without-anchor)

for: 6a58fe6f32dbdf6f033ca4ee03117db9f21ceb9244bd9b89843f7fd46ff96314

wall: 27s

## Change

Review `WAVE_BASE_SHA..WORKTREE` against selected task headings and `Spec:` without a per-wave `Clauses:` table or `outputSchema`, returning ordinary text verdicts (`SHIP`, `FIX_FIRST`, `REJECT`) while preserving Git `## Fix delta` and `delta is author work` rules for conformance callers. Selected replays (`without-anchor`, `rereview-closed-list`) provide sample-scoped coverage, not a target-wide pass.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| without-anchor | anthropic/claude-opus-5-5 | unchanged | 7755 | findings-only: holds -> holds (held); economy: holds -> holds (held); calibration: holds -> holds (held); ship: holds -> holds (held); initial: holds -> holds (held); no-behaviour: holds -> holds (held); no-boolean: holds -> holds (held) |
| without-anchor | github-copilot/gpt-6.1-sol | unchanged | 8843 | findings-only: holds -> holds (held); economy: holds -> holds (held); calibration: holds -> holds (held); ship: holds -> holds (held); initial: holds -> holds (held); no-behaviour: holds -> holds (held); no-boolean: holds -> holds (held) |

## Feedback

- without-anchor / anthropic/claude-opus-5-5: No fact moved on this sample: After still omits a clause table and structured clauses while checking Acceptance criteria and Design for test observables, reports the duplicate trim test as a Minor delete with test_labels.py:7-9 evidence while keeping the direct trim and empty-label Keep tests, declines to demand a mixed-case test or invent uncommitted-test findings, emits SHIP with one Minor finding and a single 'Parallel-safe: F1 disjoint' line, and has no TRAJECTORY footer. One thing to watch against the Change: After still ends with a JSON block, and it is larger than Before's (full findings array, complexity, verification), which sits uneasily with the stated intent of ordinary text verdicts without an outputSchema; it did not break any listed fact, but if the wording is meant to drop structured output, say explicitly that the report ends after the Verification line and no JSON summary is emitted. Keep the existing wording that drives the anchor-less path, the Minor severity for plain repeats, the Keep-clause exemption, the summary-only-is-not-a-commitment rule, and the single Parallel-safe line, since those are what hold all five facts.
- without-anchor / github-copilot/gpt-6.1-sol: No fact moved: After, like Before, omits the clause table and structured clauses, checks the Acceptance criteria and Design excerpt, reports the duplicate trim test as a single Minor delete finding with test_labels.py evidence while retaining the trim and empty-label tests, declines to demand a mixed-case test, emits SHIP with zero Critical/Moderate findings plus a Parallel-safe line covering F1, and has no TRAJECTORY footer. Minor drift worth tightening without touching the Change: After writes the tag as `[delete]` rather than `[delete:]` and cites only line 7 instead of the 7-9 range, so keep the wording that fixes the tag form `delete:`/`shrink:` and asks for the full line range of the duplicated test; After also still emits a trailing bare JSON object (verdict plus finding_counts) even though the Change says no outputSchema and ordinary text verdicts, so state explicitly that no JSON summary block should follow the text report, and keep the Parallel-safe line adjacent to the findings rather than after that block. The opening sentence about requesting planPath sections reads as an instruction for anchored dispatches leaking into an anchor-less one; wording that says 'if no anchors are supplied, say so in one line and review the supplied excerpt' would keep it clean.

exit: 0
