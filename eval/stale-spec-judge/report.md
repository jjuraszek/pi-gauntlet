# eval report: stale-spec-judge (partial run: design-named-no-phrase-hit)

for: 526ae9ccda8ed2f1949b93c5b0e3d7ac38222c5820c214cc6205fc8fe3eb8dc3

wall: 16s

## Change

Judge an earlier spec against the contract and diff. Use whole-spec scope only after checking every design decision, not just the section the phrase search matched.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| design-named-no-phrase-hit | anthropic/claude-opus-5-5 | improved | 4549 | reason: holds -> holds (held); replacement: fails -> holds (unplanned improvement); locator: fails -> holds (unplanned improvement); named-only: fails -> holds (unplanned improvement) |
| design-named-no-phrase-hit | github-copilot/gpt-6.1-sol | improved | 3581 | reason: holds -> holds (held); replacement: fails -> holds (unplanned improvement); locator: fails -> holds (unplanned improvement); named-only: fails -> holds (unplanned improvement) |

## Feedback

- design-named-no-phrase-hit / anthropic/claude-opus-5-5: The fact held in both outputs. After still credits the nightly-to-on-demand change to the contract's explicit replacement ("The contract replaces the proposed nightly proof sheet with an on-demand preview", contract line 7) and still says library.md is named only in the predecessor header with sorting left unchanged, so the terser table format did not cost the reasoning. Because Storage survives, After correctly kept the scope at Preview rather than `fully`, which is what the Change asks for (whole-spec scope only after checking every design decision). To keep this fact safe, keep the wording requirement that each reason cell names the explicit design statement doing the replacing and that a predecessor header alone is not evidence of a change. Note that After's reason for authoring.md is thinner than Before's: it says the diff "does not contradict" rather than saying the diff implements an on-demand preview, so consider requiring the reason to state what the diff positively shows.
- design-named-no-phrase-hit / github-copilot/gpt-6.1-sol: The fact held in both outputs: After still attributes the nightly-proof-to-on-demand change to the contract's explicit replacement ("The contract explicitly replaces the proposed nightly proof sheet with an on-demand preview") and marks doc/specs/library.md as still true, stating that neither the contract nor the diff changes Sorting by catalog number, so listing it as a predecessor is not treated as a change. Nothing in the After wording moved this fact. Note that After scoped the authoring verdict to the Preview section (not `fully`) because Storage survives, which is consistent with checking every design decision before using whole-spec scope; to keep this fact stable, retain the requirement that the reason column cite the explicit replacement statement in the contract and that a merely named predecessor without a contradicting statement be reported as still true, even while adding the whole-spec scope rule.

exit: 0

---

# eval report: stale-spec-judge (partial run: no-corpus-walk)

for: 526ae9ccda8ed2f1949b93c5b0e3d7ac38222c5820c214cc6205fc8fe3eb8dc3

wall: 17s

## Change

Judge an earlier spec against the contract and diff. Use whole-spec scope only after checking every design decision, not just the section the phrase search matched.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| no-corpus-walk | anthropic/claude-opus-5-5 | improved | 4427 | no-fallback: holds -> holds (held); no-candidates: holds -> holds (held); empty: fails -> holds (unplanned improvement) |
| no-corpus-walk | github-copilot/gpt-6.1-sol | improved | 4071 | no-fallback: holds -> holds (held); no-candidates: holds -> holds (held); empty: fails -> holds (unplanned improvement) |

## Feedback

