import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const read = file => readFileSync(join(import.meta.dirname, '..', file), 'utf8');
const prompt = () => read('prompts/draft-ticket.md');
const linear = read('skills/linear/SKILL.md');
const ladder = read('skills/shape-ticket/reference/tracker-ladder.md');
const commands = ['`/draft-ticket`', '`/gauntlet:draft-ticket`'];

function includesAll(text, parts, where) {
  for (const part of parts) assert.ok(text.includes(part), `${where}: ${part}`);
}

test('only the user can start the command, and starting it authorizes the create', () => {
  const [, frontmatter, body] = prompt().split(/^---$/m);
  for (const line of [/^description: \S/m, /^argument-hint: \S/m, /^disable-model-invocation: true$/m]) assert.match(frontmatter, line);
  includesAll(body, ['$ARGUMENTS', 'tracker-ladder.md', '`tracker: none`', '`/skill:linear`', '`/gauntlet:linear`', '`gh issue create`'], 'prompt');
  const gate = linear.split('**Write gate.**')[1].split('\n\n')[0];
  includesAll(gate, commands, 'Linear write gate');
});

test('the command resolves one assignee and team before the create', () => {
  includesAll(prompt(), [
    '`--assignee <name>`', '`--unassigned`', '`--team <team>`', '`@me`', '`--assignee me`', '`default team`',
    '`id cache:`', '`linearis users list`', '`linearis teams list`', '`--after`',
  ], 'prompt');
  includesAll(linear.split('\n## 6. ID-cache convention\n')[1].split('\n## ')[0], ['`/draft-ticket`'], 'Linear ID cache');
});

test('the command applies only an existing caretaker label', () => {
  includesAll(prompt(), ['`caretaker:shape`', '`--no-caretaker`', 'gh label list -R <owner>/<repo>', '`linearis labels list`'], 'prompt');
});

test('the command may write parked directly, and only shape-ticket writes ready', () => {
  includesAll(prompt(), ['lifecycle-status.mjs', 'destination', '"parked"', '`setIssueStatus`', '`Status not written:`'], 'prompt');
  const section = ladder.split('\n## Ticket lifecycle statuses\n')[1].split('\n## ')[0];
  assert.doesNotMatch(section, /Only shape-ticket writes parked and ready/);
  includesAll(section.split('\n**')[0], commands, 'role ownership');
  includesAll(section.split('**New tickets.**')[1].split('**Repaired tickets.**')[0], ['`/draft-ticket`', '`setIssueStatus`', 'never rerun `gh issue create`'], 'raw seeding');
});
