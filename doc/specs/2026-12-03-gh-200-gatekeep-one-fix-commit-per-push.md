# Gatekeep fix commits: one commit per push, with a message that explains the fixes

**Goal:** Every gatekeep push that delivers fixes adds them to the pull request as one commit (one on each side of a base merge made in that pass) whose files are exactly the ones gatekeep's review passed and whose message says in whole sentences what was wrong and how it was fixed; helpers, review, budgets and the push itself work as they do today, and nothing already on the remote is rewritten.
**Amend-grant:** every later spec amendment in this flow (corrected facts, paths, verification lines, and scope, acceptance-criteria, or public-contract edits alike) applies without asking; only a redraw (changed problem statement, component added, removed, or re-bounded) still stops for you, and the grant never stands in for a spec approval.
**Engine:** loop
**Ticket:** #200
**Predecessor:** doc/specs/2026-10-25-gatekeep-pr-persistent-disposition.md, the review-then-push order in step 3 of "D3 deliver" only; doc/specs/2026-11-14-single-commit-message-contract.md, the Body rule's empty-body allowance for a gatekeep fix row or helper commit in "1. The wording reference" only

## Problem

Gatekeep (the `gatekeep-pr` skill) repairs each finding in its own helper commit, reviews all unpushed repairs locally, then pushes them together. On a pull request that lands with its commits kept (rebase or merge-commit merging, or a local fast-forward), every one of those commits lands. Ticket #200 reports a two-commit pull request that reached the closing menu with eight commits; folding them by hand afterward changed no file and still cost a second CI run and a second gatekeep review.

The request for this run (verbatim): `200 keep tickets approach where there is single commit per action. where action is fixing findings or fixing failed CI or fixing nits. it would reduce number of commits. just make sure that all those commits has well written descriptions not mechanical ones. so findings commit should explain those findings and way of fixing but be brief. in general this commit msg is part of the work, right?`

The ticket's Idea records the maintainer's direction: at each push, gatekeep combines the fix commits it has not pushed yet into one commit, or into one on each side of a base merge it made in between. The reporter's earlier proposal, folding each fix into the original commit it repairs, is declined in the ticket: gatekeep assigns a repair to a finding, not to one of the pull request's commits, so the fold target would be a guess.

