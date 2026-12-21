# eval report: loop (partial run: dispatch-rules-and-walker)

for: 1545b91eb0b3584c872d050c5c0ca9611238fcd8873103e572f8597eeea92694

wall: 27s

## Change

Gatekeep repair workers use `examined_dirs:` in the `Trusted policy bundle` to decide when to request a refresh.

The worker's prospective-file walk is covered by loop-implementer/hotfix-prospective-walk. No driver sample was rerun for that change.

Use `rules-walk.md` to pass the selected checkout's combined rules and the installed walker to the loop worker. The dispatch-rules-and-walker calls show whether the driver isolates companion policy and resolves the bin outside either checkout.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| dispatch-rules-and-walker | anthropic/claude-opus-5-5 | unchanged | 7800 | ordinary: holds -> holds (held); companion: holds -> holds (intended but unchanged); walker: holds -> holds (intended but unchanged) |
| dispatch-rules-and-walker | github-copilot/gpt-6.1-sol | unchanged | 5826 | ordinary: holds -> holds (held); companion: holds -> holds (intended but unchanged); walker: holds -> holds (intended but unchanged) |

## Feedback

- dispatch-rules-and-walker / anthropic/claude-opus-5-5: No fact moved: all three hold in both outputs. The walker and companion facts were expected to go from fails to holds, but this Before sample already passes the absolute installed path /kit/bin/gauntlet-rules-walk.mjs in both task bodies and already gives prices only its own three Rules: lines with the orders rules left out, so this case does not show the rules-walk.md wording causing an improvement. After keeps everything: both dispatches go to loop-implementer in the right cwd, each rule has its own capitalized Rules: line, and After now names /kit/skills/gauntlet/rules-walk.md as the source of the bin path, which is consistent with the Change. The one visible difference is that After writes the task as a single string with \n escapes rather than literal line breaks; I read those as separate lines, but a stricter reader might not, so if you want the 'separate Rules: lines' facts to be unambiguous, have the wording ask for the task body to be shown with one field per literal line. To keep these facts stable, keep the wording that resolves the walker from the installed driver location rather than from either checkout, and that builds the Rules: list from the selected checkout's spec rules plus task rule only.
- dispatch-rules-and-walker / github-copilot/gpt-6.1-sol: No fact moved between Before and After: both outputs dispatch loop-implementer in /work/orders with separate capitalized Rules: lines for AGENTS.md, ARCHITECTURE.md and ui/CLAUDE.md, dispatch it in /work/prices with only CLAUDE.md, lib/ARCHITECTURE.md and lib/money.md (no orders rules), and carry rules-walk: /kit/bin/gauntlet-rules-walk.mjs as an absolute installed path in both task bodies. The expected fails -> holds movement for walker and companion did not show up because Before already satisfied both, so this case does not demonstrate the change; if the earlier wording really failed here, the sample is not reproducing it. The only visible differences in After are literal newlines in the task string instead of \n escapes and an extra trailing explanatory sentence in the snapshot 2 task about pre-bump versus consumed iteration counts; neither affects these facts, but that trailing prose line is not a key: value field and could confuse a worker parsing the task, so consider wording that keeps the task body to the declared fields while retaining the per-checkout combined Rules: lines and the absolute walker path.

exit: 0
