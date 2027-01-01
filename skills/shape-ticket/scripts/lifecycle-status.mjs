import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';

// Mirrors the table in reference/tracker-ladder.md, which owns these names.
const defaults = {
  github: { parked: 'Draft', ready: 'Backlog', working: 'In progress', delivered: 'In review', final: 'Done' },
  linear: { parked: 'Triage', ready: 'Backlog', working: 'In progress', delivered: 'Ready', final: 'Done' },
};
const roleNames = ['parked', 'ready', 'working', 'delivered', 'final'];
const overrideKeys = [...roleNames.map(role => `${role} status`), 'target state'];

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
  return { tracker: input.tracker.trim().toLowerCase(), overrides };
}

function resolveRoles({ tracker, overrides }) {
  return Object.fromEntries(roleNames.map(role => {
    const fallback = role === 'delivered' ? overrides['target state'] : undefined;
    const name = overrides[`${role} status`] ?? fallback ?? defaults[tracker]?.[role] ?? null;
    return [role, name?.toLowerCase() === 'off' ? null : name];
  }));
}

const usage = `Usage: node lifecycle-status.mjs roles < input.json

roles  Print the status name of each lifecycle role; null means the role has no name.
       Input: {"tracker": "github", "overrides": {"ready status": "Up next", "target state": "off"}}`;
try {
  const { values, positionals } = parseArgs({ allowPositionals: true, options: { help: { type: 'boolean', short: 'h' } } });
  if (values.help) console.log(usage);
  else if (positionals.length === 1 && positionals[0] === 'roles') console.log(JSON.stringify(resolveRoles(readInput())));
  else throw new Error(usage);
} catch ({ message }) {
  console.error(message);
  process.exitCode = 1;
}
