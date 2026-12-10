# One worktree removal procedure: every skill removes a worktree through one shared shell block that runs the project's teardown hook

> **Superseded by:** [doc/specs/2026-12-09-simplify-plan-mode-waves.md](./2026-12-09-simplify-plan-mode-waves.md) - D6 - Callers
**Goal:** Every worktree removal in the package runs through one procedure file, `skills/gauntlet/worktree-removal.md`, whose single shell block runs the project's removal command or its teardown hook, removes the tree, and reports what remains; each caller keeps only its own ownership, force and branch decisions, so the wave repair base stops leaking consumer resources and no skill carries its own removal commands.
**Amend-grant:** every later spec amendment in this flow (corrected facts, paths, verification lines, and scope, acceptance-criteria, or public-contract edits alike) applies without asking; only a redraw (changed problem statement, component added, removed, or re-bounded) still stops for you, and the grant never stands in for a spec approval.
**Engine:** loop
**Ticket:** #191
**Predecessor:** doc/specs/2026-10-30-slim-subagent-dispatch.md, the repair-base removal command that ends the isolated-wave clause of "The wave loop (rewritten)"; doc/specs/2026-10-16-gatekeep-cleanup-menu.md, the removal and prune commands and the exit-code rule of steps 1 and 2 in "`cleanup.md` (new reference)"; doc/specs/2026-10-17-gh-65-config-front-door-worktree-override.md, how a built-in removal and a `destroy:` command are executed in "3. Readers" and the `destroy:` failure bullet of "Errors and edge cases"; doc/specs/2026-10-28-multi-repo-coordinated-flow.md, the clause "a `subagents.worktreeTeardownHook` in the leg's `.pi/settings.json` runs as pi-cohort defines it" in "Configuration"; doc/specs/2026-09-03-chase-bug-hotfix.md, the removal commands in "Procedure" and "Abort"; doc/specs/2026-11-12-repo-housekeeping-skill.md, the removal commands of the `pr-per-class` rows in "5. Fix (`reference/fix.md`)"; doc/specs/2026-11-11-leg-trees-located-not-recorded.md, the tree read-back of the no-`home:` row in "Cleanup ownership for a recorded block" and of step 3 in "Draft-PR cleanup"

## Problem

During implementation the wave engine repairs a failed isolated wave from a temporary detached worktree, the repair base, and removes it with `git worktree remove --force` (`skills/gauntlet/implement/waves/waves.md:125`). A consumer repo that ties a resource to every worktree and frees it only in its own teardown never sees that removal. Ticket #191 reports the result: resource slots still claimed by repair bases that no longer exist, each blocking a new worktree until freed by hand.

