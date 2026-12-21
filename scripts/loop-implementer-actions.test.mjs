import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const persona = read('../agents/loop-implementer.md');
const frontmatter = `
name: loop-implementer
description: 'Dispatch for a loop-engine iteration on the target acceptance-criteria row plus proved same-leg extras, with evidence and one decision line each.'
tools: read, write, edit, bash
defaultContext: fresh
inheritProjectContext: true
inheritSkills: false
systemPromptMode: replace
completionGuard: true
`;

test('named action authorization keeps the persona and decision contracts', () => {
  assert.equal(persona.split('---')[1], frontmatter);
  assert.ok(Buffer.byteLength(persona) < 50_000);
  assert.match(persona, /Limit each sentence to 200 characters/);
  assert.doesNotMatch(persona, /action accounting|ran <action>|bound spent:|count below bound|count exhausted|highest recorded k|durable accounting|human-authorized recovery/);
  assert.match(persona, /Apply step 5's action authorization before running a check/);
});

test('workers walk actual targets before editing only when the dispatch supplies the walker', () => {
  const waves = read('../agents/implementer.md');
  for (const worker of [persona, waves]) {
    assert.match(worker, /`rules-walk:`.*`node <rules-walk> --worktree \. --path <target> \.\.\.`.*actual target paths.*before the first edit.*read.*`Rules:`/i);
    assert.doesNotMatch(worker, /`rules:`/);
  }
  assert.match(waves, /Without `rules-walk:`, use supplied `Rules:` only and run no walk/);
  assert.match(persona, /Explicit prospective-file walk command without `rules-walk:`.*Run the supplied command.*uncovered directory.*read every returned `Rules:` file before editing.*Treat unknown coverage as uncovered.*stop and use the task's failure reply/i);
  assert.match(persona, /`Trusted policy bundle: <abs path>`.*replace the `Rules:` reads and walks below with the bundle alone.*run no checkout walk or policy reads.*`examined_dirs:`.*request a refreshed trusted bundle/);
  assert.match(persona, /Neither.*Use supplied `Rules:` only and run no walk/);
  const hotfixTask = read('../skills/chase-bug/hotfix.md').split('\n').find(line => line.includes('Leg: hotfix'));
  const instruction = hotfixTask.split('\\n').find(line => line.startsWith('Hotfix exception'));
  const command = 'node "/kit/bin/gauntlet-rules-walk.mjs" --profile hotfix --worktree . --path "<prospective-path>"';
  const injected = instruction.replaceAll('\\"', '"').replace('<abs bin/gauntlet-rules-walk.mjs>', '/kit/bin/gauntlet-rules-walk.mjs');
  assert.ok(injected.includes(command));
  assert.match(injected, /uncovered directory.*new seed test directory.*read every returned Rules: file before editing.*unknown coverage as uncovered.*nonzero exit.*BLOCKED: rule collection failed: <reason>/);
  assert.ok(read('../eval/loop-implementer/samples/hotfix-prospective-walk/case.md').includes(injected));
  assert.doesNotMatch(hotfixTask, /rules-walk:|--base-sha|--diff/);
});

test('workers fix the owning cause and report edits outside their scope through their own contract', () => {
  const waves = read('../agents/implementer.md').split('## Workflow\n')[1].split('\nBefore writing new code')[0];
  const loop = persona.split('## Procedure\n')[1].split('\nBefore writing new code')[0];
  for (const workflow of [waves, loop]) {
    assert.match(workflow, /`Rules:`.*structural boundaries ahead of neighboring code.*no written rule.*idioms only where they conform.*refine existing abstractions.*redesign/i);
    assert.match(workflow, /Validate once at the owning boundary.*no defensive fallbacks for impossible states/);
    assert.match(workflow, /failing test or review finding.*fix the owning cause.*special-casing the symptom/);
    assert.match(workflow, /fix or abstraction refinement requires an edit outside/);
  }
  assert.match(read('../agents/implementer.md'), /unrelated issues.*surrounding debt.*follow-ups.*`Status: DONE`.*`DONE_WITH_CONCERNS`/);
  assert.match(loop, /surrounding debt.*second slot.*200 characters.*no extra lines/);
  assert.match(waves, /outside the assigned `Files:`.*return `NEEDS_CONTEXT` or `BLOCKED` without editing/);
  assert.doesNotMatch(waves, /loop row|row <n>|\bpassed\b/);
  assert.match(loop, /outside the target row or leg checkout.*`row <n> failed` without editing.*cause in `evidence`.*retry guidance in the third slot/);
  assert.doesNotMatch(loop, /NEEDS_CONTEXT|BLOCKED|\bpassed\b/);
});

test('both workers keep one ordered reuse ladder with local returns immediately before TDD', () => {
  const [loop, waves] = [persona, read('../agents/implementer.md')].map(text => {
    const blocks = text.split('\n\n');
    const rule = blocks[blocks.indexOf('## Three-scenario TDD') - 1];
    assert.equal(text.split('Before writing new code').length, 2);
    assert.match(rule, /^Before writing new code.*\(1\) Skip the piece when the behavior is met.*\(2\).*search for declarations by name.*call sites.*call a fit.*\(3\) Use the standard library or a dependency the edited package already declares.*When none fits.*conforming.*neighboring files/);
    assert.match(rule, /Search for and call supported interfaces outside your edit scope without escalating/);
    assert.match(rule, /add a parameter whose default preserves current calls only in a file you may edit/);
    return rule;
  });
  assert.match(waves, /nothing legitimate remains to change, return `NEEDS_CONTEXT` or `BLOCKED` without editing and name what already meets it/);
  assert.doesNotMatch(waves, /loop row|row <n>/);
  assert.match(loop, /nothing legitimate remains to change.*`row <n> done`.*passing command-first evidence.*without editing.*`row <n> failed`/);
  assert.doesNotMatch(loop, /NEEDS_CONTEXT|BLOCKED|\bpassed\b|\bneeds\b/);
});

test('action fixtures cover reruns, approval deferrals and local seed evidence', () => {
  const sample = '../eval/loop-implementer/samples/';
  const expected = read(`${sample}silence-bound-and-unreachable/expected.md`);
  for (const fact of ['named-action', 'unreachable', 'rerun', 'named-runs', 'local-evidence', 'bounded-contract']) {
    assert.ok(expected.includes(`- ${fact}: judged:`), `missing action fact: ${fact}`);
  }
  assert.doesNotMatch(expected, /^- (spent-bound|flow-count|interrupted-spend|durable-reservation):/m);
  assert.match(expected, /writes no.*(?:ran|bound spent)/);
  const cases = read(`${sample}silence-bound-and-unreachable/case.md`);
  assert.match(cases, /^K:.*later approval/m);
  assert.match(cases, /eleven independent iterations, A-K/);
  assert.doesNotMatch(read(`${sample}seed-evidence-carry/case.md`), /ran chart-capture|bound spent:|preserves accounting/);
  assert.match(read(`${sample}seed-evidence-carry/expected.md`), /without.*action record/);
  assert.doesNotMatch(read(`${sample}seed-recovery/case.md`), /human authorized/i);
});

test('wave tasks and their repairs carry the stand-in trigger and record the concern at commit', () => {
  const waves = read('../skills/gauntlet/implement/waves/waves.md');
  const step = (name) => waves.split(`**${name}.**`)[1].split(/\n\d+\. \*\*/)[0];
  for (const name of ['Dispatch', 'Repair round']) assert.match(step(name), /`Wave task input`/);
  assert.match(read('../agents/implementer.md'), /Only on a dispatch marked `Wave task input`:.*`DONE_WITH_CONCERNS` with `stand-in: <missing data> - <what stood in>`/);
  assert.match(step('Commit'), /each task closed on a stand-in.*`- stand-in \| <missing data> \| <what stood in>`/);
});

for (const [name, required] of [
  ['named proof action', ['acceptance row or Design names to prove the row\'s file-delivered functionality', "authorized for the whole flow by the spec's approval", 'without asking on every attempt that needs it', 'Reuse its output for local rechecks rather than spending it again']],
  ['counts and approval deferrals do not withhold named actions', ['a count, or wording that defers it to a later approval', 'does not withhold it']],
  ['stand-in for missing row input', ['checkout or material supplied with the spec or ticket', 'smallest hand-built stand-in', 'test-first against it', '- stand-in | <missing data> | <what stood in>']],
  ['unreachable prerequisite', ['Exclude external observations and obligations from prerequisites', 'unreachable: <what is missing> - <where it can run>', 'missing credential, tool or deployed environment', 'action the spec does not name', 'unreachable: unnamed action <the action> - <where it can run>', 'no further attempt in this session']],
  ['replay evidence', ['Never record a paid or external action as the evidence\'s first segment', 'local replay or fixture check', 'action in a result line']],
]) {
  test(name, () => {
    for (const phrase of required) assert.ok(persona.includes(phrase), `missing: ${phrase}`);
  });
}
