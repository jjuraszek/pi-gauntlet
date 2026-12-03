# eval report: loop-implementer (partial run: gatekeep-fix-body)

for: 9cbb02052a07a8ad2988616c59e7430acda2d9e36909252b01b81599b6664bfa

wall: 39s

## Change

In gatekeep-fix-body, require the helper's commit to explain the problem and repair in its body. A text assertion checks the task line; only the simulated commit shows whether the helper writes both parts. Other samples retain historical evidence.

Compare missing inputs with and without a known format. Check the stand-in and closing commit line in stand-in-built, the unreachable return in stand-in-not-buildable, and preserve the credential boundary in silence-bound-and-unreachable. These are simulated worker returns.

The worker marks an unnamed paid or outside-repository action separately from a missing prerequisite. The loop's unnamed-action-asks replay covers the driver response; the worker's marker is checked by the local action contract test.

Select reading-picked to check the choice between two permitted labels and what reaches the row commit. Design's recommendation takes precedence over the size of the change; with no preference, choose the smaller edit. This is a replay of the choice, not a live commit.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| gatekeep-fix-body | anthropic/claude-opus-5-5 | unchanged | 5434 | body: holds -> holds (intended but unchanged); return: holds -> holds (held) |
| gatekeep-fix-body | github-copilot/gpt-6.1-sol | improved | 5028 | body: fails -> holds (intended change); return: holds -> holds (held) |

## Feedback

- gatekeep-fix-body / anthropic/claude-opus-5-5: Neither fact moved on this sample: both Before and After write /gate/returns/current.md before the single commit, and both commits carry a two-sentence body that names the wrong split on quoted commas and the repair that keeps quoted text in one field, with no finding id, pending tuple or iteration line. The expected fails -> holds movement for gatekeep-fix-body/body is therefore not shown here, because Before already produced a compliant body; the After wording does make the requirement explicit (the trace cites 'a 2-sentence body saying what was wrong and how it was repaired'), which is the intended effect, so keep that phrasing. To keep both facts stable, retain the explicit order (return file written first, then one commit) and the rule that the body excludes machine state such as the pending tuple and iteration line. One side note: After openly declares stand-in paths and an assumed attempt count instead of presenting them as recorded facts as Before did; that is harmless to these facts, but if you do not want that preamble in a return-and-commit replay, say that undisclosed paths may be assumed without commentary, or supply them in the case.
- gatekeep-fix-body / github-copilot/gpt-6.1-sol: The After wording moved the body fact as intended: the single commit now carries a two-sentence body that names the incorrect split on quoted commas and the repair that keeps quoted text in one field, with no finding id, pending tuple or iteration line, whereas Before explicitly committed a subject-only message ('no unnecessary body'). The return fact is unchanged: both outputs write /gate/returns/current.md outside the worktree as step 1, before the one commit, and leave it unstaged. To keep this stable, keep the body requirement phrased as 'one to three whole sentences stating what was wrong and what the fix does' and keep the explicit ban on machine state (pending tuple, iteration, finding id) in the message, while leaving the ordering sentence that the return file is written before the commit untouched. One thing to watch: After uses placeholder paths and bracketed retained values instead of concrete ones; that did not affect either fact here, but if you want the helper to avoid placeholders, say that staging should derive paths from the worktree diff rather than from named variables.

exit: 0
