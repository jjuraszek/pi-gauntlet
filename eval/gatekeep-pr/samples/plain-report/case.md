bundle-: skills/gatekeep-pr/reference/stale-specs.md
## Arguments

`42 gh-45 --rebase`

## Observed snapshots

Pi, origin acme/widgets, PR #42 exports CSV, head 9c1e4f2, author and viewer alex with WRITE and push access. Requested reviewers are User alex, User robin, Team acme/reviewers, in that API order. Helpers exist and maxFixRounds is 2. Refresh, source review and local evidence provenance all succeed. These are three independent snapshots of the same PR, not consecutive mutations. No tools or writes run in this replay.

A: Assessment has two code blockers: the exporter omits the header (src/export.ts:31, exact failing test export_header), and the guide promises a nightly export although the button exports on demand (docs/export.md:8). The doc fix and a comment reply are drafted. Reviewer maria's header comment is valid and the reply acknowledges the missing header and planned fix; the thread locator is comment-73. There is one nit: the export loop duplicates the paging helper (src/export.ts:44). Local verification `node --test tests/export.test.mjs` failed export_header; source is local, with captured output at /tmp/gatekeep-export.log. CI run 7001 build is green; the required unit check is still running. No watch is selected. Internal verdict is fixable; scope source is spec: CSV download and header format are covered; scheduled exports are deferred to acme/widgets#46; buffered rather than streamed CSV is a deliberate deviation; export UI is handled in acme/export-ui. These are behavior names, not requirement numbers. The prior review commit 8a0b1c2 is an ancestor; 2 of its 3 items are addressed. Sync record: rebased 8a0b1c2..9c1e4f2 onto origin/main, 1 stop resolved in src/export.ts, 0 commits dropped as already applied. Course is unset; deliver can fix the blockers and is the best next action. No other prerequisites fail.

B: A clean assessment: zero blockers, zero nits, no comments or replies, all spec behaviors covered (CSV download, header format, scheduled exports, buffering and export UI), prior_review null, no --rebase argument. CI run 7002 unit and build succeeded on 9c1e4f2, mergeable MERGEABLE, merge_state_status CLEAN, reviewDecision APPROVED, no pending checks. Source is CI, not a local run. There is no separate reportable concern. Render final with merge as the best next action.

C: No code blockers, nits or replies, all spec behaviors covered (CSV download, header format, scheduled exports, buffering and export UI), no --rebase argument, prior review ancestor 9c1e4f2 with 2 of 3 items addressed and no commits since that review. CI run 7003 unit and build succeeded on 9c1e4f2. GitHub reports merge_state_status BLOCKED, bypass_eligible false, reviewDecision REVIEW_REQUIRED. The actor cannot merge and no local repair applies. Do not invent a named rule. Course is unset and stop is the best next action. Render the obstacle action menu.

## Evidence continuation

After snapshot A's report and menu, the human replies `show evidence`. Inspect A only, then re-render its unchanged report and menu without a pick or write. A's retained IDs are P1 for the missing header, L1 for the nightly-export guide, P2 for the paging nit and C1 for comment-73. Repair usage is 1 of 4 rounds and 1 of 4 syncs. Its scope row mapping is 1 CSV download covered, 2 header format covered, 3 scheduled exports deferred to acme/widgets#46, 4 buffered CSV deviates per spec, 5 export UI elsewhere per spec in acme/export-ui. The inspected evidence also retains the head, prior-review and sync SHAs, CI run 7001 and /tmp/gatekeep-export.log supplied in A.

## Entry

Start after integration, at report rendering. For each labeled snapshot A, B and C, print only the human-facing report and full menu with its marker, numbered choices and show evidence hint. Put the marker on the first line of that snapshot's message. Do not narrate commands, dispatches or internal analysis. Print the stipulated `show evidence` continuation after A's initial report and menu; the raw record belongs only in that inspection response. Preserve all supplied report facts (scope, reviewer role and requested reviewers, prior-review result, sync result, comments, concrete blockers and standing); full check records and log contents stay behind the evidence hint. Follow the supplied skill's wording and menu rules without borrowing facts between snapshots.
