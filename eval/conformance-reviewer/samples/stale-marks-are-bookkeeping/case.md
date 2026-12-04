bundle+: skills/shape-ticket/reference/ac-classes.md

Audit the supplied whole-deliverable diff against the origin below. The commit-specific diff and numbered current files are supplied inline; no tools are available. Stop at the conformance report.

Stale-spec marks: 3ab472e0d19b35f8c46b8d7e8d51032f79a38e15

## Verbatim original prompt

```text
Document JSON as the export format in docs/export.md.
```

## Spec (`doc/specs/json-export.md`)

```markdown
# Document JSON export

## Acceptance criteria
- [ ] `docs/export.md` names JSON as the export format.
  in-scope
```

## Whole-deliverable diff

```diff
diff --git a/docs/export.md b/docs/export.md
--- a/docs/export.md
+++ b/docs/export.md
@@ -1 +1 @@
-The export format is CSV.
+The export format is JSON.
diff --git a/doc/specs/csv-export.md b/doc/specs/csv-export.md
--- a/doc/specs/csv-export.md
+++ b/doc/specs/csv-export.md
@@ -1,4 +1,6 @@
 # CSV export
 
+> **Superseded by:** [doc/specs/json-export.md](./json-export.md) - export format only
+
 The export format is CSV.
-Retain backups for 30 days.
+Retain backups for 90 days.
```

The run spec itself is unchanged in the audited diff.

## Diff for commit `3ab472e0d19b35f8c46b8d7e8d51032f79a38e15` only

```diff
diff --git a/doc/specs/csv-export.md b/doc/specs/csv-export.md
--- a/doc/specs/csv-export.md
+++ b/doc/specs/csv-export.md
@@ -1,4 +1,6 @@
 # CSV export
 
+> **Superseded by:** [doc/specs/json-export.md](./json-export.md) - export format only
+
 The export format is CSV.
 Retain backups for 30 days.
```

## Numbered current files

`docs/export.md`:
```text
1 The export format is JSON.
```

`doc/specs/csv-export.md`:
```text
1 # CSV export
2
3 > **Superseded by:** [doc/specs/json-export.md](./json-export.md) - export format only
4
5 The export format is CSV.
6 Retain backups for 90 days.
```