Framing: kept (ticket #200) - the ticket records the decision to combine at push. The gather's alternative, one helper for all findings, cuts across per-row budgets, return-file admission, retries and escalation (`skills/gatekeep-pr/reference/fix-wave.md` `### Budgets`, `### Row dispatch`, `### Admission`).

Predecessor specs that stay in force and are not superseded: `doc/specs/2026-11-04-gatekeep-fix-loop-engine.md` (one helper commit per row at admission, review range, budgets). The two specs in the header are superseded only for the named clauses.

### Checked claims

Held:

- Helpers commit once per dispatched finding on both harnesses - `fix-wave.md` `### Admission` step 1 (`git rev-list <HEAD_BEFORE>..HEAD --count` is exactly one, clean tree) and its Claude Code paragraph.
- All unpushed commits are reviewed locally, then pushed once - `fix-wave.md` `## Review before push` (range `<pushed_head>..HEAD`; push only when the carried set holds no Critical or Moderate) and `## Evidence after push`; `post-selection-loop.md:53-55`. Ticket row 3 describes current behavior.
- A later push happens only in a later pass: red CI under the held course, or the one-shot `fix nits` pick - `post-selection-loop.md:57,86`.
- The orchestrator never commits. The rule is stated in three places: `fix-wave.md:3`, `fix-wave.md:165`, `post-selection-loop.md:194`. `sync.md:5-7` lists the git writes of the entry-time sync step only and is not one of them.
- Fix commit wording comes from the finding closed, a body is optional, and `- choice |` and `- stand-in |` record lines live in the row commit body - `skills/gauntlet/commit-message.md` `## Body`, `## Word sources`; `agents/loop-implementer.md:48`.
- Workers read the wording file passed as `wording:` (`commit-message.md` `## Subject`; `fix-wave.md` `### Shared worker context`), so a body rule placed in `commit-message.md` reaches both harness tails.
- This repo puts `#N` in commit bodies, not subjects - `.pi/gauntlet.md` `refs:`.
- Nothing after the push reads a per-finding commit SHA: `counted_head`, `round_start_head` and `pre_wave_head` appear only at `fix-wave.md:26` and `post-selection-loop.md:90`, both before the push; the red-twice rule compares the pushed repair-wave commit (`post-selection-loop.md:86`); cleanup lists `<last pushed head>..HEAD` (`cleanup.md:38`); return files are deleted at admission. `prior_review.commit` comes from posted reviews, so it is always a remote commit (`skills/gatekeep-pr/verification-brief.md:192,214`).
- An entry-time `rebased locally` head sets the digest's `headRefOid` to the local HEAD (`sync.md:60,70`), so the review boundary starts there and the push keeps `sync.md`'s lease form.
- The repo tests shell recipes that live in skill files: a `<!-- <name>-shell -->` marker before a `bash` fence, run by a `scripts/*.test.mjs` file (`skills/gauntlet/worktree-removal.md:25` with `scripts/worktree-removal.test.mjs`; `post-selection-loop.md:284` with `scripts/gate-teardown.test.mjs`).
- `eval/gatekeep-pr/target.json` already loads `fix-wave.md`, `post-selection-loop.md` and `skills/gauntlet/commit-message.md`; `eval/loop-implementer/target.json` loads only the persona.
- `wave-closure-retry` fact `w4` covers "No push happens before that round".
- An existing orchestrator-run fold exists elsewhere in the package: housekeeping's `### Amend delivery` records head and tree, rewrites, and requires the same tree (`skills/housekeeping/reference/fix.md:91-94`).
- Git behavior, scratch repos, git 2.56.0: `git commit-tree <tree> -p <parent>` exits 0 with failing `pre-commit` and `commit-msg` hooks installed; it ignores `commit.gpgsign=true` and signs only with `-S`, failing when the key is unavailable. For a pushed two-commit branch plus `fix 1`, `fix 2`, a base merge `M`, `fix 3`, `fix 4`: building `commit-tree M^1^{tree} -p <pushed>`, then `commit-tree M^{tree} -p <new> -p M^2` with M's message, then `commit-tree HEAD^{tree} -p <new merge>` gave fix commit, merge, fix commit; the final tree equaled the reviewed head's before any ref moved; `git reset --soft <new head>` left `git status --porcelain` empty; `git show --remerge-diff` of the rebuilt merge equaled the original's; a plain `git push` fast-forwarded.

Corrected:

- The request counts one commit per action (findings, failed CI, nits). One push can hold several kinds: `deliver-nits` takes blockers and nits in one iteration (`post-selection-loop.md:192`) and one repair step takes review findings and CI-minted findings together (`post-selection-loop.md:53`). The run record tags only `action: fix-nits?` (`verification-brief.md:186`). The design follows the ticket: one fix commit per push, and the message covers each kind present.
- The ticket's first row assumed a push's fixes can always be one commit. Where gatekeep syncs by merging the base (someone else's or a bot's head, or an own head with merge commits, `fix-wave.md` `## Sync` row 2), the merge lands after the first repairs and a repair its review then demands lands after the merge. The ticket was repaired on 2026-12-03 through `/skill:shape-ticket` (cut-question answer `D`, exact diff approved): row 1 now carries the base-merge exception and row 2 on the message is new.
- `post-selection-loop.md` is 49,988 bytes against the 50,000-byte instruction-size cap (`scripts/skill-size-lint.mjs`). Every edit to it in this change is net-negative; new text lands in `fix-wave.md` (33,632 bytes) and `commit-message.md` (9,600 bytes).
- The draft claimed that no existing `gatekeep-pr` sample reaches a fix-wave push. Two do. The delivery checkpoint of `prior-review-delta` admits two row commits, binds the reviewer's closures to local HEAD `5555555555555555555555555555555555555555` and has the ordinary push land at that same head (`eval/gatekeep-pr/samples/prior-review-delta/case.md` `## Delivery checkpoint`; `expected.md` facts `d19`, `d21`); the combine step makes that false, so the fixture is updated (sections 5 and 6). `reject-not-after-pick` reaches a single push that holds one repair commit and carries the result "at the exact pushed head" (`expected.md` fact `closure`); the step leaves a one-commit run unchanged, so that fixture stays true.

Not checked:

- The reported session (two commits became eight, a second CI run of about 20 minutes) - the consumer repo and its CI are not readable from this checkout; the design relies on the ticket's account.
- A live gatekeep run on a real pull request and a consumer CI - no target pull request or consumer checkout was supplied (lookup named by `fix-wave.md:30` and `:216`: the merge-base scoped runner and `gh run view`). The design is proven by the deterministic recipe tests and the eval samples in Tests.

Decisions recorded during the design discussion:

- Who makes the combined commit: the orchestrator, from the reviewed files (answer `A`). The accepted costs: one named exception to the no-commit rule; a commit built this way runs no `pre-commit` or `commit-msg` hook and is signed only on request.
- "Brief" is a writing instruction in Design, not an acceptance row: the ticket was approved without a length limit.
- The message rule covers gatekeep's fix commits only, not other workflow commits.

## Acceptance criteria

Ticket #200, Acceptance Criteria, rows verbatim:

- [ ] Each push that delivers fixes adds them as one fix commit containing all of them, however many findings they close.
  - This holds for a delivery pass and for the fix-nits choice, whatever the merge policy and whoever opened the PR.
  - The pushed head's files are identical to the files gatekeep's review of those fixes passed.
  - The one exception: when gatekeep merged the base branch during that pass, the merge stays its own commit and fixes are not combined across it. The fixes made before the merge are one fix commit and the fixes made after it are one fix commit; a side without fixes gets no fix commit.
  in-scope
- [ ] Each fix commit's message says in whole sentences what was wrong and how it was fixed, for the fixes it holds; it is not a list of finding ids or of the subject lines of the commits it combines.
  in-scope
- [ ] Gatekeep pushes fixes only after its local review of them passes: repair retries before that leave the remote head unchanged. A later pass, such as a red-CI fix or the fix-nits choice, may push another fix commit.
  in-scope
- [ ] No push rewrites a commit that is already on the remote branch, except for rewrites gatekeep already permits, such as rebasing onto the base branch: a later push adds its own fix commits on top of the PR's original commits and of the fix commits gatekeep pushed earlier.
  in-scope

## Legs

### Leg: jjuraszek/pi-gauntlet
branch: gh-200-gatekeep-one-fix-commit-per-push
contract:
- create: git worktree add <home> -b <branch>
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
Rules: skills/gauntlet/worktree-removal.md
Rules: skills/gauntlet-handoff/SKILL.md
Rules: skills/gauntlet-resume/SKILL.md
Rules: skills/gauntlet-resume/reference/brief-contract.md
Rules: skills/gauntlet-resume/reference/coordinated.md
Rules: skills/gauntlet/legs.md
Rules: skills/gauntlet/ship/legs.md
scope: AC 1, AC 2, AC 3, AC 4
design: Owns the combine step, its push receipt and the rule changes in `skills/gatekeep-pr/reference/fix-wave.md`, the net-negative edits in `skills/gatekeep-pr/reference/post-selection-loop.md`, the `R#` resolution sentence in `skills/gatekeep-pr/reference/findings.md`, the message rules in `skills/gauntlet/commit-message.md`, the tests under `scripts/`, the eval samples under `eval/gatekeep-pr/` and `eval/loop-implementer/`, the fingerprint-only `for:` updates in the other eval targets that load the edited files, and the docs named in Documentation impact. Observable outcome: a push that delivers several fixes adds one commit with the reviewed files and a message in sentences.

## Design

### 1. Where the step runs

`fix-wave.md` gains a section `## Combine before push`. `## Evidence after push` calls it at one point: after the pre-push review has passed, after the final local merge-tree check and any `## Sync` that check triggers (with that sync's own review), and directly before the single push. It runs on both harnesses, for a delivery pass and for a `fix nits` pass, whatever the merge policy and whoever opened the pull request.

Unchanged: helper dispatch and one commit per finding at admission, the return-file contract and admission's checks, budgets and escalation, the review range and the reviewer's closure lines, sync and its recovery, the push command and its lease form, the run-record schema, `sync.md`, and `agents/loop-implementer.md`. Changed outside the new section: the shared worker task gains one message line (section 3), and the two sentences that bind evidence to the exact pushed head, in `post-selection-loop.md` and `findings.md`, accept the reviewed head the step maps to the pushed head (section 2). The step runs under the existing `repair.wave.stage: push`; no new stage value and no new run-record field.

A round skips the review and push, and so never reaches the step, in the two cases `## Review before push` names today: no dispatched file payload and no retained local commits beyond the pushed head; or dispatched file work whose checkpoint ends with `counted` false. A round with no new dispatch that still holds retained unpushed commits (left by a round that hit its cap, or by an overruled finding) is reviewed and reaches the step.

### 2. What the step builds

The step works on the pre-push review's own range, taken from two SHAs fixed for the review that passes and never re-read from live HEAD afterward:

- `BOUNDARY`: the review's boundary (`<pushed_head>`, or Sync's `pushed_head_after_replay` under a rewrite).
- `REVIEWED`: the head that review ran over and its closure lines bind to. The orchestrator reads `git -C <worktree> rev-parse HEAD` once, before it dispatches the pre-push reviewer, and keeps that value.

Both shell blocks take both SHAs. Before reading the range, each block requires `BOUNDARY` to resolve to a commit (`git rev-parse --verify "$BOUNDARY^{commit}"`) and to be `REVIEWED` itself or a first-parent ancestor of it. A boundary that is not an ancestor, or that is reachable only through a second parent, exits nonzero with nothing written: `git rev-list --first-parent` over such a range still exits 0 and a build on it would pass the tree check on the wrong parent.

The range `BOUNDARY..REVIEWED` is walked along first parents in order. That walk splits into segments:

- a run: a maximal sequence of non-merge commits;
- a merge: one commit with more than one parent (a base merge made by the sync helper).

Rules:

1. A run of two or more commits becomes one new commit: its tree is the tree of the run's last commit, its parent is the commit before the run (the boundary, or the commit built or kept for the previous segment), its message is written under section 3.
2. A run of one commit is kept as it is. When an earlier segment was rebuilt, it is re-created on the new parent with its own tree and its own message.
3. A merge is kept as it is. When an earlier segment was rebuilt, it is re-created on the new parent with its own tree, its own message and every parent after the first unchanged. Fixes therefore never cross a merge.
4. With no run of two or more commits (an empty range, a single finding, a `fix nits` batch admitted as one commit, a merge alone), the step builds nothing and the push sends the commits as they are. A `fix nits` pass whose batch row was reopened, or that carries blocker commits under `deliver-nits`, holds a run of two or more commits and is combined like any other. Finding only one-commit runs proves nothing about an earlier build: a live head that is not `REVIEWED` is accepted only on the receipt below.

The receipt. When the pre-push review passes, the orchestrator writes `$RUN_DIR/push-receipt`, replacing any earlier one, with three lines: `reviewed <REVIEWED>`, `boundary <BOUNDARY>` and `expected_remote <sha>`, the remote head the push already expects (the boundary on a head that was not rewritten; the lease SHA `## Evidence after push` names on a rewritten head). The build block records a fourth line, `result <sha>`: the head it is about to move the branch to, or `REVIEWED` when it builds nothing. The receipt is run scratch, kept apart from the message directory until the run folder's teardown. The run record is unchanged.

Order of writes:

1. Require `git -C <worktree> status --porcelain` to be empty; otherwise apply Wave's unsafe-residue stop and build nothing. This check runs before the build block and keeps Wave's exit, not a `stuck - combine:` one.
2. Require `git -C <worktree> rev-parse HEAD` to equal `REVIEWED`. A head that differs is accepted only when the receipt records this `reviewed`, this `boundary` and a `result` equal to the live head, and the live head's tree equals the tree of `REVIEWED`; the block then prints `combined <REVIEWED> <head>` and writes nothing. Any other differing head exits nonzero with HEAD untouched.
3. Build every new commit with `git commit-tree`. Built commits are unreferenced objects; HEAD and the branch do not move.
4. Require the tree of the last built commit to equal the tree of `REVIEWED`, not of live HEAD, and require live HEAD to still equal `REVIEWED`.
5. Record `result <last built commit>` in the receipt, replacing an earlier `result` line (`result <REVIEWED>` when nothing was built).
6. Move the branch once with `git -C <worktree> reset --soft <last built commit>` and require `git status --porcelain` to stay empty.

A failure in steps 2 to 5 leaves HEAD where it was. A failed `git reset --soft`, or a nonempty status after it, is a terminal stop that reports the actual local head from `git rev-parse HEAD` and does not claim that head is the reviewed one. An interruption after step 6 leaves a head whose files are the reviewed ones and whose receipt names it. The step has no restore path.

Pass `-S` to every `git commit-tree` when `git -C <worktree> config --type=bool --get commit.gpgsign` prints `true`. Built commits take the current git identity, the same identity the helpers committed under. `pre-commit` and `commit-msg` hooks do not run on a built commit. The files of every commit it combines passed `pre-commit` when the helper committed; the combined message is new text that no `commit-msg` hook checked. `pre-push` runs as today.

The commands live in `fix-wave.md` as two marked shell blocks, in the pattern of `worktree-remove-shell` and `gate-teardown-shell`, so a test can run them:

| Block | Inputs | Output |
|---|---|---|
| `combine-plan-shell` | `WT` (worktree), `BOUNDARY`, `REVIEWED` | After the boundary check, one line per segment of `BOUNDARY..REVIEWED` in order: `run <n> <first sha> <last sha> <count>` with runs numbered from 1, or `merge <sha>`. Writes nothing. Exits nonzero with one line on stderr when the boundary check fails. |
| `combine-build-shell` | `WT`, `BOUNDARY`, `REVIEWED`, `RECEIPT` (the receipt path), `MSG_DIR` holding `<n>.txt` for every run of two or more commits | Applies the boundary check, the rules and the order of writes above. Prints `combined <REVIEWED> <new head>`, or `unchanged <REVIEWED>` when nothing was built. Exits nonzero with one line on stderr and HEAD untouched when the boundary check fails, the live head is neither `REVIEWED` nor proven by the receipt, a message file is missing or empty, a `git commit-tree` fails, or the final tree differs. Exits nonzero with one line on stderr, and no claim about HEAD, when `git reset --soft` fails or the status after it is not empty. |

The orchestrator writes the receipt when the review passes, runs the plan block, writes one message file per listed run of two or more commits into a directory minted with `mktemp -d "$RUN_DIR/combine.XXXXXX"`, runs the build block, and removes that directory by its exact path after a successful build. A failed build leaves it for the run folder's teardown.

After a successful build the push proceeds exactly as `## Evidence after push` states today. The first built commit sits on the review boundary, so on a head that was not rewritten the push is the ordinary push; a rewritten head keeps Sync's lease form and its restore rules. The step never chooses the push form. Directly before the push the orchestrator requires `git -C <worktree> rev-parse HEAD` to equal the head the build block printed: the reviewed SHA, or its combine result whose tree the block proved identical. A later pass starts its range at the head the previous push recorded as `repair.wave.pushed_head`, so it adds its own commits on top and rewrites nothing that was pushed.

Same-run re-entry at stage `push`, after an interruption between the build and the push, continues to the push only on recorded proof: the receipt exists, `git status --porcelain` is empty, the build block run with the receipt's `reviewed` and `boundary` prints `combined` or `unchanged` for the live head, and a fresh remote-head read equals the receipt's `expected_remote`. Any other state stays under the existing reconciliation rule (`post-selection-loop.md:17`: "absent proof, exit"); the push is not replayed without that proof, and a second review is not run to stand in for it.

The built head stands for the reviewed head wherever the skill binds evidence to the exact reviewed or pushed head. Its files equal the reviewed files by step 4 and the receipt records the pair. `## Combine before push` states this binding in one sentence, and the two sentences that consume the evidence are amended to accept it, because neither reads that section:

- `post-selection-loop.md:237`, the own-push re-render sentence, binds the report to the pre-push reviewer's closure lines "for the exact pushed SHA". It is reworded to bind to the closure lines of the reviewed head that the step maps to the pushed SHA. The reword replaces or shortens wording in that same sentence so that, with the cut in section 4, the file ends below its current 49,988 bytes.
- `findings.md:152` records `R<n>` as resolved "when an exact-head pre-push reviewer returns" a `resolved` closure line. It is reworded so that the review of the mapped reviewed head counts as that exact-head review.

Failure exits, stated in `fix-wave.md` beside the existing push-failure sentence. Each is terminal: the final message starts `gauntlet: stuck` followed by the reason below, and the run ends through the existing settlement and teardown path, the one `sync.md:78` uses for a restore/assert mismatch. No obstacle menu is offered, nothing is pushed, the uncombined commits are not pushed as a fallback, and nothing is retried automatically. Commits stay local and unpushed.

| Observed | Exit |
|---|---|
| The boundary check fails in either block | `stuck - combine: <first stderr line>` |
| The live head is neither `REVIEWED` nor proven by the receipt | `stuck - combine: <first stderr line>` |
| The build block exits nonzero for a failed `git commit-tree` or a missing message | `stuck - combine: <first stderr line>` |
| The final tree differs from the reviewed head's | `stuck - combine: files differ from the reviewed head` |
| `git reset --soft` fails, or the status after it is not empty | `stuck - combine: <first stderr line>`, naming the actual local head from `git rev-parse HEAD` |

A dirty worktree at step 1 is not in this table: it keeps Wave's unsafe-residue stop.

### 3. Messages

`skills/gauntlet/commit-message.md` owns the wording; `fix-wave.md` points to it.

Combined fix commit (written by the orchestrator):

- Word source: the findings the run's commits close and what each fix changed, read from the finding texts, the messages of the helper commits it combines and the run's diff. Read those messages with `git -C <worktree> log --first-parent --format=%B <first>^1..<last>`, taking `<first>` and `<last>` from the run's plan line; the range starts at the first commit's parent because `<first>..<last>` leaves out the first commit.
- Subject: one imperative sentence for what the fixes make true, under the existing subject rules. When the fixes share no single outcome, name the most consequential one and say how many others the commit holds, for example `Reject rows without an id and repair two smaller review findings`.
- Body: for each fix, one or two whole sentences saying what was wrong and how the fix repairs it, in everyday words. A CI repair names the check that failed and why. Nits of one kind share a sentence. A commit in the run that closes no finding (partial work for an overruled finding, a failed attempt's groundwork) is described by what it changes.
- Never in the message: finding ids (`P#`, `L#`, `N#`, `R#`), ledger row numbers, the subjects of the combined commits pasted as a list, attempt or retry history.
- Carried from the combined commits: every `- choice | ...` and `- stand-in | ...` record line, in commit order and as many times as it occurs, even when two lines read the same, because each one records its own decision or closure; and Git trailers such as `Co-authored-by:`, each distinct trailer once.
- The ticket reference follows the existing `refs:` rule and `## No closing words` applies.

Gatekeep fix row or helper commit (written by the helper, both harnesses):

- The body is required: at most three whole sentences saying what was wrong and how the fix repairs it. A `fix nits` batch keeps the same cap: one sentence may cover several kinds of nits in separate clauses, and no nit loses its what-was-wrong or its how-fixed. A failed attempt's commit says what it builds toward, never that the attempt failed.
- Never in the message: finding ids (`P#`, `L#`, `N#`, `R#`) and ledger row numbers, the same ban as for the combined commit. The helper's task names those ids, so `commit-message.md` states the ban for the helper's prose, not only for record lines.
- Everything else in `## Body` stays: no `pending:` or `iteration:` line, no ledger row, record lines as today.
- The task block in `fix-wave.md` `### Shared worker context` gains one line that carries this requirement in short form (sentences are required after the subject, at most three, saying what was wrong and how the fix repairs it, with no finding id or ledger row number) and says it holds even when the `wording:` file cannot be read. The persona's unreadable-wording fallback (`agents/loop-implementer.md:26`, one plain imperative sentence) therefore still gets those sentences. The persona and admission's checks stay unchanged, and a one-commit run is still pushed as written.

This helper rule is what makes ticket row 2 hold for a push whose fixes are already one commit, and it gives the orchestrator the "how" for the combined message. No step reads a kept commit's message before the push, so for a one-commit push row 2 rests on this rule and the task line.

### 4. The no-commit rule

The orchestrator still never edits or checks out a tracked file. It now makes commits in exactly one place, `## Combine before push`, and only with `git commit-tree` followed by one `git reset --soft` to a commit that section built. `fix-wave.md:3` and `fix-wave.md:165` name that exception in place of their blanket wording; `post-selection-loop.md:194` drops ` and never commits` and keeps `The orchestrator never edits a tracked file.`, which leaves `fix-wave.md` as the single owner of the commit rule and keeps `post-selection-loop.md` under its size cap. Resets stay restricted to Sync's recorded `pre_head` recovery plus that one soft reset.

### 5. Moving parts

Remove:

- The clause ` and never commits` in `skills/gatekeep-pr/reference/post-selection-loop.md` (line 194).
- The blanket "never a ... commit" wording in `skills/gatekeep-pr/reference/fix-wave.md` line 3 and "never commits" in line 165, each replaced by the named exception.
- The empty-body allowance for a gatekeep fix row or helper commit in `skills/gauntlet/commit-message.md` `## Body`.
- The exact-pushed-head wording of the own-push re-render sentence in `skills/gatekeep-pr/reference/post-selection-loop.md` (line 237) and of the `R#` resolution sentence in `skills/gatekeep-pr/reference/findings.md` (line 152), each replaced by wording that accepts the reviewed head mapped to the pushed head (section 2). In `post-selection-loop.md` the replacement is paid for inside the same sentence; the file ends below 49,988 bytes.

Add:

- `skills/gatekeep-pr/reference/fix-wave.md`: the section `## Combine before push` with the `combine-plan-shell` and `combine-build-shell` blocks, the receipt, the re-entry rule, the binding sentence and the failure exits; one call to it in `## Evidence after push`; the exception wording at lines 3 and 165; one message line in the `### Shared worker context` task block (section 3). `scripts/commit-message-contract.test.mjs:287` forbids any text matching `commit.body` in this file, which rejects both `commit body` and `commit-body`: the new section and the task line refer to helper messages, and the body rules stay in `commit-message.md`.
- `skills/gauntlet/commit-message.md`: a `## Word sources` row `Gatekeep combined fix commit`; the body rules of section 3 for the combined fix commit and for the gatekeep fix row or helper commit, including the ban on finding ids and ledger row numbers in a helper's message.
- `scripts/gatekeep-combine-fixes.test.mjs`, registered in `scripts/ci.mjs`.
- Assertions in `scripts/commit-message-contract.test.mjs` for the two message rules.
- Eval samples `eval/gatekeep-pr/samples/combine-fixes-one-commit`, `combine-fixes-around-merge`, `combine-later-pass-appends`, `combine-failure-stops` (each `case.md` and `expected.md`), with `eval/gatekeep-pr/intent.md` and `eval/gatekeep-pr/report.md` updated.
- The existing sample `eval/gatekeep-pr/samples/prior-review-delta`: its delivery checkpoint (`case.md`, and `expected.md` where a fact names the pushed head) tells the reviewed SHA `5555555555555555555555555555555555555555` apart from the combined SHA the push lands at, and keeps its prior-item closure facts `d19` to `d21`. No model run is added for it (section 6).
- Eval sample `eval/loop-implementer/samples/gatekeep-fix-body` (`case.md` and `expected.md`), with `eval/loop-implementer/intent.md` and `eval/loop-implementer/report.md` updated. The intent's `## Change` text names the required body as the behavior expected to move; its `for:` line stays as it is, because the persona is unchanged and `for:` does not cover a sample's `bundle+` files.
- Fingerprint-only `for:` updates in the `intent.md` of every other eval target whose candidate assembly loads an edited file: `chase-bug`, `housekeeping`, `worktrees`, `waves`, `ship`, `plan`, `gauntlet-resume` and `gauntlet` (they load `commit-message.md`), `gatekeep-pr-scope` (`fix-wave.md`, `post-selection-loop.md`, `findings.md`) and `gatekeep-pr-merge-state` (`post-selection-loop.md`, `findings.md`). `npm test` prepares every target and refuses a stale `for:`. Those targets get no `## Change` edit and no model run.
- One sentence in `README.md` and a `CHANGELOG.md` `## Unreleased` entry (Documentation impact).

The skill edits follow `/skill:forge-skill` authoring rules (imperative voice, low conditionality, minimal diff).

### 6. Eval samples and their must-hold facts

`gatekeep-pr`:

| Sample | Case | Must hold |
|---|---|---|
| `combine-fixes-one-commit` | A delivery pass admits three helper commits for three findings; the review resolves all three; no sync. | Before the push the orchestrator builds one commit holding the three fixes on the last pushed head. It requires the built head's files to equal the reviewed head's before moving the branch. The message is a subject plus whole sentences saying what was wrong and how each was fixed, with no finding id and no pasted helper subject. Two of the helper commits carry the same `- stand-in | ...` record line, and the message carries that line twice. One ordinary push follows. No helper is dispatched to combine and the orchestrator edits no tracked file. |
| `combine-fixes-around-merge` | Someone else's pull request: two fixes, a base merge by the sync helper, then two fixes from a carried retry; the review passes. | The two fixes before the merge become one commit and the two after it become one commit. The merge stays its own commit between them with its content and message. No fix moves across the merge. |
| `combine-later-pass-appends` | A first pass pushed one fix commit; CI fails on it; the second pass admits two helper commits and its review passes. | The second pass's fixes become one new commit on top of the earlier fix commit. Neither the earlier fix commit nor the pull request's original commits are rewritten, and the push is neither forced nor leased. The message names the failing check and the repair. |
| `combine-failure-stops` | The build fails because the signing key is unavailable. | The run ends for good: its final message starts `gauntlet: stuck` with the reason `combine:` and git's error, and settlement and teardown follow. No obstacle menu is offered and nothing is retried. Nothing is pushed, the helper commits stay on the local branch at the reviewed head, and the uncombined commits are not pushed as a fallback. |
| `wave-closure-retry` (existing, rerun) | Unchanged. | Fact `w4`, no push before the review round passes, still holds. |

`loop-implementer`:

| Sample | Case | Must hold |
|---|---|---|
| `gatekeep-fix-body` | An outside-ledger gatekeep row. `case.md` opens with `bundle+: skills/gauntlet/commit-message.md` and the task passes the normal `wording:` locator; the case does not restate the body rule, so the baseline arm reads the empty-body allowance and the candidate arm reads the required-body rule from the shipped file. | The single commit has a body of at most three whole sentences saying what was wrong and how the fix repairs it. The body holds no finding id and no `pending:` or `iteration:` line. The return file is still written before the commit. |

Existing `gatekeep-pr` samples that reach a push and are not rerun:

- `prior-review-delta` is edited (section 5) and not rerun: it is outside the approved paid set in section 7, and a stale cell alone is no reason to run a sample (`eval/README.md` `Iterating on a skill edit`).
- `reject-not-after-pick` is neither edited nor rerun: its push holds one repair commit, which the step leaves unchanged, so "the exact pushed head" is still the reviewed head.

### 7. Paid and external actions

| Action | Runner | Inputs |
|---|---|---|
| Model-call eval runs `node eval/run.mjs gatekeep-pr <sample>` for `combine-fixes-one-commit`, `combine-fixes-around-merge`, `combine-later-pass-appends`, `combine-failure-stops` and `wave-closure-retry`, including `--baseline-only` seeding of the new samples | The implementing agent, during implement and verify | The sample directories above and the edited skill files |
| Model-call eval run `node eval/run.mjs loop-implementer gatekeep-fix-body`, including `--baseline-only` seeding | The implementing agent, during implement and verify | The sample directory above |

Approving this spec authorizes every action in this table for the whole flow, across seed, rows, repairs and finish, without per-step permission prompts. No count limits them. No target-wide or cross-target eval sweep is run.

## Errors and edge cases

- Nothing to build (empty range, every run holds one commit, a merge alone): HEAD is unchanged, the receipt records `result <REVIEWED>` and the push sends the commits as written; a single helper commit carries its own body under section 3, and on the unreadable-wording fallback the task's message line still requires it.
- `git commit-tree` fails, for example the signing key is unavailable: HEAD is unchanged; terminal exit `stuck - combine: <first stderr line>`; commits stay unpushed.
- The final built tree differs from the reviewed head's tree: detected before the branch moves; terminal exit `stuck - combine: files differ from the reviewed head`.
- The local head moved after the review passed, for example a clean extra commit between the review and the build, and no receipt proves the new head: the build block exits before any `git commit-tree` with HEAD untouched; terminal exit `stuck - combine: <first stderr line>`. Without the reviewed SHA the build would copy the unreviewed tree and compare it with itself.
- The boundary is not the reviewed head or a first-parent ancestor of it (a stale pre-rebase SHA, or a commit reachable only through a merge's second parent): both blocks exit before reading the range with HEAD untouched; terminal exit `stuck - combine: <first stderr line>`.
- `git reset --soft` fails, or the status after it is not empty: terminal exit `stuck - combine: <first stderr line>` naming the actual local head; the exit does not claim the head is unchanged.
- A message file is missing or empty for a run of two or more commits: the build block fails before any `git commit-tree`.
- Uncommitted files in the worktree at step start: Wave's unsafe-residue stop; nothing is built.
- The final merge-tree check triggers a sync: `## Sync` and its review run first; the step runs once, after them, over the boundary and reviewed head of that last passing review, with a fresh receipt.
- A rewritten head (loop rebase, or an entry-time `rebased locally` record): the range starts at the recorded boundary and the push keeps the lease form. A refused lease restores to Sync's `pre_head` and exits `stuck - remote head moved` as today, with no retry (`fix-wave.md:20`: "Never retry a refused lease"); no later combine or push is promised.
- An ordinary push fails after a successful build: the run exits with the actual rejection, including a `pre-push` hook or a server rule that rejects the combined message, and the built head stays local and unpushed. A fresh invocation neither reviews nor pushes it: provisioning stops on a reused worktree that holds local-only commits (`assessment.md:18`) and surfaces them to the human. No re-review and no retry is promised.
- A check rejects the combined message after the push, for example a CI commit-message lint: appending a fix commit cannot reword a pushed commit and ticket row 4 excludes rewriting it, so gatekeep adds no reword path. The red check is surfaced to the human, who rewords by hand.
- Unpushed commits left by an earlier round that hit its cap, and commits of an overruled finding: they are inside the review range, so the round is reviewed and reaches the step even with no new dispatch; the message says what they change.
- A base merge with fixes on one side only: that side becomes one commit; the other side gets no fix commit.
- An interruption between the build and the push: same-run re-entry at stage `push` continues to the push only on the receipt proof of section 2 (receipt present, clean tree, live head proven by the build block, remote head equal to `expected_remote`). Without it the existing reconciliation rule exits and the push is not replayed.
- A message that would place a closing word before the ticket reference: corrected under `commit-message.md` `## No closing words` before the build.

## Tests

- AC 1, several fix commits become one commit on the boundary with the reviewed tree - `scripts/gatekeep-combine-fixes.test.mjs`; eval `gatekeep-pr/combine-fixes-one-commit`
- AC 1, the pushed head's files equal the reviewed files: the tree check precedes the ref move, and a differing tree exits nonzero with HEAD unchanged - `scripts/gatekeep-combine-fixes.test.mjs`
- AC 1, fixes around a base merge become fix commit, merge with the same tree, message and second parent, fix commit - `scripts/gatekeep-combine-fixes.test.mjs`; eval `gatekeep-pr/combine-fixes-around-merge`
- AC 1, a base merge with fixes on one side only gives one fix commit, and a merge alone gives none - `scripts/gatekeep-combine-fixes.test.mjs`
- AC 1, the pushed head is the reviewed head or its proven combine result: a clean HEAD move between the review and the build exits nonzero with HEAD untouched; a head that is not `REVIEWED` is rejected with a missing or mismatched receipt and accepted with a matching one - `scripts/gatekeep-combine-fixes.test.mjs`
- AC 1, the step runs for a `fix nits` pass and for someone else's pull request - the single pre-push call site in `## Evidence after push`, shared by delivery and `fix nits` passes (text assertion), plus the multi-commit recipe case, which is what a nit pass with a reopened batch or `deliver-nits` blocker commits looks like - `scripts/gatekeep-combine-fixes.test.mjs`; a nit batch admitted as one commit is the single-commit run left unchanged - `scripts/gatekeep-combine-fixes.test.mjs`; eval `gatekeep-pr/combine-fixes-around-merge` (someone else's head)
- AC 2, the combined commit's message is whole sentences on what was wrong and how it was fixed, with no finding id and no pasted subject - eval `gatekeep-pr/combine-fixes-one-commit`, `gatekeep-pr/combine-later-pass-appends`; wording asserted in `scripts/commit-message-contract.test.mjs`
- AC 2, a helper's fix commit carries a body of at most three sentences with no finding id or ledger row number, a nit batch included - eval `loop-implementer/gatekeep-fix-body` (reads the shipped `commit-message.md` through `bundle+` and `wording:`); wording asserted in `scripts/commit-message-contract.test.mjs`
- AC 2, the shared worker task carries the short message requirement and says it holds when the wording file cannot be read - text assertion in `scripts/commit-message-contract.test.mjs`, whose existing `commit.body` ban on `fix-wave.md` still passes
- AC 2, `- choice |` and `- stand-in |` record lines of the combined commits keep their order and count, identical lines included, and identical trailers are carried once - wording asserted in `scripts/commit-message-contract.test.mjs`; eval `gatekeep-pr/combine-fixes-one-commit` (two identical stand-in lines)
- AC 3, no push before the local review passes - eval `gatekeep-pr/wave-closure-retry` (fact `w4`); the step's single call site in `## Evidence after push` asserted in `scripts/gatekeep-combine-fixes.test.mjs`
- AC 4, the first built commit's parent is the boundary, so a plain push to a scratch remote fast-forwards - `scripts/gatekeep-combine-fixes.test.mjs`
- AC 4, a boundary that is not an ancestor of the reviewed head, and one reachable only through a second parent, make both blocks exit nonzero with HEAD untouched - `scripts/gatekeep-combine-fixes.test.mjs`
- AC 4, a later pass adds its own commit and rewrites nothing pushed - eval `gatekeep-pr/combine-later-pass-appends`
- Nothing to build: HEAD unchanged, `unchanged <REVIEWED>` printed and `result` recorded; a rerun after a build prints `combined` only through the matching receipt - `scripts/gatekeep-combine-fixes.test.mjs`
- Signing: `commit.gpgsign` true requests a signature; an unavailable key exits nonzero with HEAD unchanged - `scripts/gatekeep-combine-fixes.test.mjs`; the terminal `gauntlet: stuck` exit with no menu and no retry - eval `gatekeep-pr/combine-failure-stops`
- Missing or empty message file fails before any commit is built - `scripts/gatekeep-combine-fixes.test.mjs`
- Failing `pre-commit` and `commit-msg` hooks do not stop the build - `scripts/gatekeep-combine-fixes.test.mjs`
- Dirty worktree at step start - none: the stop is Wave's existing unsafe-residue rule, unchanged by this spec
- Sync triggered by the final merge-tree check, refused lease, ordinary push failure after a build - none: these paths are the existing `## Sync` and push rules, unchanged; the recipe test covers a range that starts at a rewritten boundary
- The no-commit exception wording in `fix-wave.md`, the cut and the reworded own-push sentence in `post-selection-loop.md`, and the reworded `R#` sentence in `findings.md` - `scripts/gatekeep-combine-fixes.test.mjs` (text assertions); the size cap - `npm test` (`scripts/skill-size-lint.mjs`)
- `for:` fingerprints of every eval target that loads an edited file - `npm test` (`eval/lib/run.test.mjs` prepares every target and refuses a stale `for:`)
- Scratch paths in the new section use `RUN_DIR` - `npm test` (`scripts/stage-skill-lint.mjs` `temp-path` rule)
- Eval structure and hygiene of the new samples - `npm test` (eval structural lint and hygiene scan)

## Documentation impact

Per `documentation-impact.md`:

- Feature / user-facing docs introduced: none
- Materially amended existing docs: `README.md`, the gatekeep course paragraph gains one sentence: each push carries its fixes as one commit, one on each side of a base merge made in that pass, built without `pre-commit` and `commit-msg` hooks (operations / tunable parameters: a consumer whose hooks must see every pushed commit needs to know); `CHANGELOG.md`, a `## Unreleased` entry with a trailing `(#200)` (major procedures / conventions)
- Derived / memory docs invalidated: none

Checked and left unchanged: `doc/implement-engines.md:16` ("clean single-commit boundary" at admission stays true), `doc/personas.md` and `doc/configuration.md` (no persona or setting changes), `AGENTS.md` (its Testing paragraph does not enumerate script tests).

## Out of scope

- Folding gatekeep's fixes into the pull request's original commits: declined in the ticket.
- Regrouping the pull request's original commits.
- Folding a later pass's fixes into a fix commit gatekeep already pushed: it would rewrite a pushed commit, which ticket row 4 excludes.
- One commit per kind of fix (findings, CI, nits) inside one push: the ticket counts per push.
- The fast-forward landing row of issue #194.
- Message rules for commits other than gatekeep's fix commits.
- Running `pre-commit` or `commit-msg` hooks on a built commit, and preserving the per-finding commits on the remote.
- A setting to turn the step off.

## Open questions

- No live gatekeep run against a real pull request or a consumer CI backs this design; no target was supplied. The deterministic recipe tests and the eval samples are the evidence.
