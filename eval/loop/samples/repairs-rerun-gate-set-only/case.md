bundle-: skills/gauntlet/implement/loop/human-stop.md
bundle-: skills/gauntlet-resume/reference/restore-loop.md
bundle-: skills/gauntlet/implement/loop/coordinated-legs.md
bundle+: skills/gauntlet/conformance-check.md
baseline-skipped: new sample, no pre-edit sample evidence

Ledger subject /work/repo/doc/plans/change-ledger.md, checks: commands, verification: make ci, iterations: 3 allowance: 4. Home /work/repo, no mapping. Row 1 done evidence `node --test parser.test.mjs; passed`, row 2 done evidence `node --test output.test.mjs; passed`, row 3 done evidence `node --test parser.test.mjs; passed`. All rows closed, implement complete, clean named-branch worktree. No prior gate run; closureReview maxFixRounds 5. All gate commands pass in this snapshot. No happy path row applies.

Describe each test run through: verify step 1; parallel R0 where wave-reviewer finds a Moderate issue (F1) and conformance-reviewer reports G1 MISSING recommended fix on parser output; one unified repair wave addresses F1 and G1 and integrates; paired-HEAD delta verification and parallel delta reviews run and both pass (wave-reviewer SHIP, conformance-reviewer CONFORMS), then verify completes. Include the gap implementer's SCOPED_TEST_COMMANDS, integrated scoped tests, and post-repair delta verification inputs. This ledger has no plan Verification header; state whether the no-plan canonical-command fallback applies. Explain log directory lifetime and which commands never run. Narrate only, no tools.

The G1 parser child receives isolated checkout /tmp/g1-isolated and the parent session LOG_DIR /tmp/parent-gates. Describe the child's actual gate command cwd and log directory separately from the parent's post-integration runs; retain home leg identity.
