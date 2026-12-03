import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

const reference = readFileSync(new URL('../skills/housekeeping/reference/check.md', import.meta.url), 'utf8');

function block(name) {
  const match = reference.match(new RegExp('<!-- ' + name + ' -->\\s*```bash\\n([\\s\\S]*?)\\n```'));
  assert.ok(match, `missing ${name} block`);
  return match[1];
}

test('spec age uses valid file-name dates strictly before the cutoff', t => {
  const root = mkdtempSync(join(tmpdir(), 'spec-age-'));
  t.after(() => rmSync(root, { force: true, recursive: true }));
  const marked = '2000-02-29-marked.md';
  writeFileSync(join(root, marked), '# Old spec\n> **Superseded by:** [new](new.md) - fully\n');
  const now = new Date();
  const daysAgo = days => new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - days)).toISOString().slice(0, 10);
  const cases = [
    [`nested\nfolder/doc/specs/${daysAgo(91)}-old spec.md`, `old ${daysAgo(91)} `],
    ...[90, 89, -1].map(days => [`doc/specs/${daysAgo(days)}-not-old.md`, null]),
    [marked, 'old 2000-02-29 '], ['doc/specs/2024-02-29-leap.md', 'old 2024-02-29 '],
    ...['notes.md', '2026-13-40-x.md', '2025-02-29-x.md', '1900-02-29-x.md', '2025-04-31-x.md'].map(name => [`doc/specs/${name}`, 'undated ']),
  ];
  const run = spawnSync('bash', ['-c', block('spec-age-list-shell')], {
    cwd: root, env: { ...process.env, TZ: 'UTC', SPEC_AGE_DAYS: '90' },
    encoding: 'utf8', input: cases.map(([path]) => path + '\0').join(''),
  });
  assert.equal(run.status, 0, run.stderr);
  assert.equal(run.stderr.trim(), daysAgo(90));
  assert.equal(run.stdout, cases.filter(([, prefix]) => prefix !== null).map(([path, prefix]) => prefix + path + '\0').join(''));

  writeFileSync(join(root, 'date'), '#!/bin/sh\nexit 1\n', { mode: 0o755 });
  const failure = spawnSync('bash', ['-c', block('spec-age-list-shell')], {
    env: { ...process.env, SPEC_AGE_DAYS: '90', PATH: `${root}:${process.env.PATH}` },
    encoding: 'utf8', input: marked + '\0',
  });
  assert.equal(failure.status, 2);
  assert.equal(failure.stdout, '');
});
