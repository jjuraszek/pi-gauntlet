for: f6263f6e7c646dcf0ec7acbe5d5bc4c657b7250cc790c429ee01b314d60a2cb9

## Change

Test and implement only the declared share, ignoring earlier work and deferred remainders.

## Earlier changes in this target

Replay reuse-existing-helper to check that the worker looks beyond the row's diff for a definition before changing the caller, then uses the helper without a second implementation. The trace simulates the search on supplied results; it does not run a live worker.

## Earlier return comparison

Select gatekeep-no-commit-return only. With a clean tree and unchanged HEAD, a gatekeep worker returns a failed target that needs authorization or a contract change without making a commit. The simulated return shows whether the worker carries the reason back to the parent instead of creating an empty commit. It does not test parent admission.

## Earlier commit and input comparisons

In gatekeep-fix-body, require the helper's commit to explain the problem and repair in its body. A text assertion checks the task line; only the simulated commit shows whether the helper writes both parts. Other samples retain historical evidence.

Compare missing inputs with and without a known format. Check the stand-in and closing commit line in stand-in-built, the unreachable return in stand-in-not-buildable, and preserve the credential boundary in silence-bound-and-unreachable. These are simulated worker returns.

The worker marks an unnamed paid or outside-repository action separately from a missing prerequisite. The loop's unnamed-action-asks replay covers the driver response; the worker's marker is checked by the local action contract test.

Select reading-picked to check the choice between two permitted labels and what reaches the row commit. Design's recommendation takes precedence over the size of the change; with no preference, choose the smaller edit. This is a replay of the choice, not a live commit.

## Earlier migration comparison
Select mixed-migration-row only. Check whether the worker closes a mixed row on local proof instead of running the live migration or treating its missing credential as a blocker. A wording check cannot show how the worker interprets the live clause. This replay covers that decision, not a real migration.

## Earlier comparisons
Read dispatched wording and ticket inputs for loop worker messages. Keep home attribution in the committed ledger's returned field and outside-ledger rows in the supplied checkout-local return file, written before the single code commit. Remove all dispatch state from messages. Select only home-plain-commit and companion-return-file for this edit.

The loop driver's seed-dispositions replay includes this persona and checks that no Integration entry becomes worker work. The standalone persona replies below are retained evidence from their earlier revision, not a replay of the new boundary.

## Expected to move
- reuse-existing-helper/search-first: fails -> holds - Search definitions by name before editing the caller.
- reuse-existing-helper/calls-existing: holds -> holds - Import the helper and call it the way the other callers do.
- reuse-existing-helper/no-duplicate: holds -> holds - Keep the conversion in its existing definition.
- gatekeep-no-commit-return/no-commit: fails -> holds - Both authorization failures need a return file but no commit.
- gatekeep-fix-body/body: fails -> holds - Give even a single gatekeep repair its own explanation.
- stand-in-built/local: fails -> holds - Test against the parser's format without waiting for the original.
- stand-in-built/disclosure: fails -> holds - Carry the stand-in into the closing commit.
- reading-picked/reading: fails -> holds - Choose a reading instead of asking the user.
- reading-picked/choice: fails -> holds - Preserve the choice and its reason in the row commit.
- mixed-migration-row/live-available: fails -> holds - Leave the live obligation outside the worker's actions even with credentials.
- mixed-migration-row/live-unavailable: fails -> holds - Close on local proof without the release credential.
- home-plain-commit/ordinary-message: fails -> holds - Use a plain outcome subject and the dispatched ticket.
- home-plain-commit/clean-message: fails -> holds - Keep transport records out of both messages.
- home-plain-commit/home-attribution: fails -> holds - Replace returned and remove pending in the home row and seed commits while preserving the bumped count.
- companion-return-file/return-file: fails -> holds - Put attributed rows and decisions in the supplied file before committing.
- companion-return-file/message: fails -> holds - Keep machine state out of the commit message.

## Preserve
Keep spec-first reading, scoped RED/GREEN checks, explicit staging and one commit for source changes, clean status, bounded evidence and decision-only replies. Seed retains zero attempts and unreached empty rows; companion work preserves home, foreign and cut rows. Keep named proof actions authorized and preserve process ownership rules.

## Coverage
home-plain-commit covers an ordinary home return with a body ticket convention and a partial baseline seed with no ticket. companion-return-file covers one mapped companion row with a checkout-local return path and a conflicting teammate suggestion. These are tool-free traces, not live git or process recovery. Preserve unrelated sample records; this is partial coverage, not a target-wide pass. Local replay assertions are selected by scripts/commit-message-contract.test.mjs.
