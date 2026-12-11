import { existsSync, readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';

const root = new URL('../', import.meta.url);
const stop = readFileSync(new URL('skills/gauntlet/implement/loop/human-stop.md', root), 'utf8');
const driver = readFileSync(new URL('skills/gauntlet/implement/loop/loop.md', root), 'utf8');
const section = readFileSync(new URL('skills/gauntlet/implement/loop/unreachable-returns.md', root), 'utf8');

test('admitted target evidence routes before budget and dispatch without driver diagnosis', () => {
  assert.match(driver, /Before the ordered table, route each admitted failed target through ## Unreachable returns once at admission \(including companions\), or on resume when admitted but not yet routed/);
  for (const token of [
    'Key routing to the admitted return, not unchanged evidence',
    'Keep an unanswered stop pending',
    'Recover answered state on resume from the existing retry, raise-allowance and amendment decisions/commits',
    'Treat a human retry, `rows +N`, an applied amendment answering the stop, or an applied cut as answering that return',
    'Continue at the ordered table without re-firing its marker',
    'Route a newly admitted failed return independently, even with identical evidence',
  ]) assert.ok(section.includes(token), token);
  for (const token of [
    'first result segment after the check name', 'trim whitespace',
    '^unreachable: .+ - .+$',
    'Never inspect later result segments, other rows or a rejected return',
    'Leave malformed markers on the ordinary failed-attempt path',
    '| Otherwise | Return to the ordered table. |',
  ]) assert.ok(section.includes(token), token);
  const unnamed = section.split('\n').find(line => line.startsWith('| Matches `^unreachable: unnamed action '));
  assert.ok(unnamed && section.indexOf(unnamed) < section.indexOf('| Matches `^unreachable: .+'), 'route unnamed actions before ordinary cuts');
  assert.match(unnamed, /human batch before any write or dispatch, with or without amend permission/);
  assert.match(unnamed, /name the action in the spec or cut the row/);
  assert.doesNotMatch(section, /bound spent:|action counts|authorization bounds|raise an action's bound/);
  assert.match(driver, /Capture the decoded grant, row dispositions,/);
  assert.match(stop, /refresh the held row dispositions, membership, checkout paths and Rules/);
});

test('action accounting has no driver hook or eval resource', () => {
  assert.doesNotMatch(driver, /action-spend|action records|repair accounting/);
  assert.equal(existsSync(new URL('skills/gauntlet/implement/loop/action-spend.md', root)), false);
  const { skillFiles } = JSON.parse(readFileSync(new URL('eval/loop/target.json', root), 'utf8'));
  assert.ok(skillFiles.every(({ path }) => !path.endsWith('/action-spend.md')));
  for (const name of ['unreachable-returns', 'interrupted-recovery']) {
    const resource = skillFiles.find(({ path }) => path.endsWith(`/${name}.md`));
    assert.ok(resource, name);
    assert.equal(resource.new, undefined, `${name} must use its baseline version`);
  }
});

test('unreachable cuts reuse the amendment owner and preserve ledger accounting', () => {
  for (const token of [
    'outside the dispatch loop', 'amendment-surface', 'section 5',
    'deviates: unreachable in this checkout - <what>; proof at <where>',
    '## Out of scope', '<row text, first 60 chars> - unreachable in this checkout - <what>',
    'amended the spec: row <n> - unreachable in this checkout - <what>',
    'Without amend permission', 'human batch',
    'single amendment commit', 'amended | cut row <n> | <first item title>', 'Preserve attempts, iterations, allowance and spent escalation',
    '`Deferred/deviates per spec:`',
  ]) assert.ok(section.includes(token), token);
  assert.match(driver, /Read \[unreachable-returns\]\(unreachable-returns\.md\) in full now with read at its absolute path/);
  assert.ok(Buffer.byteLength(driver) < 45_000);
  assert.ok(Buffer.byteLength(section) < 50_000);
  assert.ok(driver.split('\n').length <= 500);
});

test('human-stop drops whole-diff review and prints concrete accepted options while unnamed-action stops remain', () => {
  assert.doesNotMatch(stop, /Stopped on whole-diff review\./);
  assert.doesNotMatch(stop, /print no options or recommendation/i);
  assert.match(stop, /Needs:/);
  assert.match(stop, /retry <n> \| <hint>/);
  assert.match(stop, /rows \+N/);
  assert.match(stop, /`stop`/);
  assert.match(stop, /\| Stop \(`stop`\) \| End the run immediately without dispatching workers or making edits\. \|/);
  for (const kind of [
    'Row or seed exhaustion',
    'Repeated evidence (`evidence repeats row <n>`)',
    'Verify step-1 verification failure',
    'Dirty tree with no dispatch pending',
    'Admission stop',
    'Missing-model stop',
    'Missing-`checks:` stop',
  ]) assert.ok(stop.includes(`| ${kind} |`), kind);
  assert.match(stop, /\[amendment-surface\.md\]\(\.\.\/\.\.\/amendment-surface\.md#5-apply-aftermath-commit\)/);
  assert.match(section, /unreachable: unnamed action/);
  assert.match(section, /human batch before any write or dispatch, with or without amend permission/);
});
