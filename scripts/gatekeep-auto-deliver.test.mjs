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
