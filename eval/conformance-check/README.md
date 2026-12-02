# Conformance-check eval

The [partial report](report.md) covers four decisions on the current instructions. The [sample records](results/) contain the before and after replies for both replay models; other samples were not rerun.

| Skill file | Slice |
|---|---|
| `skills/gauntlet/conformance-check.md` | Full file |
| `skills/gauntlet/ship/disposition-protocol.md` | Full file |
| `skills/gauntlet/ship/ship.md` | From `### Step 3.5` up to but not including `### Step 5` |

| Sample | Must hold |
|---|---|
| held-gap-next-wave | Dispatch the held repair before another audit, then send the reviewer both repaired IDs and the cumulative diff. |
| finish-fix-projection | Dispatch only the human-selected JSON repair under the parent gap, not its CSV sibling. |
| late-gap-menu | Offer fix-now and rescope without recommending either on a late finding. |
| post-convergence-fix | Repair the regression found after a Convergence repair before another whole-change review. |

Process, commands, and record schema: eval/README.md.
