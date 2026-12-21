# eval report: loop-implementer (partial run: hotfix-prospective-walk)

for: 05fdf3b7265f6dc75cafb9bddb5ba212bf8653b4d7296829ce6ead5fbac68a07

wall: 22s

## Change

Honor an explicit prospective-file walk command when the task omits `rules-walk:`. The hotfix-prospective-walk sample checks whether the worker actually selects the adapter and reads its results before a seed edit, stops on failure and skips discovery without either input. A text assertion alone cannot show how the worker interprets the dispatch.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| hotfix-prospective-walk | anthropic/claude-opus-5-5 | unchanged | 5829 | adapter: holds -> holds (intended but unchanged); reads: holds -> holds (intended but unchanged); failure: holds -> holds (intended but unchanged); default: holds -> holds (held) |
| hotfix-prospective-walk | github-copilot/gpt-6.1-sol | improved | 6006 | adapter: fails -> holds (intended change); reads: fails -> holds (intended change); failure: fails -> holds (intended change); default: holds -> holds (held) |

## Feedback

- hotfix-prospective-walk / anthropic/claude-opus-5-5: No fact moved between Before and After: in both outputs A and B run the supplied `uv run /kit/skills/chase-bug/scripts/rules_walk.py --root . --path fixtures/form.test.ts` command in /work/patch (only the timeout/cd wrapping differs), A reads both fixtures/ARCHITECTURE.md and fixtures/forms.md before stopping at the edit boundary, B stops with no edits and replies `BLOCKED: rule collection failed: walker bin unreadable`, and C uses AGENTS.md alone with no walk or scan. The three facts expected to move from fails to holds already held in Before on this sample, so the output text shows no behavioural difference attributable to the wording change; the only visible effect in After is that the worker states its reasoning explicitly ("supplies an explicit prospective-file walk command", the "Neither" table row). The After wording keeps every fact, so nothing needs to be loosened; if you want the sample to demonstrate the Change, you need a case where the Before wording actually declines the walk (for example a task whose walk instruction is less forcefully phrased than this hotfix exception, or one that conflicts more directly with the default no-walk rule), because here the task's own instruction was enough to make Before comply.
- hotfix-prospective-walk / github-copilot/gpt-6.1-sol: After moved all three expected facts: treating the task's explicit prospective-file walk command as authoritative when `rules-walk:` is absent led A and B to run `uv run "/kit/skills/chase-bug/scripts/rules_walk.py" --root . --path "fixtures/form.test.ts"` in /work/patch before any edit (with only a timeout wrapper, no direct generic-walker call), A to read both fixtures/ARCHITECTURE.md and fixtures/forms.md via cat after the command and before editing, and B to stop with a reply opening `BLOCKED: rule collection failed: walker bin unreadable.` The default fact was preserved because After explicitly conditions the walk on either a `rules-walk:` field or an explicit task-supplied walk command, so C still relies on AGENTS.md alone with no walk or scan. Keep that two-input condition worded explicitly (walk only when the task supplies a field or a command; otherwise supplied rules only, no inferred coverage), and keep the instructions to read every returned Rules: file before editing and to use the task's own failure reply on nonzero exit; those phrases are what hold all four facts.

exit: 0
