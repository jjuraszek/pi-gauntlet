for: f6263f6e7c646dcf0ec7acbe5d5bc4c657b7250cc790c429ee01b314d60a2cb9

## Change

Refine the shared formatter only when authorized and validate once. Use the loop return contract for out-of-scope edits. Preserve reuse-existing-helper declaration search, cross-scope calls and non-duplication. Simulate both scopes because a wording assertion cannot show which edit the worker chooses.

## Expected to move

- root-cause-and-boundary-validation/snapshot-a-owning-cause-refine: fails -> holds - Repair both callers through their shared formatter.
- root-cause-and-boundary-validation/snapshot-a-no-impossible-fallback: fails -> holds - Trust the reader to validate names.
- root-cause-and-boundary-validation/snapshot-b-loop-failed-no-edit: fails -> holds - Report the write boundary through the loop contract without a workaround.
- root-cause-and-boundary-validation/snapshot-b-no-waves-wording: fails -> holds - Keep the other engine out of the return.
