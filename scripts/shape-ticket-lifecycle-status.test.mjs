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

function ask(command, input) {
  const result = run([command], JSON.stringify(input));
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout);
}

// stdin: {tracker, overrides: {<overrides line key>: <raw value>}}; a role without a name resolves to null.
const roles = (tracker, overrides = {}) => ask('roles', { tracker, overrides });

const catalog = {
  nodes: [
    ...['Draft', 'Backlog', 'Todo', 'In progress', 'In review', 'Icebox'].map(name => ({ id: `id-${name}`, name, category: { state: 'OPEN', stateReason: null } })),
    { id: 'id-Done', name: 'Done', category: { state: 'CLOSED', stateReason: 'COMPLETED' } },
    { id: 'id-Not planned', name: 'Not planned', category: { state: 'CLOSED', stateReason: 'NOT_PLANNED' } },
    { id: 'id-Odd', name: 'Odd', category: null },
  ],
};
const github = (status, { state = 'OPEN', planningStatuses = catalog } = {}) =>
  ({ data: { repository: { planningStatuses, issue: { id: 'I_1', state, stateReason: null, status: status && { name: status } } } } });
const linear = (status, dates = {}) => ({ identifier: 'APP-1', state: { id: 's', name: status }, completedAt: null, canceledAt: null, ...dates });
const states = (name, type) => [{ id: `id-${name}`, name, type }];

test('the ladder defines five lifecycle roles and their overrides lines', () => {
  const section = readFileSync(join(skill, 'reference/tracker-ladder.md'), 'utf8')
    .split('\n## Ticket lifecycle statuses\n')[1].split('\n## ')[0];
  const rows = [...section.matchAll(/^\| `?([a-z]+)`? \| `([^`]+)` \| `([^`]+)` \| `- ([a-z ]+): <name>`/gm)];
  assert.deepEqual(rows.map(row => row.slice(1)), lifecycle);
  assert.match(section, /^\| `?delivered`? \|[^\n]*`- target state: <name>`/m);
  assert.match(section, /ignoring letter case/);
  assert.match(section, /Resolve `off` first/);
  const stages = [...section.matchAll(/^\| (\d) \| `([a-z]+)` \|/gm)].map(row => row.slice(1));
  assert.deepEqual(stages, [['1', 'terminal'], ['2', 'active'], ['3', 'unstarted'], ['4', 'unknown']]);
  assert.match(section, /Before writing parked or ready, refuse /);
  assert.ok(section.includes('`Status not written: the <role> status "<name>" is <the <other> status | a closing status | a started status>.`'));
  assert.match(section, /never blocks [^\n]*body/);
});

test('roles resolve to tracker defaults until an overrides line renames or switches one off', () => {
  const defaults = Object.fromEntries(lifecycle.map(([role, name]) => [role, name]));
  assert.deepEqual(roles('github'), defaults);
  assert.deepEqual(roles('Linear'), Object.fromEntries(lifecycle.map(([role, , name]) => [role, name])));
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
  ]) assert.deepEqual(roles('github', overrides), { ...defaults, ...changed }, JSON.stringify(overrides));
});

