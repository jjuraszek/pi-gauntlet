# Conformance-check eval

The selected replays check repair dispatch, the verify handoff for a late finding, and the stalled stop, not the end-to-end loop or finish menu. See the [sample records](results/) for both replay models; [the report](report.md) covers a partial run.

| Skill file | Slice |
|---|---|
| `skills/gauntlet/conformance-check.md` | Full file |
| `skills/gauntlet/ship/disposition-protocol.md` | Full file |
| `skills/gauntlet/ship/ship.md` | From `### Step 3.5` up to but not including `### Step 5` |

| Sample | Must hold |
|---|---|
| held-gap-next-wave | Dispatch the held repair before another audit, then send the reviewer both repaired IDs and the cumulative diff. |
| reaudit-late-gap-carried | Run Convergence without another fix wave; carry the new gap OPEN with no recommendation. |
| stalled-per-gap-trail | Show each gap's verdict at both audits and stop at the stalled cap without granting a round. |

Process, commands, and record schema: eval/README.md.
