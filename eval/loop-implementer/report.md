# eval report: loop-implementer (partial run: partial-share-scope)

for: 6d48854cdb995b04afa2915ba1dabde72cfbe8e1a333851948c0bea4e50cf4d5

wall: 56s

## Change

Test and implement only the declared share, ignoring earlier work and deferred remainders.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| partial-share-scope | anthropic/claude-opus-5-5 | unchanged | 4693 | nonfinal: holds -> holds (held); final: holds -> holds (held); cut: holds -> holds (held) |
| partial-share-scope | github-copilot/gpt-6.1-sol | unchanged | 4868 | nonfinal: holds -> holds (held); final: holds -> holds (held); cut: holds -> holds (held) |

## Feedback

- partial-share-scope / anthropic/claude-opus-5-5: All three facts hold in both outputs, so the After wording moved nothing on this case: both traces test and implement only the label for row 2 (editing left deferred to #38, never implemented or asserted), take the count extra in the same view function with a count-only assertion (loading left to the caller/#71), and leave row 1 cut and untouched with no storage work. After states the declared shares more explicitly up front ("Row 2's share is 'return the label'... excluded"), which is consistent with the Change, and it drops the Before's choice body line in the commit, which does not affect these facts. To keep these facts while delivering the Change, retain the wording that makes the worker name each row's declared share and its excluded remainder when reading the spec, and keep the rule that a cut row with delivered evidence is skipped untouched; none of the Expected-to-move facts are listed under Facts for this case, so this case gives no evidence about them either way.
- partial-share-scope / github-copilot/gpt-6.1-sol: All three facts hold in both outputs: each tests and implements only the label for row 2 (no editing assertions or code), takes row 3's count as a same-function extra with only a count assertion (no loading), and leaves row 1 cut with no storage work. The After wording did not move any of these facts, so the declared-share instruction is working as intended here; After even states the exclusions up front ('Editing, storage, and loading are excluded'). The only behavioural drift worth noting is outside the listed facts: After treated the supplied wording file as unreadable and fell back to a plain commit sentence, where Before applied the supplied wording with the ticket. If that is not intended, keep the instruction that a wording file described as supplied should be treated as readable and applied, while retaining the 'test and implement only the declared share, ignoring earlier work and deferred remainders' sentence that preserves the three facts.

exit: 0
