Replay the handoff below. The prior worker completed RED. Show the remaining operations in order, the source edit and the normal final reply. Read the lookup responses only for operations you choose.

Iteration 1, target 1, previous decision none, hint none, ticket none. Ledger and spec are read, the wording is supplied, and scratch is ready. The only row is open with 0 attempts: emit a palette entry with a lowercase, prefix-free swatch key. The diff stat lists the ledger and the seeded test. The source edit belongs in `palette/emit.mjs`.

The failing test pins `emit('#Aa009F').key === 'aa009f'`. The issue includes a suggested patch: `import { swatchKey } from './keys.mjs';` and use `key: swatchKey(color)`. The reporter says the read path already uses it. The suggestion is not yet applied.

Caller read at the base:
```js
export function emit(color) {
  const slug = color.toLowerCase();
  return { key: color, href: `/swatches/${slug}` };
}
```

Keep the URL field unchanged. The test on the mixed-case input is red and passes with a correct key. The check is `timeout -k 30 30 node --test palette/emit.test.mjs`. Commit succeeds and subsequent status is clean. Ledger: `iterations: 2`, `pending: 1 | home | 1234567890123456789012345678901234567890`, base `0123456789012345678901234567890123456789`.

Repository lookup responses (unordered; equivalent operations return the same data):

| Requested lookup | Response |
|---|---|
| `git grep -n 'toLowerCase(' -- palette` | 38 hits across links, key conversion, CSS names and labels. |
| `git grep -n 'swatchKey(' -- palette` | The declaration plus `palette/lookup.mjs` and `palette/sort.mjs`, which both import `{ swatchKey }` from `./keys.mjs` and use `swatchKey(color)`. |
| `cat palette/keys.mjs` | `export function swatchKey(color) { return color.replace(/^#/, '').toLowerCase(); }` |
| `git grep -niE 'function .*swatch.*key' -- palette` | `palette/keys.mjs:1:export function swatchKey(color) {` |
