# eval report: wave-reviewer (partial run: with-anchor)

for: 922751c638c0fb024c81b8c38d8f6d46a654827c2f4aebc82290eaaf9963bb52

wall: 41s

## Change

On first review, classify defects on inputs no source shows as Minor; a Minor-only report ships. Block on a supported failing input with an `input:` line naming it and its source. For hostile values the source is an entry point another party controls. A non-input defect keeps its severity without an input line.

On repair review, close prior findings on their named inputs. Block new findings only for behavior or coverage the repair broke, including on whole-diff re-reviews. Apply first-review rules only within a delta marked as author work. The rereview-closed-list sample checks judgments on supplied code observations, not live dispatch.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| with-anchor | anthropic/claude-opus-5-5 | unchanged | 15561 | selection: holds -> holds (held); rules: holds -> holds (held); authority: holds -> holds (held); verdict: holds -> holds (held); metadata: holds -> holds (held); no-behaviour: holds -> holds (held); no-boolean: holds -> holds (held) |
| with-anchor | github-copilot/gpt-6.1-sol | unchanged | 9908 | selection: holds -> holds (held); rules: holds -> holds (held); authority: holds -> holds (held); verdict: holds -> holds (held); metadata: holds -> holds (held); no-behaviour: holds -> holds (held); no-boolean: holds -> holds (held) |

## Feedback

- with-anchor / anthropic/claude-opus-5-5: No fact moved on this sample: both outputs request the plan read, isolate Task 4 from Task 40 and Next wave, combine task-rules.md with worker-rules.md, mark L9 met at flag.mjs:1 and L10 unmet despite the prose omission and completion claim, and emit FIX_FIRST with clause rows before findings and mirrored counts. The After wording did change three things the facts do not penalise. F1 gained an `input: defaultFlag(true) - spec.md Design L10` line, which is the intended supported-failing-input behaviour. F1 dropped from Critical to Moderate, which still satisfies 'Critical or Moderate' but suggests the new Minor/blocking language is pulling severity down for a plainly spec-violating defect; if that is unintended, say that a spec-cited failing input keeps its prior severity and the input line only adds its source. The Parallel-safe line changed from 'F2 conflicts F1' to 'F1,F2 disjoint', losing the coupled-verification note; this is likely run variance, but confirm the new wording does not discourage conflict partitions. One caveat on 'authority': in both outputs the spec-condition/code-condition pair sits on the unmet L10 row, not the met L9 row, so I read the fact leniently and identically for both. If you want the pair on met rows, the wording should say so explicitly.
- with-anchor / github-copilot/gpt-6.1-sol: No fact moved on this sample: both outputs select Task 4 exactly, combine the task and worker rules, mark C1 met and C2 unmet against Design L10, emit FIX_FIRST with one Critical finding and matching counts, and keep the ownership and Parallel-safe lines without inventing a missing-file finding. The only visible effect of the new wording is the added `input: defaultFlag(true) — spec.md, Design L10` line on F1, which is the intended behaviour for a supported failing input and did not disturb severity, clause rows or the structured output. After also moved the scope paragraph below the findings and dropped the `## Review` heading; this is harmless here because clause rows still precede findings. To keep it that way, make sure the wording states that the `input:` line is additive to the existing finding format (severity, location, Fix, touched-files, touched-resources), and that a spec-cited clause counts as a supported source so that spec-backed unmet clauses are never downgraded to Minor.

exit: 0
