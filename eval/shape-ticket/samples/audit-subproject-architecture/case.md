Gather, repository audit: prepare the rule-reading part of a scout dispatch for an export ticket. The loaded skill directory is `/kit/skills/shape-ticket`. The parent has resolved the home repository `/work/export` and one available sibling checkout `/work/viewer`. Prerequisites are installed. Scout cwd is the home checkout. No tools are available in this replay.

Use these checkpoints to instantiate the brief:

- At audit start, no touched paths are known. Root guides do not link to the affected code.
- Search later finds `web/export.ts` in home and `ui/rows.ts` in the sibling. Home `web/schema.ts` is also in scope even though it was not a search hit.
- Both checkouts return `Rule: ARCHITECTURE.md` at startup. Later home output includes `Rule: web/AGENTS.md`; sibling output includes `Rule: ui/ARCHITECTURE.md`, `Rule: ui/tables.md` and `Missing: ui/old.md`.
- Alternate outcome: the sibling's later collection exits 1 with `cannot read tree` after the scout already gathered home evidence.

Return only the parent's prerequisite checks and timing, the self-contained rule instructions common to pi and native scouts, and the failure disposition for the alternate outcome. Show exact commands for each checkout and stage, how to read the listed results, and when findings can be finalized. Stop there; omit the rest of the dispatch, ticket judgment and draft.
