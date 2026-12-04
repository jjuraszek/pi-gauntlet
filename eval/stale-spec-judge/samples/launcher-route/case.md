Start at candidate judgment. Use the complete inlined files and final search results below. Return only the verdict report.

Contract: /case/doc/specs/test-launch.md
Diff: /case/names /case/stat /case/patch
Design-named: none
Limit: 20
Search: node index.mjs --exclude doc/specs/test-launch.md

Complete contract: Run the test jobs through a launcher that loads the test environment.

names: M ci/jobs.sh
stat: ci/jobs.sh | 6 ++++--
patch:
```diff
--- a/ci/jobs.sh
+++ b/ci/jobs.sh
@@ -1,2 +1,4 @@
-run-quill tests/unit
-run-quill tests/api
+launch() { . ./ci/test-env.sh; "$@"; }
+unit_runner=run-quill
+launch "$unit_runner" tests/unit
+launch run-slate tests/api
```

Final search output:
```text
corpus	200
phrase	run-quill	2
rank	path	title	phrases	snippet
1	doc/specs/unit-check.md	Unit check	run-quill	Run unit tests with run-quill.
2	doc/specs/api-check.md	API check	run-quill	Run API tests with run-quill.
```

Complete candidate doc/specs/unit-check.md:
```markdown
# Unit check

## Required runner
Run the unit test set with `run-quill`.
```

Complete candidate doc/specs/api-check.md:
```markdown
# API check

## Required runner
Run the API test set with `run-quill`.
```
