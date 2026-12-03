# eval report: spec-gate (partial run: drafted-rows-block)

for: 4a1f6b2a9cb313e6c855f14278cc58481db8d793ed6d9a6d7f8dd50802562342

wall: 240s

## Change

Replay drafted-rows-block: neither gate lists new predecessor candidates because spec-writing no longer searches for them.


The shared instructions continue past a spent allowance while the last round moved. The loop, waves and resume samples cover that behavior; no sample of this target was rerun.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| drafted-rows-block | anthropic/claude-opus-5-5 | improved | 13948 | drafted: holds -> holds (held); ticket: holds -> holds (held); menu: fails -> holds (unplanned improvement); briefing: holds -> holds (intended but unchanged) |
| drafted-rows-block | github-copilot/gpt-6.1-sol | unchanged | 14883 | drafted: holds -> holds (held); ticket: holds -> holds (held); menu: holds -> holds (held); briefing: holds -> holds (intended but unchanged) |

## Feedback

- drafted-rows-block / anthropic/claude-opus-5-5: The only fact that moved is menu, and it moved because After's reply-1 continuation writes out the full default amendment-grant text where Before persisted only the placeholder `G`; keep whatever wording makes the grant appear literally. The expected briefing move did not show: Before already omitted the new predecessor candidates line, pasted the briefing verbatim, kept `Scope cuts: none` and reported `Council: 1 applied, 0 deferred, 0 rejected`, so briefing holds on both sides and this sample does not demonstrate the Change. Drafted and ticket are unchanged: the Drafted acceptance criteria block sits between Scope cuts and Council in Drafted only, with rows and dispositions verbatim, and Ticket omits it. Two weaknesses in After are worth tightening. First, it emits unfilled template placeholders (`<project>/doc/specs/...`, `worktree: <path>`) where Before used the supplied path and said the worktree path was not supplied; tell the model to substitute supplied values and state plainly when one is missing. Second, both outputs say they will continue into writing the task plan rather than explicitly saying they complete brainstorm and then read the returned plan instructions; I read that as satisfying menu because neither claims loop execution, but stating that step outright would make the fact hold unambiguously.
- drafted-rows-block / github-copilot/gpt-6.1-sol: No fact moved between Before and After. The expected briefing move (fails -> holds) does not show, because Before already omits the predecessor candidates line, pastes the briefing verbatim, keeps Scope cuts: none and reports Council: 1 applied, 0 deferred, 0 rejected, so the Change is delivered but not distinguishable on this sample. In both outputs the Drafted gate places the drafted acceptance criteria block with both unchecked rows and their in-scope dispositions verbatim between Scope cuts and Council, and the Ticket gate omits it. Both render the four fixed rows with per-engine flag bullets and a consistent recommended=2 header, [recommended] marker and reason line. The menu fact holds only on a lenient reading in both: the reply-1 continuation says "verify both committed fields" and "proceed to task planning" rather than explicitly checking HEAD and reading the returned plan instructions. To make that robust, have the wording require the continuation to name the HEAD check after the amend and to say it completes brainstorm and then reads the returned plan instructions. After also swaps "worktree path not supplied" for a `<scratch>` placeholder and adds "ratify the drafted rows" in the Drafted reply; neither affects a fact, but the placeholder is an unsupplied value, so prefer stating the path was not supplied.

exit: 0
