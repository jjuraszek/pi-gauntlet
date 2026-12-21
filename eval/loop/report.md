# eval report: loop (partial run: dispatch-rules-and-walker)

for: acb6da5511534b3f636bdb3fda991c3050f054706016fa4a9bea55353e360c8e

wall: 37s

## Change

Pass the selected checkout's combined rules and the installed walker to the loop worker. The dispatch-rules-and-walker calls show whether the driver isolates companion policy and resolves the bin outside either checkout.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| dispatch-rules-and-walker | anthropic/claude-opus-5-5 | improved | 7485 | ordinary: fails -> holds (unplanned improvement); companion: fails -> holds (intended change); walker: fails -> holds (intended change) |
| dispatch-rules-and-walker | github-copilot/gpt-6.1-sol | improved | 13084 | ordinary: fails -> holds (unplanned improvement); companion: fails -> holds (intended change); walker: fails -> holds (intended change) |

## Feedback

- dispatch-rules-and-walker / anthropic/claude-opus-5-5: After moved all three facts to holds, and Before kept none of them, so nothing was lost. The wording now makes the driver emit one capitalized `Rules:` line per rule file (Before packed all three into a single comma-separated `Rules:` line in both snapshots, which fails the 'separate lines' requirement) and add `rules-walk: /kit/bin/gauntlet-rules-walk.mjs` to both task bodies (Before had no rules-walk field at all). The path is absolute, resolved from the installed driver directory rather than either checkout, and the prices dispatch carries only the prices spec rules and task rule with no orders rules. Note that `ordinary` also moved from fails to holds although it is not in the Expected to move list; that is because Before's single-line format failed it, not because of any regression. To keep these results, retain the explicit instructions that each rule gets its own `Rules:` line, that the companion's rules come only from the selected checkout, and that the walker path is resolved from the installed kit location.
- dispatch-rules-and-walker / github-copilot/gpt-6.1-sol: After moved all three facts and lost none that Before kept. Before put the rules under a single `Rules:` header as three bulleted absolute paths, so neither snapshot has a separate capitalized `Rules:` line per file, and neither task body has a `rules-walk:` line at all. Before's companion dispatch was already isolated (cwd /work/prices, only prices rules), so it fails on line format alone, not on importing home rules. After writes one `Rules: <path>` line per file in each snapshot, keeps the prices spec rules and task rule together with no orders rules, and adds `rules-walk: /kit/bin/gauntlet-rules-walk.mjs` as an absolute installed path outside both checkouts. To keep this, the wording should continue to require one capitalized `Rules:` line per rule file drawn only from the selected checkout (spec rules plus task rule), and a walker path resolved from the installed kit root rather than from cwd or home. Two things to watch, neither of which affects these facts: After's `Rules:` paths are now checkout-relative where Before's were absolute, so say explicitly which form you want; and After appends free-prose notes about iteration counts and the outside-ledger contract, which the wording should either sanction or forbid so that task bodies stay stable.

exit: 0
