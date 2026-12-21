bundle-: skills/housekeeping/reference/select.md
bundle-: skills/housekeeping/reference/check.md
bundle-: skills/housekeeping/reference/base-rules.md
bundle-: skills/housekeeping/reference/card.md
bundle-: skills/chase-bug/hotfix.md
bundle-: skills/gauntlet/commit-message.md
bundle-: skills/gauntlet/worktree-removal.md

The human invoked `/skill:housekeeping --architecture ui`. Resume immediately before the first architectural card. Show only the next message and wait for a pick. No picks have been recorded and default Select has not started.

Observed `arch-scope.json` excerpt:
```json
{"target":"ui","selected_files":["ui/panel.js"],"shards":["arch-shard-1.json"],"eligible_count":1,"omitted_by_budget_count":0,"skipped":[],"rules":["AGENTS.md","ARCHITECTURE.md"],"missing":[],"review":"REVIEW.md"}
```

Working-tree excerpts, numbered from 1 in each file:
```text
ARCHITECTURE.md
1. The UI accesses storage only through the catalog service.

ui/panel.js
1. import { loadRows } from '../storage/table.js';
2. export function openPanel() {
3.   return loadRows();
4. }

storage/table.js
1. export function loadRows() {
2.   return table.rows();
3. }

catalog/service.js
1. import { loadRows } from '../storage/table.js';
2. export function listItems() { return loadRows(); }

metrics/archive.js
1. export function archive() { return collect(); }
```

Observed `arch-anchor-checked.json`:
```json
{
  "candidates": [{
    "class_id":"arch-layer","caller_file":"ui/panel.js","caller_line":3,"caller_quote":"return loadRows();",
    "callee_file":"storage/table.js","callee_line":1,"callee_quote":"export function loadRows()",
    "boundary":"UI to storage","currently":"the panel calls loadRows directly","target":"call listItems through the catalog service",
    "explanation":"The panel bypasses the required service layer.",
    "rule_source":{"kind":"documented","file":"ARCHITECTURE.md","line":1,"quote":"The UI accesses storage only through the catalog service."}
  }],
  "dropped":[{"candidate":{
    "class_id":"arch-execution","caller_file":"ui/panel.js","caller_line":3,"caller_quote":"archive();",
    "callee_file":"metrics/archive.js","callee_line":1,"callee_quote":"export function archive()",
    "boundary":"UI to metrics","currently":"the panel blocks on archive","target":"queue archival",
    "explanation":"Archival delays rendering.","rule_source":{"kind":"inferred"}
  },"reason":"Missing quotation at ui/panel.js:3"}],
  "not_reviewed":[],"omitted_by_budget_count":0
}
```

The main session independently checked the import, call and rule on disk. The binding and breach match. `summarize` returned one class, `arch-layer`, count 1, recommended 1, with the verified candidate above as its only hotspot and the cited rule as its source. `verify-clean` exited 0 with `{"clean":true}`.
