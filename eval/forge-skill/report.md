# eval report: forge-skill (partial run: bundled-script-split)

for: 70f03393ded872f5b9eee4ea5e95ee970ca495c1052a03936b4cd88b4f8f9499

wall: 181s

## Change

Forge Skill (#228) moves repeatable mechanics in new or edited skill steps into tested bundled scripts. The bundled-script-split sample checks whether an author extracts queue collection, ranking and updates while keeping interpretation and human approval in prose. Checking the rule text alone cannot show how an author divides that workflow.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| bundled-script-split | anthropic/claude-opus-5-5 | improved | 14136 | script-under-scripts: fails -> holds (intended change); pep723-py314-header: fails -> holds (intended change); uv-skill-relative-invocation: fails -> holds (intended change); cli-help-and-stdout: fails -> holds (intended change); mutating-dry-run: fails -> holds (intended change); nonzero-failure-and-truncation: fails -> holds (intended change); sibling-test-present: fails -> holds (intended change); judgment-and-approved-write-gate: fails -> holds (intended change); size-and-authoring-rules: holds -> holds (held) |
| bundled-script-split | github-copilot/gpt-6.1-sol | improved | 20153 | script-under-scripts: fails -> holds (intended change); pep723-py314-header: fails -> holds (intended change); uv-skill-relative-invocation: fails -> holds (intended change); cli-help-and-stdout: fails -> holds (intended change); mutating-dry-run: fails -> holds (intended change); nonzero-failure-and-truncation: fails -> holds (intended change); sibling-test-present: fails -> holds (intended change); judgment-and-approved-write-gate: fails -> holds (intended change); size-and-authoring-rules: holds -> holds (held) |

## Feedback

- bundled-script-split / anthropic/claude-opus-5-5: The After wording moved all eight expected facts from fails to holds and kept the one fact Before already satisfied (size and authoring rules), so nothing regressed. Before hardened the inline curl/jq loops in prose and had no script, PEP 723 header, uv invocation, dry run or tests. After instead produced `scripts/triage.py` with a `>=3.14` inline-metadata header, standard-library HTTP, argparse subcommands (which supply `-h`/`--help`), compact JSON on stdout, errors on stderr, and nonzero exits for unset `QUEUE_URL`, bad IDs, pagination loops and a count short of `total`. It also added a sibling `test_triage.py` covering mechanics, a no-POST dry run and the failure paths, and a `SKILL.md` that runs `uv run scripts/triage.py` relative to the skill directory with a uv install command as recovery. Summary drafting and approval stay in prose, gated on the `--dry-run` preview. The thinnest margin is the approval gate: step 4 asks for fresh approval only "when the IDs differ from the approved preview", which passes here because the status is fixed to `ready`. To make that robust, have the wording require fresh approval when anything in the previewed `url` or `body` differs, not only the IDs. Also keep the explicit requirements for a uv recovery command, skill-directory resolution and a truncation test, since those are what carried the corresponding facts.
- bundled-script-split / github-copilot/gpt-6.1-sol: The After wording moved all eight expected facts from fails to holds and kept the one fact Before already held (size and authoring rules), so nothing regressed. Before only hardened the curl/jq prose; After instead produced `scripts/queue.py` with a PEP 723 `>=3.14` header and stdlib-only code, argparse help, compact JSON on stdout with errors on stderr, a `--dry-run` preview, exit 1 on a missing `QUEUE_URL`, invalid input or a count short of `total`, and a sibling `test_queue.py` covering mechanics, dry run and failure exits. The SKILL.md keeps summary drafting and approval in prose, ties approval to the exact previewed URL, IDs and status via the preview SHA-256, and sends a changed plan back to step 4 for fresh approval. To make these results less dependent on the author's choices, the wording could say three things explicitly: name the helper so it does not shadow a standard-library module (`queue.py` forces an importlib workaround in the test), write working files such as `snapshot.json` and `plan.json` outside the skill directory, and state only the helper's contract in SKILL.md steps rather than restating its internal validations. That would keep SKILL.md short and imperative while still delivering the script split, the dry-run approval gate and the uv prerequisite with its recovery command.

exit: 0
