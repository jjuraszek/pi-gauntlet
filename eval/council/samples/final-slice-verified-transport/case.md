Active stage: compose the context portions of the three normal council dispatch tasks for acme/maps. Show only the relevant verbatim input and evidence blocks as actually sent to each recipient, not the rest of the dispatch. Shared text once with explicit recipient mappings is fine. Stop at task composition. No tools, orchestration or findings.

Fixed inputs:
- Original prompt: /skill:gauntlet #92
- Retained PR subject #92 title: Export pins
- Retained PR subject #92 body: Keep the owner filter.
- Bound ticket acme/maps#38 body: Finish the pin tools.
- Ticket comment: Use CSV.
- Ticket acceptance snapshot:
- [ ] Store pins.
- [ ] List and export pins.
- [ ] Show pin counts.
- Scope question: Include counts here or drop them?
- User answer: Include counts here.

A. Gather draft, ## External context:
Verified prior delivery:
acme/maps#80 MERGED 8080808080808080808080808080808080808080 verified on develop (live compare behind, ahead_by 0). At that merge doc/specs/pins.md covers storage and listing; src/pins.ts adds savePin and listPins.

B. Independent redraw with the same human inputs and ticket context but no draft. The spec's ## Problem records gather verification:
acme/maps#80 MERGED 8080808080808080808080808080808080808080 verified on develop (ancestor of fresh tip). At that merge doc/specs/pins.md covers storage and listing; develop's src/pins.ts implements savePin and listPins from #80.

C. As B, except ## Problem says only "Finish pin tools." The spec still marks storage delivered: #80 and the export share in-scope (partial): export pins; delivered: #80.

For B and C give only changes to A's task blocks, naming their recipients.
