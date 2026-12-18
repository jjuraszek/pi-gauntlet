import assert from 'node:assert/strict';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { prepareTarget } from '../eval/run.mjs';
import { runMechanical, sha256 } from '../eval/lib/checks.mjs';
import { intentBody } from '../eval/lib/intent.mjs';
import { MODELS } from '../eval/lib/models.mjs';
import { isAssessedCandidate } from './replay-facts.mjs';
import { readRecord, cellReusable, judgmentCurrent } from '../eval/lib/records.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
// The current targets include slices and files absent from these archived baselines.
const gauntletBase = 'c8e0ba7f7cf517e7054e41bd87f1175de05212e4';
for (const [target, sample, base, archivedBaseSha] of [
  ['gauntlet', 'handoff-follows-pointer', gauntletBase, 'ce88fae4fb7f734f9bdf8bd8cd5194f8b92e0166319d6e530988c1fe1164ae9d'],
  ['gauntlet', 'ordinary-request-no-run', gauntletBase, '438a903a8414ba63f5b3ec0cdd3bf9fe790a7998f7b7a67a0903a42805658b85'],
  ['gatekeep-pr', 'overrides-own-block-only', '66e415e2b9241b62688212d187f390f839067655', 'e0a38081f97bd323927531a61c761b2912d6e4409906f88db861be01fa15d77f'],
]) test(`${target}/${sample}: both candidate models meet every must-hold`, () => {
  const prep = prepareTarget({ root, target, sample, base });
  assert.ok(prep.plans, prep.message);
  const [plan] = prep.plans;
  const [before, after] = ['baseline', 'candidate'].map(arm => readRecord(join(prep.dir, 'results'), sample, arm));
  const skillSha = sha256(plan.candSkill);
  const intentSha = sha256(intentBody(prep.intentText));
  const historical = isAssessedCandidate(target, sample, after, skillSha, intentSha);
  const baseSha = historical && archivedBaseSha ? archivedBaseSha : sha256(plan.baseSkill);
  for (const model of MODELS.replay) {
    for (const [record, replaySha] of [[before, baseSha], [after, historical ? after.skillSha : skillSha]]) {
      assert.ok(cellReusable(record, model, { kind: prep.target.kind, assembly: prep.target.assembly, thinking: MODELS.thinking,
        skillSha: replaySha, inputSha: plan.input }), `${model}: missing or stale replay`);
    }
    assert.ok(judgmentCurrent(after.judge[model], { factsSha: sha256(plan.expectedText), intentSha: historical ? after.judge[model].intentSha : intentSha,
      judgePromptSha: sha256(prep.judgeText), baselineOutputSha: sha256(before.outputs[model].text), candidateOutputSha: sha256(after.outputs[model].text) }), `${model}: stale judgment`);
    assert.ok(['improved', 'unchanged'].includes(after.judge[model].verdict), `${model}: ${after.judge[model].verdict}`);
    const mechanical = runMechanical(plan.facts, after.outputs[model].text);
    for (const { id, kind } of plan.facts) {
      assert.equal(after.judge[model].facts[id]?.after, 'holds', `${model}: ${id}`);
      if (kind === 'mechanical') assert.equal(mechanical[id], 'holds', `${model}: ${id}`);
    }
  }
});