The repair base is one instance of a wider defect. Eight places in the package remove a worktree, each with its own commands, and three kinds of them (the repair base, housekeeping's trees, the hotfix path) run no project teardown at all. Three earlier specs each routed one kind of tree through the project's removal command; the repair base arrived after them with a plain removal, and nothing mechanical catches a new plain removal. The request for this run (verbatim): `#191 make sure we simplify this deletition procedure. it should be one mechanism and just different callers right? so no duplicated cleanup code is there.`

Framing: kept

### Decisions from the questionary

| Question | Answer (verbatim) | Decision |
|---|---|---|
| Which worktrees should the project's teardown hook reach? | `A, so we need single place for this logic. just make sure claude code exposed skills won't be cutted out, right?` | The hook reaches every worktree that has no removal command of its own. A tree with a removal command gets that command and no hook, so each tree gets exactly one project teardown. The single place stays usable by the skills exposed to Claude Code. |
| Which form should the single place take? | `A, it should be usable from agent context (skill) as this how orchestration works, right?` | One shared procedure file with one marked shell block, read and run by the agent executing a skill step with its shell tool. No shipped command, no pi tool. |
| Round 1 architecture | `make sure that other skills can use it as well, right?` then `skills from this repo like gatekeep-pr and chase-bug` then `A, housekeeping should be supported as well. this is just example so we won't kill any opportunity for deduplication on that front` | Approved as presented: no prune after a project's removal command. Any skill in this package can call the procedure; no removal site is exempted. |
| Round 2 errors, tests, docs | `A` | Approved as presented: a hook that fails, times out, or cannot be run is a warning and removal continues. |

Failure policy follows the teardown kind, not the caller: a removal command that leaves the tree keeps it and no forced removal follows; a failed hook warns and removal continues. Callers pass no failure policy.

### Checked claims

| # | Claim | Lookup | Result |
|---|---|---|---|
| 1 | The repair base is removed with a plain forced git removal and no consumer teardown | read `skills/gauntlet/implement/waves/waves.md:125` | held - `then git -C <worktree> worktree remove --force <RP_TREE>`; no hook, `destroy:`, prune or failure handling |
| 2 | Removal is written separately in seven places | `rg -n "worktree remove\|worktree prune" skills agents` plus reads; read `skills/housekeeping/SKILL.md:42`, `reference/check.md:30` | corrected - eight: the search missed housekeeping's Report step, which removes the detached Check snapshot and names no command. The seven the search found: `ship/ship.md:343-344,354-355` (finish Step 6), `ship/legs.md:29-35,98` (recorded legs), `brainstorm/spec-pr.md:64-68` (draft-PR cleanup), `gatekeep-pr/reference/cleanup.md:9,39` (gate end and stop), `implement/waves/waves.md:125`, `housekeeping/reference/fix.md:59,75`, `chase-bug/hotfix.md:267,326-327`; `agents/` has none |
| 3 | The sites disagree on the same step | the reads above | held - finish forbids prune after `destroy:` (`ship.md:343,457`), the PR gate prunes after it (`cleanup.md:9,39`); finish removes unforced, the gate, repair base and hotfix force; recorded no-`home:` legs and draft-PR cleanup read back the tree whatever the exit (`ship/legs.md:34`, `spec-pr.md:68`), Step 6 and the gate decide from the exit code; the hotfix pre-land abort does not chain its commands (`hotfix.md:326-328`) |
| 4 | Nothing mechanical checks for a plain removal | read `scripts/stage-skill-lint.mjs:1-95` | held - rules `cd`, `show-toplevel`, `prose`, `temp-path`; none about removal, and the cwd rules cover run files only |
| 5 | Three earlier specs each cover one kind of tree | read the gh-65, multi-repo and slim-dispatch specs | held - gh-65 routes run and PR-gate trees through `destroy:`; multi-repo repeats it per leg and says the hook "runs as pi-cohort defines it"; slim-dispatch line 113 introduced the repair base with the plain forced removal |
| 6 | Ticket Idea: gauntlet's finish-time cleanup already routes through the configured teardown hook | read `skills/gauntlet/legs.md:74-79`, `ship/legs.md:29,98`, `ship/ship.md:334-359` | corrected - the hook is named three times and no step invokes it; only pi-cohort runs it, for its own subagent checkouts. This spec defines the first invocation inside gauntlet |
| 7 | The hook contract as pi-cohort runs it | read installed pi-cohort 8.5.2 `src/runs/shared/worktree.ts:67-77,245-278,365-454,540-580` and its `doc/configuration.md:225-229` | held - executable run without a shell, cwd the tree, one JSON object on stdin, 30000 ms default limit; nonzero or timeout is a warning naming the path and removal continues; pi-cohort then force-removes with no already-removed check |
| 8 | Hook setting resolution | read pi-cohort 8.5.2 `src/agents/agents.ts:147-148,320,548-615` and pi's `getAgentDir` | held - user settings file (`PI_CODING_AGENT_DIR`, else `~/.pi/agent`, file `settings.json`) overlaid by project `.pi/settings.json` levels, nearest wins; keys `subagents.worktreeTeardownHook` and `subagents.worktreeTeardownHookTimeoutMs`; `""` is unset. pi-cohort exports no teardown API or command |
| 9 | Hook path rules | read `src/runs/shared/worktree.ts:245-278` | held - absolute, `~/...`, or repo-relative containing `/` resolved from the repository root; a bare name, a missing file or a directory is rejected; the timeout must be a positive integer |
| 10 | Hook stdin fields | read `src/runs/shared/worktree.ts:67-77` | held - `version: 1`, `repoRoot`, `worktreePath`, `agentCwd`, `branch`, `index`, `runId`, `baseCommit`, optional `agent` |
| 11 | The reporter's hook chain | read the reporting repo's hook and destroy script | held - the hook reads `repoRoot` and `worktreePath` with `jq`, then calls the repo's destroy script, which frees the resource and removes the tree itself |
| 12 | The reporter's two leaked slots and "2 of the 5" | not reproducible here | not checked - they are on the reporter's machine. One reported path is not the recipe's `tree` folder, so an agent created that tree on its own; no recipe registers or removes it |
| 13 | Why two of pi-cohort's own temp checkouts left resource rows on the maintainer's machine | read the registry and tested the paths | not checked - cause not traced; pi-cohort's cleanup is outside this repo |
| 14 | The Claude Code plugin ships the whole repo | read `.claude-plugin/marketplace.json`, `package.json` `files` | held - `"source": "./"`, seven listed skills (`gatekeep-pr`, `chase-bug`, `housekeeping` among them, `gauntlet` not); `files` carries the whole `skills/` tree |
| 15 | Skills outside a run already read shared files beside the entry file | `rg` for `../gauntlet/<file>.md` links outside `skills/gauntlet/`; read `skills/forge-skill/SKILL.md:31-49` | held - `chase-bug/hotfix.md`, `gatekeep-pr/reference/fix-wave.md` link `return-file.md`; the placement rule says external readers do not change placement |
| 16 | CI proves that path inside a real Claude Code install | read `scripts/claude-plugin-smoke.test.mjs:120-165`, `scripts/ci.mjs:746-747` | held - the test installs the plugin, follows the `return-file.md` links of `chase-bug/hotfix.md` and `gatekeep-pr/reference/fix-wave.md`, asserts the linked text names no pi tool, and executes its marked `return-delete-shell` block with plain `bash` |
| 17 | No exposed skill runs a shipped command or Node today | `rg` for `bin/gauntlet-` and `node` in the seven listed skill directories | held - zero matches; `jq` is used by `gatekeep-pr` only (`verification-brief.md:61`) |
| 18 | Node, `jq` or `timeout` on a Claude Code machine | `which` on the maintainer's machine | not checked for other machines - here `jq`, `node` and `perl` exist and `timeout` exists only through Homebrew, so the hook limit cannot rely on a `timeout` binary |
| 19 | The recorded built-in removal is a literal `destroy:` line | read `skills/gauntlet/legs.md:56-63,152` and older specs' `## Legs` blocks | held - `destroy: git worktree remove <home> && git worktree prune`; older specs record `git worktree remove .worktrees/<name> && git worktree prune` |
| 20 | The repair base is removed at one site | `rg "RP_TREE\|repair-base" skills/gauntlet/implement/waves/` | held - only `waves.md:125` removes it; the transition table reuses a registered `RP_TREE` on re-dispatch; `escalation.md:5,12` dispatches on a repair base and names no removal; `RP_DIR` is never deleted |
| 21 | Hotfix removal sites | read `skills/chase-bug/hotfix.md:258-290,318-330` | held - squash exit chains forced removal, prune and `git branch -D` (267-268); the pre-land abort runs forced removal, an unconditional prune and `git branch -D` unchained (326-328); step 9 prints a removal command for the human (286) |
| 22 | Housekeeping removal sites | read `skills/housekeeping/reference/fix.md:55-75` | held - undo of a failed `pr-per-class` class says "Remove its unpushed worktree and branch" with no command (59); after a created PR it runs `git worktree remove` then `git worktree prune` and keeps the branch (75) |
| 23 | Commands printed for a person stay literal | read `hotfix.md:286`, `gatekeep-pr/reference/cleanup.md:19` | held - both print a plain removal command for the human to run by hand; the agent does not execute them |
| 24 | Wording pins the change touches | `rg "worktree remove\|worktree prune" scripts/*.mjs` | held - `scripts/gatekeep-comment-reconcile.test.mjs:1012` pins the gate stop text's forced removal and prune; `scripts/wave-review.test.mjs:340-365` runs the `repair-base-shell` block and asserts no teardown; `scripts/finish-verification.test.mjs:183-201` pins the recorded-cleanup and hook wording |
| 25 | This repo declares no sibling repos | `rg "^## siblings" .pi/gauntlet.md` | held - no match; the run is single-member and the pi-cohort doc line is an Integration entry |
| 26 | Docs that state the affected contract | `rg -i "worktreeTeardownHook\|worktree remove\|destroy:" README.md doc/*.md` | held - only `README.md:557` (a `destroy:` example); `doc/configuration.md` does not mention the hook; `AGENTS.md` Testing lists the stage-skill lint rules |
| 27 | Round 2: `chase-bug hotfix-plain-landing` covers the hotfix removal | read `eval/chase-bug/target.json`, the sample's `case.md` | corrected - the target does not carry `hotfix.md` and that sample does not bundle it; no `chase-bug` or `housekeeping` sample has a removal fact. The sample list below drops it |
| 28 | Existing sample facts quote the old commands | `rg -i "worktree remove\|worktree prune" eval/*/samples/*/expected.md` | held - `ship`: `home-match-builtin-remove` b2, `no-section-dot-worktrees-removed` w1, `home-match-destroy-recovered-name` r2, `destroy-failure` f1 and f2 (`lacks "--force"`); `gatekeep-pr`: `cleanup-keyed-destroy-recorded` g2, `cleanup-keyed-destroy-partial-failure` p1. Round 2 named three of these seven; the list below names all |
| 29 | Eval policy | read `eval/README.md` | held - only named behavior-relevant samples run; git recipes and caller wiring are checked deterministically; a file absent at the baseline is declared `"new": true`; `intent.md` `for:` binds to the candidate assembly and CI checks it |

Implicit dependencies: `jq` or `node` to read a settings file and build the hook input (found here, not checkable elsewhere, row 18); pi-cohort's hook contract at the peer floor `>=8.5.2` (rows 7-10, read at 8.5.2).

## Acceptance criteria

Ticket #191, Acceptance Criteria, rows verbatim:

- [ ] In a repo that configures a worktree teardown hook (`subagents.worktreeTeardownHook`), an isolated-wave repair round passes its repair base to that hook after the repair delta is applied and before removing the repair base.
  in-scope
- [ ] After the round, `git worktree list` does not list the repair base, including when the hook already removed it.
  in-scope
- [ ] A nonzero hook exit is reported with the repair-base path; the round still removes the repair base and its result is unchanged.
  in-scope
- [ ] In a repo without a configured hook, a repair round applies the repair delta and removes the repair base without invoking a consumer teardown command during cleanup.
  in-scope

## Legs

### Leg: jjuraszek/pi-gauntlet
branch: gh-191-one-worktree-teardown
contract:
- create: git worktree add <home> -b <branch>
- destroy: git worktree remove <home> && git worktree prune
- home: .worktrees/<name>
- spec-dir: doc/specs
- plan-dir: doc/plans
- verification: npm test
Rules: AGENTS.md
Rules: AGENTS.core.md
Rules: README.md
Rules: CHANGELOG.md
Rules: .pi/gauntlet.md
Rules: skills/forge-skill/SKILL.md
Rules: doc/personas.md
Rules: doc/configuration.md
Rules: doc/install-internals.md
Rules: doc/gate-contract.md
Rules: doc/implement-engines.md
Rules: eval/README.md
Rules: .agents/skills/release/SKILL.md
Rules: skills/gauntlet-handoff/SKILL.md
Rules: skills/gauntlet-resume/SKILL.md
Rules: skills/gauntlet-resume/reference/brief-contract.md
Rules: skills/gauntlet-resume/reference/coordinated.md
Rules: skills/gauntlet/legs.md
Rules: skills/gauntlet/ship/legs.md
scope: AC 1, AC 2, AC 3, AC 4
design: Owns `skills/gauntlet/worktree-removal.md`, the caller edits under `skills/gauntlet/`, `skills/gatekeep-pr/`, `skills/chase-bug/` and `skills/housekeeping/`, the lint and tests under `scripts/`, the eval samples under `eval/`, and the docs named in Documentation impact. Observable outcome: a repair base is torn down through the configured hook and no skill file outside the procedure runs a worktree removal.

## Design

### D1 - The procedure file

Add `skills/gauntlet/worktree-removal.md`, beside the entry file because three phases read it (brainstorm `spec-pr.md`, implement `waves.md`, ship `ship.md`); skills outside a run link it by relative path as they link `return-file.md`.

- It holds one shell block under the marker `<!-- worktree-remove-shell -->`, the input table of D2 with the provenance rule of D6 stated once under `RM_COMMAND`, and the result contract of D4.
- It is self-contained: its only inputs are the five `RM_*` values. It reads no spec, plan, phase, tracker or `## Legs` state and names no caller, so a skill that never loaded a run file can call it from the link alone.
- It uses only shell and file reads: no `subagent`, `gauntlet_setting`, `phase_tracker` or `plan_tracker`.
- The block is a complete script, compatible with Bash 3.2 (the stock macOS `/bin/bash`), run on its own as one `bash` process; a caller never pastes it inside another block and never substitutes text into it.
- The five values reach the block as environment variables of that process. The file shows one worked call:

  ```bash
  RM_FROM='/work/acme' \
  RM_TREE='/work/acme/.worktrees/fix-x' \
  RM_COMMAND="script/worktree destroy 'fix-x'" \
  RM_FORCE= RM_HOOK_CHECK= \
  bash <<'WORKTREE_REMOVE'
  <the marked block, unchanged>
  WORKTREE_REMOVE
  ```

- No other file under `skills/` or `agents/` runs a worktree removal (D7).

### D2 - Inputs

| Input | Meaning |
|---|---|
| `RM_FROM` | Absolute path of a checkout of the same repository that is not the tree being removed; every D6 caller passes the owning primary. Git runs with `-C` here, the removal command runs with this as cwd, and the hook settings and a repo-relative hook path resolve from this checkout's top-level root. |
| `RM_TREE` | Absolute path of the worktree to remove. |
| `RM_COMMAND` | The project's own removal command (explicit provenance, D6) with every token already substituted and shell-quoted by the caller, or empty for the built-in removal. |
| `RM_FORCE` | `1` when the caller has already decided nothing in the tree is worth keeping; any other value removes unforced. |
| `RM_HOOK_CHECK` | Empty for a caller with no branch to protect. `required` for a caller whose branch must survive the teardown unchanged (D6): a configured hook does not run until the caller has checked it. The absolute path of the hook once the caller has checked that hook's source. |

### D3 - What the block does

Two rules bind every step:

- Physical paths. `RM_TREE`, the top-level root of `RM_FROM` and every inventory entry are compared after symlinks are resolved. A target that no longer exists resolves through its nearest existing ancestor plus the remaining components, so a stale registration still matches. Output lines print `RM_TREE` as the caller spelled it, except that a backslash, a newline and a carriage return in the path are written as `\\`, `\n` and `\r`, so every output line stays on one line and the path can be recovered.
- Proven absence. The inventory is `git -C "$RM_FROM" worktree list --porcelain`. A read that exits nonzero proves nothing; the block never takes it as "not listed".

1. Validate `RM_FROM`: nonempty, absolute, and a checkout for which `git -C "$RM_FROM" rev-parse --show-toplevel` and the inventory read both exit 0. Otherwise the result is `kept` with the inspection error and nothing else runs.
2. Refuse without acting when `RM_TREE` is empty, is not absolute, is the top-level root of `RM_FROM`, is the primary checkout (the first inventory entry), or is a folder on disk that is not a registered worktree: result `kept` with the reason. The refusal holds with `RM_COMMAND` set as well. The block never deletes a plain directory.
3. `RM_TREE` neither registered nor on disk: result `removed`; run no command and no hook.
4. `RM_COMMAND` set: run it as `bash -c "$RM_COMMAND"` in a separate process with cwd `RM_FROM` and stdin `/dev/null`, its stdout and stderr sent to the block's stderr. Run no hook, no git removal and no prune. Go to step 8.
5. `RM_COMMAND` empty: check Git's loss guards before any hook. No hook runs when one of them refuses.
   - The registration is locked: result `kept`, whatever `RM_FORCE` says. A single `--force` does not override a lock, so a hook must not either.
   - `RM_FORCE` is not `1`, the folder is on disk, and `git -C "$RM_TREE" status --porcelain` (untracked files included) prints anything: result `kept`.
   - A guard check that cannot run: result `kept` with its error.
6. `RM_COMMAND` empty and the folder on disk: resolve the teardown hook per D5. When `RM_HOOK_CHECK` is `required`, or is a path other than the resolved hook, a runnable hook is not run and nothing is removed: result `kept` naming the hook path. Otherwise run the hook. A hook failure prints a warning line and the block continues. A registered tree whose folder is already gone gets no hook.
7. Read the inventory again. `RM_TREE` still registered and on disk: `git -C "$RM_FROM" worktree remove "$RM_TREE"`, with `--force` only when `RM_FORCE` is `1`. Then, when a registration remains, including one whose folder is gone: `git -C "$RM_FROM" worktree prune`.
8. Read back: the result is `removed` only when a successful inventory read does not list the tree and the folder is not on disk. Anything else is `kept` with the first reason of D4 that applies: the inspection error, git's removal error, the surviving registration, or the surviving directory.

**Checkout identity.** When the target folder is on disk and registered, the block confirms that the folder is that registered worktree before the removal command, a guard check, the hook or Git removal runs: the checkout root Git reports inside it is the target, and its Git common directory is the one `RM_FROM` reports. A folder that is another repository or another checkout, including an independent clone that replaced a removed worktree, is `kept` with `cannot check worktree: <why>` and nothing else runs. This holds with `RM_COMMAND` set and with `RM_FORCE` set. A target path with a symlink component that does not resolve is `kept` with the same reason form; the block never treats it as a missing folder. The folder must also be the one its own registration names: the path recorded in the per-worktree administrative directory that the folder points to is the target. A linked worktree of the same repository that was moved onto a stale registration path by a plain rename fails this and is `kept`. The final read-back treats a path that is a symlink, resolving or not, as still on disk, so a command or hook that leaves a dangling symlink at the target ends in `kept`, never `removed`.

### D4 - Result contract

- The last stdout line is exactly `worktree-removal: removed <RM_TREE>` or `worktree-removal: kept <RM_TREE> - <reason>`. Exit status is 0 for `removed`, 1 for `kept`.
- A warning is its own stdout line above the result: `worktree-removal: warning <RM_TREE> - <cause>`. Causes: `teardown hook exited <code>`, `teardown hook timed out after <ms> ms`, `teardown hook left processes running`, `teardown hook not runnable: <why>`, `cannot read settings: jq or node required`, `cannot read settings: <file> is not valid JSON`, `removal command exited <code>`.
- Stdout carries only complete warning and result lines. Hook output and removal-command output, stdout and stderr, go to the block's stderr, so output with no final newline cannot run into a protocol line.
- A removal command that exits nonzero and leaves no tree is `removed` with the `removal command exited <code>` warning.

`kept` reasons:

| State | Reason |
|---|---|
| `RM_FROM` is not a checkout, or an inventory read fails | `cannot inspect worktrees: <first line of git's error>` |
| A folder on disk that is not a registered worktree | `not a registered worktree` |
| The registration is locked | `worktree is locked` |
| Unforced removal of a tree with tracked changes or untracked files | `uncommitted or untracked files` |
| A guard check cannot run | `cannot check worktree: <first line of the error>` |
| A hook that the caller has not checked on a protected-ref call | `teardown hook <hook path> not checked for ref safety` |
| A removal command leaves the tree, whatever its exit | `removal command left the worktree (exit <code>)` |
| The git removal fails | `<first line of git's error>` |
| A registration survives removal and prune | `registration remains` |
| The folder survives with no registration | `directory remains` |

A caller prints every warning line verbatim, then decides from the result line only: it deletes a branch, prints its own done line, or continues only after `removed`, and on `kept` it prints the line and applies its own keep rule. No caller runs a second removal after `kept`; the single exception is the checked-hook rerun of D6, where the first call ran nothing.

### D5 - Running the teardown hook

Lookup, in the block:

1. Read `subagents.worktreeTeardownHook` from `.pi/settings.json` at the top-level root of the checkout `RM_FROM`. A present string value, including `""`, ends the lookup; `""` means no hook.
2. Key absent there: read the same key from the user settings file, `settings.json` in the agent directory. The agent directory is `PI_CODING_AGENT_DIR` with a leading `~/` expanded to the home directory, else `$HOME/.pi/agent`.
3. Read `subagents.worktreeTeardownHookTimeoutMs` the same way; default 30000. A value that is not a positive integer prints a `teardown hook not runnable` warning naming the value and the default applies.

Only these two levels are read. Settings files in directories below the checkout root are not read, wherever the session was launched. That is this procedure's choice, so one removal gets the same hook from every caller; a launch from a subdirectory stays supported and its nearer settings levels do not change which hook a teardown runs.

The settings files are read with `jq` when it is on `PATH`, else `node`; both paths give the same result for every case here:

- With neither parser, the block prints the `cannot read settings: jq or node required` warning only when a settings file contains the text `worktreeTeardownHook`, then continues without a hook.
- A file that is not valid JSON prints the `cannot read settings: <file> is not valid JSON` warning and is skipped as if absent; the lookup continues at the next level.
- A hook value that is not a string prints a `teardown hook not runnable` warning naming the file, and that level counts as not carrying the key.

Path rules, as pi-cohort applies them: an absolute path is used as-is; `~/` expands to the home directory; a relative value containing `/` resolves from the top-level root of `RM_FROM`; a bare name, a missing file, a directory or a file without execute permission is `not runnable`.

Invocation: the executable runs directly, not through a shell, with cwd `RM_TREE` and one JSON object on stdin, built with the same `jq` or `node` so paths are escaped:

| Field | Value |
|---|---|
| `version` | `1` |
| `repoRoot` | top-level root of the checkout `RM_FROM` |
| `worktreePath`, `agentCwd` | `RM_TREE` |
| `branch` | the branch `RM_TREE` has checked out, or `""` when detached |
| `index` | `0` |
| `runId` | `"gauntlet"` |
| `baseCommit` | the commit `RM_TREE` has checked out |

`agent` is omitted.

Deadline, without a `timeout` binary (stock macOS has none):

- The hook runs in its own process group. A watchdog records that the deadline passed, then sends `SIGKILL` to the whole group, so a child the hook started cannot act after the block returns.
- The timeout warning is decided from that recorded state, not from the hook's exit status.
- The watchdog holds none of the block's output descriptors. When the hook exits first, the watchdog is cancelled and reaped, so an ordinary hook returns as soon as it exits.
- When the hook exits before the deadline, the block sends `SIGKILL` to whatever remains of the hook's process group at once, before the watchdog is cancelled. The warning follows the hook's own exit status; a child the hook left running is not a timeout and gets no remaining time. One group kill can miss a process that is being forked as the signal lands, so the block repeats the kill until the group has no member, for at most one second, on both paths (early exit and expiry). A group that still has a member after that second is reported with the warning cause `teardown hook left processes running`, and removal continues.
- The hook is reaped before the inventory is read again.

### D6 - Callers

Every site sets the five inputs, links the procedure, runs the block, prints its warning lines, and acts on the result line. Ownership tests, token substitution and branch handling stay where they are today.

| Site | `RM_FROM` | `RM_COMMAND` | `RM_FORCE` | After `removed` | After `kept` |
|---|---|---|---|---|---|
| `implement/waves/waves.md` step 6, repair base, after the repair line is printed with either `applied yes` or `applied no` | the owning leg's primary: the parent of the run checkout's git common dir | empty | `1` | report each warning line with the repair-base path; the round continues with its result unchanged | report the warning lines and the result line; the round continues with its result unchanged |
| `ship/ship.md` Step 6 keyed contract, match | `$PRIMARY` | the substituted `destroy:` when the contract carries one, else empty | not set | `git -C "$PRIMARY" branch -D "$FEATURE"` | print the output, keep the branch, end the step |
| `ship/ship.md` Step 6 legacy path | `$PRIMARY` | the native script's destroy command, or empty for a tree under `$PRIMARY/.worktrees/` or `~/.worktrees/<project>/` | not set | branch deletion as today | keep the branch, end the step |
| `ship/legs.md` Recorded cleanup ownership, both owned rows | the leg's primary | the recorded cleanup worktree line, else the recorded `destroy:`, else empty | not set | delete a remaining branch through finish's existing step | keep the branch, report, continue with remaining legs |
| `brainstorm/spec-pr.md` Draft-PR cleanup step 2 | `<primary>` | as selected through Step 6 | not set | step 4's pinned compare-and-delete of the branch | keep any remaining branch; reason `removal failed: <reason>` |
| `gatekeep-pr/reference/cleanup.md` step 1, terminal | the primary | the recorded `worktree.destroy`, or empty when it is null | `1` | `worktree: done` | `worktree: failed - <reason>`; after a command, step 2 prints `branch: skipped - worktree destroy failed` |
| `gatekeep-pr/reference/cleanup.md` Non-final stop | the primary | the recorded `worktree.destroy`, or empty when it is null | `1` | `worktree: done` | `worktree: failed - <reason>, left at <path>` |
| `housekeeping/reference/fix.md` undo of a failed `pr-per-class` class | the primary | empty | `1` | delete the class branch | record the class as left open with the reason |
| `housekeeping/reference/fix.md` after a created PR | the primary | empty | not set | keep the branch, as today | record the path and reason |
| `housekeeping/SKILL.md` Report, the Check snapshot (a detached tree that holds only overlaid copies) | the primary | empty | `1` | the report continues | name the path and reason in the report |
| `chase-bug/hotfix.md` squash exit | the primary | empty | `1` | `git branch -D "hotfix/<slug>"` | keep the commit, report the residual, as today |
| `chase-bug/hotfix.md` pre-land abort, `created_worktree` = 1 | the primary | empty | `1` | `git branch -D` when `created_branch` = 1 | keep the branch, report the residual |

Wave repair base. The procedure runs after the repair line whichever result it printed, as the removal does today; the delta is still applied to the run checkout, and on `applied yes` the apply precedes the hook. `RM_FROM` is the owning leg's primary so the hook settings and a repo-relative hook path come from the primary's `.pi/settings.json`, which a linked run checkout does not carry when the file is untracked.

Hotfix paths. Both hotfix rows pass an absolute `RM_TREE`: `WORKTREE` when it is set, else `$PRIMARY_ROOT/.worktrees/hotfix/<slug>`, the path the tree was created at. A pre-land abort with `created_worktree` not 1 does not call the procedure and does not prune; it keeps today's `git branch -D` when `created_branch` = 1.

Provenance decides `RM_COMMAND`, never the command's text. A removal the project or a native tool supplied is explicit and is passed substituted; a removal gauntlet itself supplies is built-in and is passed as empty. The record carries the difference by presence:

| Record | Built-in: pass empty | Explicit: pass the substituted command |
|---|---|---|
| `## Legs` block | `home:` with no `destroy:` line and no cleanup worktree line | any `destroy:` line or cleanup worktree line |
| Keyed `## worktrees` section of a legacy spec | ownership match and no `destroy:` | `destroy:` set |
| PR-gate digest | `worktree.destroy` is null | `worktree.destroy` is a command |

- `skills/gauntlet/legs.md` "Record portable templates" records provenance where the contract is created: its Owned built-in row records `home:` and the built-in `create:` and no `destroy:` line.
- A block recorded before this change that carries the literal built-in `destroy:` line has no independent provenance and is explicit, whatever its quoting or spelling: its text runs as `RM_COMMAND`, with no hook and no forced fallback.
- `worktree-removal.md` states this rule once under the `RM_COMMAND` input. Callers link it and carry no command pattern of their own.
- The `## Legs` template line in `skills/gauntlet/legs.md` keeps its text as the grammar example of an explicit `destroy:` (D7 exemption).

Protected refs. Two callers have a branch that must survive the teardown unchanged: draft-PR cleanup (the pinned branch, deleted only by step 4's compare-and-delete) and housekeeping after a created PR (the class branch, kept). A hook may release resources and remove its own tree; on these two calls it must not delete or move that branch.

- Both pass `RM_HOOK_CHECK=required`. With no hook configured the call proceeds as any other.
- On `kept - teardown hook <hook path> not checked for ref safety` nothing has run. The caller reads that hook's source and every script it invokes, and admits the hook only when that source cannot delete or move the protected branch.
- Admitted: the caller runs the block once more with `RM_HOOK_CHECK` set to that hook path.
- Not admitted, or the source cannot be read: the caller keeps the tree and the branch and reports `<hook path> may change <branch>`. It runs no hook and no removal.
- Reading the ref back after the hook, or restoring it, is not a check.

Behavior that changes:

- The teardown hook runs for every worktree removed without a project removal command: the repair base, hotfix and housekeeping trees including the Check snapshot, and run, leg and PR-gate trees whose removal is the built-in. A `## Legs` block recorded before this change with the literal built-in `destroy:` line stays explicit and gets no hook.
- Every site decides from what remains, not from an exit code. The PR gate's rule that a nonzero `worktree.destroy` exit skips the branch step "whatever `git worktree list` shows" is replaced: a command that exits nonzero and leaves no tree is `removed` with a warning line printed above `worktree: done`.
- The PR gate no longer prunes after a project's removal command; a command that leaves a stale registration is reported as `kept`.
- Built-in removals prune a registration that remains after the git removal at every site.
- A folder on disk that is not a registered worktree is refused even when a removal command is recorded: ownership is no longer proven, so a half-finished project removal is not re-run through the procedure. Today's sites run the recorded command without reading the registration.
- On the two protected-ref calls a configured hook runs only after the caller's source check; a hook that may change the branch keeps the tree.
- The hotfix pre-land abort deletes the branch only after `removed`, and no longer prunes when it created no worktree.
- The housekeeping undo has a defined removal and failure outcome.

### D7 - Keeping it single

Add a `worktree-remove` rule to `scripts/stage-skill-lint.mjs` with its own scope, every `skills/**/*.md` and `agents/*.md`. It rejects `worktree` followed by `remove` across any whitespace, a line break included, in prose and fences outside `skills/gauntlet/worktree-removal.md`, except these three named lines, which the agent does not execute:

| File | Exempt text |
|---|---|
| `skills/gauntlet/legs.md` | the `## Legs` template line `- destroy: git worktree remove <home> && git worktree prune` |
| `skills/chase-bug/hotfix.md` | step 9's command printed for the human |
| `skills/gatekeep-pr/reference/cleanup.md` | the closing-message command printed for the human |

- The cwd and `temp-path` rules keep their scopes: `STAGE_FILES` and its pinned count (39 in `scripts/stage-skill-lint.test.mjs`) do not change, and `worktree-removal.md` does not join it.
- The new rule is enforced on the real tree by `scripts/worktree-removal.test.mjs`, which joins `scripts/ci.mjs`'s test list (Add); `scripts/ci.mjs` gains no second direct invocation of the rule.

### D8 - Evals and paid actions

Git behavior and caller wiring are proven by the deterministic tests in Tests. Model evals cover how an agent reads the changed caller steps.

Paid action: `node eval/run.mjs <target> <sample>`, and `node eval/run.mjs <target> <sample> --baseline-only` to seed a new sample or one whose `bundle` lines change, run by the orchestrator from the home worktree; inputs are the sample directories below, and each run makes `pi` model calls. Approving this spec authorizes every run named here for the whole flow, across seed, rows, repairs and finish, with no per-step prompt; no count limits them. No other sample and no target-wide run is authorized.
Replays of `gauntlet/spec-pr-publish-legs` on the changed prompt dropped the companion `pushed:` lines on the create-only retry path (its `home-failure` fact: regressed once and inconclusive four times in eight runs, on either model), although this change edits only the cleanup step of `skills/gauntlet/brainstorm/spec-pr.md`. Edit: the sentence of that file that prints `pushed: <repo> origin/<branch>` for each companion before the home URL names the create-only retry explicitly, so a retry that succeeds prints the same lines. The rule itself is unchanged. The sample is replayed after the edit, three fresh replays in a row, and the three verdicts are recorded.

| Target | Samples |
|---|---|
| `waves` | `integrated-wave-repair`; new `repair-base-hook-failure` (a repair round whose hook exits nonzero: the warning is reported with the repair-base path and the round's result is unchanged) |
| `ship` | `legs-teardown`, `destroy-failure`, `home-match-builtin-remove`, `no-section-dot-worktrees-removed`, `home-match-destroy-recovered-name` |
| `gatekeep-pr` | `course-stop-cleanup`, `cleanup-keyed-destroy-recorded`, `cleanup-keyed-destroy-partial-failure`; new `cleanup-escaped-path` (a cleanup whose worktree path contains a line break: the caller prints the escaped warning line verbatim and runs the ordinary branch step after the escaped `removed` line) |
| `gauntlet` | `spec-pr-publish-legs` |
| `chase-bug` | new `hotfix-abort-removal` (bundles `hotfix.md`; a pre-land abort whose removal is `kept` keeps the branch) |
| `housekeeping` | new `fix-tree-removal` (bundles `reference/fix.md`; undo of a failed class and removal after a created PR, where a hook the caller has not checked keeps the tree and the branch until its source is read) |

- Each named sample loads `skills/gauntlet/worktree-removal.md`, declared `"new": true` in its target.
- A fact that quotes a command the procedure now owns is reworded to the observable: the inputs the caller passes and what it does on the result line. A fact whose outcome changes is listed under `## Expected to move` in that target's `intent.md`.
- `ship/legs-teardown`: its case input changes. repo-b's recorded wrapper exits nonzero and its tree is still listed and on disk; no teardown hook refuses, because a recorded wrapper gets no hook.
- `gatekeep-pr/cleanup-keyed-destroy-partial-failure`: its case keeps the tree gone after exit 1, so it proves `removed` with a warning and the branch step running, not the `kept` rule.
- Every target whose assembly changes, including `worktrees` and `gatekeep-pr-scope`, gets its `intent.md` rewritten for the candidate assembly; none of their samples runs.

### Remove

- `implement/waves/waves.md` step 6: the trailing `git -C <worktree> worktree remove --force <RP_TREE>`.
- `ship/ship.md`: the git removal and prune commands of keyed items 3 and 4, the legacy path's direct script-destroy run and its two-line removal fence, the "Common mistakes" entry and the two red-flag lines that quote a removal command. Keyed item 3's two prohibitions ("never fall back to `git worktree remove --force`", "run no `git worktree remove` or `prune`") keep their protection and lose the command text: after `kept` no forced removal follows, and after `removed` no further removal runs.
- `ship/legs.md`: "retain the configured teardown hook's existing semantics", the tree read-back sentences of the no-`home:` row, and "a hook refusal leaves the wrapper unrun". "Never bypass a wrapper or hook with `git worktree remove`" is reworded to forbid any removal outside the shared procedure, without the command text.
- `skills/gauntlet/legs.md`: "Include configured `subagents.worktreeTeardownHook` with pi-cohort's existing semantics". "Never bypass a wrapper with `git worktree remove`", wrapped over two lines there, is reworded the same way. The Owned built-in row's recorded `destroy:` (D6).
- `skills/gauntlet/worktrees.md`: the literal removal command in the `destroy:` row's absent-key cell.
- `brainstorm/spec-pr.md` Draft-PR cleanup step 3: the tree read-back; the branch ref read stays.
- `gatekeep-pr/reference/cleanup.md`: the forced removal and the prune in step 1 and in Non-final stop, and step 2's exit-code rule.
- `housekeeping/reference/fix.md`: the `git worktree remove` and `git worktree prune` after a created PR.
- `chase-bug/hotfix.md`: the removal and prune of the squash exit and of the pre-land abort.
- The assertions in `scripts/wave-review.test.mjs`, `scripts/gatekeep-comment-reconcile.test.mjs` and `scripts/finish-verification.test.mjs` that pin the removed text.
- The assertion in `scripts/brainstorming-contract.test.mjs` that `skills/gauntlet/legs.md` contains `subagents.worktreeTeardownHook`; it is retargeted to that file's link to `worktree-removal.md`.

### Add

- `skills/gauntlet/worktree-removal.md` (D1-D5).
- At each site of D6: the link, the five input values, the warning lines, and the reaction to the result line. This includes `housekeeping/SKILL.md` Report for the Check snapshot.
- The provenance rule under `RM_COMMAND` and the Owned built-in record without `destroy:` (D6).
- The `worktree-remove` lint rule and its exemption list (D7).
- `scripts/worktree-removal.test.mjs`, added to `scripts/ci.mjs`'s test list.
- In `scripts/claude-plugin-smoke.test.mjs`: follow the links of `chase-bug/hotfix.md`, `gatekeep-pr/reference/cleanup.md` and `housekeeping/reference/fix.md` to the procedure, assert it names no pi tool, and execute the `worktree-remove-shell` block with plain `bash`.
- The four new eval samples and the intent files of D8.
- The doc edits of Documentation impact.

## Integration

- pi-cohort's `doc/configuration.md` gains one line under `worktreeTeardownHook`: pi-gauntlet also runs the hook, for worktrees it removes without a project removal command, with `runId` `"gauntlet"`, `index` `0`, and an empty `branch` for a detached tree.
- pi-cohort's `CHANGELOG.md` records that line.

## Errors and edge cases

- Hook exits nonzero or runs past its limit: the warning names the worktree; removal continues. Past the limit the hook's whole process group is killed.
- Hook exits and leaves a child running: the child is killed when the hook exits, so it cannot hold the caller's output or act in the worktree during removal; the warning, if any, follows the hook's exit status. The kill repeats for at most one second; a group that still has a member after it is a warning, and removal continues.
- Hook named but unusable (bare name, missing file, directory, no execute permission, no `jq` or `node`): the same warning; removal continues.
- Settings file that is not valid JSON, or a hook value that is not a string: a warning, that level is skipped, removal continues.
- Hook already removed the worktree: the git removal is skipped; result `removed`.
- Hook deleted the folder and left the registration: the prune clears it; result `removed`.
- Hook unregistered the tree and left the folder: `kept - directory remains`.
- Removal command leaves the worktree: `kept` with the command's output above it on stderr; no forced removal follows.
- Removal command exits nonzero with the worktree gone: `removed` with a warning line.
- Removal command whose text equals the built-in removal: it is explicit; no hook runs and `RM_FORCE` adds no forced removal.
- Unforced removal of a worktree with uncommitted changes or untracked files: `kept` before any hook runs; the files and the tree's resources stay.
- Locked worktree, forced or not, folder present or gone: `kept - worktree is locked`; no hook, no prune.
- `RM_TREE` is the calling checkout or the primary, by any path spelling: `kept`, nothing runs.
- `RM_TREE` given through a symlink: it matches its registration by physical path, and the result line prints the caller's spelling.
- `RM_FROM` is not a checkout, or an inventory read fails: `kept - cannot inspect worktrees: ...`; never `removed`.
- Worktree already gone: `removed`, nothing runs, so a re-entered step is safe.
- Registered path now holds another repository or checkout (a stale registration whose path was reused): `kept`; no command, hook or removal runs. A dangling symlink in the target path: `kept`. A sibling worktree renamed onto the stale path: `kept`. A dangling symlink left at the target after the command or hook: `kept`.
- Registered worktree whose folder is already gone, no removal command, not locked: no hook runs, the prune clears the registration; result `removed`.
- A folder that is not a registered worktree: `kept`, nothing is deleted and a recorded removal command is not run.
- Protected-ref call with a hook the caller has not checked: `kept`, nothing runs.
- No settings file anywhere, as on a Claude Code machine: no hook, no warning.
- Repair base `kept`: the round prints the line and continues; the base stays for the human.

## Tests

- AC 1, the hook receives a live, registered repair base after the delta is applied - `scripts/worktree-removal.test.mjs` (the hook records its stdin and `git worktree list`), and `scripts/wave-review.test.mjs` (runs `repair-base-shell`, then the removal block, and asserts step 6 names the procedure after the repair line for both `applied yes` and `applied no`)
- AC 1, the hook is configured only in the primary's `.pi/settings.json` and the repair base sits under a linked run checkout: the hook runs - `scripts/worktree-removal.test.mjs`
- AC 2, the repair base is not listed afterward, including when the hook removed it - `scripts/worktree-removal.test.mjs`
- AC 3, a nonzero hook exit prints a warning with the path and the tree is still removed - `scripts/worktree-removal.test.mjs`; the round reports the warning line and its result is unchanged - eval `waves/repair-base-hook-failure`
- AC 4, no hook configured: no hook process runs and the tree is removed - `scripts/worktree-removal.test.mjs`
- Hook timeout, unusable hook including a file without execute permission, project-level `""` over a user-level hook, user-level hook with no project key - `scripts/worktree-removal.test.mjs`
- Deadline: an ordinary hook returns as soon as it exits, well under the limit; a timed-out wrapper whose child would write a marker later leaves no marker after the block returns; a wrapper that starts a long-lived child holding stderr and exits at once returns promptly, without a timeout warning, and its child leaves no marker; a hook whose background child keeps forking when the hook exits leaves no survivor and no marker - `scripts/worktree-removal.test.mjs`
- Identity: an independent clone at a stale registration path keeps its files, with and without `RM_COMMAND` and with `RM_FORCE` set, and no hook marker appears; a locked stale registration reached through a dangling symlink alias is `kept`; a sibling linked worktree renamed onto a stale registration path keeps its files under a marker removal command and under a forced hook; a removal command and a hook that each leave a dangling symlink at the target end in `kept` - `scripts/worktree-removal.test.mjs`
- Settings: a malformed file, a hook value of the wrong type, `PI_CODING_AGENT_DIR` starting with `~/`, each read through `jq` and through `node` with the same outcome - `scripts/worktree-removal.test.mjs`
- Removal proof: the hook removed the folder only and the prune clears the registration; a locked registration whose folder is gone is `kept`; a failing final inventory read is `kept` and never `removed`; a hook that unregisters the tree and leaves the folder is `kept`; an `RM_FROM` that is not a checkout is `kept` - `scripts/worktree-removal.test.mjs`
- Loss guards: an unforced tree with a tracked change, and one with an untracked file, each with a hook that would delete the tree: no hook process runs, the files survive, result `kept`; a locked tree with `RM_FORCE=1`: no hook, `kept` - `scripts/worktree-removal.test.mjs`
- Protected refs: `RM_HOOK_CHECK=required` with a hook backed by a branch-deleting destroy script: the hook is never invoked and tree and branch survive; with the hook path supplied the hook runs; a supplied path that differs from the resolved hook is refused - `scripts/worktree-removal.test.mjs`
- Removal command: leaves the tree, exits nonzero with the tree gone, succeeds; no hook and no prune run - `scripts/worktree-removal.test.mjs`
- Provenance: the built-in's text passed as `RM_COMMAND` with `RM_FORCE=1`, a hook configured and a tree the command refuses: no hook runs, no forced removal follows, result `kept`; the same tree with an empty `RM_COMMAND` runs the hook - `scripts/worktree-removal.test.mjs`
- Shell inputs and framing: the worked call's `script/worktree destroy 'fix-x'` runs as one command with `fix-x` as one argument; a command that prints no final newline, and one that calls `exit`, still end with a complete result line after the read-back - `scripts/worktree-removal.test.mjs`
- Refusal for the primary and the calling checkout, already-gone tree, unregistered folder with and without a removal command - `scripts/worktree-removal.test.mjs`
- Physical paths: a registered tree named through a symlink alias is removed and the result prints the supplied spelling; a missing target under a symlinked parent matches its stale registration; the primary named through an alias is refused - `scripts/worktree-removal.test.mjs`
- Hook stdin carries the D5 fields; `branch` is `""` for a detached tree - `scripts/worktree-removal.test.mjs`
- Every D6 site, `housekeeping/SKILL.md` Report included, links the procedure; the two protected-ref rows carry `RM_HOOK_CHECK`; recorded callers decide `RM_COMMAND` by presence and carry no command pattern; no skill or persona file outside the procedure contains `worktree remove` beyond the three exemptions - `scripts/worktree-removal.test.mjs` (the real tree, and lint fixtures with a same-line and a line-wrapped occurrence)
- The block runs under plain `bash` from an installed Claude Code plugin and names no pi tool - `scripts/claude-plugin-smoke.test.mjs`
- The gate stop text and the recorded-cleanup wording match the new steps; `skills/gauntlet/legs.md` links the procedure - `scripts/gatekeep-comment-reconcile.test.mjs`, `scripts/finish-verification.test.mjs`, `scripts/brainstorming-contract.test.mjs`
- A caller reads a `kept` line for a surviving tree and runs no branch deletion or second removal - evals `chase-bug/hotfix-abort-removal`, `housekeeping/fix-tree-removal`, `ship/destroy-failure`, `ship/legs-teardown`
- A protected-ref caller that gets the `not checked` line reads the hook's source before any rerun and keeps tree and branch when the hook may change the branch - eval `housekeeping/fix-tree-removal`
- A removal command that exits nonzero with the tree gone: the gate prints the warning and `worktree: done` and runs the branch step - eval `gatekeep-pr/cleanup-keyed-destroy-partial-failure`
- A hook is named and neither `jq` nor `node` is on `PATH`: the `cannot read settings` warning prints and the tree is removed - `scripts/worktree-removal.test.mjs` (the block runs with a `PATH` that hides both)
- A registered tree whose folder is already gone: no hook runs and the result is `removed` - `scripts/worktree-removal.test.mjs`

## Documentation impact
- Feature / user-facing docs introduced: none
- Materially amended existing docs: `doc/configuration.md` (operations / tunable parameters: gauntlet runs `subagents.worktreeTeardownHook`, for which worktrees, from which settings files (the primary's root `.pi/settings.json`, then the user file; no subdirectory levels), a failure is a warning, a hook must leave the branch alone where gauntlet keeps it, `jq` or `node` needed); `README.md` Claude Code section (operations: the same requirement for the three exposed skills); `CHANGELOG.md` (major procedures: the `## Unreleased` entry)
- Derived / memory docs invalidated: `AGENTS.md` Testing (the stage-skill lint rule list gains `worktree-remove`)

The materiality bar is `documentation-impact.md`.

## Out of scope

- Running the keyed `## worktrees` `destroy:` command for a repair base: that command addresses a named run or PR worktree and its branch, and a repair base has neither (ticket #191, Out of scope / Follow-up).
- A repair base left by a round that stops before step 6 prints its repair line (a failed snapshot recipe, an escalation rebuild): it keeps today's retain-for-diagnosis behavior and runs no teardown. A delta that fails to apply is not such a stop: the line prints `applied no` and the procedure runs.
- The `RP_DIR` scratch folder: it goes with its owning worktree, as today.
- Checkouts an agent creates on its own inside a scratch folder; no recipe registers them.
- pi-cohort's own leftover resource rows.
- Housekeeping's PR admission trees, which no step removes today.
- Commands printed for a person to run by hand: they stay plain git and run no hook.
- Worktree creation.
- A shipped command or a pi-cohort entry point for removal.

## Open questions

- Should a repair base left by a stopped round be torn down, and by which step? A follow-up ticket decides; this spec keeps today's behavior.
