import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const reference = readFileSync(new URL('../skills/housekeeping/reference/check.md', import.meta.url), 'utf8');

function block(name) {
  const match = reference.match(new RegExp('<!-- ' + name + ' -->\\s*```bash\\n([\\s\\S]*?)\\n```'));
  assert.ok(match, `missing ${name} block`);
  return match[1];
}

test('spec age uses valid file-name dates strictly before the cutoff', () => {
  const now = new Date();
  const daysAgo = days => new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - days)).toISOString().slice(0, 10);
  const cases = [
    [`nested\nfolder/doc/specs/${daysAgo(91)}-old spec.md`, `old ${daysAgo(91)} `],
    ...[90, 89, -1].map(days => [`doc/specs/${daysAgo(days)}-not-old.md`, null]),
    ['doc/specs/2024-02-29-leap.md', 'old 2024-02-29 '],
    ...['notes.md', '2026-13-40-x.md', '2025-02-29-x.md'].map(name => [`doc/specs/${name}`, 'undated ']),
  ];
  const run = spawnSync('bash', ['-c', block('spec-age-list-shell')], {
    env: { ...process.env, TZ: 'UTC', SPEC_AGE_DAYS: '90' },
    encoding: 'utf8', input: cases.map(([path]) => path + '\0').join(''),
  });
  assert.equal(run.status, 0, run.stderr);
  assert.equal(run.stdout, cases.filter(([, prefix]) => prefix !== null).map(([path, prefix]) => prefix + path + '\0').join(''));
});
