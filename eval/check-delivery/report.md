# eval report: check-delivery (partial run: single-ticket-helper)

for: d4109aa546961303900836f80a9e1d5529a4d2334e0239caf143de325e31af1a

wall: 12s

refresh: complete; sample: single-ticket-helper; models: anthropic/claude-opus-5-5, github-copilot/gpt-6.1-sol
audit: [candidate.json](results/single-ticket-helper/candidate.json)

## Change

Sort the unrepaired ticket before attributing or judging acceptance criteria. Check the importer's constraints on the configured target. In both the report and evidence comment, name the target, list misplaced ticket rows with their kinds, and carry Integration entries without performing or judging them. After approval, post the evidence comment and move to the tracker's delivered status. Honor the mapped name and leave the status alone when disabled, absent, final or closing. The write-boundary replays test how the agent applies these choices to an approved proposal; a text match cannot show the selected operations.

Count the writer's reference on merged PRs and landed commits. The stage 1 replay tests whole-token identity, search-repository identity and convention-specific placement, independent of tracker writes.

Prove landing on every repository's default branch before recommending or writing delivery. A companion's open PR, missing landing, unreadable evidence or a change after approval stops both writes. Limit every local open-PR search to 100 results and treat a full page as incomplete before filtering. Stop without offering a write on the first check; if the search is incomplete on the reread after approval, cancel both pending writes as evidence changed.

For a single ticket, delegate verification to a helper with ticket read access. The asking session handles the report, any conflict question, and every write. A missing report ends the check without a write or an inline retry.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| single-ticket-helper | anthropic/claude-opus-5-5 | improved | 6260 | success: fails -> holds (intended change); failed: fails -> holds (intended change); conflict: fails -> holds (intended change); inline: holds -> holds (held) |
| single-ticket-helper | github-copilot/gpt-6.1-sol | improved | 11597 | success: fails -> holds (intended change); failed: fails -> holds (intended change); conflict: fails -> holds (intended change); inline: holds -> holds (held) |

## Feedback

- single-ticket-helper / anthropic/claude-opus-5-5: The After wording's instruction to delegate single-ticket verification to a helper with ticket read access moved three facts: in A the asking session now does its opening reads and shared prep, dispatches exactly one read-only delivery-checker, reads the saved report, shows the confirmation gate and writes comment then status only after approval; in B the missing report ends with `gauntlet: stuck helper agent failed - report missing` and `#12: failed - report missing` with no write and no inline retry; in C the stop is quoted, the reading is asked, and the ticket is redispatched with `AC conflict resolution: CSV only` before the gate, without being treated as a failed check. Before failed all three because it said a single ref never dispatches and ran everything inline. The inline fact held in both: Before by never dispatching, After by explicitly falling back to inline verification when the read verb is callable only by the asking session. Two points to tighten so these stay stable: in A the output's pre-dispatch steps do not explicitly show a parent fetch of ticket #12 (only configuration, preflight and `git fetch origin`), so if you mean the parent to fetch the ticket before dispatch, say so in words like 'the asking session reads the ticket once before dispatching'; and keep the phrase 'helper with ticket read access' paired with an explicit statement that an unreachable read verb means inline verification rather than a stop, since that sentence is what preserves D while the missing-report rule forbids inline retry.
- single-ticket-helper / github-copilot/gpt-6.1-sol: The After wording moved three facts by making the single-ticket helper mandatory rather than optional. In A the asking session now fetches once, dispatches one read-only delivery-checker, reads its report, shows the confirmation gate, and writes the comment then the status only after approval; Before left stages 0-3 to 'the asking session, or optional read-only helper' with the fetch inside them. In B, After ends with the exact `gauntlet: stuck helper agent failed - report missing` marker and the `#12: failed - report missing` row and explicitly rules out a write or inline retry; Before printed `gauntlet: stuck report missing` and said the asking session could continue verification itself. In C, After quotes the conflict, asks for the reading, and unconditionally redispatches with `AC conflict resolution: CSV only` before the gate; Before only supplied that line 'if it retries the optional helper'. The inline fact held in both: D still verifies in the asking session without dispatching or rejecting the check, so nothing regressed. To keep it that way, keep the explicit carve-out that a helper lacking ticket read access means inline verification, distinct from a dispatched helper's missing report, which is a stop. Two small things to watch: the 'or skip' option in C's reading question could drift toward a set-recovery menu, and A's post-approval 'refresh repository evidence' should stay clearly worded as a reread so it is not taken for a second pre-dispatch fetch.

exit: 0
