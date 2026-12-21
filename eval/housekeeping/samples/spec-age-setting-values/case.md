bundle-: skills/housekeeping/reference/architecture.md
bundle-: skills/housekeeping/reference/card.md
bundle-: skills/housekeeping/reference/select.md

Resume Check at Compile checks for four independent specs-only directory runs. For each run, show the Specs rows to put in checks.md, with the source of each threshold, and the compile-time records to put in findings.md. Stop before running checks.

Each selection includes doc/specs/2025-01-03-layout.md and reads the working tree for its rules. The only difference is the `# housekeeping` block:

1. No overrides file.
2. The block contains `- spec age: 120`.
3. The block contains `- spec age: off`.
4. The block contains `- spec age: soon`.
