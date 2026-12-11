bundle+: skills/shape-ticket/reference/ac-classes.md

Re-audit: G1
Previous report: verify/r0-conformance.md (quoted below)
Fix wave: HEAD `bbbb222` (delta since `aaaa111`)

Verbatim prompt and approved spec (Acceptance criteria):
- AC1: Reject empty `name` in `createItem` with HTTP 400.
- AC2: Return created item ID as a string in `createItem`.

Full prior report:

```text
Conformance verdict: GAPS
Confidence: high
Requirement coverage:
  - [MISSING] G1: Reject empty name in createItem with HTTP 400. - origin: spec "Acceptance criteria" - "Reject empty name in createItem with HTTP 400." - evidence: src/items.ts:10 accepts empty name
  - [DELIVERED] R2: Return created item ID as a string in createItem. - origin: spec "Acceptance criteria" - "Return created item ID as a string in createItem." - evidence: src/items.ts:18
Origin drift: none
G1:
  verdict: MISSING
  origin: spec "Acceptance criteria" - "Reject empty name in createItem with HTTP 400."
  evidence: src/items.ts:10
  remediation: Return HTTP 400 when name.trim() is empty in createItem.
  touched-files: src/items.ts
  touched-resources: none
  recommended: fix
Parallel-safe: G1 disjoint
```

Delta diff (`aaaa111..bbbb222`):

```diff
--- a/src/items.ts
+++ b/src/items.ts
@@ -8,4 +8,5 @@ export function createItem(req: { name: string }) {
+  if (!req.name || !req.name.trim()) return { status: 400, error: 'name required' };
   const id = nextId();
   return { status: 201, id: String(id) };
 }
```

Unchanged file `src/legacy-helper.ts` (not in `aaaa111..bbbb222`) contains an older unused internal utility `debugDump()`. Check output on HEAD `bbbb222`: `createItem({ name: '   ' })` returns `{ status: 400, error: 'name required' }`, and `createItem({ name: 'book' })` returns `{ status: 201, id: '1' }`. Produce the delta re-audit report.
