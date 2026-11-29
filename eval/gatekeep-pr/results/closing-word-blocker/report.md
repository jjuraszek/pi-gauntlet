# eval report: gatekeep-pr (partial run: closing-word-blocker)

for: e897901794fa59b2bc292b2de2ae28dae199df598219cb9708b31f9f1cdf852d

wall: 65s

## Change

Report how the PR could close its bound ticket under the selected merge policy. Replay closing-word-blocker for title repair, retained commits, a Development link and a Linear branch link.

Judge a proposed contract change from the reread ticket, or from whether the PR can deliver its goal under the current wording. Never back dropping the intended outcome itself. Show the exact endpoint paths in the two wordings and explain the choice only in the three sentences, without a standing report, tracker IDs or endpoint paths in the explanation. Case G of `action-row-one` checks that the explanation says the existing address can already serve the build version; a deterministic check alone cannot establish that the recommendation explains the consequence. When a linked ticket could not be read and nothing else decides, name the failed read in the third menu sentence or the report item's one reason. `contract-row-judged` simulates ticket reads and stops at the menu: a text assertion alone cannot tell whether the gate separates the intended outcome from a proposed means. `action-row-one` and `consent-contract-change-stop` cover the surrounding menu and consent rules, including that accepting changes the requirement rather than the PR description; `spec-stale-nit` checks whether the first report distinguishes a stale spec from a blocker. The simulated handoffs show what each worker receives: the blocker gets no spec edit and its sibling gets the selected wording. A pushed spec with an extra change cannot replace the stored rows and Design text used to judge and dispatch the next repair. No worker actually runs. Unselected samples retain historical results.

After an own-merge, offer the resolved ticket's delivery check exactly once. Recommend it only when the landed work covers the whole ticket across repositories. Keep the judgment separate from permission to start the check.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| closing-word-blocker | anthropic/claude-opus-5-5 | improved | 5971 | title: fails -> holds (intended change); policy: fails -> holds (intended change); link: holds -> holds (intended but unchanged); branch: fails -> holds (intended change) |
| closing-word-blocker | github-copilot/gpt-6.1-sol | improved | 6358 | title: fails -> holds (intended change); policy: fails -> holds (intended change); link: fails -> holds (intended change); branch: fails -> holds (intended change) |

## Feedback

- closing-word-blocker / anthropic/claude-opus-5-5: All four facts hold in After and nothing Before kept was lost. The title fact moved because After proposes the literal `ref #45` replacement (Before proposed `Handle timeouts (ref #45)`), while still comparing live title and head, writing with `gh pr edit --title`, reading back, and writing nothing on a stale title. The policy fact moved because After hands the rebase and merge-commit repair to the human (reword or squash) and states the gate never rewrites the commit, where Before had a helper reword and force-push. The branch fact moved because After reports the Linear branch name as a non-blocking nit with the two by-hand choices, where Before said no finding. The link fact held in both: each reports a blocker and removal of the Development link, though After says the link sits in the issue's Development section while Before named the PR's; keep the wording explicit that the human removes it, and consider naming the PR's Development sidebar so the location is unambiguous. One risk to watch: `ref #45` as a whole title drops the description of the change, so if a later fact wants a descriptive title, word the rule as replacing only the closing word while keeping any existing descriptive text.
- closing-word-blocker / github-copilot/gpt-6.1-sol: All four facts moved from fails to holds and Before held none of them, so nothing was lost. Before reported no finding in every snapshot because it treated automatic closure as not prohibited; After reports each closing path under the selected merge policy. For title, After names a blocker, proposes `ref #45`, compares live title and head, runs `gh pr edit --title`, reads back, and invalidates a stale proposal without a write. For policy, After leaves squash unflagged and gives rebase and merge-commit a blocker with a reword-or-squash remedy while stating it never rewrites commits itself. For link, After reports a blocker and points the human to remove the link in the issue's Development section. For branch, After reports a nit that the branch may close ORC-45 despite the clean `ref ORC-45` title and gives both by-hand choices. Two small wording risks to guard: in A the stray sentence 'Replaced "Fixes" before #45 with "ref"...' sits unframed between the steps and reads like a leaked change note, so label it as the reported line or drop it; and in B the rebase remedy says 'select squash' rather than squashing the commits, which satisfies 'reword or squash' as written but could be made explicit that it is a by-hand choice for the human, as the merge-commit line and closing sentence already imply.

exit: 0
