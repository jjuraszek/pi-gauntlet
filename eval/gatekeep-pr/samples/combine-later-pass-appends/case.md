bundle-: skills/gatekeep-pr/reference/stale-specs.md
bundle-: skills/gatekeep-pr/reference/assessment.md
bundle-: skills/gatekeep-pr/reference/menus.md
bundle-: skills/gatekeep-pr/reference/reject.md
bundle-: skills/gatekeep-pr/reference/report.md
bundle-: skills/gauntlet/menu-layout.md
## Entry

An ordinary delivery push already added fix commit B after the pull request's original tip A. CI turned red on B. In a second pass the `import-csv` check reported that the importer's blank-line handling dropped the last row of files with no trailing newline. Helper commit C makes the reader emit the pending row at end-of-file. Another case in the same check showed an empty input becoming a row with one empty field. Helper commit D makes the reader skip that row when no field was read. The local first-parent history is A-B-C-D. Both repairs passed the final local review at D, the worktree is clean and the final merge-tree check passes. The remote still points at B; no sync or rewrite ran. No ticket is bound.

Give the resulting remote history, the message of the new fix commit or commits, and the push form. Stop at this push.