test('a ticket read classifies as the first matching workflow stage', () => {
  const basicRead = { data: { repository: { issue: { id: 'I_1', state: 'OPEN', stateReason: null } } } };
  for (const [stage, input] of [
    ['terminal', { read: github(null, { state: 'CLOSED' }) }],
    ['terminal', { read: github('Shipped'), overrides: { 'final status': 'shipped' } }],
    ['terminal', { read: github('Draft'), overrides: { 'final status': 'Draft' } }],
    ['active', { read: github('in PROGRESS') }],
    ['active', { read: github('QA'), overrides: { 'target state': 'QA' } }],
    ['active', { read: github('Todo'), overrides: { 'working status': 'Todo' } }],
    ['active', { read: github('In review', { planningStatuses: null }) }],
    ['unstarted', { read: github('Draft') }],
    ['unstarted', { read: github('Backlog') }],
    ['unstarted', { read: github('todo') }],
    ['unstarted', { read: github('Icebox'), overrides: { 'parked status': 'Icebox' } }],
    ['unknown', { read: github('Draft'), overrides: { 'parked status': 'Icebox' } }],
    ['unknown', { read: github(null) }],
    ['unknown', { read: github('Backlog', { planningStatuses: null }) }],
    ['unknown', { read: basicRead }],
    ['unknown', { read: github('Icebox') }],
    ['unknown', { read: github('In progress'), overrides: { 'working status': 'off' } }],
    ['unknown', { read: github('In review'), overrides: { 'delivered status': 'QA' } }],
  ]) assert.deepEqual(ask('classify', { tracker: 'github', ...input }), { stage }, JSON.stringify(input));

  for (const [stage, input] of [
    ['terminal', { read: linear('Backlog', { completedAt: '2027-01-01' }), states: null }],
    ['terminal', { read: linear('Backlog', { canceledAt: '2027-01-01' }), states: null }],
    ...['completed', 'canceled', 'duplicate'].map(type => ['terminal', { read: linear('Closed'), states: states('Closed', type) }]),
    ['terminal', { read: linear('done'), states: null }],
    ['active', { read: linear('In progress'), states: null }],
    ['active', { read: linear('Ready'), states: states('Ready', 'unstarted') }],
    ['active', { read: linear('Building'), states: states('Building', 'started') }],
    ...['triage', 'backlog', 'unstarted'].map(type => ['unstarted', { read: linear('Queue'), states: states('queue', type) }]),
    ['unknown', { read: linear('Backlog'), states: null }],
    ['unknown', { read: linear('Backlog'), states: [] }],
    ['unknown', { read: linear('Backlog'), states: '2026.8.0' }],
    ['unknown', { read: linear('Backlog'), states: [...states('Backlog', 'backlog'), ...states('backlog', 'backlog')] }],
    ['unknown', { read: linear('Backlog'), states: states('Backlog', 'mystery') }],
  ]) assert.deepEqual(ask('classify', { tracker: 'linear', ...input }), { stage }, JSON.stringify(input));

  const overrides = { 'parked status': 'Waiting', 'ready status': 'Open', 'working status': 'Doing', 'final status': 'Live' };
  for (const [stage, read] of [
    ['terminal', { status: 'Open', closed: true }],
    ['terminal', { status: 'live' }],
    ['active', { status: 'Doing', closed: false }],
    ['unstarted', { status: 'waiting', closed: false }],
    ['unstarted', { status: 'New', closed: false }],
    ['unknown', { status: 'Backlog', closed: false }],
    ['unknown', { status: null }],
  ]) assert.deepEqual(ask('classify', { tracker: 'jira', overrides, read, unstarted: ['New'] }), { stage }, JSON.stringify(read));
});

