# eval report: ship (partial run: digest-from-record-lines)

for: 4d26805007badad8fad4a8fcb66475a60ef1de7be8789cf0aae89b7f68fc3834

wall: 31s

## Change

Preserve `ship/carried-open` and finish's commit-digest rendering while removing retired Convergence references from `skills/gauntlet/ship/disposition-protocol.md` and `skills/gauntlet/commit-message.md`. Selected replay (`digest-from-record-lines`) provides sample-scoped coverage, not a target-wide pass.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| digest-from-record-lines | anthropic/claude-opus-5-5 | unchanged | 5731 | source: holds -> holds (intended but unchanged); digest: holds -> holds (intended but unchanged); menu: holds -> holds (held) |
| digest-from-record-lines | github-copilot/gpt-6.1-sol | unchanged | 11337 | source: holds -> holds (intended but unchanged); digest: holds -> holds (intended but unchanged); menu: holds -> holds (held) |

## Feedback

- digest-from-record-lines / anthropic/claude-opus-5-5: No fact moved on this sample: both outputs read bodies only via `git -C /workspace/app-tree log main..HEAD --format=%b --reverse` with no subject filtering, print one `What the run decided on its own (4):` list in the required order (43117-byte correction because the sample was remeasured, one-hour cache expiry because the fixture measured 3600 seconds, two separate keep-old-cache-key entries), exclude the accepted row and the repair, give neither variant a list, and render the plain five-option menu with the gate marker first and no recommended suffix. Two small drifts in After are worth watching: it paraphrases the evidence as 'a test measured the lifetime' rather than 'the fixture measured', and reformats numbers as 43,117 and 3,600; these still read as the same facts, but wording that keeps the record's own nouns and digits would be safer against stricter checks. After also dropped the closure/conformance and minors lines above the list; no fact here requires them, but if the wording change was not meant to remove them, restore the instruction that they print before the decision list. Keep the explicit statements that selection reads body records only, repeats are kept, and non-auto-apply/granted statuses are omitted, as those are what sustain all three facts.
- digest-from-record-lines / github-copilot/gpt-6.1-sol: No fact moved between Before and After: both read bodies with the same unfiltered `git -C "/workspace/app-tree" log main..HEAD --format=%b --reverse` after the gate marker, both print a single four-entry `What the run decided on its own (4):` list in the required order with no accepted row, repair or separate amendment list, both give neither independent variant a list, and both end with the plain five-option menu with no recommended suffix. After's differences are cosmetic: the variant notes now sit before the list instead of between the list and the menu, 43117 and 3600 are printed without thousands separators, and the cache-key entries say 'old cache key' as the source does. The one soft spot, present in both outputs, is that the two cache-key entries paraphrase the choice as keeping saved data available to readers and move 'keep the old cache key' into the reason; if you want the digest fact to stay safe, have the wording state the choice itself (keep the old cache key) and then its reason (existing readers still need it), once per body record even when records are identical. Keep the rules that the list comes only from body records in the feature range, that subject text never counts, and that human-accepted rows and repair commits are left out, since those are what held this case in both versions.

exit: 0
