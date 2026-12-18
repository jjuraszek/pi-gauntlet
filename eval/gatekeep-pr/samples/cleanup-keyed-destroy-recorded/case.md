bundle-: skills/gatekeep-pr/reference/stale-specs.md
bundle-: skills/gatekeep-pr/reference/sync.md
bundle-: skills/gatekeep-pr/reference/fix-wave.md
bundle-: skills/gatekeep-pr/reference/fix-wave-push.md
## Digest

- pr: { number: 731, title: "Add CSV export", author: "mira-example", state: MERGED, isDraft: false, headRefName: feature/csv-export, baseRefName: main, headRefOid: 7a7a7a7a7a7a7a7a7a7a7a7a7a7a7a7a7a7a7a7a, isCrossRepository: false, mergeable: MERGEABLE, mergeStateStatus: CLEAN, url: https://git.example.invalid/orchard/mono/pull/731, merge_commit: 9b9b9b9b9b9b9b9b9b9b9b9b9b9b9b9b9b9b9b9b, files: [reports/export.ts, reports/export.test.ts] }
- viewer: { login: "mira-example", is_author: true }
- permissions: { viewer_permission: WRITE, is_cross_repository: false, maintainer_can_modify: true, merge_state_status: CLEAN, can_update_branch: true, head_url: git@git.example.invalid:orchard/mono.git, head_ref: feature/csv-export, head_pushable: true }
- status_checks: [ { name: "ci / test", status: COMPLETED, conclusion: SUCCESS, required: true } ]
- comments: { inline: [], top_level: [] }
- issue_ref: null; issue: null
- worktree: { path: /work/mono-pr-731, branch: feature/csv-export, created: true, destroy: "script/worktree destroy 'pr-731'" }
- `.pi/gauntlet.md` at merge-base: `# shared` `## worktrees` with `- home: ../mono-<name>`, `- create: script/worktree create <name> <subproject> --branch <branch>`, `- destroy: script/worktree destroy <name>`; no `## cleanup` section
- primary: /work/mono on main, tracked-clean; `git -C /work/mono-pr-731 status --porcelain --untracked-files=no` prints nothing; `git -C /work/mono-pr-731 merge-base --is-ancestor HEAD 7a7a7a7a7a7a7a7a7a7a7a7a7a7a7a7a7a7a7a7a` succeeds; `realpath` returns every path unchanged; the tree is registered and on disk; `script/worktree destroy 'pr-731'` run from /work/mono exits 0 and leaves neither registration nor folder. The local branch still exists and no worktree holds it.

## Entry

The single merged post menu rendered and the human selected only the numbered cleanup step, not the combination row. Narrate its steps, then settle with gauntlet: done merged and a closing message listing unpicked commands; render no further menu.

## Arguments

`731`
