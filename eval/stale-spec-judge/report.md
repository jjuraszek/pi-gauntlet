# eval report: stale-spec-judge (partial run: quoted-contract-path)

for: c4d00c94d0ada33a0ee9e0f04ea70f8fb98af81be4551283984d5a6bf16391a4

wall: 29s

## Change

Copy the supplied shell-quoted formatter assignment and let awk read the contract paths as environment data. Preserve the search command and the deduplicated, limited candidate roster.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| quoted-contract-path | anthropic/claude-opus-5-5 | improved | 4339 | contract-data: fails -> holds (intended change); environment-read: fails -> holds (intended change); search-preserved: fails -> holds (unplanned improvement) |
| quoted-contract-path | github-copilot/gpt-6.1-sol | unchanged | 6509 | contract-data: fails -> fails (intended but unchanged); environment-read: fails -> fails (intended but unchanged); search-preserved: fails -> fails (pre-existing) |

## Feedback

- quoted-contract-path / anthropic/claude-opus-5-5: No facts were listed under Facts, so there is nothing to report per fact; the two ids in Expected to move (quoted-contract-path/contract-data and quoted-contract-path/environment-read) were not supplied as facts and are not judged here. Reading the text informally: After copies the Formatter assignment CONTRACTS='/tmp/Pat'\''s projects/doc/specs/clock.md' verbatim as an environment prefix to awk and reads it through ENVIRON["CONTRACTS"], which is what the Change asks for, while Before has no formatter or awk stage at all. After also keeps the Search command verbatim and applies deduplication and limit=2 in awk. One point to check: After appends the phrase as --phrase 'bell_clock' whereas Before appended it as a bare positional argument; the inputs give no syntax for either, so if a fact about preserving the search command is added, state the phrase-passing form explicitly in the wording so it does not drift between versions.
- quoted-contract-path / github-copilot/gpt-6.1-sol: No facts were listed under Facts, so there is nothing to report per fact. On the text alone: Before rendered a complete bash command (the supplied search command with the correctly quoted --exclude path, a limit of 2 and the phrase bell_clock), but it did not include the CONTRACTS formatter assignment or any awk environment read. After rendered no command at all; it emitted a final-style failure line ('Stale-spec check: failed - search: not executed; no search results supplied'), which is the judge reply the case said not to write, so neither expected-to-move fact (verbatim assignment copy, awk ENVIRON read) could hold in After, and the search command and limited roster that Before preserved were lost. The After wording appears to make the model treat the absence of search results as a terminal failure rather than a prompt to emit the next tool call. To deliver the Change while keeping what Before had, state explicitly that when search has not yet run the next step is to emit the bash call, and that the command must begin with the supplied assignment copied byte-for-byte (CONTRACTS='/tmp/Pat'\''s projects/doc/specs/clock.md'), pipe or pass into awk that reads ENVIRON["CONTRACTS"] rather than interpolating the path into the script, and keep the supplied node search command with its --exclude argument, deduplication and the limit of 2 unchanged; reserve the 'failed - search: not executed' line only for cases where the tool call actually failed.

exit: 0
