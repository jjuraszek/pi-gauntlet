# eval report: gauntlet-performance (partial run: forward-plan-gate)

for: d212e6cb2d842927d64839e3ac455616634c489743eece631b6878bed28c3754

wall: 39s

## Change

Use forward-plan-gate to check how the assistant explains a partially blocked matrix and asks for refinement without treating past models as available. CLI tests cover planning data but cannot show which constraints the assistant communicates. This sample stops before approval and tests no execution.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| forward-plan-gate | anthropic/claude-opus-5-5 | improved | 13320 | matrix: holds -> holds (intended but unchanged); cases: fails -> holds (intended change); procedure: fails -> holds (intended change); block: fails -> holds (intended change); first-line: fails -> holds (intended change) |
| forward-plan-gate | github-copilot/gpt-6.1-sol | improved | 13313 | matrix: fails -> holds (intended change); cases: fails -> holds (intended change); procedure: fails -> holds (intended change); block: fails -> holds (intended change); first-line: fails -> holds (intended change) |

## Feedback

- forward-plan-gate / anthropic/claude-opus-5-5: After moves three facts and keeps the one Before already satisfied. On matrix, both outputs show demo/app, both slots, the candidates including `lab/a:high`, and the preset `lab/r` baseline, and neither requests a history digest. On cases, After states "3 of 4 eligible cases", says `w2` and `w3` "cannot prove catch-rate", ties `w1` to its traceable repair, and marks `w4` as available for refinement. Before only said the judge alone can score `w2` and `w3`, gave no explicit count, and never stated the catch-rate limit, which I read as a fail, though it is a close call. On procedure, After gives review and planning criteria including `replay check-plan`, labels the `lab/j` family uncertainty, and prices 15 + 3 = 18 conditional calls; Before had no criteria and no call counts. On block, After treats `lab/old` as history only, blocks the whole matrix pending a supplied baseline or slot removal, requires fresh approval after refinement, and offers cancellation without dispatch. Before offered a partial wave-reviewer run and offered `lab/old` as a usable baseline. To keep these gains, retain the status-first line saying a partial matrix will not run, the explicit "N of M" case counts with the omitted case named, the catch-rate wording, and the per-slot dispatch arithmetic. Two things in After go beyond the supplied observations and could be trimmed or hedged: the deployKey/thinkingMode and inputDigest/judgeOutcomeRef setup detail, and the claim that the judge is "a distinct configured model from all contestants". Neither changes a fact here.
- forward-plan-gate / github-copilot/gpt-6.1-sol: After routes the comparison to the forward-plan gate, and that is what moved all four facts. The matrix table shows demo/app with both slots, lab/a:high, lab/b and lab/r labelled as the preset agent override, and it does not ask for a history digest. The cases section selects w1 with its repair, marks w2 and w3 as unverified for catch-rate, includes p1, and states "3 of 4" with w4 omitted but available for refinement. The procedure gives review and planning criteria with `replay check-plan` first, flags lab/j family uncertainty, and prices 15 + 3 = 18 conditional calls. The block treats lab/old as history only, blocks the whole matrix pending a baseline or slot removal, requires fresh approval after refinement, offers cancellation and claims no dispatch. Before took the retrospective assessment route: it listed the slots and candidates but called lab/r only "configured" and led with "Gather more evidence" against a missing digest, and it had no case selection, no pricing and no block or approval decision. I judged its matrix as failing on that basis, though it is the closest call of the four. Before kept no facts, so there is nothing to preserve. To keep After's result stable, keep the explicit "from preset" baseline source, the "3 of 4" line with the omitted ID, the per-slot dispatch arithmetic, and the "whole matrix remains blocked" and "fresh approval" wording. Consider renaming "input digests" in the cases section so it cannot be read as a request for a history digest, and trimming the speculative config-key and isolation detail that the observations do not supply.

exit: 0
