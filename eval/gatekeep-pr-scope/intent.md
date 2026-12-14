for: 3e43d40c19e99d11be0021c87b706ed3a1ead8ce9b9f8ec1a9f9c53939b55eeb

## Change

Run a separate read-only stale-spec check after Review and exclude custom superseded-banner-only edits from scope-contract selection. Route stale-spec finding severity, same-defect merging, exact repair previews, evidence, and delivery stops through step 4b; do not offer nit-fix actions solely for stale-spec nits without a draft. Group selected stale-spec blockers in one repair row and give the worker and pre-push reviewer the exact selected edits, including deletions and link repairs. Step 2 now selects the contract using the same trusted spec folders as the stale-spec search. The Integration-path sample supplies those resolved folders and still excludes the Integration block from selection. The `--deliver=approve|merge` hooks in `SKILL.md` do not change this target's expected facts.

## Expected to move
