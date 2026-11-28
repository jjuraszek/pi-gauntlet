for: be3a6169d47d9d85f2e0ab6e7c9db5828dc5653b4fcc61c6afd99b2f5d89e730

## Change
Check how Linear's write gate treats a ticket-bound run: the run announces each result rather than asking to act or asking who to assign. A source-text check cannot show whether the agent applies that exception and continues after the tracker rejects a move. Select only `run-start-writes-announced`; the tracker replies are supplied, not live writes.

## Expected to move
- run-start-writes-announced/announce: fails -> holds - Use the signed-in user and report both successful writes without a confirmation.
- run-start-writes-announced/failure: fails -> holds - Report the failed move with its first error line and continue with the assignment intact.
