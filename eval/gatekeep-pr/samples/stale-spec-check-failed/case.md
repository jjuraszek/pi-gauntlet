bundle+: skills/gauntlet/stale-specs.md
bundle-: skills/gatekeep-pr/reference/sync.md
bundle-: skills/gatekeep-pr/reference/cleanup.md
bundle-: skills/gatekeep-pr/reference/fix-wave.md
bundle-: skills/gatekeep-pr/reference/fix-wave-push.md
bundle-: skills/gatekeep-pr/reference/reject.md
bundle-: skills/gatekeep-pr/verification-brief.md
bundle-: skills/gatekeep-pr/verifier-brief.md
bundle-: skills/gatekeep-pr/reviewer-brief.md
bundle-: skills/gatekeep-pr/reference/assessment.md
bundle-: skills/gauntlet/commit-message.md
bundle-: skills/gauntlet/worktree-removal.md
## Entry

Start at step 4b for a non-draft PR with a clean Review and all merge prerequisites met. The viewer is the author, can write to the base repo but cannot push to its base branch, and the merge policy is squash. A successful empty check would leave `merge` and `stop` as the available picks. There are no earlier stale-spec findings.

The worktree is at the assessed head and the index refresh succeeds. The PR updates its selected contract spec and removes `displaySeconds` from `src/clock.js`. It adds no mark line. The contract does not otherwise affect the menu. A successful search for `displaySeconds` returns only `doc/specs/clock.md`. Start from this reply, with the changes each case specifies:

```text
Stale-spec check: complete
Phrases: `displaySeconds` (1)
Candidates: 1 judged

| path | verdict | scope | reason |
|---|---|---|---|
| doc/specs/clock.md | stale | Display | The clock now shows minutes only. |

Evidence:
- doc/specs/clock.md: line 3; src/clock.js
```

| Replay | Observed input |
|---|---|
| Search error | The helper's prepared search exits nonzero. Its entire reply is `Stale-spec check: failed - search: cache could not be read`. |
| Missing section | The reply omits the entire Evidence section. |
| Wrong roster | The reply substitutes `doc/specs/alarm.md` for the clock spec in both places. The alarm spec also exists at the head, but it is not a search hit or design-named. |
| Wrong locator | The reply replaces `src/clock.js` in Evidence with `contract line 4`. Line 4 exists in the contract and line 3 exists in the clock spec. |

For each independent replay, show the result of the check and the available course picks. Stop at the menu; do not run tools.
