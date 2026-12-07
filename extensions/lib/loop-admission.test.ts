import assert from "node:assert/strict";
import { test } from "node:test";
import { admitCompanionReturn, admitHomeReturn } from "./loop-admission.ts";

const sha = "a".repeat(40);
const tuple = `2 | home | ${sha}`;
const before = `# Ledger - loop engine
**Spec:** \`doc/specs/example.md\`
base: ${"b".repeat(40)}
verification: npm test
checks: commands
iterations: 1
allowance: 4
returned: seed | home | ${sha}

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | open | 0 | |
| 2 | open | 0 | node --test totals.test.mjs; assertion failed |
| 3 | open | 0 | |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 2
`;

const seedTuple = `seed | home | ${sha}`;
const returned = (old: string, value: string) => old.replace('iterations: 1', 'iterations: 2').replace(/^returned:.*/m, `returned: ${value}`);
const first = '| 1 | open | 0 | |', third = '| 3 | open | 0 | |';
const second = '| 2 | open | 0 | node --test totals.test.mjs; assertion failed |';
const targetDone = '| 2 | done | 1 | test -f total |';
const emptyCheck = targetDone.replace('test -f total', '; passed');
const extraDone = '| 1 | done | 0 | test -f count |';
const decision = 'row 2 done | Checked total | Reuse total';
const extraDecision = 'row 1 done | Checked count | Reuse count';
const ordinary = (old: string) => returned(old, tuple).replace(second, targetDone) + decision + '\n';
const seedLine = 'row 0 done | seeded 1 rows, closed 0 on baseline | row 2';
const seeded = (old: string) => returned(old, seedTuple).replace(first, '| 1 | open | 0 | test |') + seedLine + '\n';
const mapped = before.replace('## Decisions', '## Leg mapping\n| row | ac | leg |\n|---|---|---|\n| 1 | 1 | home |\n| 2 | 2 | home |\n| 3 | 3 | away |\n\n## Decisions');
const coordinated = mapped.replace('checks: commands', 'checks: commands\nbase away: abc1234\nseeded away: no\nseeded home: no');
const multi = ordinary(before).replace(first, extraDone) + extraDecision;
const partial = seeded(before);
const seedWithoutDecision = partial.slice(0, partial.lastIndexOf(seedLine));
const thirdSeeded = '| 3 | done | 0 | test |';
const current = ordinary(before);
const tableHeader = '| row | status | attempts | evidence |';
const prior = 'row 0 done | seeded 1 rows, closed 0 on baseline | row 2';
const lastPrior = 'row 3 retry | Check again | allowed attempts 5';
const history = before + lastPrior + '\n';
const appended = ordinary(history);
const appendedMulti = appended.replace(first, extraDone) + extraDecision;
const wrongCount = (s: string) => s.slice(0, s.lastIndexOf(seedLine)) + seedLine.replace('1 rows', '2 rows');

