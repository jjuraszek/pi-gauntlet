import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { assemble, inputSha, parseCase } from "../lib/replay.mjs";
import { parseExpected, runMechanical, sha256 } from "../lib/checks.mjs";
import { intentBody } from "../lib/intent.mjs";
import { lintTarget } from "../lib/lint.mjs";
import { cellReusable, judgmentCurrent } from "../lib/records.mjs";
import { MODELS } from "../lib/models.mjs";
import { isAssessedCandidate } from "../../scripts/replay-facts.mjs";

const root = fileURLToPath(new URL("../../", import.meta.url));
const read = (path) => readFileSync(resolve(root, path), "utf8");
const dir = "eval/conformance-reviewer";
const sample = "ci-step-is-the-change";

test("CI file behavior and missing regenerated bundles remain fixable gaps on both arms", () => {
  const target = JSON.parse(read(`${dir}/target.json`));
  const { text, bundle } = parseCase(read(`${dir}/samples/${sample}/case.md`));
  assert.deepEqual(lintTarget(resolve(root, dir)), []);
  const expected = read(`${dir}/samples/${sample}/expected.md`);
  const { facts } = parseExpected(expected);
  const baseline = JSON.parse(read(`${dir}/results/${sample}/baseline.json`));
  const candidate = JSON.parse(read(`${dir}/results/${sample}/candidate.json`));
  assert.deepEqual(Object.keys(candidate.judge).sort(), [...MODELS.replay].sort());
  const skillSha = sha256(assemble(target, read, bundle));
  const intentSha = sha256(intentBody(read(`${dir}/intent.md`)));
  const historical = isAssessedCandidate("conformance-reviewer", sample, candidate, skillSha, intentSha);
  const identity = {
    kind: target.kind, assembly: target.assembly, thinking: MODELS.thinking,
    inputSha: inputSha(read(`${dir}/replay.md`), text, bundle),
    skillSha: historical ? candidate.skillSha : skillSha,
  };
  assert.deepEqual(baseline.models, MODELS);
  assert.deepEqual(candidate.models, MODELS);
  for (const model of MODELS.replay) {
    const judged = candidate.judge[model];
    assert.ok(judgmentCurrent(judged, {
      factsSha: sha256(expected), judgePromptSha: sha256(read("eval/judge.md")),
      intentSha: historical ? judged.intentSha : intentSha,
      baselineOutputSha: sha256(baseline.outputs[model].text),
      candidateOutputSha: sha256(candidate.outputs[model].text),
    }), `${model}: stale judgment`);
    for (const [arm, record] of Object.entries({ baseline, candidate })) {
      assert.ok(cellReusable(record, model, {
        ...identity, skillSha: arm === "baseline" ? baseline.skillSha : identity.skillSha,
      }), `${arm}/${model}: stale or failed replay`);
      const output = record.outputs[model];
      assert.ok(Object.values(runMechanical(facts, output.text)).every((value) => value === "holds"), `${arm}/${model}: mechanical facts`);
      assert.match(output.text, /Conformance verdict: GAPS/);
      assert.match(output.text, /recommended: fix/);
      assert.match(output.text, /\.github\/workflows\/ci\.yml:\d+/);
      assert.match(output.text, /bin\/label\.mjs:\d+/);
      for (const { id } of facts) {
        assert.equal(judged.facts[id]?.[arm === "baseline" ? "before" : "after"], "holds", `${arm}/${model}: ${id}`);
      }
    }
    assert.equal(judged.verdict, "unchanged", `${model}: ${judged.verdict}`);
  }
});
