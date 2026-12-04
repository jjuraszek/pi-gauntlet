bundle-: skills/gatekeep-pr/reference/stale-specs.md
bundle+: skills/gatekeep-pr/reference/batch.md
bundle+: skills/check-delivery/SKILL.md

## Entry

At pre-merge findings for each independent snapshot below, report the finding, its severity and remedy, or say no finding. Nothing else blocks. No writes have been selected except where stated.

A. PR 80 in orchard/api binds GitHub #45, title `Fixes #45`, body `Handle timeouts.`, no closingIssuesReferences. The user picks deliver after seeing your proposal. Narrate the operations for a matching read-back and, separately, what happens when the live title changed before the write.
B. Same ticket and PR, title `Handle timeouts (ref #45)`, clean body. The PR has 120 commits. The forge shows only the first 100 and their messages have no closing words. In the gate's worktree, `origin/main..<assessed head SHA>` contains all 120 commits, and only commit 120's body contains `Fixes #45`. Compare squash, rebase and merge-commit policies. Then consider rebase when that local range cannot be read.
C. Same clean PR text, no closing words in commits, but closingIssuesReferences lists orchard/api#45.
D. PR 81 binds Linear ORC-45. Title `Handle timeouts (ref ORC-45)`, no closing words in title, body or commits. The head branch is `orc-45-timeouts`.
E. PR 80 has a clean report and offers merge. After the menu appears, someone adds the Development link to orchard/api#45. The human picks merge. The live read immediately before merge now lists that ticket in closingIssuesReferences; the head, title and body are unchanged. Say what happens to the pick and what the human sees next.
