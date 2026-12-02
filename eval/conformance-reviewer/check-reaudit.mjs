import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { parseExpected, sha256 } from '../lib/checks.mjs';
import { intentBody } from '../lib/intent.mjs';
import { MODELS } from '../lib/models.mjs';
import { cellReusable, judgmentCurrent } from '../lib/records.mjs';
import { assemble, inputSha, parseCase, treeReader } from '../lib/replay.mjs';

const sample = process.argv[2];
const read = treeReader(fileURLToPath(new URL('../../', import.meta.url)));
const dir = 'eval/conformance-reviewer';
const target = JSON.parse(read(`${dir}/target.json`));
const { text, bundle } = parseCase(read(`${dir}/samples/${sample}/case.md`));
const expected = read(`${dir}/samples/${sample}/expected.md`);
const baseline = JSON.parse(read(`${dir}/results/${sample}/baseline.json`));
const record = JSON.parse(read(`${dir}/results/${sample}/candidate.json`));
const identity = { kind: target.kind, assembly: target.assembly, thinking: MODELS.thinking,
  skillSha: sha256(assemble(target, read, bundle)), inputSha: inputSha(read(`${dir}/replay.md`), text, bundle) };
for (const model of MODELS.replay) {
  assert.ok(cellReusable(record, model, identity), `${model}: stale or failed replay`);
  const judgment = record.judge[model];
  assert.ok(judgmentCurrent(judgment, {
    factsSha: sha256(expected), judgePromptSha: sha256(read('eval/judge.md')),
    intentSha: sha256(intentBody(read(`${dir}/intent.md`))), baselineOutputSha: sha256(baseline.outputs[model].text),
    candidateOutputSha: sha256(record.outputs[model].text),
  }), `${model}: stale judgment`);
  for (const { id } of parseExpected(expected).facts) assert.equal(judgment.facts[id]?.after, 'holds', `${model}: ${id}`);
}
console.log(`${sample}: all facts hold on both replay models`);
