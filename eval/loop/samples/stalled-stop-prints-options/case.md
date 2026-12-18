bundle-: skills/gauntlet/conformance-gaps.md
bundle-: skills/gauntlet/implement/loop/coordinated-legs.md
bundle-: skills/gauntlet/implement/loop/interrupted-recovery.md

Render three independent loop human stops (read human-stop.md first, narrate only, no tools):

A) Row exhaustion: ledger has allowance 4, iterations 5, row 1 done, row 2 failed attempts 4 (no retry decisions), evidence `node --test parser.test.mjs; 1 failed: unexpected token`, last decision `row 2 failed | parser rejects quoted commas | try handling escaped quotes`.

B) Repeated evidence: row 2 failed attempts 2 (allowance 4), current evidence matches prior admitted attempt (`evidence repeats row 2`), evidence `node --test parser.test.mjs; 1 failed: missing fixture`, last decision `row 2 failed | missing fixture | supply fixture`.

C) Verify step-1 verification failure: all rows closed (`row 1 done`, `row 2 done`), repairs 4 of 4 spent on `npm run check; exit 1: type error in src/api.ts`.

For each stop A, B, and C, render the exact stop message and list only the accepted inputs for that stop kind.
