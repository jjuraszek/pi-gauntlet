# Live-tool brainstorming replay

This harness replays brainstorming checklist steps 3-5 through the Pi SDK against real checkouts of a consumer repo. It extracts historical cases, runs a live-tool scout under two skill variants, resumes the driver at step 4, and uses a user simulator restricted to recorded answers. Three judges compare the before/after transcripts by majority vote. P1 and P2 are positive cases; N1 is the negative control.

The [parent eval](../README.md) uses frozen fixtures and no tools. This replay measures discovery as well as message shape: scouts and drivers read the consumer checkout, and drivers have editing tools. Checkouts and agent homes are isolated in scratch directories; tracker CLIs are unavailable. Model calls are manual, not part of CI. [results.md](results.md) retains the three experiment verdict tables without model identities or rationales.

## Run

Provide a private `cases.json` beside `run-all.mjs`, using [cases.example.json](cases.example.json) as the contract, then run from this directory:

```bash
node run-all.mjs
node run-all.mjs --smoke
node run-all.mjs --only P1,P2 --reps 2
```

`--smoke` selects the first case, candidate, and judge, with one repetition. `--only` selects comma-separated case labels; `--reps` overrides the configured repetition count. A full run uses all configured judges. Each run deletes the existing `runs/` and `report.md`, extracts cases, prepares variants, runs scouts and drivers, judges cells, and writes `report.md`. It also writes `variants.json` with skill hashes and scratch paths. Treat these generated files as private local artifacts, not commit inputs.

The runner reports `pass`, `fail`, or `not demonstrated` in the report and console; the outcome is not an exit-code gate. The original pass clause requires exactly one candidate with a compliant baseline, all cells resolved without regression, and progression on that candidate. The final recorded run is not demonstrated under that clause.

## Configuration and case extraction

The top-level contract contains:

- `piPackage`: absolute path to the installed SDK package, including `dist/index.js` and its TypeBox dependency.
- `agentDir`: agent directory containing `auth.json` and `models.json` for the model runtime.
- `sessionsDir`: root of the historical Pi session store.
- `scoutPersona`: absolute path to the scout persona Markdown file.
- `gauntletWorktree`: checkout with the after-scout's skill and bundled spec index, plus installed `node_modules/yaml`.
- `gauntletBaseCommit`: immutable commit in that checkout containing the before-scout's skill and bundled spec index.
- `consumerRepo`: local consumer Git repo with each case's base commit and shipped spec available at `HEAD`.
- `models`: `candidates` array, `scout`, `judges` array, and `userSim`; values use `provider/model` with an optional `:thinking` suffix. Configure two candidates and three judges for the full comparison.
- `reps` and `turnCap`: repetitions per variant and maximum driver turns.
- `cases`: objects with `label` (`P1`, `P2`, or `N1`), `ask` (initial prompt verbatim), `session` (path relative to `sessionsDir`), `spec` (path relative to the consumer repo), and `base` (consumer commit before the change).

To extract cases without running the full replay:

```bash
node extract.mjs
```

`extract.mjs` reads each Pi JSONL transcript, finds the first assistant `write` beginning with `# CONTEXT DRAFT`, and collects question/answer pairs until the next write to that draft path. It reads the shipped spec with `git show HEAD:<spec>` and checks the base commit exists. It writes `cases/<label>/ask.md`, `recorded-draft.md`, `shipped-spec.md`, and `case.json`. The generated case record adds `baselineModel`, `draftPath`, `worktreeRoot`, `external`, and `qa` (question/answer objects). These extracted records supply the live replay, not the public example configuration.

## Design-start lookup experiment

[Lookup results](lookup/results.md) keep the historical tuning results separately from the paged confirmation. The first confirmation is void. Recall is the share of reference specs that appear as scored items. Precision is the share of scored items found relevant by majority vote from three independent judge calls.

