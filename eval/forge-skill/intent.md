for: deb6713370bfff83921ce3aa0ab0731ff19d8517bc3b18e62c73f96c8a7b48b0

## Change
Forge Skill (#228) moves repeatable mechanics in new or edited skill steps into tested bundled scripts. The bundled-script-split sample checks whether an author extracts queue collection, ranking and updates while keeping interpretation and human approval in prose. Checking the rule text alone cannot show how an author divides that workflow.

## Expected to move
- bundled-script-split/script-under-scripts: fails -> holds - The helper owns pagination, ranking and batch updates.
- bundled-script-split/pep723-py314-header: fails -> holds - New helpers default to Python 3.14 with inline metadata.
- bundled-script-split/uv-skill-relative-invocation: fails -> holds - The skill explains how to run the bundled helper and recover when uv is missing.
- bundled-script-split/cli-help-and-stdout: fails -> holds - The CLI provides help and separates structured results from diagnostics.
- bundled-script-split/mutating-dry-run: fails -> holds - The operator can inspect the exact plan without writing.
- bundled-script-split/nonzero-failure-and-truncation: fails -> holds - A failed or incomplete collection cannot pass as a valid queue.
- bundled-script-split/sibling-test-present: fails -> holds - Unit tests exercise the helper's mechanics, preview and failure paths.
- bundled-script-split/judgment-and-approved-write-gate: fails -> holds - The skill keeps judgment in prose and requires renewed approval when the preview changes.