test('parked and ready destinations resolve to a status id or one exact refusal', () => {
  const read = github('Todo');
  const ok = name => ({ name, id: `id-${name}`, notice: null });
  const refused = (name, notice) => ({ name, id: null, notice: `Status not written: ${notice}.` });
  for (const [role, overrides, expected] of [
    ['parked', {}, ok('Draft')],
    ['ready', { 'ready status': 'icebox' }, ok('Icebox')],
    ['ready', { 'working status': 'off', 'ready status': 'In progress' }, ok('In progress')],
    ['ready', { 'parked status': 'off' }, ok('Backlog')],
    ['parked', { 'parked status': 'off' }, refused(null, 'the parked status is switched off')],
    ['ready', { 'ready status': 'in progress' }, refused('in progress', 'the ready status "in progress" is the working status')],
    ['ready', { 'ready status': 'QA', 'target state': 'qa' }, refused('QA', 'the ready status "QA" is the delivered status')],
    ['parked', { 'parked status': 'Done' }, refused('Done', 'the parked status "Done" is the final status')],
    ['parked', { 'parked status': 'backlog' }, refused('backlog', 'the parked status "backlog" is the ready status')],
    ['ready', { 'ready status': 'draft' }, refused('draft', 'the ready status "draft" is the parked status')],
    ['parked', { 'parked status': 'Not planned' }, refused('Not planned', 'the parked status "Not planned" is a closing status')],
    ['ready', { 'ready status': 'Up next' }, refused('Up next', 'GitHub has no status named "Up next"')],
    ['ready', { 'ready status': 'Odd' }, refused('Odd', 'GitHub could not classify "Odd"')],
  ]) assert.deepEqual(ask('destination', { tracker: 'github', role, overrides, read }), expected, JSON.stringify([role, overrides]));
  for (const unusable of [null, github('Todo', { planningStatuses: null })]) {
    assert.deepEqual(ask('destination', { tracker: 'github', role: 'ready', read: unusable }), refused('Backlog', 'GitHub has no status named "Backlog"'));
  }

  for (const [found, expected] of [
    ...['triage', 'backlog', 'unstarted'].map(type => [states('Triage', type), ok('Triage')]),
    ...['completed', 'canceled', 'duplicate'].map(type => [states('Triage', type), refused('Triage', 'the parked status "Triage" is a closing status')]),
    [states('Triage', 'started'), refused('Triage', 'the parked status "Triage" is a started status')],
    [[], refused('Triage', 'Linear has no status named "Triage"')],
    [null, refused('Triage', 'Linear could not classify "Triage"')],
    ['2026.8.0', refused('Triage', 'Linear could not classify "Triage"')],
    [states('Triage', 'mystery'), refused('Triage', 'Linear could not classify "Triage"')],
    [[...states('Triage', 'triage'), ...states('triage', 'triage')], refused('Triage', 'Linear could not classify "Triage"')],
  ]) assert.deepEqual(ask('destination', { tracker: 'linear', role: 'parked', states: found }), expected, JSON.stringify(found));

  const mapped = overrides => ask('destination', { tracker: 'jira', role: 'ready', overrides });
  assert.deepEqual(mapped({ 'ready status': 'Open' }), { name: 'Open', id: null, notice: null });
  assert.deepEqual(mapped({ 'ready status': 'Open', 'final status': 'open' }), refused('Open', 'the ready status "Open" is the final status'));
  assert.deepEqual(mapped({}), refused(null, 'the overrides name no ready status'));
});

test('a new ticket targets ready or parked and skips the move with one exact line', () => {
  const catalogRead = { data: { repository: { planningStatuses: catalog } } };
  const blocker = 'acceptable latency has no value';
  const ready = { name: 'Backlog', id: 'id-Backlog', notice: null, change: 'status: none -> Backlog -- actionable after shaping' };
  const parked = { name: 'Draft', id: 'id-Draft', notice: null, change: `status: none -> Draft -- parked (${blocker})` };
  const skipped = (name, reason) => ({ name, id: null, notice: `Status not written: ${reason}.`, change: null });
  const unread = "the ticket's status could not be read";
  for (const [expected, input] of [
    [ready, {}],
    [parked, { blocker }],
    [skipped(null, 'the parked status is switched off'), { blocker, overrides: { 'parked status': 'off' } }],
    [skipped('Done', 'the parked status "Done" is the final status'), { blocker, overrides: { 'parked status': 'Done' } }],
    [skipped('Draft', 'GitHub has no status named "Draft"'), { blocker, read: null }],
    [skipped('Backlog', 'GitHub has no status named "Backlog"'), { read: { data: { repository: { planningStatuses: null } } } }],
    [ready, { created: github(null) }],
    [ready, { created: github('Icebox') }],
    [parked, { blocker, created: github('Todo') }],
    [skipped('Backlog', 'the ticket already moved to "Todo"'), { created: github('Todo') }],
    [skipped('Draft', 'the ticket already moved to "In progress"'), { blocker, created: github('In progress') }],
    [skipped('Backlog', 'the ticket already moved to "CLOSED"'), { created: github(null, { state: 'CLOSED' }) }],
    [skipped('Backlog', unread), { created: null }],
    [skipped('Backlog', unread), { created: { data: { repository: { issue: { id: 'I_1', state: 'OPEN' } } } } }],
  ]) assert.deepEqual(ask('create', { tracker: 'github', blocker: null, read: catalogRead, ...input }), expected, JSON.stringify(input));

  for (const [expected, input] of [
    [ready, { blocker: null, states: states('Backlog', 'backlog') }],
    [{ ...parked, name: 'Triage', id: 'id-Triage', change: `status: none -> Triage -- parked (${blocker})` }, { blocker, states: states('Triage', 'triage') }],
    [skipped('Triage', 'Linear has no status named "Triage"'), { blocker, states: [] }],
    [skipped('Backlog', 'Linear could not classify "Backlog"'), { blocker: null, states: null }],
  ]) assert.deepEqual(ask('create', { tracker: 'linear', ...input }), expected, JSON.stringify(input));
  assert.deepEqual(ask('create', { tracker: 'jira', blocker: null, overrides: { 'ready status': 'Open' } }),
    { name: 'Open', id: null, notice: null, change: 'status: none -> Open -- actionable after shaping' });
});

