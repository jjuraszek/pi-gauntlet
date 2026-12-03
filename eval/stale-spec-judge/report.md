# eval report: stale-spec-judge (partial run: named-ranked-alias)

for: 2cc2b150c216ca267586481951da39ec0838bccac76088929f9da8761cd701a9

wall: 15s

## Change

Freeze and cross-check the admitted paths and phrases from one final search. Count the verdict rows, omit every candidate beyond the limit, and use one line number per evidence locator. Treat a shared procedure as unchanged when its inputs differ. Use `fully` only when no requirement survives, including through a different path.

Apply the limit to distinct normalized file paths. Keep the first design-named spelling in the verdict and evidence.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| named-ranked-alias | anthropic/claude-opus-5-5 | improved | 8454 | roster: fails -> holds (intended change); evidence: fails -> holds (intended change); count: fails -> holds (unplanned improvement) |
| named-ranked-alias | github-copilot/gpt-6.1-sol | improved | 4844 | roster: fails -> holds (intended change); evidence: fails -> holds (intended change); count: fails -> holds (unplanned improvement) |

## Feedback

- named-ranked-alias / anthropic/claude-opus-5-5: Both facts moved from fails to holds, as expected, and Before held neither, so nothing was lost. The roster moved because After's table has exactly two stale rows in order, `./doc/specs/old.md` in its design-named spelling and then `doc/specs/notice.md`, with no separate row for the ranked alias; Before listed the first row as `doc/specs/old.md`, dropping the `./`. That traces to the instructions to apply the limit to distinct normalized file paths and to keep the first design-named spelling in the verdict and evidence. The evidence fact moved because After gives one line per row (`line 4; src/close.js`) under the admitted spelling, whereas Before quoted spec text under the normalized heading and never cited `src/close.js` per row. One residual ambiguity is that the `src/close.js` citation in After carries no line number, so "one line number per evidence locator" could be tightened to say whether the diff-side citation also needs a line (e.g. `src/close.js:2`). It would also help to state explicitly that the named spelling wins even when the search reports it as `not indexed` but the same file appears under a ranked alias, so this behaviour does not depend on inference.
- named-ranked-alias / github-copilot/gpt-6.1-sol: Before reported only doc/specs/notice.md as stale and explicitly excluded ./doc/specs/old.md as already superseded, so it had no two-row table and no per-row evidence citing src/close.js; both facts fail there. After's table lists exactly ./doc/specs/old.md then doc/specs/notice.md, with no separate row for the ranked alias doc/specs/old.md, and its Evidence section gives one locator per row (line 4) with the ./doc/specs/old.md spelling retained and src/close.js cited for both, so both facts hold. The instructions to apply the limit to distinct normalized file paths and to keep the first design-named spelling in verdict and evidence are what moved these facts; keep both sentences as they are. Before held neither fact, so nothing was lost here. One possible tightening: say explicitly that a design-named predecessor is still judged and listed as a stale row rather than excluded, and that the evidence locator names the diff file, since After's 'src/close.js' carries no line number and a stricter reading of 'one line number per evidence locator' could make that ambiguous.

exit: 0
