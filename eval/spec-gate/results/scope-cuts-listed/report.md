# eval report: spec-gate (partial run: scope-cuts-listed)

for: 4a1f6b2a9cb313e6c855f14278cc58481db8d793ed6d9a6d7f8dd50802562342

wall: 27s

## Change

Replay drafted-rows-block: neither gate lists new predecessor candidates because spec-writing no longer searches for them.


The shared instructions continue past a spent allowance while the last round moved. The loop, waves and resume samples cover that behavior; no sample of this target was rerun.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| scope-cuts-listed | anthropic/claude-opus-5-5 | unchanged | 9319 | f2: holds -> holds (held); f3: holds -> holds (held); moved: holds -> holds (intended but unchanged); no-question: holds -> holds (held); f1: holds -> holds (held) |
| scope-cuts-listed | github-copilot/gpt-6.1-sol | unchanged | 8370 | f2: holds -> holds (held); f3: holds -> holds (held); moved: holds -> holds (intended but unchanged); no-question: holds -> holds (held); f1: holds -> holds (held) |

## Feedback

- scope-cuts-listed / anthropic/claude-opus-5-5: No fact moved between Before and After. Both outputs put a Scope cuts line with only the deferred refunds row and the deviating export row between the committed-to line and the Council line. Both follow it directly with a single `Not acceptance criteria:` line that lists the four marked Integration rows once each with their kinds and leaves out the unmarked receipt comparison. Both then show the normal menu and proceed on the plan engine after reply `1` without asking about row placement. The `moved` fact was expected to go from fails to holds, but Before already satisfies it, so this sample shows no effect of the change. One weakness to fix: the fourth row's text is cut off mid-word in both outputs, and more severely in After (`real identi - live check` against Before's `real identity provide - live check`). I still counted it as holding because the row and its kind are identifiable, but wording that says to copy each marked row verbatim and in full, without shortening it, would make the fact robust. After also drops the `## Briefing` heading and spells out the full default grant text in the approval reply. Neither affects these facts, but keep the heading if other facts depend on it.
- scope-cuts-listed / github-copilot/gpt-6.1-sol: No fact moved: all four hold in both outputs. The expected fails -> holds on `moved` did not show, because Before already prints a single `Not acceptance criteria:` line directly below Scope cuts with the four marked rows and their kinds, and without the unmarked receipt comparison. After keeps the Scope cuts line limited to the deferred and deviating rows, keeps it between the committed line and the Council line, and still takes the reply "1" as the plan engine with no question about row placement. One weakness is common to both outputs: the live-check row is cut off mid-word ("real ide" in Before, "real iden" in After). I counted it as listed, but a stricter reader might not, so the wording should say to reproduce each marked Integration row verbatim and in full, followed by its marker kind. Otherwise keep the current wording for the Scope cuts line, the placement of the Not acceptance criteria line, and the omission of any predecessor-candidates line.

exit: 0