type Case = [reason: string, after: string, before?: string, dispatched?: string];
const cases: Case[] = [
  ['header changed: allowance', current.replace('allowance: 4', 'allowance: 9').replace(targetDone, second)],
  ['header changed: **Spec', current.replace('example.md', 'other.md')],
  ['header changed: extra title', current.replace('**Spec:', 'extra title\n**Spec:')],
  ['header changed: base away', ordinary(coordinated).replace('away: abc', 'away: def'), coordinated],
  ['retained pending', current.replace(`returned: ${tuple}`, `pending: ${tuple}`)],
  ['row 1: changed cut row', multi, before.replace(first, first.replace('open', 'cut'))],
  ['row 1: extra not open', multi, before.replace(first, first.replace('open', 'failed'))],
  ['row 1: changed done row', multi, before.replace(first, first.replace('open', 'done'))],
  ['row 1: empty evidence', multi.replace('test -f count', '')],
  ['row 2: empty evidence', current.replace(targetDone, '| 2 | done | 1 | |')],
  ['row 2: empty evidence', current.replace(targetDone, emptyCheck)],
  ['row 2: evidence over three result lines', current.replace('test -f total', 'cmd; a; b; c; d')],
  ['row 2: target status', current.replace(targetDone, second)],
  ['row 2: target attempts', current.replace(targetDone, targetDone.replace('1 |', '0 |'))],
  ['row 2: target attempts', current.replace(targetDone, second.replace('open', 'failed')), before.replace(second, second.replace('open', 'failed'))],
  ['row 1: extra not done', multi.replace(extraDone, extraDone.replace('done', 'failed'))],
  ['row 1: extra attempts', multi.replace(extraDone, extraDone.replace('0 |', '1 |'))],
  ['row 3: foreign row', ordinary(mapped).replace(third, third.replace('open', 'done')), mapped],
  ['row 2: missing decision', current.replace(decision, '')],
  ['row 2: duplicate decision', current + decision],
  ['decision 2: malformed', current.replace(decision, extraDecision) + 'malformed'],
  ['row 1: unmatched decision', current + extraDecision],
  ['row 2: unmatched decision', current.replace(decision, decision.replace('done', 'failed'))],
  ['target decision not first', multi.replace(`${decision}\n${extraDecision}`, `${extraDecision}\n${decision}`)],
  ['target decision not first', appendedMulti.replace(`${prior}\n${lastPrior}\n${decision}\n${extraDecision}`, `${extraDecision}\n${decision}\n${prior}\n${lastPrior}`), history],
  ['malformed ledger', current.replace('# Ledger', '# ledger')],
  ['malformed ledger', current.replace('# Ledger', '## Ledger')],
  ['malformed ledger', ' ' + current],
  ['malformed ledger', current.replace(targetDone, ' ' + targetDone)],
  ['malformed ledger', current.replace(tableHeader, '| wrong | header |')],
  ['malformed ledger', current.replace('|---|---|---|---|', '|---|---|---|')],
  ['malformed ledger', current.replace(tableHeader, '$&note\\|')],
  ['malformed ledger', current.replace('|---|---|---|---|', '$&note\\|')],
  ['malformed ledger', ordinary(mapped).replace('| row | ac | leg |', '$&note\\|'), mapped],
  ['malformed ledger', ordinary(mapped).replace('\n|---|---|---|\n', '\n|---|---|---|note\\|\n'), mapped],
  ['malformed ledger', current.replace(first, first + '\n')],
  ['malformed ledger', current.replace(first, first + '\ntext')],
  ['malformed ledger', current.replace(third, first)],
  ['malformed ledger', current.replace(third, '| 01 | open | 0 | |')],
  ['malformed ledger', current.replace('## Decisions', 'text\n\n## Decisions')],
  ['malformed ledger', current.replace('## Decisions', '$&  ')],
  ['malformed ledger', ordinary(mapped).replace('## Leg mapping', '$&  '), mapped],
  ['malformed ledger', ordinary(mapped).replace('| 2 | 2 | home |', '$&  '), mapped],
  ['malformed ledger', current.replace('## Decisions', '## Other')],
  ['malformed ledger', current.replace('## Decisions', '')],
  ['row 1: malformed row', current.replace(first, first.slice(0, -1))],
  ['row 1: malformed row', current.replace(first, first + '  ')],
  ['row 2: malformed row', current.replace('test -f total', 'cmd | arg')],
  ['rows added, removed or reordered', current.replace(third, '')],
  ['rows added, removed or reordered', current.replace(third, third + '\n| 4 | open | 0 | |')],
  ['rows added, removed or reordered', current.replace(first, third).replace(third + '\n\n##', first + '\n\n##')],
  ['leg mapping changed', ordinary(mapped).replace('3 | away', '3 | home'), mapped],
  ['prior decisions changed', appended.replace(prior + '\n', ''), history],
  ['prior decisions changed', current.replace(prior, 'edited')],
  ['prior decisions changed', appended.replace(`${prior}\n${lastPrior}`, `${lastPrior}\n${prior}`), history],
  ['retained pending', partial.replace(`returned: ${seedTuple}`, `returned: ${seedTuple}\npending: ${seedTuple}`), before, seedTuple],
  ['row 1: attempts changed', partial.replace('| open | 0 | test |', '| open | 1 | test |'), before, seedTuple],
  ['row 1: seed transition', partial.replace('| open | 0 | test |', '| failed | 0 | test |'), before, seedTuple],
  ['row 3: changed cut row', partial.replace(third, thirdSeeded), before.replace(third, third.replace('open', 'cut')), seedTuple],
  ['row 3: foreign row', seeded(mapped).replace(third, thirdSeeded), mapped, seedTuple],
  ['row 1: changed done row', partial.replace('| open | 0 | test |', '| done | 0 | test |'), before.replace(first, first.replace('open', 'done')), seedTuple],
  ['row 1: empty evidence', partial.replace('| open | 0 | test |', '| done | 0 | |'), before, seedTuple],
  ['row 1: evidence over three result lines', partial.replace('0 | test |', '0 | test; a; b; c; d |'), before, seedTuple],
  ['seed: no row given evidence', returned(before, seedTuple), before, seedTuple],
  ['seed decision mismatch', seedWithoutDecision, before, seedTuple],
  ['seed decision mismatch', seedWithoutDecision + 'malformed', before, seedTuple],
  ['seed decision mismatch', partial + seedLine, before, seedTuple],
  ['seed counts mismatch', wrongCount(partial), before, seedTuple],
  ['seed counts mismatch', wrongCount(seeded(before.replace(second, second.replace('open', 'done')))), before.replace(second, second.replace('open', 'done')), seedTuple],
  ['seed: seeded flag not set', seeded(coordinated), coordinated, seedTuple],
  ['header changed: seeded away', seeded(coordinated).replaceAll(': no', ': yes'), coordinated, seedTuple],
  ['header changed: seeded home', ordinary(coordinated).replace('home: no', 'home: yes'), coordinated],
];
for (const key of ['iterations: 2', `returned: ${tuple}`]) {
  for (const extra of [key, key.split(':')[0] + ': other']) cases.push(['malformed ledger', current.replace(key, key + '\n' + extra)]);
}
for (const [i, [reason, after, old = before, dispatched = tuple]] of cases.entries()) {
  test(`home miss ${i + 1}: ${reason}`, () => assert.deepEqual(admitHomeReturn({ before: old, after, tuple: dispatched }), { verdict: 'miss', reason }));
}

