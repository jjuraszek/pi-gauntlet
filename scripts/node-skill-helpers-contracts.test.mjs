import assert from 'node:assert/strict';
import { globSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { sliceText, treeReader } from '../eval/lib/replay.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = treeReader(root);

test('forge-skill uses the package Node runtime and test layout only in this repository', () => {
  const overrides = read('.pi/gauntlet.md');
  assert.equal(overrides.match(/^# forge-skill$/gm)?.length, 1, 'expected one # forge-skill block');
  const block = sliceText(overrides, '# forge-skill');
  assert.doesNotMatch(block, /^#{2,6}\s/m);
  const { engines } = JSON.parse(read('package.json'));
  for (const term of [
    'Node', engines.node, '`node`', 'skills/<skill>/scripts/*.mjs', 'bin/*.mjs', 'src/bins/',
    'npm run build:bins', 'node:test', '`scripts/`', 'npm test', 'scripts/ci.mjs',
  ]) assert.ok(block.includes(term), `missing bundled-script default: ${term}`);
  assert.match(block, /(?:never|not|outside) (?:under |in )?`skills\/`/i);
  assert.match(read('skills/forge-skill/SKILL.md'), /Default new helpers to Python 3\.14/);
});

test('gauntlet readers and tool-less replays share one rule walker reference', () => {
  const path = 'skills/gauntlet/rules-walk.md';
  assert.ok(read('README.md').includes(`](${path})`));
  assert.ok(read('skills/gauntlet/plan/plan-contract.md').includes('](../rules-walk.md#ordinary-walk)'));
  for (const file of globSync('skills/gauntlet/**/*.md', { cwd: root })) {
    if (file !== path) assert.doesNotMatch(read(file), /gauntlet-rules-walk\.mjs|--existing-rule|--include-review/, file);
  }
  for (const target of ['gauntlet', 'loop', 'conformance-check']) {
    const { skillFiles } = JSON.parse(read(`eval/${target}/target.json`));
    assert.deepEqual(skillFiles.filter(f => f.path === path), [{ path, new: true }], target);
  }
});

test('each skill owns one Node prerequisite and recovery block for its bundled helpers', () => {
  const { engines } = JSON.parse(read('package.json'));
  const obsolete = /\buv\b|Python 3\.14|(?:rules_walk|trusted_policy|prior_delivery|arch_audit)\.py/;
  assert.doesNotMatch(read('README.md'), obsolete);
  for (const skill of ['chase-bug', 'shape-ticket', 'housekeeping', 'gatekeep-pr']) {
    const entry = `skills/${skill}/SKILL.md`;
    for (const path of globSync(`skills/${skill}/**/*.md`, { cwd: root })) {
      const text = read(path);
      assert.doesNotMatch(text, obsolete, path);
      assert.equal(text.split(engines.node).length - 1, path === entry ? 1 : 0, path);
    }
    for (const term of ['`git`', '`PATH`', '../../bin/gauntlet-rules-walk.mjs', 'reinstall', 'retry']) {
      assert.ok(read(entry).includes(term), `${entry}: missing ${term}`);
    }
  }
  assert.match(read('skills/housekeeping/SKILL.md'), /startup failure.*stop per Report/i);
  const gate = read('skills/gatekeep-pr/SKILL.md');
  assert.match(gate, /trusted-policy\.mjs.*dispatch.*push/s);
  assert.match(gate, /prior-delivery\.mjs.*authenticated `gh`.*citation unverified/s);
});
