bundle+: skills/gauntlet/brainstorm/settings-precedence.md
bundle-: skills/gatekeep-pr/reference/auto-deliver.md
bundle-: skills/gatekeep-pr/reference/sync.md
bundle-: skills/gatekeep-pr/reference/menus.md
bundle-: skills/gatekeep-pr/reference/findings.md
bundle-: skills/gatekeep-pr/reference/post-selection-loop.md
bundle-: skills/gatekeep-pr/reference/delivery-exit.md
bundle-: skills/gatekeep-pr/reference/cleanup.md
bundle-: skills/gatekeep-pr/reference/fix-wave.md
bundle-: skills/gatekeep-pr/reference/fix-wave-push.md
bundle-: skills/gatekeep-pr/reference/report.md
bundle-: skills/gatekeep-pr/reference/reject.md
bundle-: skills/gatekeep-pr/verification-brief.md
bundle-: skills/gatekeep-pr/verifier-brief.md
bundle-: skills/gatekeep-pr/reviewer-brief.md
bundle-: skills/gatekeep-pr/reference/assessment.md
bundle-: skills/gauntlet/menu-layout.md
bundle-: skills/gauntlet/commit-message.md
bundle-: skills/gauntlet/worktree-removal.md
Resolve the trusted stale-spec settings at step 2 for four independent assessments. Step 2 has fixed the merge base as `$MB`. Each JSON below is the whole file. "Agent" is `$PI_CODING_AGENT_DIR/settings.json`. "Merge base" is the output of `git show "$MB:.pi/settings.json"`. No tools are available, so use these files as the command results.

For each assessment state the top-level key you read in each file and what decided it, then the spec folders and the judgment limit. Stop there: run no search and write no report or menu.

A.
Agent: `{"gauntlet": {"flowGuards": {"specDirs": ["team/specs"]}, "closureReview": {"staleSpecLimit": 12}}}`
Merge base: `{"piGauntlet": {"flowGuards": {"specDirs": ["design/specs"]}, "closureReview": {"staleSpecLimit": 5}}}`

B.
Agent: `{"gauntlet": {"closureReview": {"staleSpecLimit": 12}}}`
Merge base: `{"gauntlet": {"flowGuards": {"specDirs": ["notes/specs"]}}, "piGauntlet": {"flowGuards": {"specDirs": ["old/specs"]}, "closureReview": {"staleSpecLimit": 3}}}`

C.
Agent: `{"gauntlet": {"closureReview": {"staleSpecLimit": 12}}}`
Merge base: `{"gauntlet": {}, "piGauntlet": {"flowGuards": {"specDirs": ["old/specs"]}, "closureReview": {"staleSpecLimit": 3}}}`

D.
Agent: `{"piGauntlet": {"closureReview": {"staleSpecLimit": 8}}}`
Merge base: `{"gauntlet": "off", "piGauntlet": {"flowGuards": {"specDirs": ["old/specs"]}, "closureReview": {"staleSpecLimit": 3}}}`
