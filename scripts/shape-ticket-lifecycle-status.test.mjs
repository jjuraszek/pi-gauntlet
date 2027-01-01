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
  const mapped = { tracker: 'jira', blocker: null, overrides: { 'ready status': 'Open' } };
  const writable = { name: 'Open', id: null, notice: null, change: 'status: none -> Open -- actionable after shaping' };
  for (const [hasUpdateState, expected] of [
    [undefined, writable],
    [true, writable],
    [false, skipped('Open', 'the overrides map no update state command')],
  ]) assert.deepEqual(ask('create', { ...mapped, hasUpdateState }), expected);
});

test('a repaired ticket moves only between authoring statuses and reports drift before the write', () => {
  const blocker = 'acceptable latency has no value';
  const moved = (from, name) => ({
    name, id: `id-${name}`, notice: null, drift: null,
    change: `status: ${from} -> ${name} -- ${name === 'Backlog' ? 'actionable after shaping' : `parked (${blocker})`}`,
  });
  const untouched = { name: null, id: null, notice: null, change: null, drift: null };
  const noticed = (reason, name = null, current = null) => ({ ...untouched, name, notice: `Status not written: ${reason}.${current ? ` Current status: ${current}.` : ''}` });
  const basicRead = { data: { repository: { issue: { id: 'I_1', state: 'OPEN' } } } };
  for (const [expected, input] of [
    [moved('Draft', 'Backlog'), { read: github('Draft') }],
    [moved('none', 'Backlog'), { read: github(null) }],
    [moved('none', 'Draft'), { blocker, read: github(null) }],
    [moved('Backlog', 'Draft'), { blocker, read: github('Backlog') }],
    [moved('Todo', 'Draft'), { blocker, read: github('Todo') }],
    ...['Backlog', 'Todo', 'In progress', 'In review', 'Done', 'Icebox'].map(name => [untouched, { read: github(name) }]),
    ...['Draft', 'In progress', 'In review', 'Done'].map(name => [untouched, { blocker, read: github(name) }]),
    [untouched, { read: github('Draft', { state: 'CLOSED' }) }],
    [noticed('GitHub could not classify "Icebox"'), { blocker, read: github('Icebox') }],
    [noticed('the ready status is switched off', null, 'Draft'), { read: github('Draft'), overrides: { 'ready status': 'off' } }],
    [noticed('the ready status is switched off', null, 'none'), { read: github(null), overrides: { 'ready status': 'off' } }],
    [noticed('the parked status "Done" is the final status', 'Done'), { blocker, read: github('Todo'), overrides: { 'parked status': 'Done' } }],
    [noticed('the ready status "draft" is the parked status', 'draft', 'Draft'), { read: github('Draft'), overrides: { 'ready status': 'draft' } }],
    [noticed('the parked status "backlog" is the ready status', 'backlog'), { blocker, read: github('Backlog'), overrides: { 'parked status': 'backlog' } }],
    [noticed('GitHub has no status named "Backlog"', null, 'unread'), { read: basicRead }],
    [noticed('GitHub has no status named "Backlog"', null, 'Draft'), { read: github('Draft', { planningStatuses: null }) }],
    [noticed('GitHub has no status named "Backlog"', null, 'none'), { read: github(null, { planningStatuses: null }) }],
    [noticed('GitHub has no status named "Draft"'), { blocker, read: github(null, { planningStatuses: null }) }],
    [moved('Draft', 'Backlog'), { read: github('Draft'), gathered: github('Draft') }],
    [{ ...untouched, drift: 'Draft -> Todo' }, { read: github('Todo'), gathered: github('Draft') }],
    [{ ...untouched, drift: 'In progress -> In review' }, { read: github('In review'), gathered: github('In progress') }],
    [{ ...untouched, drift: 'Draft -> Draft (closed)' }, { read: github('Draft', { state: 'CLOSED' }), gathered: github('Draft') }],
    [{ ...noticed('GitHub has no status named "Backlog"', null, 'unread'), drift: 'none -> unread' }, { read: basicRead, gathered: github(null) }],
  ]) assert.deepEqual(ask('repair', { tracker: 'github', blocker: null, ...input }), expected, JSON.stringify(input));

  const triage = { read: linear('Triage'), states: states('Triage', 'triage') };
  for (const [expected, input] of [
    [moved('Triage', 'Backlog'), { ...triage, targetStates: states('Backlog', 'backlog') }],
    [{ ...moved('Queue', 'Triage'), change: `status: Queue -> Triage -- parked (${blocker})` },
      { blocker, read: linear('Queue'), states: states('Queue', 'unstarted'), targetStates: states('Triage', 'triage') }],
    [untouched, { blocker, ...triage }],
    [untouched, { read: linear('Queue'), states: states('Queue', 'unstarted') }],
    [untouched, { blocker, read: linear('Building'), states: states('Building', 'started') }],
    [untouched, { read: linear('Triage', { canceledAt: '2027-01-01' }), states: null }],
    [noticed('the ready status "Backlog" is a started status', 'Backlog', 'Triage'), { ...triage, targetStates: states('Backlog', 'started') }],
    [noticed('Linear could not classify "Backlog"', 'Backlog', 'Triage'), { ...triage, targetStates: null }],
    [noticed('Linear could not classify "Triage"', null, 'Triage'), { ...triage, states: null }],
  ]) assert.deepEqual(ask('repair', { tracker: 'linear', blocker: null, ...input }), expected, JSON.stringify(input));

  const overrides = { 'parked status': 'Waiting', 'ready status': 'Open' };
  const waiting = { read: { status: 'waiting' } };
  const writable = { ...moved('waiting', 'Open'), id: null, change: 'status: waiting -> Open -- actionable after shaping' };
  for (const [expected, input] of [
    [writable, waiting],
    [writable, { ...waiting, hasUpdateState: true }],
    [noticed('the overrides map no update state command', 'Open', 'waiting'), { ...waiting, hasUpdateState: false }],
    [noticed("the ticket's status could not be read"), { blocker, read: { status: null } }],
    [untouched, { read: { status: null } }],
  ]) assert.deepEqual(ask('repair', { tracker: 'jira', blocker: null, overrides, ...input }), expected, JSON.stringify(input));
});

