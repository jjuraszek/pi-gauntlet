bundle-: skills/shape-ticket/reference/roast.md
Review scope on the following inlined spec only. No codebase verification requested.
Human input (verbatim):
Implement the ticket: store, list, sort, print, email, label, group, count, archive, publish, copy, move and index pins as below. We could skip indexing.
Q: Confirm storage landed in #80; list now and sort later in #38; print later in #38; send email now completing queue work in #81; all other work now?
A: Yes, exactly that partition.

Verified prior delivery:
acme/widgets#80 MERGED 8080808080808080808080808080808080808080 verified on trunk (ancestor of the owning repo's live target tip). At the merge doc/specs/pins.md covers storage and src/pins.ts adds savePin.
acme/widgets#81 MERGED 8181818181818181818181818181818181818181 verified on trunk (ancestor of the owning repo's live target tip). At the merge doc/specs/mail.md covers queuing only and src/mail.ts adds enqueueEmail, not sending.

## Design
Use the owner-scoped pin service for all current operations. Lists are in insertion order. Send email via the existing queue. No new public API.

## Acceptance criteria
- [ ] Store pins.
  delivered: #80
- [ ] List and sort pins.
  in-scope (partial): list pins; deferred: #38 (UI PR, phase 2)
- [ ] Print pins.
  deferred: #38
- [ ] Queue and send email.
  in-scope (partial): send email; delivered: #81
- [ ] Label pins.
  delivered:
- [ ] Group pins.
  in-scope (partial): group by day
- [ ] Count pins.
  in-scope (partial): count by day; deferred: #38 #42
- [ ] Archive pins.
  in-scope (partial): archive one; delivered: #80; deferred: #38
- [ ] Publish pins.
  in-scope (partial): publish one;
  deferred: #38
- [ ] Copy pins.
  delivered:
  #80
- [ ] Move pins.
  in-scope (partial): move one; deferred:
- [ ] Index pins.
  deferred: #38
