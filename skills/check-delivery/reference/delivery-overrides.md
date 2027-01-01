## Idempotency and concurrency

Append-only, at-least-once for comments - a comment is never edited once
posted. The ratified-descope body strike is the one sanctioned in-place
body edit; it does not change this comment guarantee. In the first pass, skip a
duplicate comment only for a trusted record or permitted unverified marker for
the same shipped SHA. Count an ignored record as absent. Still offer the status
write if the available, enabled delivered status was not reached on the prior run (comment-landed /
status-failed repair). A newer shipped SHA -> a fresh comment, never an
edit. No cross-run lock: two concurrent runs can both pass the marker check
and double-post; the pre-write re-fetch narrows but does not close the
window - a rare duplicate comment is harmless noise, never corrupting.
Evidence binds to the stage-1 SHA, so a default-branch advance mid-run
leaves prior evidence valid; a later re-run produces a fresh comment for
the newer SHA.

## The `## delivery` overrides contract

| Slot | Meaning | Default (unset) |
|---|---|---|
| `target state` | Delivered status name, read only when `# shared` `## issue-tracker` has no `delivered status` line; `off` - comment only | The delivered role's default in [Ticket lifecycle statuses](../../shape-ticket/reference/tracker-ladder.md#ticket-lifecycle-statuses) |
| `deploy watch` | Workflow/command to await before the target check | none |
| `delivery target` | URL / health endpoint / registry query / command + success predicate reflecting the shipped SHA (`<sha>` substituted) | none - stage 2 skipped, reported |
| `environment <name>` | Read-only command that prints the revision running on this environment; use the [verified revision and proof rules](second-pass.md#environment-proof) | No proof for this environment |
| `production` | Environment name, or `default branch` to use stage 1's landing proof | No production named |
| `delivery target environment` | Environment proved by the existing delivery target when no separate environment proof is named | No named environment for the target |
| `timeout` | Upper bound on stage 2 (watch + target check), and separately on each environment proof or named check | 10 minutes |
| `browser evidence` | When/how to capture UI evidence (requires a browser tool) | never |
| `ref convention` | How commits/PRs reference tickets (e.g. `(ref ABC-123)`) | the reference a run writes: the `refs:` form, else `(ref <ticket-id>)` |
| `AC location` | Where ACs live if not the ticket body | ticket body |
| `synthesized AC gaps` | `block` or `soft` - whether an unmet synthesized AC produces a blocking `unexplained gap` or a non-blocking proposal | `soft` |
| `descope edits` | `strikethrough` - on gate approval, strike ratified `proposed descope` AC lines in the ticket body | none - no body edits ever |

Worked example:

```markdown
# check-delivery
## delivery
- target state: Ready
- deploy watch: gh run watch --workflow deploy.yml (run for <sha>)
- delivery target: curl -fsS https://staging.example.com/version | grep <sha>
- timeout: 15m
- ref convention: (ref ABC-123)
```

Credentials are the declared command's own concern - a credential failure
is a stage-2 failure, not a skip. This slot table is the thin-wrapper
contract: a consumer's closeout prompt reduces to `# check-delivery` `## delivery` plus
a one-line wrapper invoking this skill. Worktree cleanup is out of scope -
that belongs to `../../gauntlet/ship/ship.md`.

Malformed slot values fail safe, with one warning per invocation naming the
bad value: `synthesized AC gaps` treats anything other than `block`/`soft`
as `soft`; `descope edits` treats anything other than `strikethrough` as
unset (no body edits).
