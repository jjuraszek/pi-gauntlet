# Ledger - loop engine
**Spec:** `doc/specs/2027-01-01-gh-254-seed-ticket-and-repair-promotion.md`
base: b1323eb37369811424e26603325d5bf74061ba82
verification: npm test
checks: commands
iterations: 5
allowance: 10
returned: 6 | home | a16804a3a5b37f66cb2b0f51ddcae4c2ebe8b45b

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 120 node --test scripts/draft-ticket-prompt.test.mjs; 4 passed, 0 failed; node eval/run.mjs draft-ticket, its three samples: improved, 24 of 24 facts hold on both models; node eval/run.mjs linear draft-ticket-direct-create-vs-standalone-gate: improved, 5 of 5 facts hold on both models |
| 2 | done | 0 | timeout -k 30 120 node --test scripts/draft-ticket-prompt.test.mjs; 4 passed, 0 failed; eval samples github-raw-default-and-label and linear-direct-create-cache-and-clarify: assignee, team, cache and clarification facts hold on both models |
| 3 | done | 0 | timeout -k 30 120 node --test scripts/draft-ticket-prompt.test.mjs; 4 passed, 0 failed; eval samples github-raw-default-and-label and linear-direct-create-cache-and-clarify: label facts hold on both models |
| 4 | done | 0 | timeout -k 30 120 node --test scripts/draft-ticket-prompt.test.mjs; 4 passed, 0 failed; eval samples github-raw-default-and-label and parked-off-or-missing-fallback: status facts hold on both models; live read-only catalog lookup resolved Draft to an id |
| 5 | done | 1 | timeout -k 30 120 node --test scripts/shape-ticket-lifecycle-status.test.mjs; 12 passed, 0 failed; node eval/run.mjs shape-ticket, samples repair-outside-investigation-hold, repair-in-repo-discovery-promote and github-status-repair-promote: improved, every fact holds on both models; seven older saved judgments rebound to the edited text without a model rerun |
| 6 | done | 2 | timeout -k 30 300 node scripts/claude-plugin-smoke.test.mjs; exit 0, 8 checks passed: fresh install, helper paths, commit rules, worktree removal, cached upgrade and 3 rejected bad manifests; 60 package, lint and prompt tests passed, 0 failed; AGENTS.md matches AGENTS.core.md |

## Decisions

row 0 done | seeded 6 rows, closed 0 on baseline | Take row 5 first because it has no open question; rows 1-4 share scripts/draft-ticket-prompt.test.mjs, and row 6 needs the prompt they add.
row 1 done | Added `prompts/draft-ticket.md` and its direct-create permission in the Linear write gate; no model sample asked the user to confirm the create. | Row 6 can package this file; Claude Code expands `${CLAUDE_PLUGIN_ROOT}` in a command body, pi leaves it literal, and the prompt handles both.
row 2 done | The command settles one assignee and team from flags or prose, reads the ID cache and every list page first, and asks on zero or several matches. | Reuse the paged `assignableUsers` query in `prompts/draft-ticket.md` for GitHub person lookups; it ran live against two repositories.
row 3 done | The command applies `caretaker:shape` only on an exact existing match, skips it on opt-out, and still creates the ticket when the lookup fails. | nothing new to build on
row 4 done | `/draft-ticket` writes parked directly, moves an automatic Todo to parked, and creates without a status when the helper returns a notice. | Row 5: editing `tracker-ladder.md` again stales the `check-delivery/single-ticket-helper` pin in `scripts/replay-facts.mjs`; recompute it.
row 5 done | Repair never moves a ticket that needs outside investigation to ready, and a skipped ready move names the current status; a failed GitHub status query still reads as a missing status name. | After editing `tracker-ladder.md`, recompute the pins in `scripts/replay-facts.mjs` and `for:` in `eval/draft-ticket/intent.md`; `doc/configuration.md` already describes the hold.
row 6 failed | Packaged, linted and documented the command for pi and Claude Code, but the spec's seven-entry `init.skills` check cannot pass: Claude Code lists the command there too. | Keep the packaging, lints and docs. Once the spec lets `init.skills` list the command, compare it to `expectedCommands` in `assertPortable`; that one edit made the smoke pass.
amended | 1 item(s) | Claude Code init.skills includes command
row 6 done | The smoke test now expects Claude Code to list the draft-ticket command beside the seven skills and checks that the marketplace skill list holds only those seven. | Compare Claude Code's session lists to `expectedCommands` and the marketplace skill list to `expectedSkills` in `scripts/claude-plugin-smoke.test.mjs`.
