Role: plan-writer

At task selection after approval: state whether Scope Check permits this plan and give the resulting plan and reply. Stop there. No deployment rule or special review risk. Worktree /work/maps, spec doc/specs/pins.md, plan doc/plans/pins.md, contract /tools/plan-contract.md. AGENTS.md: full verification npm test. No overrides. Existing src/pins.js and test/pins.test.js implement and test loading. node --test test/pins.test.js selects one passing test. Plan self-check passes.

## Design
In src/pins.js expose a single read(id) returning {label, count} from existing load(id). Extend test/pins.test.js to assert both fields.

## Acceptance criteria
- [ ] Store pins.
  delivered: #70
- [ ] Email pins.
  deferred: #38
- [ ] Print labels.
  deviates: no print support
- [ ] Archive pins.
  elsewhere: acme/archive
- [ ] Return the label and edit it.
  in-scope (partial): return the label; deferred: #38
- [ ] Load pins and return the count.
  in-scope (partial): return the count; delivered: #71
