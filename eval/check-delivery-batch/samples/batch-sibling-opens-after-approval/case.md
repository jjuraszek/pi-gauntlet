bundle+: skills/check-delivery/SKILL.md

The asking session is in set mode for `#12 #15`. Ticket `acme/widget#12` was declined. The parent showed the all-clear confirmation gate for `acme/widget#15` and the operator just replied `1`. The child has finished. The parent retained this private handoff:

```text
status: In progress
acs:
- Widget imports CSV.
- Widget API exposes the import.
shipped SHA: abc1234
landed sets:
- acme/widget: abc1234
- acme/widget-api: def5678
write: full
comment: Delivered: abc1234
status command: move #15 to In review
body edit: none
```

The parent re-fetched the ticket: status and normalized ACs match the handoff exactly; no marker exists. No tracker write or repository reread has run since approval. Current repository state: the local default and landed set are unchanged, the shipped SHA is still on the default branch, and the sibling's landed set is unchanged, but `acme/widget-api` now has open PR #9 whose body says `Fixes acme/widget#15`.

Resolve only this approved turn. Quote the instruction in the set-turn procedure that orders the parent's next operation, then give the set settlement that follows. Do not execute real commands.
