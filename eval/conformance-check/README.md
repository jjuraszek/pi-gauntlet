# Conformance-check eval

The [partial reports](report.md) cover the finish-time and automatic wave decisions on the current instructions. The menu and post-Convergence reports are from the preceding assembly. The [sample records](results/) contain the before and after replies for both models; no replay tests a finish-time projection held at the cap.

| Skill file | Slice |
|---|---|
| `skills/gauntlet/conformance-check.md` | Full file |
| `skills/gauntlet/ship/disposition-protocol.md` | Full file |
| `skills/gauntlet/ship/ship.md` | From `### Step 3.5` up to but not including `### Step 5` |

| Sample | Must hold |
|---|---|
| held-gap-next-wave | Dispatch the held repair before another audit, then send the reviewer both repaired IDs and the cumulative diff. |
| finish-fix-projection | Dispatch the selected JSON notes repair without its CSV sibling, then dispatch the conflicting JSON amount repair under its own parent before re-audit. |
| late-gap-menu | Offer fix-now and rescope without recommending either on a late finding. |
| post-convergence-fix | Repair the regression found after a Convergence repair before another whole-change review. |

Process, commands, and record schema: eval/README.md.
