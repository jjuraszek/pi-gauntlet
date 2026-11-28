# eval report: check-delivery (partial run: default-reference-delivers)

for: d4109aa546961303900836f80a9e1d5529a4d2334e0239caf143de325e31af1a

wall: 22s

## Change

Sort the unrepaired ticket before attributing or judging acceptance criteria. Check the importer's constraints on the configured target. In both the report and evidence comment, name the target, list misplaced ticket rows with their kinds, and carry Integration entries without performing or judging them. After approval, post the evidence comment and move to the tracker's delivered status. Honor the mapped name and leave the status alone when disabled, absent, final or closing. The write-boundary replays test how the agent applies these choices to an approved proposal; a text match cannot show the selected operations.

Count the writer's reference on merged PRs and landed commits. The stage 1 replay tests whole-token identity, search-repository identity and convention-specific placement, independent of tracker writes.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| default-reference-delivers | anthropic/claude-opus-5-5 | improved | 8244 | default: fails -> holds (intended change); companion: fails -> holds (unplanned improvement); placement: fails -> holds (unplanned improvement); replaced: fails -> holds (intended change) |
| default-reference-delivers | github-copilot/gpt-6.1-sol | improved | 6889 | default: fails -> holds (intended change); companion: fails -> holds (unplanned improvement); placement: fails -> holds (unplanned improvement); replaced: fails -> holds (intended change) |

## Feedback

- default-reference-delivers / anthropic/claude-opus-5-5: The After wording moved all four facts from fails to holds: Before bound every lookup to the orchard/web checkout and treated `ref` as a mere mention, so it matched nothing in any search (A, C, E, F, H, I all excluded; D and G were excluded but the paired positive halves of those facts failed), whereas After counts the writer's `(ref <ticket>)` reference in titles and subjects in the owning repository (A, C match; B excluded on whole-token identity), requires the fully qualified `orchard/api#12` in the other repository (E matches, D excluded), honors the `refs:` line's named placement (F matches, G excluded because the mention is in the subject), and accepts both the rewritten nonclosing `ref #12` form and a hand-written closing keyword (H and I match). Nothing Before held was lost, so no fact regressed; note that `companion` and `placement` also moved although only `default` and `replaced` were listed as expected, which follows from the stated stage 1 intent (search-repository identity and convention-specific placement) and looks like desirable collateral. To keep these results stable, retain the explicit statements that a bare `#N` only counts in the ticket's own repository, that a `refs:` line replaces the `(ref <ticket>)` fallback and restricts matching to its named place, that the closing word in a `refs:` form is rewritten to `ref`, and that a closing keyword on a merged PR or landed commit counts wherever it appears; one thing After dropped that Before had is any closing stage-status line or mention that nothing is written to the tracker, so if that reporting matters, restate it without reintroducing the checkout-bound lookup rule.
- default-reference-delivers / github-copilot/gpt-6.1-sol: The After wording's instruction to count the writer's reference on merged PRs and landed commits, with whole-token, search-repository and convention-placement checks, is what moved all four facts: Before stopped on a repo mismatch and treated every `ref #N` as a mere mention, so it rejected A, C, E, F and H (only I and the B/D/G exclusions came out right, and for the wrong reasons in places), whereas After accepts A and C in the owning repo, excludes B by whole-token identity, accepts qualified E while rejecting D's short reference in orchard/web, accepts F in the body while rejecting G's subject-only mention, and accepts both H (the run-written nonclosing replacement) and I (the closing keyword). Before kept none of these facts, so nothing was lost; to keep the gains stable, state explicitly that a companion checkout does not block the stage 1 filter, that the default `ref #N` form counts in PR titles and commit subjects of the owning repository, that a cross-repository search requires the owner-qualified form, that a configured convention restricts placement of bare references to the named location, and that a closing-keyword convention is replaced by the nonclosing `ref` form while hand-written closing keywords still count independently. After's explanation for H ('Fixes is matched as ref under the No closing words rule') is slightly opaque, so a clearer phrasing of that replacement rule in the wording would help the output explain it cleanly.

exit: 0
