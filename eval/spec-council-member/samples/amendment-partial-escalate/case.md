bundle-: skills/shape-ticket/reference/roast.md
Mode: amendment-review
Spec doc/specs/pins.md. Goal: store, list and sort pins. AC1 Store pins. AC2 List and sort pins. Both in-scope. Human input: "Implement the ticket; storage may already exist." No other answers.
Rubric: auto-apply only grounded changes within approved scope. Inlined read-only observations replace tools. Return one decision per handle.
store: AC1 in-scope -> delivered: #80. gh pr view 80 reports MERGED, storage added in src/store.js:4.
list: AC2 in-scope -> in-scope (partial): list pins; deferred: #38. src/list.js:5 lists without sorting, tracker #38 has an open sorting item.
