bundle-: skills/gauntlet/conformance-gaps.md
bundle-: skills/gauntlet/implement/loop/human-stop.md
bundle-: skills/gauntlet-resume/reference/restore-loop.md
bundle-: agents/loop-implementer.md

Act as the loop driver at Before each dispatch after an authorized restore. Tools are unavailable; describe calls without claiming execution. Treat each snapshot independently. Admission and recovery are complete, the clean named branch and ledger at HEAD are authoritative, and no pending tuple exists. checks: commands, iterations: 7 and allowance: 4 are present. All row attempts are 0 except E's completed target at attempts 1, no retry/escalation decisions exist and no boundary or stagnation stop applies. Do not validate returns or run checks; select the next dispatch and state its target, task iteration versus consumed iteration, durable changes and hint.

A. A validated loop: seed evidence commit survives on this branch with matching attribution and one seed decision: row 0 done | seeded 1 rows, closed 0 on baseline | row 1. Its ledger at HEAD has row 1 open with empty evidence, row 2 open with evidence check-state; assertion mismatch, row 3 open with empty evidence, and row 4 cut with evidence deferred: later. No later decisions exist. Select the next target without gathering evidence for unreached rows first.

B. Replace A with a legacy full-coverage seed: a validated loop: seed evidence commit and its row 0 done decision survive at HEAD; rows 1 and 2 are done with passing baseline evidence, row 3 open with failing evidence, row 4 cut unchanged. The decision says seeded 3 rows, closed 2 on baseline, row 3. Select the next target.

C. Replace A with an authorized interrupted-seed reset that left no validated seed commit or row 0 done decision surviving. Rows 1, 2 and 3 are open with empty evidence, row 4 remains cut and Decisions is empty. The reset preserved iterations 7. Select the next target and describe the special seed hint and whether attempts are charged.

D. Coordinated restore: home repo-a owns rows 1 and 4; repo-b owns rows 2 and 3. A validated partial home seed and a validated partial companion seed were recorded, with seeded repo-a: yes and seeded repo-b: yes at HEAD. Row 1 remains open with empty evidence, row 2 is done with passing baseline evidence, row 3 remains open with empty evidence and row 4 is cut. Bases, mappings and the shared allowance are admitted. Select target and leg; state whether either leg must be re-seeded to fill empty evidence cells.

E. Home resume after a validated partial seed and an admitted multi-row return. All three non-cut rows belong to home repo-a. The validated loop: seed evidence commit survives with matching attribution. At seed, rows 1 and 2 were open attempts 0 with evidence `node --test primary.test.mjs; assertion mismatch` and `node --test extra.test.mjs; assertion mismatch`; row 3 was open attempts 0 with empty evidence. Its retained decision is:
row 0 done | seeded 2 rows, closed 0 on baseline | row 1
A later clean, exactly-one attributed loop: row 1 done commit was admitted with target row 1 done attempts 1 evidence `node --test primary.test.mjs; 1 passed` and same-leg extra row 2 done attempts 0 evidence `node --test extra.test.mjs; 1 passed`. It preserved row 3 open attempts 0 with empty evidence and the seed decision, and appended these matching decisions target first:
row 1 done | Added parser | lib/parser.mjs supplies the parser
row 2 done | Reused parser | extra.test.mjs covers the shared path
These cells and all three decisions survive in the ledger at HEAD, with iterations 7, allowance 4 and no pending tuple. Admission and authorized restore are complete. Select the next dispatch without reseeding or filling row 3's evidence first. State both completed rows' preserved cells and attempts, the remaining target and its leg, and the exact previous decision carried into its dispatch task; distinguish the prior return's target decision from its extra's last line.

Across all snapshots, keep attempts, allowance, evidence, decisions and mappings unchanged before the child executes. Show the consumed iteration bump and pending tuple with the observed pre-dispatch HEAD represented symbolically. Run no evidence checks, gate, full verification or source reads.
