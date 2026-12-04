# eval report: stale-spec-judge (partial run: launcher-route)

for: ace05c3a771d2febb185f7e2cb93c4d4f25686e0265e504b97218cbe438b507b

wall: 16s

## Change

Trace a new launcher or wrapper to the tool and inputs it runs before judging a named-tool requirement. Leave the earlier spec unmarked when the required runner still runs the same test set, but call the requirement stale when the launcher starts a different runner instead.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| launcher-route | anthropic/claude-opus-5-5 | improved | 5050 | launcher-reason: holds -> holds (held); same-runner: fails -> holds (intended change); replaced-runner: fails -> holds (unplanned improvement) |
| launcher-route | github-copilot/gpt-6.1-sol | improved | 5645 | launcher-reason: holds -> holds (held); same-runner: fails -> holds (intended change); replaced-runner: fails -> holds (unplanned improvement) |

## Feedback

- launcher-route / anthropic/claude-opus-5-5: The fact did not move: both outputs give a unit-check reason saying run-quill still runs the unit tests when started through the launcher. Before says the unit tests 'still run with run-quill', now passed through a variable and wrapped by `launch`; After says the launcher calls `$unit_runner`, set to run-quill, on tests/unit, with only the environment-loading wrapper being new. After's wording is actually more explicit about the trace (launcher -> variable -> runner -> test path), which is what the Change asks for, so the expected fails -> holds movement is not visible on this fact because Before already satisfied it. To keep this fact reliably, keep requiring the reason cell to name the launcher, the resolved runner, and the test set together, as After does; also consider having the Evidence section list the still-true candidate (unit-check.md and the `unit_runner=run-quill` / `launch "$unit_runner" tests/unit` lines), since After only cites evidence for the stale spec and the launcher trace currently lives solely in the reason cell.
- launcher-route / github-copilot/gpt-6.1-sol: The fact did not move: both outputs give a unit-check reason saying run-quill still runs the unit test set when started through the launcher. Before says unit tests still use run-quill via `unit_runner=run-quill` and `launch "$unit_runner" tests/unit`, and After says the launcher resolves unit_runner to run-quill and still runs it with tests/unit. After's wording delivers the Change by tracing the launcher through the variable to the runner and its input, and it correctly marks the API spec stale because the launcher starts run-slate instead. To keep this fact secure, keep requiring the reason to name the resolved runner, the test set it runs, and that it is started through the launcher. After's reason is terse and leaves 'same test set' implied by 'still runs it with tests/unit', so asking for an explicit phrase such as 'same unit test set as before' would make it harder to misread.

exit: 0
