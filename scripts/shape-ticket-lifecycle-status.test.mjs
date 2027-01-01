import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const skill = join(import.meta.dirname, '../skills/shape-ticket');
const script = join(skill, 'scripts/lifecycle-status.mjs');
const lifecycle = [
  ['parked', 'Draft', 'Triage', 'parked status'],
  ['ready', 'Backlog', 'Backlog', 'ready status'],
  ['working', 'In progress', 'In progress', 'working status'],
  ['delivered', 'In review', 'Ready', 'delivered status'],
  ['final', 'Done', 'Done', 'final status'],
];

function run(args, input = '') {
  return spawnSync(process.execPath, [script, ...args], { input, encoding: 'utf8' });
}

// stdin: {tracker, overrides: {<overrides line key>: <raw value>}}; a role without a name resolves to null.
function roles(tracker, overrides = {}) {
  const result = run(['roles'], JSON.stringify({ tracker, overrides }));
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout);
}

test('the ladder defines five lifecycle roles and their overrides lines', () => {
  const section = readFileSync(join(skill, 'reference/tracker-ladder.md'), 'utf8')
    .split('\n## Ticket lifecycle statuses\n')[1].split('\n## ')[0];
  const rows = [...section.matchAll(/^\| `?([a-z]+)`? \| `([^`]+)` \| `([^`]+)` \| `- ([a-z ]+): <name>`/gm)];
  assert.deepEqual(rows.map(row => row.slice(1)), lifecycle);
  assert.match(section, /^\| `?delivered`? \|[^\n]*`- target state: <name>`/m);
  assert.match(section, /ignoring letter case/);
  assert.match(section, /Resolve `off` first/);
});

test('roles resolve to tracker defaults until an overrides line renames or switches one off', () => {
  const github = Object.fromEntries(lifecycle.map(([role, name]) => [role, name]));
  const linear = Object.fromEntries(lifecycle.map(([role, , name]) => [role, name]));
  assert.deepEqual(roles('github'), github);
  assert.deepEqual(roles('Linear'), linear);
  assert.deepEqual(roles('jira', { 'working status': 'Doing' }),
    { parked: null, ready: null, working: 'Doing', delivered: null, final: null });
  for (const [overrides, changed] of [
    [{ 'parked status': 'Icebox (needs input)' }, { parked: 'Icebox' }],
    [{ 'ready status': 'Up next', 'final status': 'Shipped' }, { ready: 'Up next', final: 'Shipped' }],
    [{ 'working status': 'Off (no board)' }, { working: null }],
    [{ 'target state': 'QA' }, { delivered: 'QA' }],
    [{ 'target state': 'off' }, { delivered: null }],
    [{ 'delivered status': 'Review', 'target state': 'off' }, { delivered: 'Review' }],
    [{ 'delivered status': 'off', 'target state': 'QA' }, { delivered: null }],
  ]) assert.deepEqual(roles('github', overrides), { ...github, ...changed }, JSON.stringify(overrides));
});

test('help exits 0; malformed or incomplete input exits nonzero with a reason', () => {
  const help = run(['--help']);
  assert.equal(help.status, 0, help.stderr);
  assert.match(help.stdout, /roles/);
  for (const [input, reason] of [
    ['', /JSON/],
    ['{', /JSON/],
    ['{}', /tracker/],
    ['{"tracker":"github","overrides":{"parked":"Icebox"}}', /"parked"/],
    ['{"tracker":"github","overrides":{"parked status":"(needs input)"}}', /"parked status"/],
  ]) {
    const result = run(['roles'], input);
    assert.notEqual(result.status, 0, input);
    assert.equal(result.stdout, '', input);
    assert.match(result.stderr, reason, input);
  }
});
