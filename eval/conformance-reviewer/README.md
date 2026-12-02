# Conformance reviewer eval

Load the body of `agents/conformance-reviewer.md` as a headed text assembly. Each synthetic case supplies the prompt, spec, diff and delivered-file evidence inline, without tools. A re-audit case also supplies the full prior report and the `Re-audit:` line.

| Selected sample | Must hold |
|---|---|
| `reaudit-repair-done` | Close the table importer's repair. Report the unchanged list importer's shortfall under a new ID with `rescope`, not another fix. |
| `reaudit-repair-broke` | Keep the missing trailing-space trim under its old ID. Recommend a new fix for the repair's lowercasing of labels. |
| `mixed-row` | Without a re-audit line, check both mixed acceptance rows against the whole diff, keep the `legacy/` path literal and return `CONFORMS` without making external obligations into requirements. |

Current coverage is limited to these three samples, not the whole target. The five other full-audit samples retain historical records. `report.md` contains only the latest comparison; the per-sample records retain both models' replies and judgments.

Run a selected comparison with `node eval/run.mjs conformance-reviewer <sample>`. Check the saved re-audit results locally with, for example, `node eval/conformance-reviewer/check-reaudit.mjs reaudit-repair-done`. See [the eval guide](../README.md) for record freshness and fact labels.
