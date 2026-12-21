# shared

## issue-tracker

- tracker: github
- repo: jjuraszek/pi-gauntlet
- refs: `#N` in commit bodies and CHANGELOG entries; `(#N)` trailing in CHANGELOG bullets

Write-gate carve-out: a user instruction that names the write ("close #12 with a comment", "comment the changelog on #12") is the confirmation - execute, then report. Agent-initiated bodies and comments keep the package confirm gate. Status changes (`gh issue close/reopen`) are announced, not gated.

## cleanup

- release: /skill:release

# check-delivery

## delivery

- production: default branch

# gauntlet

## ship

`/skill:release` is the only ship path; there is no PR gate on `main`. A user instruction naming the level (`release patch`) authorizes the whole run - `release.sh <level>` through `verify` - with no proposal step and no re-confirmation. Follow-ups bundled in the same instruction (close a ticket, post the CHANGELOG section as a comment) run after `verify` prints the version. An `AGENTS.core.md` change syncs the three siblings' `main` before ship completes: in each of `~/repos/pi-quiver`, `~/repos/pi-cohort`, `~/repos/pi-condense`, copy `AGENTS.core.md`, bump both `agents-core` marker lines in `AGENTS.md`, run `node scripts/check-agents-core.mjs --fix`, commit, push.

# forge-skill

Write bundled helpers as Node `>=24.15.0` ES modules using only the standard library and package dependencies. Keep runtime `.ts` imports out of `skills/`. Put skill-local helpers in `skills/<skill>/scripts/*.mjs`. Build shared CLIs in `bin/*.mjs` from `src/bins/` with `npm run build:bins`. Resolve each helper path from the loaded skill directory and run it with `node`.

Put `node:test` suites under `scripts/` at the repository root, never under `skills/`. Run `npm test` (`scripts/ci.mjs`) for verification. Keep the 500-line cap for each script and test and follow the [bundled script CLI and approval rules](../skills/forge-skill/SKILL.md#bundled-scripts).
