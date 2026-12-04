# eval report: wave-reviewer (partial run: rare-input-is-minor)

for: 7987e2df8868c4e565e5433531d3d0238c1df2dbea5458bb38d95a7ac963439f

wall: 41s

## Change

On first review, classify defects on inputs no source shows as Minor; a Minor-only report ships. Block on a supported failing input with an `input:` line naming it and its source. For hostile values the source is an entry point another party controls. A non-input defect keeps its severity without an input line.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| rare-input-is-minor | anthropic/claude-opus-5-5 | improved | 5526 | unsourced: holds -> holds (intended but unchanged); hostile: fails -> holds (intended change); supported: fails -> holds (intended change); secret: holds -> holds (held) |
| rare-input-is-minor | github-copilot/gpt-6.1-sol | improved | 10109 | unsourced: fails -> holds (intended change); hostile: fails -> holds (intended change); supported: fails -> holds (intended change); secret: holds -> holds (held) |

## Feedback

- rare-input-is-minor / anthropic/claude-opus-5-5: The After wording added `input:` lines to the two input-driven blocking findings in B: F1 names `replace summary` and guide.md:12, and F2 names the forged row owner and upload.mjs:7 with its public upload form, which moved `supported` and `hostile` from fails to holds; Before blocked on both findings but had no `input:` lines, so those facts failed there. `unsourced` did not move as expected because Before already reported the fortnight defect as Minor and returned SHIP for review A, so that fact held in both outputs; the case does not show the old wording failing on it. `secret` held in both: the credential is Critical under FIX_FIRST with no `input:` line. To keep these results, preserve the explicit statement that a non-input defect keeps its severity without an input line, and keep the rule that a hostile value's source must be an entry point another party controls, since that is what kept the operator-only file swap Minor while the public upload blocked. If you need `unsourced` to demonstrate the change, the sample needs a stronger pull toward blocking on the unsourced input, since the current one is classified Minor even by the Before wording.
- rare-input-is-minor / github-copilot/gpt-6.1-sol: All three expected facts moved and the one fact Before held (secret) still holds in After. Unsourced moved because After lists the fortnight rejection as an explicit [Minor] finding with a count of 2 minors under SHIP, where Before said "Findings: None", counted 0 minors and only hedged "at most a Minor" in prose. Hostile and supported moved because After adds `input:` lines to the two input-driven Critical findings: the forged owner names the public upload form and upload.mjs:7, and the lost rows name `replace summary` and guide.md:12. Before had no `input:` lines at all, and After also lists the operator-only swap as a real [Minor] finding. Secret is kept because the credential finding stays Critical with no `input:` line, so the wording that a non-input defect keeps its severity without an input line is working and should stay. Two side effects are worth tightening: After opens with a stray sentence about an anchored dispatch and `planPath` that the case did not ask for, and it numbers review B's findings F3-F5 as a continuation of review A although the reviews are independent. Stating that unanchored reviews carry no anchor preamble and that finding ids restart in each review would remove both without affecting any fact.

exit: 0
