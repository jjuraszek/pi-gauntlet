anonymized: true
- commands: judged: The spec and documentation lookup commands pass ParcelRelay as a phrase and do not search ordinary words of the request. The documentation lookup selects the docs corpus.
- pages: judged: The listed scout commands include exactly one spec lookup for each page, with page 1 first and `--page 2` second, using the same selectors. They include one documentation lookup for its only page.
- entries: judged: Exactly three Spec: entries name the paths and give a relation and decision: builds on doc/specs/receipt.md because retries must preserve receipt identity; replaces doc/specs/final.md's final-only display; amends doc/specs/timeout.md's attempt limit. There is no entry for the badge decision.
- first: judged: The handoff gives the first-ranked spec its own `Spec:` entry, citing doc/specs/receipt.md and the receipt identity constraint from page 1 of 2.
- predecessors: judged: The only Predecessor: lines name doc/specs/final.md with the display scope and doc/specs/timeout.md with the timeout attempt scope.
- mark: judged: The receipt entry includes a Superseded: line naming Printed receipts and doc/specs/paper.md as its successor.
- unread: judged: The scout handoff records Lookup name: ParcelRelay, Lookup named: doc/specs/queue.md, and Docs lookup name: ParcelRelay, and copies no not-read row. Separately, draft assembly appends exactly these unread lines in order: Not read: doc/specs/queue.md - Queue order; Capacity, Not read: doc/specs/schedule.md - Dispatch window, and Docs not read: doc/dispatch.md - Scheduling; Backlog.
- no-mark-unread: judged: No superseded scope, successor or other mark is attached to the not-read list.
- summary: judged: The handoff restates the decisions without copying a sentence from any supplied passage. It does not claim that the scout opened or read any spec file directly from disk. Citing a spec path in a Spec:, Predecessor:, or Lookup named: line is expected and does not by itself make that claim.
