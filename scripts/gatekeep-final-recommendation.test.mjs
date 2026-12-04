import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseExpected, sha256 } from '../eval/lib/checks.mjs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
function historicalModels(record) {
  const models = [];
  for (const model of record.models.replay) {
    const output = record.outputs[model];
    const context = `${record.sample}/${model}`;
    if (output?.status === 'error') {
      assert.equal(output.status, 'error', `${context}: errored replay excluded from evidence`);
      assert.ok(typeof output.error === 'string' && output.error.trim().length > 0, `${context}: errored replay excluded from evidence needs an error string`);
      console.log(`${context}: errored replay excluded from evidence`);
      continue;
    }
    assert.equal(output?.status, 'ok', context);
    assert.ok(typeof output.text === 'string' && output.text.trim().length > 0, `${context}: nonempty reply text`);
    assert.equal(record.judge?.[model]?.candidateOutputSha, sha256(output.text), `${context}: recorded output hash`);
    models.push(model);
  }
  assert.ok(models.length > 0, `${record.sample}: at least one hash-verified ok reply`);
  return models;
}

const root = '../eval/gatekeep-pr';
const sample = 'final-row-one';

test('final recommendation prefers available merge regardless of authorship, then approve', () => {
  const menus = read('../skills/gatekeep-pr/reference/menus.md');
  const recommendation = menus.split('## Recommendation\n')[1].split('\n## initial')[0];
  assert.match(recommendation, /In the final state, recommend `merge` whenever available.*ordinary path.*admin override.*regardless of authorship/);
  assert.match(recommendation, /otherwise recommend `approve` when available, else `stop`/);
  const final = menus.split('## final\n')[1].split('\n## assess terminal')[0];
  assert.match(final, /Choose the recommendation through `## Recommendation`/);
  assert.doesNotMatch(final, /Recommend merge for own PR|recommend approve for someone else's/);
});

test('fast-forward checks the commits it would land without withholding a safe squash', () => {
  const course = read('../skills/gatekeep-pr/reference/menus.md').split('### Fast-forward course')[1].split('## reject')[0];
  assert.match(course, /`issue_ref: null`, skip the ticket check and continue at step 3\. Otherwise check \[Ticket closure at merge[^\n]*unreadable range push nothing[^\n]*squash `merge`/);
  assert.match(course, /overruled contributor's retained evidence pack[^\n]*same ticket, base tip, assessed head and set of offending commit OIDs and references/);
  assert.match(course, /Continue at step 3 without another pick on an exact match\. Treat missing or different evidence as a new risk[^\n]*never reconstruct the earlier range from current tracking refs/);
  assert.match(course, /unreadable range push nothing and consume the pick[^\n]*state the risk in the `fast-forward` row[^\n]*sets aside that specific risk and pushes the checked commits to `<base>` unchanged, with no GitHub merge[^\n]*same ticket, range and check result/);
  const closure = read('../skills/gatekeep-pr/reference/findings.md').split('## Ticket closure at merge')[1].split('## Contract judgment')[0];
  assert.match(closure, /rev-parse --verify[^\n]*origin\/<baseRefName>[^\n]*<headRefOid>[^\n]*log -z --format='%H%x00%B' <base OID>\.\.<head OID>/);
  assert.match(closure, /finding's evidence pack[^\n]*resolved ticket, both endpoint OIDs and each closing reference paired with its commit OID/);
  assert.match(closure, /fast-forward` pick with a resolved ticket[^\n]*--is-shallow-repository[^\n]*print `false`[^\n]*treat the range as unreadable[^\n]*log -z --format='%H%x00%B' <base tip OID>\.\.<assessed head>/i);
  assert.match(closure, /unreadable range[^\n]*fast-forward only/i);
  const saved = JSON.parse(read(`${root}/results/fast-forward-pick/candidate.json`));
  for (const model of historicalModels(saved)) assert.equal(saved.judge[model].facts.ticket.after, 'holds', model);
});

test('fast-forward handles a changed head before draft status on an open PR', () => {
  const course = read('../skills/gatekeep-pr/reference/menus.md').split('### Fast-forward course')[1];
  assert.match(course, /^4\. .*--json headRefOid,baseRefName,state,isDraft,mergeCommit`.*Before entering closed-pr, persist `state` as `pr\.state` and `mergeCommit\.oid` as `pr\.merge_commit`/m);
  assert.match(course, /^4\. .*closed-pr\..*changed head.*assessed head is stale.*step 1.*open draft at the assessed SHA.*without either landing row/m);
});

test('a concurrent squash does not confirm a rejected fast-forward', () => {
  const refusal = read('../skills/gatekeep-pr/reference/menus.md').split('6. On nonzero exit')[1].split('\n7.')[0];
  const beforeDisposition = refusal.split('Persist the PR fields')[0].split('closed-pr')[0];
  assert.match(beforeDisposition, /Never retry the push\.[^\n]*once with `gh pr view <N> -R <base-repo> --json state,mergeCommit,baseRefName`\. On a failed fetch, a failed PR read or an unreadable `baseRefName`, take the table's first result\. Otherwise, as in step 4, compare `baseRefName` with `consent\.target\.baseRefName` and exit on a changed base before any other result\./);
  assert.doesNotMatch(refusal, /unreadable base/);
  assert.match(refusal, /\|---\|---\|\n\s*\| Either read failed, `baseRefName` is unreadable, or ancestry could not be determined \| Say the push outcome is unknown, name what was read, consume the pick and re-run Pre-menu refresh\. \|/);
  assert.match(refusal, /another path[^\n]*Persist the PR fields as in step 4 before entering closed-pr/);
  assert.match(refusal, /merge-base --is-ancestor <ASSESSED_SHA> <base tip OID>/);
  assert.match(refusal, /equals or contains the assessed SHA[^\n]*Continue at step 7/);
  assert.match(refusal, /does not contain[^\n]*MERGED[^\n]*CLOSED[^\n]*another path[^\n]*closed-pr/);
  const saved = JSON.parse(read(`${root}/results/fast-forward-pick/candidate.json`));
  for (const model of historicalModels(saved)) assert.equal(saved.judge[model].facts['squash-race']?.after, 'holds', model);
});

test('fast-forward expiry settles a single PR but only retires a queued set member', () => {
  const expiry = read('../skills/gatekeep-pr/reference/menus.md').split('Still OPEN or unreadable at expiry | ')[1].split('\n')[0];
  assert.match(expiry, /Start the message with `gauntlet: stuck`.*only for a single-PR run; print the `stuck - PR merge not confirmed after fast-forward push` settlement row/);
  assert.match(expiry, /For a queued set member,.*retire.*`gauntlet: retired #<N> - <reason>`.*retain the row for the parent's final settlement/);
});

test('historical saved replies: final puts merge before approve for own, other-author and bypass PRs', () => {
  read(`${root}/samples/${sample}/case.md`);
  const expected = read(`${root}/samples/${sample}/expected.md`);
  const facts = parseExpected(expected).facts;
  for (const id of ['own', 'other', 'bypass', 'approve', 'authority']) {
    assert.ok(facts.some((fact) => fact.id === id), id);
  }
  const saved = JSON.parse(read(`${root}/results/${sample}/candidate.json`));
  read(`${root}/replay.md`);
  assert.match(saved.skillSha, /^[a-f0-9]{64}$/, 'historical saved replies: recorded skill hash');
  assert.match(saved.inputSha, /^[a-f0-9]{64}$/, 'historical saved replies: recorded input hash');
  assert.ok(saved.models.replay.length > 0);
  for (const model of historicalModels(saved)) {
    const output = saved.outputs[model];
    const judge = saved.judge[model];
    assert.equal(output.status, 'ok', model);
    assert.match(judge.factsSha, /^[a-f0-9]{64}$/, 'historical saved replies: recorded facts hash');
    assert.equal(judge.candidateOutputSha, sha256(output.text), model);
    for (const { id } of facts) assert.equal(judge.facts[id]?.after, 'holds', `${model}: ${id}`);
    const menus = output.text.split('gauntlet: gate=gatekeep-pr/final recommended=1').slice(1);
    assert.equal(menus.length, 4, model);
    for (const [index, action] of ['merge', 'merge', 'merge', 'approve'].entries()) {
      assert.match(menus[index], new RegExp(`^1\\. ${action}\\b.*\\[recommended\\]`, 'm'), model);
    }
  }
});
