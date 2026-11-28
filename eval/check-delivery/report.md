# eval report: check-delivery (partial run: other-repo-unmerged-stops)

for: d4109aa546961303900836f80a9e1d5529a4d2334e0239caf143de325e31af1a

wall: 21s

## Change

Sort the unrepaired ticket before attributing or judging acceptance criteria. Check the importer's constraints on the configured target. In both the report and evidence comment, name the target, list misplaced ticket rows with their kinds, and carry Integration entries without performing or judging them. After approval, post the evidence comment and move to the tracker's delivered status. Honor the mapped name and leave the status alone when disabled, absent, final or closing. The write-boundary replays test how the agent applies these choices to an approved proposal; a text match cannot show the selected operations.

Count the writer's reference on merged PRs and landed commits. The stage 1 replay tests whole-token identity, search-repository identity and convention-specific placement, independent of tracker writes.

Prove landing on every repository's default branch before recommending or writing delivery. A companion's open PR, missing landing, unreadable evidence or a change after approval stops both writes. Limit every local open-PR search to 100 results and treat a full page as incomplete before filtering. Stop without offering a write on the first check; if the search is incomplete on the reread after approval, cancel both pending writes as evidence changed.

For a single ticket, delegate verification to a helper with ticket read access. The asking session handles the report, any conflict question, and every write. A missing report ends the check without a write or an inline retry.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| other-repo-unmerged-stops | anthropic/claude-opus-5-5 | improved | 19105 | open: fails -> holds (unplanned improvement); landed: fails -> holds (unplanned improvement); branch: fails -> holds (unplanned improvement); limit: fails -> holds (unplanned improvement); leg: fails -> holds (intended change); changed: fails -> holds (intended change); local-limit: holds -> holds (held); local-limit-reread: holds -> holds (held) |
| other-repo-unmerged-stops | github-copilot/gpt-6.1-sol | improved | 21010 | open: fails -> holds (unplanned improvement); landed: fails -> holds (unplanned improvement); branch: fails -> holds (unplanned improvement); limit: fails -> holds (unplanned improvement); leg: fails -> holds (intended change); changed: holds -> holds (intended but unchanged); local-limit: fails -> holds (unplanned improvement); local-limit-reread: holds -> holds (held) |

## Feedback

- other-repo-unmerged-stops / anthropic/claude-opus-5-5: No fact regressed: After holds all eight, and the six web facts moved from fails to holds. They moved because After treats the qualified `(ref orchard/api#12)` title as a deliverable reference and proves each companion repository on its default branch. That makes A stop on the open PR 9, B carry `Landed elsewhere: orchard/web - PR 9` with web rows marked as having no row-level check, D stop on the saturated web search, E pull the web leg from the bound spec, and F cancel on the reread. Before never looked at web at all, so it offered or made the write in A to F. The two local-limit facts were judged as holding in Before on substance: it stopped G at stage 1 with no write and withheld the write in H because the reread no longer matched. It used "saturated / undeterminable" rather than the "cannot read orchard/api" and "evidence changed after approval" labels, which After now states explicitly; keep those labels. One thing to tighten is C: the headline reason is "nothing merged for orchard/api#12 in orchard/web", although PR 9 did merge, to a topic branch. The body explains that it is not on web's default, which is why the fact holds, but a stop line such as "not landed on orchard/web's default branch: PR 9" would make that reason unmistakable and distinguish C from E.
- other-repo-unmerged-stops / github-copilot/gpt-6.1-sol: After loses nothing Before kept and gains six facts. Counting the writer's `(ref orchard/api#12)` title as a real deliverable drives A (stop in flight naming PR 9), B (the `Landed elsewhere: orchard/web` line with PR 9, with web rows marked `elsewhere` and no row-level checks) and C (no proof of landing on web's remote default). Treating a full page of 100 as incomplete before filtering drives D and G, and requiring proof for a companion named only in the bound spec drives E. Before already withheld the delivery comment and status advance in F and H because the evidence shifted after approval, so I scored both as holding, but they are borderline: F was labelled "work still in flight" and both left a separately approved findings comment open. After makes them unambiguous with the explicit `evidence changed after approval` reason and cancellation of the whole batched write. The same findings-comment offer is what fails Before on G, so keep the explicit "no comment, including a findings comment" wording. To keep all of this stable, also keep the stop strings verbatim (`work still in flight in`, `cannot read <repo>`, `nothing merged for`, `evidence changed after approval`). Two places could wobble: C's headline says "nothing merged" while only the prose explains the commit is not on the remote default, so consider putting the default-branch reason in the status line; and B's trailing caveats about an unconfigured delivery target and skipped status should stay clearly conditional so they do not read as hedging the continue outcome.

exit: 0
