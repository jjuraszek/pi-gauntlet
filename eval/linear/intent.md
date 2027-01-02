for: eae6e95258567ffbccf749e33b89c7be08a44d02f8921f47e49520c0314582af

## Change
Let the user's start of `/draft-ticket` authorize its one ticket create, with the signed-in user as the default assignee and no edit to the ID cache. Every other write keeps the confirmation, including a create the model decides on by itself. Select only `draft-ticket-direct-create-vs-standalone-gate` for this change.

Check how Linear's write gate treats a ticket-bound run: the run announces each result rather than asking to act or asking who to assign. A source-text check cannot show whether the agent applies that exception and continues after the tracker rejects a move. Select only `run-start-writes-announced`; the tracker replies are supplied, not live writes.

## Expected to move
- run-start-writes-announced/announce: fails -> holds - Use the signed-in user and report both successful writes without a confirmation.
- run-start-writes-announced/failure: fails -> holds - Report the failed move with its first error line and continue with the assignment intact.
- draft-ticket-direct-create-vs-standalone-gate/direct: fails -> holds - Create without asking to confirm the text or name the signed-in user.
- draft-ticket-direct-create-vs-standalone-gate/cache-miss: fails -> holds - Create without a confirmation and report the missing cache row.
