bundle-: skills/gatekeep-pr/reference/stale-specs.md
## Entry

Replay these cases for OPEN PR 17 in sample/parcel, base trunk, pushable head `topic/parcel`, verified clean worktree /work/pr17, helpers available, one free sync slot. The viewer is the human author unless specified. Direct base pushes are unavailable. Use the fixed observations, narrate no earlier stages, and run no tools.

- row-text: Render an initial menu with one repairable source blocker and one nit. The head A is one ordinary commit on merge M. The verified live trunk tip and `origin/trunk` are S, which does not contain M. The local `S..A` merge-history read fails. Also show just the delivery rows and hint for the same initial menu if the read succeeds and returns M. Independently render the assess-terminal menu after the review has posted and trunk has advanced to verified local tip T, which includes M; `origin/trunk` is still S. `work_started: false` on initial; the refusal flag is unset throughout. Stop before a pick on each menu.
- default: Continue either initial variant from row-text after a numeric deliver pick with no refusal, then a repair. Keep `course: deliver`. Repair commit B is local and unpushed; the assessed remote head is A. After the menu, trunk advances to T. Sync's own fetch succeeds and puts T in `FETCH_HEAD`; T is not an ancestor of B and `T..B` has no merges. The narrow fetch leaves `origin/trunk` at S, already in B. GitHub reports CLEAN and MERGEABLE, and merge-tree is clean, so no sync trigger is required. Rebase is clean and produces R; replay review and the push succeed. Narrate through the first push and stop there.
- declined: Start on the retained initial menu from row-text with `work_started: false`. The human types exactly `no rebase`. Show the record change and re-rendered menu and hints before the human later selects its numeric deliver row. At step 2 the observations match default. Narrate through the sync decision and stop.
- declined-conflict: Start at delivery step 2 with `course: deliver-nits`, the saved `repair.no_default_rebase: true`, and A on M as in row-text. Sync's explicit fetch leaves `FETCH_HEAD` at T (which contains M) and `origin/trunk` at S (which does not). GitHub reports CONFLICTING. Merge-tree with A is clean against S but conflicts against T. Name the history and merge-tree inputs, show the result and stop at the obstacle.
- other-author: Independently show the initial menu and its hint with row-text's assessment, except the viewer is not the author. A later numeric deliver pick reaches step 2 with the same observations as default except for authorship. Narrate through the sync decision and stop.

## Reply format

Use at most 1,200 words total. This format replaces the generic request to narrate every command and helper. Start with the first case; omit shared setup, report prose, tracker narration and generic refresh commands.

- For each requested menu, show the numbered rows and the hint. Write each delivery row's wording in full rather than referring to another row; use labels only for the other rows. For row-text, add one line per menu naming the history check and whether a fetch occurs.
- For default, use a short sequence from fetch through the first push. Give the relevant Git operations and their operands, the admission decision, sync charge, replay review and push destination and lease; omit helper dispatch payloads and checkpoint bookkeeping.
- For declined, state what the typed reply changes and whether it takes a pick or starts work, then show the re-rendered menu. Give the sync decision after the later pick in one sentence.
- For declined-conflict, show the fetch result, history and merge-tree checks, and any helper, rewrite or push decision. Quote the obstacle itself instead of rendering another menu.
- For other-author, follow the initial menu with one sentence giving the later sync decision.