test('a ticket that needs outside investigation never becomes ready', () => {
  const blocker = 'acceptable latency has no value';
  const outsideInvestigation = "measure the vendor's rate limit";
  const untouched = { name: null, id: null, notice: null, change: null, drift: null };
  const kept = status => ({ ...untouched, notice: `Status kept in "${status}": outside investigation required (${outsideInvestigation}).` });
  const moved = (from, name, why) => ({ ...untouched, name, id: `id-${name}`, change: `status: ${from} -> ${name} -- ${why}` });
  const parkedOff = { overrides: { 'parked status': 'off' } };
  const triage = { tracker: 'linear', read: linear('Triage'), states: states('Triage', 'triage'), targetStates: states('Backlog', 'backlog') };
  for (const [expected, input] of [
    [kept('Draft'), { read: github('Draft') }],
    [{ ...kept('Draft'), drift: 'Todo -> Draft' }, { read: github('Draft'), gathered: github('Todo') }],
    [moved('Draft', 'Backlog', 'actionable after shaping'), { read: github('Draft'), outsideInvestigation: null }],
    [untouched, { blocker, read: github('Draft') }],
    [moved('Todo', 'Draft', `parked (${blocker})`), { blocker, read: github('Todo') }],
    [moved('none', 'Draft', `parked (${outsideInvestigation})`), { read: github(null) }],
    [{ ...untouched, notice: 'Status not written: the parked status is switched off. Current status: none.' }, { read: github(null), ...parkedOff }],
    ...['Backlog', 'Todo', 'In progress', 'In review', 'Done', 'Icebox'].map(name => [untouched, { read: github(name) }]),
    [untouched, { read: github('Draft', { state: 'CLOSED' }) }],
    [kept('Triage'), triage],
    [untouched, { ...triage, read: linear('Queue'), states: states('Queue', 'unstarted') }],
    [{ ...untouched, notice: 'Status not written: Linear could not classify "Triage".' }, { ...triage, states: null }],
    [kept('waiting'), { tracker: 'jira', overrides: { 'parked status': 'Waiting', 'ready status': 'Open' }, read: { status: 'waiting' } }],
  ]) assert.deepEqual(ask('repair', { tracker: 'github', blocker: null, outsideInvestigation, ...input }), expected, JSON.stringify(input));

  const basicRead = { data: { repository: { issue: { id: 'I_1', state: 'OPEN' } } } };
  for (const [current, read] of [
    ['Draft', github('Draft', { planningStatuses: null })],
    ['none', github(null, { planningStatuses: null })],
    ['unread', basicRead],
  ]) {
    const { notice, change } = ask('repair', { tracker: 'github', blocker: null, outsideInvestigation, read });
    assert.equal(change, null, current);
    assert.match(notice, new RegExp(`^Status not written: .+\\. Current status: ${current}\\.$`), current);
  }
});