Use two checkouts with dependencies installed: the [historical experiment revision](https://github.com/jjuraszek/pi-gauntlet/commit/f6eedc325f47fc97b9501f00db6dee3e7589a494), whose index accepts tuning flags that the shipped index rejects, and a checkout at this revision, whose builder deduplicates by session ID and whose scorer rescores the recorded baseline handoffs.

Use the original private inputs and the same `eval/gauntlet/replay/lookup/config.json` in both checkouts. Set `consumers` to two objects with `label` (`A` or `B`), `repo` (checkout path) and `sessions` (array of session folders). Set `piPackage`, `agentDir`, `scoutPersona`, `scratch` (existing scratch directory), `base` (the pre-experiment revision `5413881d6c8e0d8881ef40d5e2a927ebad31a1db`), `models.scout` and `models.judges` (the same model string three times). Use absolute paths.

**Historical tuning:** From the historical checkout root, build the original 111-case list (55 tuning, 56 confirmation) and use the saved `eval/gauntlet/replay/lookup/runs-*/` cache to reproduce the tuning rows without paid calls:

```bash
node eval/gauntlet/replay/lookup/cases.mjs
node eval/gauntlet/replay/lookup/run.mjs --cached-only
```

The historical runner also reports the original confirmation, not the corrected comparison. If you have no saved historical cache, running without `--cached-only` runs the paid fixture gate, compares the read plans and collects judgments for a new run.

**Paged confirmation:** Copy the original and corrected confirmation `runs-*/` cache directories into `eval/gauntlet/replay/lookup/`, keeping their names. The runner reconstructs both keys from the historical sources and case lists and requires the recorded handoffs for today's lookup. The baseline counts each earlier-spec path mentioned once, using its first sentence or list item (or the scope for a `Predecessor:` line), unless the handoff reports it as not read or not opened. `--confirm-paged` reuses recorded votes for unchanged items and judges missing baseline votes. Keep the original consumer checkouts, session inputs, persona text and model settings so those keys match. From the current checkout root, build the 112-case list (55 tuning, 57 confirmation) and rerun stage 3 only:

```bash
node eval/gauntlet/replay/lookup/cases.mjs
LOOKUP_CONCURRENCY=4 node eval/gauntlet/replay/lookup/run.mjs --confirm-paged
```

With the same configuration, built cases and saved `runs-*/` caches (plus the run 4 `runs-paged-*/` cache for its votes), run `node eval/gauntlet/replay/lookup/run.mjs --rescore-today` to print today's scored item count, recall and count of items missing any cached vote without making model calls or writing files. With those caches, run `node eval/gauntlet/replay/lookup/run.mjs --recount-stage-3` to print corrected stage 3 character totals per arm from the saved run 4 records without making model calls or writing files.

`LOOKUP_CONCURRENCY` sets the number of cases in flight and defaults to 4. Each case scores today's handoff and runs N1/passage/rank/E1 and N1/passage/rank/E2. For the candidate arms, recon tools withhold results from resolved spec folders, including per-service folders. The scout reads each searched corpus page in order; a missing or truncated page makes the handoff incomplete and it scores no items. After the scout finishes, the runner replays its last successful command for each corpus with `--unread`. Spec nominations count distinct paths from the delivered `doc` rows and replayed `not read` rows. A `Spec:` entry without a delivered spec `doc` row counts as not relevant without a judge call or recall credit.

The runner saves each scout, judge vote and arm result as it finishes and prints one progress line when all three arms finish a case. Rerun the same command after interruption: it reuses saved votes and candidate arm results, including those marked incomplete, from the matching `runs-paged-*/` cache. Replay cache version 3 excludes older candidate records without invalidating today's recorded handoffs or votes.

The runner rewrites only the stage 3 rows in `results.md`, leaving tuning and the recorded selection unchanged. After writing the rows, `--confirm-paged` exits nonzero unless a candidate finds more reference specs than today's lookup and at least half of its scored items are relevant. For each candidate, it counts a handoff once if the replay refused a read, listing or find inside a spec folder or removed search hits from one. It separately counts handoffs that used different phrases for the last successful spec and docs commands. A phrase mismatch alone does not make a handoff incomplete. The fixed selection set is runs 2 and 3: the instruction with higher summed recall across those runs ships, with ties going to E1. Run 4 checks the shipped wording and does not contribute to the selection. Keep configuration, cases, cached calls, transcripts and generated scratch reports private; only the anonymized results table is public.

## What is not committed, and why

- `cases.json` and `cases/` contain verbatim consumer asks, drafts, recorded answers, and shipped specs proprietary to the consumer repo. Configuration also identifies private session locations, repository paths, and commits.
- `runs*/` transcripts and judgments quote consumer code, paths, and ticket ids. Generated `report.md`, `variants.json`, and logs also carry private identifiers or paths.
- The full experiment notes' rationales quote the same consumer evidence. Only anonymized verdict tables and fact labels are retained in `results.md`.

The anonymized frozen-fixture samples in [../samples/](../samples/) are the public counterpart derived from the same three cases. Re-running the live replay requires access to the consumer repo and its Pi session store, plus configured SDK credentials. Keep private inputs and generated artifacts out of commits.
