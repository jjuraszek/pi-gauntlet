for: bb0d14b033792a2c66414790764b532693b9acb44fa0f122de6439b8363f347f

## Change
Add a command that files a raw idea as a plain ticket. The user's start of the command authorizes the create, so nothing asks for a confirmation and nothing shapes the text. The agent assigns the signed-in user unless told otherwise, resolves another person or team to one tracker entry or asks, applies `caretaker:shape` only when that label already exists, and writes the parked status directly. On GitHub, classify the new issue with the repository's overrides before parking it. Keep active and terminal statuses even when named Todo. When the status cannot be written it creates the ticket anyway and says why. The text replays inspect command order and messages, not live tracker writes.

## Expected to move
- github-raw-default-and-label/direct-create: fails -> holds - File the plain idea without a confirmation or shaped sections.
- github-raw-default-and-label/default-assignee-label: fails -> holds - Assign the signed-in user and use the existing label.
- github-raw-default-and-label/todo-to-draft: fails -> holds - Move the assigned issue from automatic Todo to the parked status.
- github-raw-default-and-label/active-todo-kept: fails -> holds - Preserve Todo when it is the working status.
- github-raw-default-and-label/opt-outs: fails -> holds - Honor both opt-out controls and keep them out of the text.
- github-raw-default-and-label/label-failure: fails -> holds - Create without the label and report the failed lookup.
- github-raw-default-and-label/label-absent: fails -> holds - Never create a missing label.
- github-raw-default-and-label/status-failure: fails -> holds - Keep the created issue and hand over the failed status command.
- github-raw-default-and-label/repo-and-person: fails -> holds - Use the configured repository for the lookup and the create, and match the whole name.
- github-raw-default-and-label/ambiguous-person: fails -> holds - Ask before creating when two people match.
- github-raw-default-and-label/started-kept: fails -> holds - Leave an issue that someone already started alone.
- linear-direct-create-cache-and-clarify/direct-create: fails -> holds - File the plain idea without a confirmation or a question about the signed-in user.
- linear-direct-create-cache-and-clarify/paged-label: fails -> holds - Find a label on a later page and pass its id.
- linear-direct-create-cache-and-clarify/parked-id: fails -> holds - Create the ticket in Triage by status id.
- linear-direct-create-cache-and-clarify/cache-hit: fails -> holds - Use cached ids instead of a live lookup.
- linear-direct-create-cache-and-clarify/cache-miss: fails -> holds - Report the missing cache row without editing the checkout.
- linear-direct-create-cache-and-clarify/later-page-duplicate: fails -> holds - Ask when the second match sits on a later page.
- linear-direct-create-cache-and-clarify/conflict: fails -> holds - Ask when two assignment controls conflict.
- linear-direct-create-cache-and-clarify/unknown-team: fails -> holds - Ask when no team matches.
- parked-off-or-missing-fallback/off: fails -> holds - Create without a status and say the role is switched off.
- parked-off-or-missing-fallback/missing: fails -> holds - Create without a status and name the missing one.
- parked-off-or-missing-fallback/no-helper: fails -> holds - Create without a status when the helper cannot run.
- parked-off-or-missing-fallback/empty: fails -> holds - Ask for the idea instead of taking one from the conversation.
- parked-off-or-missing-fallback/switched-off: fails -> holds - Stop without naming another tracker.
- parked-off-or-missing-fallback/unsupported: fails -> holds - Stop on a tracker the command does not support.
