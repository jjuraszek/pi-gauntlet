import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';

// Mirrors the table in reference/tracker-ladder.md, which owns these names.
const defaults = {
  github: { parked: 'Draft', ready: 'Backlog', working: 'In progress', delivered: 'In review', final: 'Done' },
  linear: { parked: 'Triage', ready: 'Backlog', working: 'In progress', delivered: 'Ready', final: 'Done' },
};
const roleNames = ['parked', 'ready', 'working', 'delivered', 'final'];
const overrideKeys = [...roleNames.map(role => `${role} status`), 'target state'];
const closingTypes = ['completed', 'canceled', 'duplicate'];
const unstartedTypes = ['triage', 'backlog', 'unstarted'];
const sameName = (left, right) => Boolean(left && right) && left.toLowerCase() === right.toLowerCase();

function readInput() {
  let input;
  try {
    input = JSON.parse(readFileSync(0, 'utf8'));
  } catch ({ message }) {
    throw new Error(`Pass one JSON object on stdin: ${message}`);
  }
  if (typeof input?.tracker !== 'string' || !input.tracker.trim()) {
    throw new Error('Set "tracker" to github, linear or the name of the tracker the overrides map.');
  }
  const overrides = {};
  for (const [key, value] of Object.entries(input.overrides ?? {})) {
    const name = typeof value === 'string' ? value.replace(/\([^()]*\)\s*$/, '').trim() : '';
    if (!overrideKeys.includes(key) || !name) {
      throw new Error(`Cannot use overrides line "${key}". Give a status name or off for any of: ${overrideKeys.join(', ')}.`);
    }
    overrides[key] = name;
  }
  return { ...input, tracker: input.tracker.trim().toLowerCase(), overrides };
}

function resolveRoles({ tracker, overrides }) {
  return Object.fromEntries(roleNames.map(role => {
    const fallback = role === 'delivered' ? overrides['target state'] : undefined;
    const name = overrides[`${role} status`] ?? fallback ?? defaults[tracker]?.[role] ?? null;
    return [role, name?.toLowerCase() === 'off' ? null : name];
  }));
}

function repository({ read }) {
  if (read === null) return {};
  if (!read?.data?.repository) throw new Error('Set "read" to the output of the GitHub lifecycle query, or null when that query failed.');
  return read.data.repository;
}

// Any output other than a node list counts as a failed lookup.
function workflowStates({ states }) {
  if (states === undefined) throw new Error('Set "states" to the output of the Linear workflow-state lookup, or null when it failed.');
  return Array.isArray(states) ? states : null;
}

function readTicket(input) {
  const incomplete = new Error('The ticket read is missing or incomplete. Read the ticket again and pass its full output in "read".');
  if (input.tracker === 'github') {
    const { issue, planningStatuses } = repository(input);
    if (!['OPEN', 'CLOSED'].includes(issue?.state)) throw incomplete;
    return { status: issue.status?.name, closed: issue.state === 'CLOSED', unstartedNames: planningStatuses && ['Todo'] };
  }
  if (!input.read) throw incomplete;
  if (input.tracker === 'linear') {
    const { state, completedAt, canceledAt } = input.read;
    if (completedAt === undefined || canceledAt === undefined) throw incomplete;
    const matches = (workflowStates(input) ?? []).filter(node => sameName(node.name, state?.name));
    const type = matches.length === 1 ? matches[0].type : undefined;
    return { status: state?.name, closed: Boolean(completedAt || canceledAt) || closingTypes.includes(type), type };
  }
  return { status: input.read.status, closed: input.read.closed === true, unstartedNames: input.unstarted ?? [] };
}

function classifyStage(input) {
  const roles = resolveRoles(input);
  const { status, closed, type, unstartedNames } = readTicket(input);
  const named = (...names) => names.some(name => sameName(status, name));
  if (closed || named(roles.final)) return 'terminal';
  if (named(roles.working, roles.delivered) || type === 'started') return 'active';
  if (unstartedTypes.includes(type) || (unstartedNames && named(roles.parked, roles.ready, ...unstartedNames))) return 'unstarted';
  return 'unknown';
}

const destinationReaders = {
  github: {
    label: 'GitHub',
    nodes: input => repository(input).planningStatuses?.nodes ?? [],
    kind: ({ category }) => ({ OPEN: 'open', CLOSED: 'closing' })[category?.state],
  },
  linear: {
    label: 'Linear',
    nodes: workflowStates,
    kind({ type }) {
      if (closingTypes.includes(type)) return 'closing';
      if (type === 'started') return 'started';
      return unstartedTypes.includes(type) ? 'open' : undefined;
    },
  },
};

