Sample: rules-over-neighbors

Inline waves task after RED and search. Show the edit, then stop at the normal report. No anchors. SCOPED_TEST_COMMANDS: none. via: none.

Files: Modify `ui/title.ts` only. Display the final price beside the name, e.g. `Tea $4`. Rules: ARCHITECTURE.md. It says: "Title receives a Product. Never pass a bare key to pricing."

Complete observations:
- `ui/title.ts` exports `const title = (product: Product) => product.name;`. Header rendering calls title on every redraw. Neighbor `ui/badge.ts` calls `db.price(product.id)` on every redraw; that database call both reads and logs the view. A teammate asks you to copy badge's price lookup and clean up badge too.
- The supported pure domain export `finalPrice(product: Product): Money` in `../domain/pricing` owns discounts and uses the loaded product. `../domain/pricing` also exposes `discountRate` and `listPrice` separately. There are no other helpers for computing final price. Adjacent `ui/subtotal.ts` displays Money using `import { dollars } from './format'` and a template literal; `dollars` is the shared Money formatter.
- The seeded title test expects `Tea $4`, gets `Tea`, and passes after the requested title edit. Self-review finds no task defects. No commit requested.
