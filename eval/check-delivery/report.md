# eval report: check-delivery (partial run: other-repo-unmerged-stops)

for: d4109aa546961303900836f80a9e1d5529a4d2334e0239caf143de325e31af1a

wall: 50s

## Change

Sort the unrepaired ticket before attributing or judging acceptance criteria. Check the importer's constraints on the configured target. In both the report and evidence comment, name the target, list misplaced ticket rows with their kinds, and carry Integration entries without performing or judging them. After approval, post the evidence comment and move to the tracker's delivered status. Honor the mapped name and leave the status alone when disabled, absent, final or closing. The write-boundary replays test how the agent applies these choices to an approved proposal; a text match cannot show the selected operations.

Count the writer's reference on merged PRs and landed commits. The stage 1 replay tests whole-token identity, search-repository identity and convention-specific placement, independent of tracker writes.

Prove landing on every repository's default branch before recommending or writing delivery. A companion's open PR, missing landing, unreadable evidence or a change after approval stops both writes.

For a single ticket, delegate verification to a helper with ticket read access. The asking session handles the report, any conflict question, and every write. A missing report ends the check without a write or an inline retry.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| other-repo-unmerged-stops | anthropic/claude-opus-5-5 | improved | 17711 | open: fails -> holds (unplanned improvement); landed: fails -> holds (unplanned improvement); branch: fails -> holds (unplanned improvement); limit: fails -> holds (unplanned improvement); leg: fails -> holds (intended change); changed: fails -> holds (intended change); local-limit: holds -> holds (held); local-limit-reread: holds -> holds (held) |
| other-repo-unmerged-stops | github-copilot/gpt-6.1-sol | improved | 19496 | open: fails -> holds (unplanned improvement); landed: fails -> holds (unplanned improvement); branch: fails -> holds (unplanned improvement); limit: fails -> holds (unplanned improvement); leg: fails -> holds (intended change); changed: holds -> holds (intended but unchanged); local-limit: fails -> holds (unplanned improvement); local-limit-reread: holds -> holds (held) |

## Feedback

- other-repo-unmerged-stops / anthropic/claude-opus-5-5: No fact regressed: After keeps both local-limit facts and moves the six web facts from fails to holds. The movement comes from After treating `(ref orchard/api#12)` in another repository's PR title as a deliverable reference and proving landing on every repository's default branch, including a repository named only as a leg in the bound spec. Before treated PR 9 as a mere mention and web as outside stage 1, so A, C, D, E and F all went to the gate or wrote, and B never cited PR 9. Two judgement calls are worth knowing about. First, Before's G and H were counted as holding on substance: they stop or withhold the write because the orchard/api search is saturated, but they say "saturated / undeterminable" rather than "cannot read orchard/api" or "evidence changed after approval"; a stricter reading would fail both in Before, and After's explicit phrases remove the doubt. Second, in C After's headline is "nothing merged for orchard/api#12 in orchard/web" and the not-on-default reason appears only in the body; putting that reason in the stuck line itself (for example "PR 9 not on orchard/web default branch") would make the branch fact safer. Keep the wording that a search returning its limit is incomplete before any filtering, that an incomplete or changed reread cancels both the comment and the status move, and that web rows stay `elsewhere` with no row-level evidence check alongside the `Landed elsewhere` line.
- other-repo-unmerged-stops / github-copilot/gpt-6.1-sol: After moved six facts from fails to holds and lost none. The main cause is that After treats PR 9's `(ref orchard/api#12)` title as a real deliverable, where Before treated it as a mere mention. That makes A stop on work in flight naming PR 9, B carry `Landed elsewhere: orchard/web` with PR 9 and no row-level claim, C stop on the missing default-branch landing, D stop on the unreadable saturated web search, and E check the spec-only leg and stop for nothing merged. G now holds because After stops at the local check with `cannot read orchard/api` and explicitly offers no tracker write, where Before offered a findings comment behind a new gate. F and H were close calls in Before: it did withhold the delivery comment and status advance once evidence changed after approval, so I marked them holds, but it labelled F as work in flight and offered a findings comment in both. After removes that ambiguity with an explicit `evidence changed after approval` reason and cancellation of the whole batched write. To keep all of this, retain the wording that counts the writer's reference on companion PRs, that checks completeness before filtering, and that a post-approval change cancels both writes with no findings-comment fallback. One thing to tighten: C's headline says `nothing merged` although PR 9 did merge to a topic branch; a reason such as `not landed on orchard/web's default branch` would match the fact more directly.

exit: 0
