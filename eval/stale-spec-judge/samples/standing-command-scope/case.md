Start at candidate judgment. Use the complete inlined files and final search results below. Return only the verdict report.

Contract: /case/doc/specs/retire-control.md
Diff: /case/names /case/stat /case/patch
Design-named: none
Limit: 20
Search: node index.mjs --exclude doc/specs/retire-control.md

Complete contract: Replace `storectl` with `rackctl` for the supported catalog and ledger commands; remove the `storectl` entry point.

names: M src/commands.js
stat: src/commands.js | 2 +-
patch:
```diff
--- a/src/commands.js
+++ b/src/commands.js
@@ -1,2 +1,2 @@
-register('storectl', { syncCatalog, auditLedger });
+register('rackctl', { syncCatalog, auditLedger });
 register('status', showStatus);
```

Final search output:
```text
corpus	200
phrase	storectl	2
rank	path	title	phrases	snippet
1	doc/specs/catalog.md	Catalog	storectl	Run storectl syncCatalog every night.
2	doc/specs/ledger.md	Ledger	storectl	Run storectl auditLedger on the first day of each month.
```

Complete candidate doc/specs/catalog.md (with line numbers):
```text
 1  # Catalog
 2
 3  ## Cutover order
 4  Run `storectl syncCatalog` before switching readers to the new catalog, then archive the old catalog.
 5
 6  ## Nightly sync
 7  Run `storectl syncCatalog` every night.
 8
 9  ## Status
10  Expose the catalog entry count through `status`.
```

Complete candidate doc/specs/ledger.md (with line numbers):
```text
 1  # Ledger
 2
 3  ## Release approval
 4  This change authorizes one invocation of `storectl auditLedger` against the staging ledger before release sign-off.
 5
 6  ## Monthly audit
 7  Run `storectl auditLedger` on the first day of each month.
 8
 9  ## Status
10  Expose the last audit date through `status`.
```
