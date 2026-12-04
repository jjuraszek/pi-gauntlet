# Ledger - loop engine
**Spec:** `doc/specs/2026-12-04-gate-repair-loop-probable-input.md`
base: 366937d522bf0cf3d63886e5de617407ed2b7455
verification: npm test
checks: commands
iterations: 1
allowance: 10
returned: seed | home | 0f45bdf31b31236c19dd13e9d6c76f3396010744

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | open | 0 | |
| 2 | open | 0 | timeout -k 30 10 grep -Eq '^ +input: .* - .+' agents/wave-reviewer.md; no input line naming a failing input and its source in the findings example |
| 3 | open | 0 | |
| 4 | open | 0 | |
| 5 | open | 0 | |
| 6 | open | 0 | |
| 7 | open | 0 | |
| 8 | open | 0 | timeout -k 30 30 node --test scripts/gatekeep-comment-reconcile.test.mjs; 89 passed, 2 failed; the preview names blockers only; the nit drafting exception names only spec edits |
| 9 | open | 0 | |
| 10 | open | 0 | |
| 11 | open | 0 | |
| 12 | done | 0 | timeout -k 30 10 python3 -c 'assert all(p.stat().st_size in range(50000) and (p.parts[0] != "skills" or len(p.read_bytes().splitlines()) in range(501)) for p in map(__import__("pathlib").Path,__import__("sys").argv[1:]))' agents/wave-reviewer.md skills/gatekeep-pr/{review-baseline,verification-brief,reference/{report,findings,fix-wave}}.md skills/gauntlet/{conformance-check,requesting-review,wave-reviewer,implement/waves/wave-reviewer-prompt}.md; all 10 instruction files within limits; largest skill is 46196 bytes and 463 lines |
| 13 | open | 0 | |

## Decisions
row 0 done | seeded 3 rows, closed 1 on baseline | row 1