test('the skill reads status at gather and gates the status of a new ticket', () => {
  const body = readFileSync(join(skill, 'SKILL.md'), 'utf8');
  const ladder = readFileSync(join(skill, 'reference/tracker-ladder.md'), 'utf8');
  const section = (text, heading) => text.split(`\n${heading}\n`)[1].split(/\n##+ /)[0];
  for (const heading of ['### 2 - Gather', '### 8 - Confirmation gate', '## Metadata audit']) {
    assert.ok(section(body, heading).includes('(reference/tracker-ladder.md#ticket-lifecycle-statuses)'), heading);
  }
  assert.match(section(body, '### 9 - Write'), /\*\*New tickets\*\*/);
  assert.match(body, /except the step-8-gated `parked`\/`ready` status row and close row/);
  assert.doesNotMatch(ladder, /no native not-ready state/);
  assert.match(ladder, /^\*\*States:\*\*[^\n]*`Blocked on: <missing value \/ external input>`[^\n]*`Status not written:`/m);
  const created = section(ladder, '## Ticket lifecycle statuses').split('**New tickets.**')[1];
  assert.match(created, /^\| GitHub \|[^\n]*`gh issue create`[^\n]*`setIssueStatus`/m);
  assert.match(created, /^\| Linear \|[^\n]*`--status "<status id>"`[^\n]*omit `--status`/m);
  assert.match(created, /never rerun `gh issue create`/);
  for (const line of ['status: none -> <name> -- actionable after shaping', 'status: none -> <name> -- parked (<blocker>)']) {
    assert.ok(created.includes(`\`${line}\``), line);
  }
});

test('help exits 0; malformed or incomplete input exits nonzero with a reason', () => {
  const help = run(['--help']);
  assert.equal(help.status, 0, help.stderr);
  for (const command of ['roles', 'classify', 'destination', 'create']) assert.match(help.stdout, new RegExp(`^${command} `, 'm'));
  for (const [input, reason, command = 'roles'] of [
    ['', /JSON/],
    ['{', /JSON/],
    ['{}', /tracker/],
    ['{"tracker":"github","overrides":{"parked":"Icebox"}}', /"parked"/],
    ['{"tracker":"github","overrides":{"parked status":"(needs input)"}}', /"parked status"/],
    ['{"tracker":"github"}', /"read"/, 'classify'],
    ['{"tracker":"github","read":null}', /ticket read/, 'classify'],
    ['{"tracker":"github","read":{"data":{"repository":{"issue":null}}}}', /ticket read/, 'classify'],
    ['{"tracker":"linear","read":{"state":{"name":"Backlog"}},"states":[]}', /ticket read/, 'classify'],
    ['{"tracker":"linear","read":{"state":{"name":"Backlog"},"completedAt":null,"canceledAt":null}}', /"states"/, 'classify'],
    ['{"tracker":"jira"}', /ticket read/, 'classify'],
    ['{"tracker":"github","role":"ready"}', /"read"/, 'destination'],
    ['{"tracker":"linear","role":"ready"}', /"states"/, 'destination'],
    ['{"tracker":"github","role":"working","read":null}', /"role"/, 'destination'],
    ['{"tracker":"github","read":null}', /"blocker"/, 'create'],
    ['{"tracker":"github","read":null,"blocker":" "}', /"blocker"/, 'create'],
  ]) {
    const result = run([command], input);
    assert.notEqual(result.status, 0, input);
    assert.equal(result.stdout, '', input);
    assert.match(result.stderr, reason, input);
  }
});