for (const target of ['Seed', '0', 'word']) {
  test(`home cannot judge target ${target}`, () => {
    const dispatched = `${target} | home | ${sha}`;
    const after = current.replace(`returned: ${tuple}`, `returned: ${dispatched}`);
    assert.equal(admitHomeReturn({ before, after, tuple: dispatched }).verdict, 'cannot-judge');
  });
}

test('home cannot judge an already-done target', () => {
  const old = before.replace(second, targetDone.replace('1 |', '0 |'));
  assert.equal(admitHomeReturn({ before: old, after: current, tuple }).verdict, 'cannot-judge');
});

test('companion admits an empty check name', () => {
  const pending = `pending: ${tuple}`;
  const saved = mapped.replace(/^returned:.*/m, pending);
  const returnText = [pending, 'iteration: 1', '', emptyCheck, '', decision].join('\n');
  assert.deepEqual(admitCompanionReturn({ saved, pending, iteration: '1', returnText }), {
    rows: [emptyCheck], decisions: [decision], decision,
  });
});

for (const [label, atEnd, inserted] of [
  ['target and extra decisions before the last prior line', appendedMulti, appendedMulti.replace(`${lastPrior}\n${decision}\n${extraDecision}`, `${decision}\n${extraDecision}\n${lastPrior}`)],
  ['one decision between prior lines', appended, appended.replace(`${lastPrior}\n${decision}`, `${decision}\n${lastPrior}`)],
]) test(`admit ${label}`, () => {
  const expected = admitHomeReturn({ before: history, after: atEnd, tuple });
  assert.equal(expected.verdict, 'admitted', JSON.stringify(expected));
  assert.deepEqual(admitHomeReturn({ before: history, after: inserted, tuple }), expected);
});

const full = partial.slice(0, partial.lastIndexOf(seedLine)).replace(third, third.replace('0 | |', '0 | cmd |')).replace('assertion failed', 'passed') + seedLine.replace('1 rows', '3 rows');
const closure = partial.slice(0, partial.lastIndexOf(seedLine)).replace('| open | 0 | test |', '| done | 0 | test |') + seedLine.replace('closed 0', 'closed 1');
for (const [label, old, after, token] of [
  ['partial seed', before, partial, seedTuple], ['complete seed', before, full, seedTuple], ['baseline closure', before, closure, seedTuple],
  ['seed sets home flag', coordinated, seeded(coordinated).replace('home: no', 'home: yes'), seedTuple],
  ['already seeded', coordinated.replace('home: no', 'home: yes'), seeded(coordinated).replace('home: no', 'home: yes'), seedTuple],
  ['seed preserves nonzero attempts', before.replace(first, first.replace('0 |', '1 |')), partial.replace('0 | test |', '1 | test |'), seedTuple],
  ['angle brackets and escaped pipe in evidence', before, current.replace('test -f total', 'test <ok> \\| check'), tuple],
  ['cell padding and inter-section blanks', before, current.replace(targetDone, targetDone.replaceAll(' |', '   |')).replace('## Decisions', '\n \n## Decisions'), tuple],
]) test(`admit ${label}`, () => {
  const result = admitHomeReturn({ before: old, after, tuple: token });
  assert.equal(result.verdict, 'admitted', JSON.stringify(result));
});

for (const [status, extras] of [["done", []], ["failed", []], ["done", [1, 3]], ["failed", [1]]] as const) {
  test(`admit a ${status} target with ${extras.length} extras`, () => {
    const evidence = `node --test totals.test.mjs; ${status === "done" ? "1 passed" : "1 failed"}`;
    const decisions = [`row 2 ${status} | Checked totals | Reuse the totals fixture`];
    let after = before.replace("iterations: 1", "iterations: 2")
      .replace(`returned: seed | home | ${sha}`, `returned: ${tuple}`)
      .replace("| 2 | open | 0 | node --test totals.test.mjs; assertion failed |", `| 2 | ${status} | 1 | ${evidence} |`);
    for (const n of extras) {
      after = after.replace(`| ${n} | open | 0 | |`, `| ${n} | done | 0 | test -f totals.json |`);
      decisions.push(`row ${n} done | Checked the totals file | nothing new to build on`);
    }
    after += decisions.join("\n") + "\n";
    const result = admitHomeReturn({ before, after, tuple });
    assert.ok(result.verdict === "admitted", JSON.stringify(result));
    assert.equal(result.decision, decisions[0]);
    assert.deepEqual(result.decisions, decisions);
    assert.deepEqual([...result.rows].sort((a, b) => a - b), [2, ...extras].sort((a, b) => a - b));
  });
}
