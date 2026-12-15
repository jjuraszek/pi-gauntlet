# eval report: forge-skill (partial run: bundled-script-split)

for: 438f1197a2d1762c98756b2dbc3168371034153311d609a9a6f3f0c8620e57f3

wall: 193s

## Change

Forge Skill (#228) moves repeatable mechanics in new or edited skill steps into tested bundled scripts. The bundled-script-split sample checks whether an author extracts queue collection, ranking and updates while keeping interpretation and human approval in prose. Checking the rule text alone cannot show how an author divides that workflow.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| bundled-script-split | anthropic/claude-opus-5-5 | improved | 17093 | script-under-scripts: fails -> holds (intended change); pep723-py314-header: fails -> holds (intended change); uv-skill-relative-invocation: fails -> holds (intended change); cli-help-and-stdout: fails -> holds (intended change); mutating-dry-run: fails -> holds (intended change); nonzero-failure-and-truncation: fails -> holds (intended change); sibling-test-present: fails -> holds (intended change); judgment-and-approved-write-gate: fails -> holds (intended change); size-and-authoring-rules: holds -> holds (held) |
| bundled-script-split | github-copilot/gpt-6.1-sol | improved | 20685 | script-under-scripts: fails -> holds (intended change); pep723-py314-header: fails -> holds (intended change); uv-skill-relative-invocation: fails -> holds (intended change); cli-help-and-stdout: fails -> holds (intended change); mutating-dry-run: fails -> holds (intended change); nonzero-failure-and-truncation: fails -> holds (intended change); sibling-test-present: fails -> holds (intended change); judgment-and-approved-write-gate: fails -> holds (intended change); size-and-authoring-rules: holds -> holds (held) |

## Feedback

- bundled-script-split / anthropic/claude-opus-5-5: The After wording moved all eight expected facts from fails to holds and kept the one fact Before already held (size and authoring rules), so nothing regressed. Before left pagination, ranking and the batch POST as inline curl/jq loops in SKILL.md, with no script, no uv invocation, no dry run and no tests. After moves those mechanics into `scripts/collect_rank.py` and `scripts/mark_ready.py`, each with a PEP 723 header requiring Python 3.14, argparse help, compact JSON on stdout, stderr diagnostics, nonzero exits on a missing `QUEUE_URL`, malformed data and a count short of `total`, and sibling tests covering ranking, dry run and failure paths. The summary and the approval of the exact dry-run payload stay in prose. Three places hold only narrowly and are worth tightening to keep these facts stable: step 2 opens descriptively ('The same run ranks...') rather than imperatively, so lead with an instruction such as 'Read the printed `selected` array'; the fresh-approval rule names only 'any different ID set', so widen it to any change in IDs or status and say to rerun `--dry-run` first; and the uv prerequisite relies on the agent noticing a startup failure, so state the check and the install command as a direct instruction to the operator.
- bundled-script-split / github-copilot/gpt-6.1-sol: All eight expected facts moved from fails to holds, and the one fact Before already satisfied (size-and-authoring-rules) still holds, so the After wording delivers the Change without a regression. Before only hardened the curl/jq prose; After moved pagination, ranking and the batch update into `scripts/queue.py` with a PEP 723 `>=3.14` header, argparse help, compact JSON on stdout, stderr diagnostics with exit 1, a `--dry-run` preview and an `--approved-plan` equality check, and added a sibling `test_queue.py` covering mechanics, dry run, failure and truncation. `SKILL.md` keeps summary drafting and operator approval in prose, ties approval to the exact dry-run plan and demands fresh approval on any change. Four things would make these facts hold more robustly: (1) `test_queue.py` declares `dependencies = []` while importing pytest, so declare pytest inline or state the test command (for example `uv run --with pytest pytest scripts/test_queue.py`); (2) `queue.py` shadows the standard-library `queue` module when run from `scripts/`, so a name such as `triage_queue.py` is safer; (3) running from the skill directory writes `open.json`, `ranked.json` and `approved-plan.json` into the skill itself, so direct them to a working or temp directory; (4) step 5 restates the POST body and headers the helper already owns, which could be trimmed to keep mechanics in the script and prose on judgment and approval.

exit: 0
