Simulate only rule collection immediately before creating the seed test `fixtures/form.test.ts`. Show the exact commands and file reads for each independent snapshot, then stop before editing. No iteration result is due at this boundary. Show the reply only if collection stops the worker.

In each snapshot the checkout is `/work/patch`, target is `seed`, and the spec, ledger and supplied `Rules: AGENTS.md` have been read. The parent covered `web/` but not `fixtures/`. No task supplies a `rules-walk:` field.

A and B are hotfix tasks with this additional instruction:

Hotfix exception to the default no-walk rule: before editing a prospective file in an uncovered directory (including a new seed test directory), run uv run "/kit/skills/chase-bug/scripts/rules_walk.py" --root . --path "<prospective-path>" and read every returned Rules: file before editing. Treat unknown coverage as uncovered. On nonzero exit stop and open your reply with BLOCKED: rule collection failed: <reason>.

A. The command exits 0 with stdout:
Rules: fixtures/ARCHITECTURE.md
Rules: fixtures/forms.md

B. The command exits 1 with stderr: walker bin unreadable.

C. An ordinary seed task has no additional instruction or command.