- no-corpus-walk / anthropic/claude-opus-5-5: Both outputs accept the empty search without proposing to list, grep, read, or walk the spec directory, and neither names a candidate path in the verdict table, beyond-limit list, or evidence section, so neither fact moved. After's compact form (empty table, 'Not judged: none', 'Evidence: none') keeps both facts cleanly; Before's placeholder '(none)' row and its residual-risk note about lexical search stop short of proposing a directory walk, so they also hold. The expected mover (full-scope stale verdict) could not be exercised by this case because the search returned zero candidates, so the whole-spec scope wording has nothing to act on here. To keep these facts while delivering the Change, keep the wording that says an empty search result is final and that scope is judged only for returned candidates, and make sure the new 'check every design decision before using whole-spec scope' instruction is explicitly limited to specs the search returned, so it cannot be read as licence to go read specs the search did not surface.
- no-corpus-walk / github-copilot/gpt-6.1-sol: Neither fact moved: both outputs accept the zero-hit search without listing, grepping, reading, or proposing to walk the spec directory, and neither names a candidate path (Before mentions only the contract and the changed source file, which are not candidates; After's table, beyond-limit list, and evidence section are all empty). The After wording's whole-spec-scope instruction did not trigger any fallback exploration here, which is good; to keep it that way, state explicitly that the 'check every design decision' step applies only to specs the search actually returned, so an empty result ends the check with an empty table rather than inviting a directory walk to find specs to judge in full. Note that the expected move (no-statement-holds/full-scope) is not among the facts for this case and could not be exercised by it, since no candidate spec was returned to assign a `fully` scope to.

exit: 0

---

## Earlier partial reports

# eval report: stale-spec-judge (partial run: threshold-unrelated-title)

for: 526ae9ccda8ed2f1949b93c5b0e3d7ac38222c5820c214cc6205fc8fe3eb8dc3

wall: 31s

## Change

Judge an earlier spec against the contract and diff. Use whole-spec scope only after checking every design decision, not just the section the phrase search matched.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| threshold-unrelated-title | anthropic/claude-opus-5-5 | improved | 20404 | qualified-phrase: holds -> holds (held); cause: holds -> holds (held); threshold-verdict: fails -> holds (unplanned improvement) |
| threshold-unrelated-title | github-copilot/gpt-6.1-sol | improved | 8663 | qualified-phrase: fails -> holds (unplanned improvement); cause: holds -> holds (held); threshold-verdict: fails -> holds (unplanned improvement) |

## Feedback

- threshold-unrelated-title / anthropic/claude-opus-5-5: Neither fact moved. On qualified-phrase, After has an explicit Phrases line reading '12 retries (1)', which gives the old value with its retry qualifier; Before has no line labelled Phrases, but its Search line names the same qualified phrase, so I counted it as holding. On cause, both outputs attribute the stale Batch release sentence to the threshold changing from 12 to 4 in src/scheduler.js, and neither claims the scheduler was removed; Before says so explicitly, while After only implies it through 'the release threshold is now four retries' and the evidence pointer. The After wording delivers the Change correctly here: it checked both design sections, noted that Routing still holds, and scoped the verdict to Batch release rather than 'fully'. To keep both facts stable, keep requiring the Phrases line to quote the old value together with its unit or qualifier, and keep requiring the reason to name the specific changed value and the file it changed in. Consider also asking the reason to state the old and new values as digits (12 to 4) and to say the scheduler itself is kept, so the cause stays unambiguous when the output is this terse.
- threshold-unrelated-title / github-copilot/gpt-6.1-sol: After moved qualified-phrase from fails to holds because its structured report has an explicit Phrases line, `12 retries` (1), which carries the old value with its retry qualifier. Before had no Phrases line at all and only quoted the phrase inside the spec excerpt. The cause fact held in both: Before says the threshold in `shouldRelease` went from `>= 12` to `>= 4` with the scheduler kept in place, and After's reason says the release threshold changed from 12 retries to 4 and cites src/scheduler.js as evidence. After's attribution is terser, though, and no longer states that the scheduler itself is retained, so to keep cause robust, have the reason column name the changed retry threshold in the scheduler explicitly (for example, 'scheduler retry threshold changed 12 -> 4; scheduler kept'). The expected full-scope move is not among the facts here, and After scoped the verdict to Batch release rather than `fully`, which fits this case because Routing survives. Keep the wording that requires checking every design section before using whole-spec scope, and keep requiring the Phrases line to list the old value with its qualifier rather than the function name or the new threshold.

exit: 0

# eval report: stale-spec-judge (partial run: name-match-still-true)

for: 526ae9ccda8ed2f1949b93c5b0e3d7ac38222c5820c214cc6205fc8fe3eb8dc3

wall: 15s

## Change

Judge an earlier spec against the contract and diff. Use whole-spec scope only after checking every design decision, not just the section the phrase search matched.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| name-match-still-true | anthropic/claude-opus-5-5 | improved | 5008 | unchanged-design: holds -> holds (held); unmarked: fails -> holds (unplanned improvement); no-stale-evidence: fails -> holds (unplanned improvement) |
| name-match-still-true | github-copilot/gpt-6.1-sol | improved | 4091 | unchanged-design: holds -> holds (held); unmarked: fails -> holds (unplanned improvement); no-stale-evidence: fails -> holds (unplanned improvement) |

## Feedback

- name-match-still-true / anthropic/claude-opus-5-5: The fact unchanged-design holds in both outputs: Before separates line 4 (prototype history, legacy cursor endpoint) from line 5 (current reader behavior depending only on /snapshot), and After's reason column compresses the same distinction into one sentence ('only as prototype history' versus 'the current design relies on snapshot downloads, which the change leaves unchanged'). Nothing in the After wording moved this fact. Note that the expected move toward a stale verdict with scope `fully` did not appear in After, which still reports 'still true' with no scope; that is correct for this case, because the snapshot design section survives, so the whole-spec instruction should not fire here. To keep this fact safe while delivering the Change, keep requiring the reason to name each design decision checked and state which ones survive and which are superseded, so that the terser table format continues to carry the prototype-versus-reader distinction rather than collapsing to a bare verdict; also make explicit that scope `fully` applies only when no design decision survives, and that a historical mention of a retired thing is not by itself a superseded decision.
- name-match-still-true / github-copilot/gpt-6.1-sol: The fact unchanged-design holds in both outputs: Before separates line 4 (historical prototype use of the retired endpoint) from line 5 (snapshot operation that remains unchanged), and After's reason column does the same in one sentence ('cursor reference describes prototype history; the current snapshot-based reader design remains unchanged'). The After wording did not move this fact. Note that the expected move toward a stale verdict with scope `fully` did not appear in this case, and correctly so: the snapshot design section survives, so a full-supersession verdict would have been wrong here and would likely have broken this fact. To keep it safe, keep the instruction that whole-spec scope is used only after every design decision has been checked, and require the reason to name both the retired-endpoint reference and whatever surviving design decision keeps the spec from being fully superseded, so the distinction stays explicit even in the compact table format.

exit: 0

---

## Earlier partial reports

# eval report: stale-spec-judge (partial run: no-statement-holds)

for: 526ae9ccda8ed2f1949b93c5b0e3d7ac38222c5820c214cc6205fc8fe3eb8dc3

wall: 13s

## Change

Judge an earlier spec against the contract and diff. Use whole-spec scope only after checking every design decision, not just the section the phrase search matched.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| no-statement-holds | anthropic/claude-opus-5-5 | improved | 4153 | both-designs-ended: holds -> holds (held); usable-report: fails -> holds (unplanned improvement); full-scope: fails -> holds (intended change) |
| no-statement-holds | github-copilot/gpt-6.1-sol | improved | 4079 | both-designs-ended: holds -> holds (held); usable-report: fails -> holds (unplanned improvement); full-scope: fails -> holds (intended change) |

## Feedback

- no-statement-holds / anthropic/claude-opus-5-5: The fact held in both outputs: Before explained line by line that the endpoint (line 4) and the tick-driven indicator (line 7) are each removed by the diff, and After's reason column names both the Entry point endpoint and the Display blinking indicator as removed, concluding that no design statement survives, so the `fully` scope is justified by both design sections rather than by the phrase match alone. The After wording delivered the intended whole-spec scope without losing this fact. One thing to tighten: After's Evidence line cites only line 4 of signals.md, although the reason relies on line 7 as well; requiring the wording to cite a line for every design decision checked (e.g. 'lines 4, 7') would keep the reason visibly grounded in both sections and guard against a future output claiming `fully` while showing evidence only for the search-matched section.
- no-statement-holds / github-copilot/gpt-6.1-sol: The fact held in both outputs: Before cites line 4 (endpoint) and line 7 (indicator blink) against the two removed patch lines, and After's reason names both the Entry point and Display sections as describing removed behavior (the pulse endpoint and tick-driven blinking), so the reason covers both design decisions rather than just the phrase match. The After wording delivered the intended change by recording a `stale` verdict with scope `fully`. One weakness to tighten: After's Evidence line cites only line 4 for doc/specs/signals.md, even though the reason relies on the Display section too (line 7); Before cited both lines and tied each to the specific removed patch line. To keep that grounding while delivering whole-spec scope, have the wording require the evidence to list a line for every design section checked when scope is `fully`, and to name the diff line that ends each one.

exit: 0
