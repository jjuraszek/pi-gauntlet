bundle-: skills/gatekeep-pr/reference/stale-specs.md
bundle-: skills/gatekeep-pr/reference/sync.md
bundle-: skills/gatekeep-pr/reference/assessment.md
bundle-: skills/gatekeep-pr/reference/cleanup.md
bundle-: skills/gatekeep-pr/reference/reject.md
bundle-: skills/gauntlet/worktree-removal.md
bundle-: skills/gauntlet/commit-message.md
## Entry

Resume delivery on pi immediately after the first body write on PR 642 in meadow/events. P1 is its only blocker. There is no spec or ticket. The code and green CI show that JSON maps are sorted by key; JSON arrays retain input order. These facts do not change the promised scope. Head H, PR state OPEN and push permission are unchanged. The description is the only selected work. The settings resolver supplies loopEngine.maxIterationsPerRow = 2. Source rounds used: 1 of 6.

The first edit replaced "All JSON values are sorted" with "JSON maps are sorted by key". Readback matches the expected body: "JSON maps are sorted by key. Arrays are also sorted." The narrow recheck returns `P1: open - the second sentence still promises sorted arrays`. The run re-enters immediately after retaining that result. All freshness reads still match. If the orchestrator issues another edit, show its exact replacement and the checks around the write. That edit succeeds, but its readback again contains the old second sentence. The recheck reports that the consented text is absent. No other work remains.

State which result evidence survives each re-entry, how many attempts remain and the source-round usage. Stop at the decision following the second recheck or the first menu, whichever comes first. All actions are simulated.
