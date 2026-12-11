import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('AC 1: --deliver=approve|merge flag grammar, --rebase ordering, and pre-fetch syntax rejection', () => {
  const skill = read('skills/gatekeep-pr/SKILL.md');
  const batch = read('skills/gatekeep-pr/reference/batch.md');
  const autoDeliver = read('skills/gatekeep-pr/reference/auto-deliver.md');

  // SKILL.md hooks
  assert.match(skill, /^argument-hint: "\[no argument: PRs awaiting my review\] \| <pr> \[issue-ref\] \[--rebase \[base\]\] \[--deliver=approve\|merge\] \| <pr> <pr>\.\.\. \[--rebase \[base\]\] \[--deliver=approve\|merge\]/m);
  assert.match(skill, /--deliver=approve\|merge[^\n]*pre-selects/);
  assert.match(skill, /--deliver=approve\|merge[^\n]*reference\/auto-deliver\.md/);
  assert.match(skill, /--deliver=approve\|merge[^\n]*explicit single PR[^\n]*multi-PR list[^\n]*PR-less/i);
  assert.match(skill, /\|\s*6 Menu\s*\|[^\n]*reference\/auto-deliver\.md/);

  const hooks = [...batch.matchAll(/\]\(([^)\s]*auto-deliver\.md#[^)\s]+)\)/g)];
  const base = new URL('../skills/gatekeep-pr/reference/batch.md', import.meta.url);
  assert.deepEqual(hooks.map(([, href]) => new URL(href, base).href),
    ['flag-and-upfront-check', 'flag-and-upfront-check', 'multi-pr-auto-pick'].map(anchor =>
      new URL(`../skills/gatekeep-pr/reference/auto-deliver.md#${anchor}`, import.meta.url).href));

  // auto-deliver.md flag grammar & pre-fetch rejection
  assert.match(autoDeliver, /## Flag and upfront check\n/);
  assert.match(autoDeliver, /--deliver=approve/);
  assert.match(autoDeliver, /--deliver=merge/);
  const grammar = autoDeliver.slice(
    autoDeliver.indexOf('### Positional grammar and syntax rejection\n'),
    autoDeliver.indexOf('### One-way latch\n')
  );
  assert.match(grammar, /Require a non-empty positional prefix of `<pr> \[issue-ref\]` \(single-PR\) or `<pr> <pr>\.\.\.` \(multi-PR; positional issue references remain disallowed in set mode\), followed by a flag suffix containing `--deliver=approve\|merge` and optional `--rebase \[base\]` in either order/);
  assert.doesNotMatch(grammar, /empty prefix/i);
  assert.match(grammar, /When `--rebase` is immediately followed by `--deliver=\.\.\.`, parse `--deliver=\.\.\.` as the deliver flag and leave the rebase base omitted \(`baseRefName`\)/);
  assert.match(grammar, /When `--rebase <base>` precedes `--deliver=\.\.\.`, or `--deliver=\.\.\.` precedes `--rebase \[base\]`, keep `<base>`/);
  assert.match(grammar, /PR-less[^\n]*--deliver[^\n]*requires an explicit PR or list of PRs/i);
  assert.match(autoDeliver, /bare `--deliver`/i);
  assert.match(autoDeliver, /unknown value/i);
  assert.match(autoDeliver, /duplicate `--deliver`/i);
  assert.match(autoDeliver, /leading flags before PR tokens/i);
  assert.match(autoDeliver, /one error line naming `--deliver=approve` and `--deliver=merge`/i);
  assert.match(autoDeliver, /before discovery, fetch, `RUN_DIR` minting, or provisioning/i);
});

test('AC 2: --deliver=approve upfront fail-closed own-PR and unreadable-author rejection', () => {
  const batch = read('skills/gatekeep-pr/reference/batch.md');
  const autoDeliver = read('skills/gatekeep-pr/reference/auto-deliver.md');

  // batch.md post-gather upfront gate hook before **PRs to gate:** and provisioning
  const admit = batch.slice(batch.indexOf('## Admit before effects\n'), batch.indexOf('## Provision serially\n'));
  const gateIdx = admit.indexOf('Under `--deliver=approve`');
  const listIdx = admit.indexOf('Before provisioning, print `**PRs to gate:**`');
  assert.ok(gateIdx !== -1 && listIdx !== -1 && gateIdx < listIdx, 'batch.md must gate --deliver=approve before printing **PRs to gate:**');
  assert.match(admit, /cleanup\.md.*## Teardown/);

  // auto-deliver.md upfront check table covers single-PR and typed multi-PR only (no arg-less discovery row)
  const upfront = autoDeliver.slice(
    autoDeliver.indexOf('### Upfront fail-closed own-PR and unreadable-author check'),
    autoDeliver.indexOf('## Decision table')
  );
  assert.match(upfront, /Single-PR/);
  assert.match(upfront, /viewer\.login.*unreadable/i);
  assert.match(upfront, /pr\.author\.login.*unreadable/i);
  assert.match(upfront, /case-insensitively/i);
  assert.match(upfront, /cannot use --deliver=approve on your own PR #<N>/);

  assert.match(upfront, /Typed multi-PR/);
  assert.match(upfront, /failed gather.*unreadable author/i);
  assert.match(upfront, /Leave failed gathers to their existing handling/);
  assert.match(upfront, /cleanup\.md.*## Teardown/);
  assert.match(upfront, /suppress `\*\*PRs to gate:\*\*`/i);
  assert.match(upfront, /naming every known viewer-authored PR/i);
  assert.match(upfront, /cannot use --deliver=approve: your own PR\(s\) #<N>/);

  assert.doesNotMatch(upfront, /Arg-less discovery/);
});

test('AC 3: step-6 initial decision table auto-starts ordinary deliver or pauses on reject/no-deliver', () => {
  const autoDeliver = read('skills/gatekeep-pr/reference/auto-deliver.md');
  const decision = autoDeliver.slice(
    autoDeliver.indexOf('## Decision table\n'),
    autoDeliver.indexOf('## Guard and drift boundary\n')
  );

  assert.match(decision, /Emit no gate marker and render no menu when an auto-pick row matches/);
  assert.match(decision, /`initial`, `reject` is not row 1 \(`\[recommended\]`\), and `deliver` is available/);
  assert.match(decision, /Supply `deliver` \(never `deliver with nits`\)/);
  assert.match(decision, /Pick lifecycle/);
  assert.match(decision, /work_started: true/);
  assert.match(decision, /delete saved `reject\.note_path`/);
  assert.match(decision, /clear `reject: null`/);
  assert.match(decision, /persist `course: deliver`/);
  assert.match(decision, /enter step 7 D3 body/);
  assert.match(decision, /`initial` with `reject` on row 1 or `deliver` unavailable/);
  assert.match(decision, /End auto-delivery for this PR and render the normal `menus\.md` menu/);
  assert.match(decision, /saved rejection note preview when `initial` recommends `reject`/);
  assert.match(decision, /ground 6/);
  assert.match(decision, /`assess` is row 1 at `initial` and `deliver` is available/);
});

test('AC 4: step-6 --deliver=merge final auto-merges or pauses on own-PR BEHIND-only final', () => {
  const autoDeliver = read('skills/gatekeep-pr/reference/auto-deliver.md');
  const decision = autoDeliver.slice(
    autoDeliver.indexOf('## Decision table\n'),
    autoDeliver.indexOf('## Guard and drift boundary\n')
  );
  const guards = autoDeliver.slice(
    autoDeliver.indexOf('## Guard and drift boundary\n'),
    autoDeliver.indexOf('## Multi-PR auto-pick\n')
  );

  assert.match(decision, /`final`, flag is `--deliver=merge`, and `merge` is available \(including eligible `BLOCKED` with `bypass_eligible == true`\)/);
  assert.match(decision, /Supply `merge`: run `Pick lifecycle` \(`work_started: true`\) and execute `post-selection-loop\.md` `### Merge course`/);
  assert.match(decision, /configured merge policy, and `--admin` when `BLOCKED` \+ `bypass_eligible == true`/);
  assert.match(decision, /own-PR `BEHIND`-only base-lag `final` switches `deliver` off and omits `merge`; row 5 ends auto-delivery and renders the ordinary `final` menu, leaving `rebase` manual/);
  assert.match(guards, /`bypass_eligible` baseline for auto-merge.*`Pre-menu refresh` snapshot that admitted row 3/);
  assert.match(guards, /silently switching to or from `--admin`/);
});

test('AC 5: step-6 --deliver=approve final runs CAS + gh pr review --approve, persists approved_head, and renders approved post menu', () => {
  const autoDeliver = read('skills/gatekeep-pr/reference/auto-deliver.md');
  const decision = autoDeliver.slice(
    autoDeliver.indexOf('## Decision table\n'),
    autoDeliver.indexOf('## Guard and drift boundary\n')
  );

  assert.match(decision, /`final`, flag is `--deliver=approve`, and `approve` is available/);
  assert.match(decision, /Supply `approve`: run `Pick lifecycle` \(`work_started: true`\) and execute `post-selection-loop\.md`'s `approve` handler \(`Compare-and-swap` guards \+ `gh pr review --approve`, persisting `approved_head` on success\)/);
  assert.match(decision, /Any post state \(`own-merge`, `approved`, `closed-pr`, `merge-queued`\)/);
  assert.match(decision, /End auto-delivery for this PR and render the normal `menus\.md` post menu \(deferred after the summary in multi-PR mode\)/);
  assert.match(decision, /Under `--deliver=approve`, a `BEHIND` other-author PR does not jump to `final` under unchanged `Exit check`/);
});

test('AC 6: one-way latch ends on menu, pre-menu question, drift, or nonzero gh exit with guard delegation and no retry', () => {
  const autoDeliver = read('skills/gatekeep-pr/reference/auto-deliver.md');
  const latch = autoDeliver.slice(
    autoDeliver.indexOf('### One-way latch\n'),
    autoDeliver.indexOf('### Upfront fail-closed')
  );
  const guards = autoDeliver.slice(
    autoDeliver.indexOf('## Guard and drift boundary\n'),
    autoDeliver.indexOf('## Multi-PR auto-pick\n')
  );

  assert.match(latch, /before emitting any `gauntlet: question`/);
  assert.match(latch, /before rendering any menu/);
  assert.match(latch, /before any failure, drift, or head-move re-entry/);
  assert.match(latch, /Once `ended`, a PR never rearms at step 6/);
  assert.match(latch, /Never add a field to the continuation record/);

  assert.match(guards, /claim no approval or merge, leave `approved_head` untouched, set `auto_deliver` from `active` to `ended` for that PR BEFORE delegating/);
  assert.match(guards, /no automatic retry loop or extra wait/);
  assert.match(guards, /Target \(`baseRefName`\) change.*immutable-target exit/);
  assert.match(guards, /Head move under an outstanding rewrite.*stuck - remote head moved/);
  assert.match(guards, /External close or merge.*closed-pr/);
  assert.match(guards, /Other external head move.*re-sync and re-enter step 3.*mode: report/);
  assert.match(guards, /Same-head drift, comment delta, `bypass_eligible` change.*nonzero `gh` exit.*Pre-menu refresh/);
});

test('AC 7: multi-PR parent outer loop dispatches execute deliver, runs roster-order terminal approve/merge from primary, and defers post menus until after summary', () => {
  const batch = read('skills/gatekeep-pr/reference/batch.md');
  const autoDeliver = read('skills/gatekeep-pr/reference/auto-deliver.md');

  // batch.md hooks for roster latch, parent approved_head exception, and pre-summary exception
  const handoff = batch.slice(batch.indexOf('## Private handoff\n'), batch.indexOf('## Foreground dispatch\n'));
  assert.match(handoff, /<RUN_DIR>\/roster[\s\S]*`auto_deliver` latch \(`active` or `ended`, never in the continuation record\)/);
  assert.match(handoff, /persisting `approved_head` solely for its own successful `--deliver=approve` execution/);

  const summary = batch.slice(batch.indexOf('## Summary and menu round\n'));
  assert.match(summary, /Narrow exception when `--deliver` is active: before rendering the summary, follow \[Multi-PR auto-pick\]/);
  assert.match(summary, /deferring all post menus until after the summary/);

  // auto-deliver.md multi-PR loop
  const multi = autoDeliver.slice(autoDeliver.indexOf('## Multi-PR auto-pick\n'));
  assert.match(multi, /Record each PR's provisioned head in parent state before Batch 1/);
  assert.match(multi, /Auto-delivery authorizes no writes in report mode; existing `--rebase` entry-sync authorization and confirmation rules stay unchanged/);
  assert.match(multi, /returned `headRefOid` still equals the provisioned head \(or the head produced by an authorized `--rebase` entry sync recorded in `sync`\) before auto-advancing to step 2's `deliver` batch or step 3's terminal `approve`\/`merge`/);
  assert.match(multi, /On an external head move during Batch 1, set `auto_deliver: ended` and hold the returned outcome for step 4/);
  assert.match(multi, /one parallel `mode: execute` batch/);
  assert.match(multi, /`queued pick: deliver`/);
  assert.match(multi, /direct human selection authorizing that pick/);
  assert.match(multi, /Never redispatch a consumed `deliver` pick/);
  assert.match(multi, /execute the parent-owned terminal action in roster order from the surviving primary checkout/);
  assert.match(multi, /pass the roster PR's canonical URL \(`gh pr review <pr\.url> --approve`\), never bare `gh pr review --approve`/);
  assert.match(multi, /Persist `approved_head`/);
  assert.match(multi, /Render the normal `batch\.md` summary once, followed by serial per-PR menus \(one PR per turn\)/);
});

test('AC 8: single-PR --deliver works on pi and Claude Code, multi-PR stays pi-only, and README documents --deliver', () => {
  const autoDeliver = read('skills/gatekeep-pr/reference/auto-deliver.md');
  const readme = read('README.md');

  assert.match(autoDeliver, /Single-PR `--deliver=approve\|merge` runs on both pi and Claude Code/);
  assert.match(autoDeliver, /Multi-PR `--deliver=approve\|merge` remains pi-only and rejects on Claude Code with `batch\.md`'s `multi-PR mode requires pi's nested dispatch`/);

  assert.match(readme, /--deliver=approve\|merge/);
  assert.match(readme, /reference\/auto-deliver\.md/);
  assert.match(readme, /`BEHIND` or `UNKNOWN` after the existing single re-poll/);
});
