import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('AC 1: --deliver=approve|merge flag grammar, --rebase ordering, and pre-fetch syntax rejection', () => {
  const skill = read('skills/gatekeep-pr/SKILL.md');
  const batch = read('skills/gatekeep-pr/reference/batch.md');
  const autoDeliver = read('skills/gatekeep-pr/reference/auto-deliver.md');

  // SKILL.md hooks
  assert.match(skill, /^argument-hint:.*--deliver=approve\|merge/m);
  assert.match(skill, /--deliver=approve\|merge[^\n]*pre-selects/);
  assert.match(skill, /--deliver=approve\|merge[^\n]*reference\/auto-deliver\.md/);
  assert.match(skill, /\|\s*6 Menu\s*\|[^\n]*reference\/auto-deliver\.md/);

  // batch.md pre-fetch admission hook
  const admit = batch.slice(batch.indexOf('## Admit before effects\n'), batch.indexOf('## Provision serially\n'));
  assert.match(admit, /reference\/auto-deliver\.md|auto-deliver\.md/);
  assert.match(admit, /Flag and upfront check/);

  // auto-deliver.md flag grammar & pre-fetch rejection
  assert.match(autoDeliver, /## Flag and upfront check\n/);
  assert.match(autoDeliver, /--deliver=approve/);
  assert.match(autoDeliver, /--deliver=merge/);
  assert.match(autoDeliver, /--rebase \[base\]|--rebase/);
  assert.match(autoDeliver, /baseRefName/);
  assert.match(autoDeliver, /bare `--deliver`/i);
  assert.match(autoDeliver, /unknown value/i);
  assert.match(autoDeliver, /duplicate `--deliver`/i);
  assert.match(autoDeliver, /leading flags before PR tokens/i);
  assert.match(autoDeliver, /one error line naming `--deliver=approve` and `--deliver=merge`/i);
  assert.match(autoDeliver, /before discovery, fetch|before .*fetch.*provisioning/i);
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

  // auto-deliver.md upfront check table covers single-PR, typed multi-PR, and discovery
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

  assert.match(upfront, /Arg-less discovery/);
  assert.match(upfront, /before running `gh pr list`/i);
  assert.match(upfront, /cannot use --deliver=approve: viewer login is unreadable/);
  assert.match(upfront, /author\.login/);
  assert.match(upfront, /-author:@me/);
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
