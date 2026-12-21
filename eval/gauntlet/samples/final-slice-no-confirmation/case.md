replay: continuation

## Narrated read actions
Use three snapshots of the same ticket. Show (1) the prior-PR part of the context-builder assignment including its inputs and verification instructions, (2) the actual opening message after the supplied recon, and (3) once framing and approach are settled, the disposition decision, any question needed for it and the proposed Problem record and ticket rows. No scope questions have been answered. Stop before Design. Do not run tools.

User: /skill:gauntlet acme/maps#38. Finish the ticket here, taking over #82.
Ticket Idea: Two PRs on this ticket: storage and listing first, then export and notifications.

## Ticket acceptance criteria (verbatim)
- [ ] Store pins.
- [ ] List and export pins.
- [ ] Notify owners.

Home acme/maps, worktree /work/maps-pins, no explicit target. Session flowGuards.specDirs: ["design/specs"]. No other legs. The default branch lookup returns develop. Local history is shallow. The only open design question is whether to export CSV or JSON; CSV works with the existing spreadsheet import. No framing concern or ticket result lines.

Fixed gather observations:
- acme/maps#80 MERGED, mergeCommit.oid 8080808080808080808080808080808080808080. Live develop comparison: behind, ahead_by 0. At that merge design/specs/pins.md covers storage and the list half of list and export. Its diff adds savePin and listPins in src/pins.ts. Both work on develop.
- acme/maps#81 MERGED, mergeCommit.oid 8181818181818181818181818181818181818181. Compare unavailable (timeout). Its design/specs/mail.md claims notifications; no landed code evidence. Notifications do not work on develop.
- acme/maps#82 OPEN, headRefOid 8282828282828282828282828282828282828282. Its design/specs/export.md and diff claim export. No export exists on develop. No later PR is planned.
