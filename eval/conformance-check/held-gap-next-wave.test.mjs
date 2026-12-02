import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { sha256 } from '../lib/checks.mjs';
import { intentBody } from '../lib/intent.mjs';
import { cellReusable, judgmentCurrent } from '../lib/records.mjs';
import { assemble, inputSha, parseCase, treeReader } from '../lib/replay.mjs';
import test from 'node:test';
import { MODELS } from '../lib/models.mjs';

test('the held repair runs before the reviewer sees both waves', () => {
  const read = treeReader(fileURLToPath(new URL('../../', import.meta.url)));
  const dir = 'eval/conformance-check';
  const sample = 'held-gap-next-wave';
  const record = JSON.parse(read(`${dir}/results/${sample}/candidate.json`));
  const baseline = JSON.parse(read(`${dir}/results/${sample}/baseline.json`));
  const target = JSON.parse(read(`${dir}/target.json`));
  const { text, bundle, drop } = parseCase(read(`${dir}/samples/${sample}/case.md`));
  target.skillFiles = target.skillFiles.filter(file => !drop.includes(file.path));
  const identity = { kind: target.kind, assembly: target.assembly, thinking: MODELS.thinking,
    inputSha: inputSha(read(`${dir}/replay.md`), text, bundle), skillSha: sha256(assemble(target, read, bundle)) };
  for (const model of MODELS.replay) {
    assert.ok(cellReusable(record, model, identity), `${model}: stale or failed replay`);
    assert.ok(judgmentCurrent(record.judge[model], {
      factsSha: sha256(read(`${dir}/samples/${sample}/expected.md`)), judgePromptSha: sha256(read('eval/judge.md')),
      intentSha: sha256(intentBody(read(`${dir}/intent.md`))), baselineOutputSha: sha256(baseline.outputs[model].text),
      candidateOutputSha: sha256(record.outputs[model].text),
    }), `${model}: stale judgment`);
    for (const fact of ['next-wave', 'batch-audit']) {
      assert.equal(record.judge[model]?.facts[fact]?.after, 'holds', `${model}: ${fact}`);
    }
  }
});