const notWritten = reason => `Status not written: ${reason}.`;

function checkDestination(input) {
  const { tracker, overrides, role } = input;
  if (!['parked', 'ready'].includes(role)) throw new Error('Set "role" to parked or ready.');
  const roles = resolveRoles(input);
  const name = roles[role];
  const refuse = reason => ({ name, id: null, notice: notWritten(reason) });
  if (!name) return refuse(overrides[`${role} status`] ? `the ${role} status is switched off` : `the overrides name no ${role} status`);
  const reader = destinationReaders[tracker];
  const nodes = reader?.nodes(input);
  const other = roleNames.find(key => key !== role && sameName(roles[key], name));
  if (other) return refuse(`the ${role} status "${name}" is the ${other} status`);
  if (!reader) return { name, id: null, notice: null };
  const matches = nodes?.filter(node => sameName(node.name, name));
  if (matches?.length === 0) return refuse(`${reader.label} has no status named "${name}"`);
  const kind = matches?.length === 1 ? reader.kind(matches[0]) : undefined;
  if (!kind) return refuse(`${reader.label} could not classify "${name}"`);
  if (kind !== 'open') return refuse(`the ${role} status "${name}" is a ${kind} status`);
  return { name: matches[0].name, id: matches[0].id, notice: null };
}

function createStatus(input) {
  const { blocker, created } = input;
  if (blocker !== null && !(typeof blocker === 'string' && blocker.trim())) {
    throw new Error('Set "blocker" to what parks the ticket, or null when the ticket is actionable.');
  }
  const destination = checkDestination({ ...input, role: blocker ? 'parked' : 'ready' });
  if (destination.notice) return { ...destination, change: null };
  if (created !== undefined) {
    const skip = reason => ({ ...destination, id: null, notice: notWritten(reason), change: null });
    const issue = created?.data?.repository?.issue;
    if (issue?.status === undefined) return skip("the ticket's status could not be read");
    const moved = ['terminal', 'active'].includes(classifyStage({ ...input, read: created }));
    // GitHub moves a new issue to Todo when creating it also assigns it.
    if (moved || (!blocker && sameName(issue.status?.name, 'Todo'))) {
      return skip(`the ticket already moved to "${issue.status?.name ?? issue.state}"`);
    }
  }
  return { ...destination, change: `status: none -> ${destination.name} -- ${blocker ? `parked (${blocker})` : 'actionable after shaping'}` };
}

const commands = {
  roles: resolveRoles,
  classify: input => ({ stage: classifyStage(input) }),
  destination: checkDestination,
  create: createStatus,
};

const usage = `Usage: node lifecycle-status.mjs <roles|classify|destination|create> < input.json

Every command reads one JSON object with "tracker" and optional "overrides", for example
{"tracker": "github", "overrides": {"ready status": "Up next", "target state": "off"}}, and writes nothing to the tracker.

roles        Print the status name of each lifecycle role; null means the role has no name.
classify     Print the workflow stage of a ticket: {"stage": "terminal|active|unstarted|unknown"}.
destination  Check "role" (parked or ready) as a write target: {"name", "id", "notice"}.
             A notice means write no status and report that line. A mapped tracker returns no id.
create       Propose the status of a new ticket: {"name", "id", "notice", "change"}.
             "change" is the gate's metadata line. Run it again with "created" before writing on GitHub.

Fields for classify, destination and create:
  read       GitHub: output of the lifecycle or catalog query, or null when it failed. Linear: output of issues read.
             Mapped tracker: {"status": <name or null>, "closed": <true when its read output says so>}.
  states     Linear only: output of the workflow-state lookup for the status in question, or null when it failed.
  unstarted  Mapped tracker only: documented unstarted status names, as a list.
  blocker    Create only: what parks the ticket, or null when it is actionable.
  created    Create on GitHub only: output of the lifecycle query for the new issue, or null when it failed.`;
try {
  const { values, positionals } = parseArgs({ allowPositionals: true, options: { help: { type: 'boolean', short: 'h' } } });
  if (values.help) console.log(usage);
  else if (positionals.length === 1 && Object.hasOwn(commands, positionals[0])) console.log(JSON.stringify(commands[positionals[0]](readInput())));
  else throw new Error(usage);
} catch ({ message }) {
  console.error(message);
  process.exitCode = 1;
}
