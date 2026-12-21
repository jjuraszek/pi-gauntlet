import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { sliceText, treeReader } from '../eval/lib/replay.mjs';

const read = treeReader(fileURLToPath(new URL('../', import.meta.url)));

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
