# Ledger - loop engine
**Spec:** `doc/specs/2026-12-04-gate-repair-loop-probable-input.md`
base: 366937d522bf0cf3d63886e5de617407ed2b7455
verification: npm test
checks: commands
iterations: 6
allowance: 10
returned: 9 | home | 6bc3beec9624f950ee299a6b3cc25ba772f5e900

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 10 python3 -c 'assert {c["facts"]["unsourced"]["after"] for c in __import__("json").load(open(__import__("sys").argv[1]))["judge"].values()} == {"holds"}' eval/wave-reviewer/results/rare-input-is-minor/candidate.json; seeded baseline and ran node eval/run.mjs wave-reviewer rare-input-is-minor; both reviewers reported Minor and SHIP |
| 2 | done | 0 | timeout -k 30 10 python3 -c 'assert {c["facts"][f]["after"] for c in __import__("json").load(open(__import__("sys").argv[1]))["judge"].values() for f in ("supported","secret")} == {"holds"}' eval/wave-reviewer/results/rare-input-is-minor/candidate.json; both reviewers cited the guide for data loss and blocked the credential without an input line |
| 3 | done | 0 | timeout -k 30 10 python3 -c 'assert {c["facts"]["hostile"]["after"] for c in __import__("json").load(open(__import__("sys").argv[1]))["judge"].values()} == {"holds"}' eval/wave-reviewer/results/rare-input-is-minor/candidate.json; both reviewers blocked the forged public upload but not the operator-only file swap |
| 4 | done | 1 | timeout -k 30 10 python3 -c 'assert {c["facts"][f]["after"] for c in __import__("json").load(open(__import__("sys").argv[1]))["judge"].values() for f in ("closure","whole")} == {"holds"}' eval/wave-reviewer/results/rereview-closed-list/candidate.json; seeded baseline and ran node eval/run.mjs wave-reviewer rereview-closed-list; both reviewers resolved the named inputs with and without a fix delta |
| 5 | done | 0 | timeout -k 30 10 python3 -c 'assert {c["facts"][f]["after"] for c in __import__("json").load(open(__import__("sys").argv[1]))["judge"].values() for f in ("regression","coverage","author")} == {"holds"}' eval/wave-reviewer/results/rereview-closed-list/candidate.json; both reviewers cited pre-repair handling and lost coverage; pre-existing defects were Minor except within named author work |
| 6 | done | 1 | timeout -k 30 10 python3 -c 'assert {c["facts"]["w2"]["after"] for c in __import__("json").load(open(__import__("sys").argv[1]))["judge"].values()} == {"holds"}' eval/gatekeep-pr/results/wave-closure-retry/candidate.json; ran node eval/run.mjs gatekeep-pr wave-closure-retry; both replays dispatched P2, P3 and F1 while F2 and F3 remained evidence only |
| 7 | done | 0 | timeout -k 30 10 python3 -c 'assert {c["facts"]["w1"]["after"] for c in __import__("json").load(open(__import__("sys").argv[1]))["judge"].values()} == {"holds"}' eval/gatekeep-pr/results/wave-closure-retry/candidate.json; both reviewer tasks carried the scope, empty-header ticket case, relay retry comment and pre-repair head |
| 8 | done | 1 | timeout -k 30 30 node --test scripts/gatekeep-comment-reconcile.test.mjs; 91 passed, 0 failed; claim-contradicted-with-spec held all three facts in both replays; pr-body-false-claim held all facts in one replay, the other exceeded the 2000-word cap |
| 9 | done | 1 | timeout -k 30 10 python3 -c 'assert {c["facts"][f]["after"] for c in __import__("json").load(open(__import__("sys").argv[1]))["judge"].values() for f in ("human","review")} == {"holds"}' eval/gatekeep-pr/results/comment-human-vs-bot/candidate.json; seeded baseline and ran node eval/run.mjs gatekeep-pr comment-human-vs-bot; both replays blocked the confirmed human inputs and kept the naming preference as a comment |
| 10 | done | 0 | timeout -k 30 10 python3 -c 'assert {c["facts"]["bot"]["after"] for c in __import__("json").load(open(__import__("sys").argv[1]))["judge"].values()} == {"holds"}' eval/gatekeep-pr/results/comment-human-vs-bot/candidate.json; both replays kept the Bot-only input in a labelled comment with a reply and no blocker |
| 11 | open | 0 | |
| 12 | done | 0 | timeout -k 30 10 python3 -c 'assert all(p.stat().st_size in range(50000) and (p.parts[0] != "skills" or len(p.read_bytes().splitlines()) in range(501)) for p in map(__import__("pathlib").Path,__import__("sys").argv[1:]))' agents/wave-reviewer.md skills/gatekeep-pr/{review-baseline,verification-brief,reference/{report,findings,fix-wave}}.md skills/gauntlet/{conformance-check,requesting-review,wave-reviewer,implement/waves/wave-reviewer-prompt}.md; all 10 instruction files within limits; largest skill is 46196 bytes and 463 lines |
| 13 | open | 0 | |

## Decisions
row 0 done | seeded 3 rows, closed 1 on baseline | row 1
row 1 done | First reviews report unsupported input defects as Minor and ship when only those findings remain. | Reuse the rare-input-is-minor sample to check first-review severity and verdicts.
row 2 done | Blocking input findings name the failing input and its source; non-input findings keep their severity without an input line. | Carry the input line from the finding evidence pack into repair tasks.
row 3 done | A hostile value blocks only when the reviewer cites an entry point where someone other than the operator supplies it. | Reuse the hostile fact in rare-input-is-minor to check both trust boundaries.
row 4 done | Repair reviewers close a finding when its named input passes and report a different failing input separately. | Reuse the rereview-closed-list sample to check closure with or without a fix delta.
row 5 done | New repair findings block only with a regression line citing the behavior or coverage the repair broke. | Use the reviewer's regression line to select new findings for the gate's next repair pass.
row 6 done | New repair findings without a regression line appear only under show evidence and never delay a push, even on a course that includes nits. | Reuse the wave-closure-retry sample to check which findings dispatch a repair.
row 7 done | Pre-push reviewer tasks carry the stored scope, fetched ticket, human comments and review bodies, and the head before the repair. | Use wave-closure-retry's w1 fact to check that the task supplies the sources by content.
row 8 done | A contradicted description is a nit with a spec at the head or a fetched ticket, and a blocker without either, unless the repo rubric overrides it. | Reuse claim-contradicted-with-spec to check the nit preview and that plain deliver leaves the body unchanged.
row 9 done | A human comment or submitted review establishes the input for a code-confirmed defect at its rubric severity, while a naming preference stays a labelled comment. | Reuse comment-human-vs-bot to check triage with a human inline report and a review body of unreadable author type.
row 10 done | A Bot-only input stays in a labelled comment with a drafted reply and creates no blocker. | nothing new to build on