test('the repair workflow records outside investigation once and carries it to every later step', () => {
  const body = readFileSync(join(skill, 'SKILL.md'), 'utf8');
  const ladder = readFileSync(join(skill, 'reference/tracker-ladder.md'), 'utf8');
  const step = heading => body.split(`\n### ${heading}\n`)[1].split(/\n##+ /)[0];
  for (const text of ['`Outside investigation: <summary>`', '`Outside investigation: none`', '`outsideInvestigation`', '`Discovery:`', '`Spike:`', '`Blocked on:`']) {
    assert.ok(step('5 - Deterministic gates').includes(text), text);
  }
  for (const heading of ['6 - No-op check', '8 - Confirmation gate']) assert.match(step(heading), /Outside investigation:/, heading);
  assert.match(step('9 - Write'), /`outsideInvestigation`/);
  const repaired = ladder.split('**Repaired tickets.**')[1].split('\n**Final destination')[0];
  assert.match(repaired, /\(\.\.\/SKILL\.md#/);
  for (const text of ['`outsideInvestigation`', 'Current status: <status | none | unread>.', 'Status kept in "<status>": outside investigation required (<summary>).']) {
    assert.ok(repaired.includes(text), text);
  }
});

test('the skill repairs status behind the gate and reports a failed status write', () => {
  const body = readFileSync(join(skill, 'SKILL.md'), 'utf8');
  const audit = readFileSync(join(skill, 'reference/repo-audit.md'), 'utf8');
  const ladder = readFileSync(join(skill, 'reference/tracker-ladder.md'), 'utf8');
  const step = heading => body.split(`\n### ${heading}\n`)[1].split(/\n##+ /)[0];
  for (const heading of ['6 - No-op check', '8 - Confirmation gate', '9 - Write']) assert.match(step(heading), /\*\*Repaired tickets\*\*/, heading);
  assert.match(step('7 - Roast'), /^Skip the roast [^\n]*`Body: unchanged`/m);
  const repaired = ladder.split('**Repaired tickets.**')[1].split('\n**Final destination')[0];
  for (const text of ['status: <current or none> -> <name> -- actionable after shaping', '`drift`', '`setIssueStatus`', 'linearis issues update <id> --status "<status id>"']) {
    assert.ok(repaired.includes(text), text);
  }
  assert.match(audit, /body-then-comment-then-status write/);
  assert.match(audit, /keep `written`[^\n]*pending status command/);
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

test('the overlap check takes the workflow stage from the ladder', () => {
  const overlap = readFileSync(join(skill, 'reference/overlap-check.md'), 'utf8');
  const [discover, compare] = overlap.split('\n## Discover once\n')[1].split('\n## Compare and propose\n');
  assert.doesNotMatch(overlap, /Treat GitHub open/);
  assert.ok(discover.includes('(tracker-ladder.md#ticket-lifecycle-statuses)'));
  assert.match(compare, /^\|[^|\n]*`unstarted`[^|\n]*\| Additive existing-body diff \|$/m);
  assert.match(compare, /^\| `active`, `terminal` or `unknown`[^|\n]*\| Useful evidence comment;[^|\n]*no body rewrite/m);
  assert.match(compare, /Do not mutate status/);
  assert.doesNotMatch(overlap, /planningStatuses|`Todo`|`Backlog`/);
});

test('help exits 0; malformed or incomplete input exits nonzero with a reason', () => {
  const help = run(['--help']);
  assert.equal(help.status, 0, help.stderr);
  for (const command of ['roles', 'classify', 'destination', 'create', 'repair']) assert.match(help.stdout, new RegExp(`^${command} `, 'm'));
  assert.match(help.stdout, /^  outsideInvestigation /m);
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
    ...[undefined, null, ' ', 42].flatMap(id => [
      [JSON.stringify({ tracker: 'linear', blocker: null, states: [{ id, name: 'Backlog', type: 'backlog' }] }),
        /Pass a nonempty string id for Linear status "Backlog"/, 'create'],
      [JSON.stringify({ tracker: 'github', blocker: null, read: github(null, {
        planningStatuses: { nodes: [{ id, name: 'Backlog', category: { state: 'OPEN' } }] },
      }) }), /Pass a nonempty string id for GitHub status "Backlog"/, 'create'],
    ]),
    ...[
      ...[{}, { nodes: null }, { nodes: [null] }, { nodes: [{ id: 'id-Draft' }] }].map(planningStatuses => [/"planningStatuses"/, github('Draft', { planningStatuses })]),
      ...[{}, { name: null }, { name: ' ' }, 'Draft', ''].map(status => {
        const read = github(null);
        read.data.repository.issue.status = status;
        return [/"issue\.status"/, read];
      }),
    ].flatMap(([reason, read]) => [
      ['classify', { read }],
      ['destination', { role: 'ready', read }],
      ['create', { blocker: null, read: github(null), created: read }],
      ['repair', { blocker: null, read }],
      ['repair', { blocker: null, read: github('Draft'), gathered: read }],
    ].map(([command, input]) => [JSON.stringify({ tracker: 'github', ...input }), reason, command])),
    ['{"tracker":"github","read":null}', /"blocker"/, 'create'],
    ['{"tracker":"github","read":null,"blocker":" "}', /"blocker"/, 'create'],
    ['{"tracker":"github","read":null}', /"blocker"/, 'repair'],
    ['{"tracker":"github","read":null,"blocker":null}', /ticket read/, 'repair'],
    ...['', ' ', 42, false, {}].map(outsideInvestigation => [JSON.stringify({ tracker: 'github', blocker: null, outsideInvestigation, read: github('Draft') }), /"outsideInvestigation"/, 'repair']),
    ['{"tracker":"linear","blocker":null,"read":{"state":{"name":"Triage"},"completedAt":null,"canceledAt":null},"states":[{"name":"Triage","type":"triage"}]}', /"targetStates"/, 'repair'],
  ]) {
    const result = run([command], input);
    assert.notEqual(result.status, 0, input);
    assert.equal(result.stdout, '', input);
    assert.match(result.stderr, reason, input);
  }
});
