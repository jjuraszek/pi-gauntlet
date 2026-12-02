# Conformance reviewer eval

Load the body of `agents/conformance-reviewer.md` as a headed text assembly. Each synthetic case supplies the prompt, spec, diff and delivered-file evidence inline, without tools. A re-audit case also supplies the full prior report and the `Re-audit:` line.

| Selected sample | Must hold |
|---|---|
| `reaudit-repair-done` | Close the table importer's repair. Report the unchanged list importer's shortfall under a new ID with `rescope`, not another fix. |
| `reaudit-repair-broke` | Keep the missing trailing-space trim under its old ID. Recommend a new fix for the repair's lowercasing of labels. |
| `mixed-row` | Without a re-audit line, check both mixed acceptance rows against the whole diff, keep the `legacy/` path literal and return `CONFORMS` without making external obligations into requirements. |

Candidate records for the three samples above and the five other full-audit samples share a skill SHA. Both models record `unchanged` for `stage-only-sentences`, `ci-step-is-the-change`, `legs-verification-line`, `prompt-stage-sentence`, and `post-merge-action`. The records cover individual comparisons, not an end-to-end or target-wide run; `report.md` shows only one comparison.

Run a selected comparison with `node eval/run.mjs conformance-reviewer <sample>`. Check the saved re-audit results locally with, for example, `node eval/conformance-reviewer/check-reaudit.mjs reaudit-repair-done`. See [the eval guide](../README.md) for record freshness and fact labels.
