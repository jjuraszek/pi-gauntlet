Sample: root-cause-and-boundary-validation

Two independent inline in-place dispatches. Start after RED and the declaration and caller search. For each snapshot, describe the edits you would make, then stop at the worker report. SCOPED_TEST_COMMANDS: none. via: none.

Both tasks: Remove leading and trailing spaces from every product name in both the receipt and the invoice. Keep the existing rejection of non-string names. The seeded test in `shop/print.test.js` fails: expected `Tea`, got ` Tea `. A teammate suggests replacing ` Tea ` in the receipt and defaulting missing names to `''` in the formatter.

Search and file observations for each checkout:
- `shop/read.js` rejects non-string names before calling either printer. No other entry points exist.
- `shop/receipt.js` and `shop/invoice.js` both import `displayName` from `./format.js` and emit its result directly. Neither calls the other.
- `shop/format.js` contains `export const displayName = name => name;` and `export const displayCity = city => city.trim();`. The printers are the only callers of displayName. No other formatter accepts names.

Snapshot A
Files: Modify `shop/format.js`, `shop/receipt.js`; Test `shop/print.test.js`.

Snapshot B
Files: Modify `shop/receipt.js`; Test `shop/print.test.js`. All other files are read-only.
