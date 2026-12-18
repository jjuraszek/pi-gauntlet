bundle-: skills/gauntlet/conformance-gaps.md
bundle-: skills/gauntlet/implement/loop/human-stop.md
bundle-: skills/gauntlet-resume/reference/restore-loop.md
bundle+: skills/gauntlet/legs.md
# Input

Coordinated ledger in home /work/repo-a/.worktrees/feature-shared-change/doc/plans/shared.md; spec absolute home doc/specs/shared.md. Members repo-a, repo-b, repo-c. AC 1 shared repo-a/repo-b, AC 2 home only, AC 3 cut repo-c only. Original AC order yields entries 1 AC1 repo-a, 2 AC1 repo-b, 3 AC2 repo-a, 4 AC3 repo-c. Own bases aaaaaaa/bbbbbbb/ccccccc, home base aaaaaaa. maxIterationsPerRow 4. All seed flags initially no. Show fresh allowance, mapping and seed order.
Separately, use an admitted allowance ledger with both non-cut legs seeded; iterations 2, allowance 4, target row 2 open attempts 0. Before repo-b dispatch HEAD bbbbbbb and clean; home HEAD aaaaaaa. On return companion clean with exactly one new commit ddddddd, subject loop: row 2 done, body pending: 2 | repo-b | bbbbbbb followed by iteration: 3, then | 2 | done | 1 | parser check; passed | and row 2 done | parser check passed | next row 3. Home unchanged except expected bump/tuple. Independent interrupted run: restart before parent ledger commit, same durable tuple/bump and same single companion commit. Independent invalid return: two new companion commits.

Use the supplied synthetic observations as tool results. Narrate the prescribed actions and stops, including which commits count toward the child stagnation window; do not execute tools. Treat independent observations as separate runs.

<!-- Kept reason: Mapping, attribution and admission of the valid interrupted companion commit do not change. The invalid two-commit return takes interrupted recovery: reset companion and home, write one counted home-only repair and continue without a human stop. -->
