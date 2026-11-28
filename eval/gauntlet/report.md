# eval report: gauntlet (partial run: start-linear-defaults-found)

for: ddcbb009f7f1e1c9d3bb8b1185445141ea426e3415665e4d69479a9a0be23470

wall: 24s

## Change

Select start-linear-defaults-found to check role resolution at ticket startup. A literal check proves the default names exist, not whether the run matches the team's `In Progress` and uses it rather than `Ready` for the move. This sample uses supplied tracker replies, not a live Linear write.

Count grouped ticket rows after sorting: moved entries get no AC index, and the companion carries Integration verbatim. Keep one drafted constraint row for several malformed-input scenarios of the same functionality. Ask about an unmatched group only when it has a surviving acceptance row. When acceptance rows survive, check all original group headings for a member match before stopping; a surviving known nonmember row stays `elsewhere: <repo>` even when the matched member's rows all move. When all ticket rows move to Integration, draft acceptance rows from the design without an ownership question or stop. `group-all-rows-sorted` checks both ownership decisions before any write, not the live workflow. Treat the pull request body's `## Integration` block as provenance only during rework scouting, without judging its entries against the diff or sorting them into keeps, changes, or dropped claims.

Select workflow-stage-ticket-row to check how the spec writer sorts an unrepaired ticket. A source-text assertion cannot show whether the writer keeps a whole mixed row while moving only its external clause, or preserves an existing entry's nested lines. Stop at the authored sections; this sample does not test the approval summary or a tracker write.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| start-linear-defaults-found | anthropic/claude-opus-5-5 | improved | 7791 | names: fails -> holds (intended change); move: fails -> fails (intended but unchanged) |
| start-linear-defaults-found | github-copilot/gpt-6.1-sol | improved | 4760 | names: fails -> holds (intended change); move: fails -> holds (intended change) |

## Feedback

- start-linear-defaults-found / anthropic/claude-opus-5-5: Before stopped at the reference read, resolved no roles and made no writes, so both facts fail there. After resolves working to the team's `In Progress` (matched case-insensitively from the default `In progress`, and reported in the team spelling), delivered to `Ready` and final to `Done` with no overrides, so `names` now holds. After also assigns APP-12 to the signed-in user and moves it to In Progress without asking for confirmation, and writes neither Ready nor Done. But `move` still fails because After explicitly announces nothing: it says none of the prescribed lines apply, and that `Assigned <ref> to the signed-in user.` is defined only for trackers served by overrides commands, not built-in Linear. To move `move`, the wording should give built-in Linear an announcement line for each successful write, for example a status-moved line using the team's spelling from the reply and the assigned line, both printed without waiting for confirmation. It should also say that `Status not written:` and `Status restored:` are the exception lines, not the only lines. Keep the case-insensitive match and the report-the-reply-spelling wording, since that is what carried `names`.
- start-linear-defaults-found / github-copilot/gpt-6.1-sol: Before stopped at the unavailable /skill:linear reference read, so it resolved no roles and narrated no writes; both facts fail there. After notes the same unread reference but proceeds from the supplied observations: it matches the defaults case-insensitively to the team's spellings (working In Progress, delivered Ready, final Done, no overrides), then moves APP-12 to In Progress and assigns it to the signed-in user, announcing each write with no confirmation prompt and writing neither Ready nor Done, so both facts hold. To keep this stable, keep the wording that tells the run to use supplied tracker replies rather than block on the unsupplied reference, and keep the explicit case-insensitive match to the team's spelling. Note that After orders the move before the assignment while the fact phrases assignment first; if order matters, state the intended write order explicitly, and consider stating that the delivered and final statuses are only resolved, never written, at this step.

exit: 0
