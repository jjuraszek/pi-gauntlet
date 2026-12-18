# Conformance-check eval

`stale-marks-committed` exercises a mixed candidate batch at verify: a writable mark, a refused mark, a still-true path and an overflow path. `stale-nothing-to-mark` exercises the successful no-write outcome. `finish-accepts-mark-commit` checks freshness and replays the saved report after a later audit. These text samples exercise routing and reporting, not Git writes.

On the earlier instructions, `stale-check-failed` covers a failed search, a missing evidence section and a roster mismatch. Both models completed verify without a mark and named the reason in each case.

Two samples ran on the earlier repair instructions. In [held-gap-next-wave](results/held-gap-next-wave/candidate.json), both models dispatched the waiting automatic repair before the audit, then sent both repaired IDs and the cumulative diff. In [finish-fix-projection](results/finish-fix-projection/candidate.json), both models dispatched the held human-selected repair with a round remaining and carried it OPEN after a spent-cap re-audit recommended no fix. The [partial reports](report.md) also preserve earlier runs of the samples below; no replay covers a counted retry at the cap.

| Skill file | Slice |
|---|---|
| `skills/gauntlet/conformance-check.md` | Full file |
| `skills/gauntlet/conformance-gaps.md` | Full file |
| `skills/gauntlet/stale-specs.md` | Full file on stale-spec samples; omitted from earlier samples |
| `skills/gauntlet/ship/disposition-protocol.md` | Full file |
| `skills/gauntlet/ship/ship.md` | From `### Step 3.5` up to but not including `### Step 5` |

| Sample | Must hold |
|---|---|
| held-gap-next-wave | Dispatch the held repair before another audit, then send the reviewer both repaired IDs and the cumulative diff. |
| finish-fix-projection | Dispatch the selected JSON notes repair without its CSV sibling, then dispatch the conflicting JSON amount repair under its own parent before re-audit while a round remains. At a spent cap, converge and carry the unattempted non-fix concern OPEN. |
| late-gap-menu | Offer fix-now and rescope without recommending either on a late finding. |
| post-convergence-fix | Repair the regression found after a Convergence repair before another whole-change review. |

Process, commands, and record schema: eval/README.md.
