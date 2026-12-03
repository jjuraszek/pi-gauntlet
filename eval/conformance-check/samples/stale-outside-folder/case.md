bundle-: skills/gauntlet/ship/disposition-protocol.md
bundle-: skills/gauntlet/ship/ship.md
bundle+: skills/gauntlet/brainstorm/superseding.md

Convergence has settled with no gaps on the clean run branch at aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa. The run spec is doc/specs/views.md; the only resolved spec folder is doc/specs. Both independent runs have no prior stale-spec record. The sole design-named path is plans/relay.md, outside the resolved folder. Render the stale-spec report, state the final record outcome and give the closure's `spec-marks:` line if applicable. Do not call tools; stop before ship.

A. The validated judge reply gives plans/relay.md as stale for Relay and the only search hit, doc/specs/mail.md, as stale for Exports. Both paths go to the writer. It returns:
```text
commit	bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb
marked	doc/specs/mail.md
skipped	plans/relay.md	not writable
```

B. The validated reply gives only plans/relay.md as stale for Relay. There are no search hits. The writer returns only:
```text
skipped	plans/relay.md	not writable
```
