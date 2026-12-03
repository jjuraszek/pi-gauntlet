import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

const reference = readFileSync(new URL('../skills/gatekeep-pr/reference/fix-wave.md', import.meta.url), 'utf8');
const env = {
  ...process.env,
  GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null',
  GIT_AUTHOR_NAME: 'Fixture', GIT_AUTHOR_EMAIL: 'fixture@example.invalid',
  GIT_COMMITTER_NAME: 'Fixture', GIT_COMMITTER_EMAIL: 'fixture@example.invalid',
};
const run = (command, args, vars = {}) => execFileSync(command, args, {
  encoding: 'utf8', env: { ...env, ...vars }, stdio: 'pipe', timeout: 20_000,
}).trimEnd();
const git = (wt, ...args) => run('git', ['-C', wt, ...args]);

function recipe(name) {
  const match = reference.match(new RegExp(`<!-- ${name}-shell -->\\s*` + '```bash\\n([\\s\\S]*?)\\n```'));
  assert.ok(match, `missing ${name}-shell recipe`);
  return match[1];
}

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'combine-fixes-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const WT = join(root, 'worktree');
  const MSG_DIR = join(root, 'messages');
  const RECEIPT = join(root, 'push-receipt');
  mkdirSync(WT);
  mkdirSync(MSG_DIR);
  git(WT, 'init', '-q', '-b', 'topic');
  const commit = name => {
    writeFileSync(join(WT, name), `${name}\n`);
    git(WT, 'add', '--', name);
    git(WT, 'commit', '-qm', name);
    return git(WT, 'rev-parse', 'HEAD');
  };
  return { WT, MSG_DIR, RECEIPT, commit };
}

test('combine multiple reviewed fixes into one commit on the review boundary', t => {
  const plan = recipe('combine-plan');
  const build = recipe('combine-build');
  const { WT, MSG_DIR, RECEIPT, commit } = fixture(t);
  const BOUNDARY = commit('original');
  const first = commit('fix-one');
  const REVIEWED = commit('fix-two');
  const vars = { WT, MSG_DIR, RECEIPT, BOUNDARY, REVIEWED };
  const message = 'Keep both repairs\n\nBoth reviewed changes belong in one delivery.';
  writeFileSync(join(MSG_DIR, '1.txt'), `${message}\n`);
  writeFileSync(RECEIPT, `reviewed ${REVIEWED}\nboundary ${BOUNDARY}\nexpected_remote ${BOUNDARY}\n`);

  assert.equal(run('bash', ['-c', plan], vars), `run 1 ${first} ${REVIEWED} 2`);
  assert.equal(git(WT, 'rev-parse', 'HEAD'), REVIEWED);
  const output = run('bash', ['-c', build], vars);
  const head = git(WT, 'rev-parse', 'HEAD');
  assert.equal(output, `combined ${REVIEWED} ${head}`);
  assert.equal(git(WT, 'show', '-s', '--format=%P', head), BOUNDARY);
  assert.equal(git(WT, 'rev-parse', 'HEAD^{tree}'), git(WT, 'rev-parse', `${REVIEWED}^{tree}`));
  assert.equal(git(WT, 'show', '-s', '--format=%B', head), message);
  assert.equal(git(WT, 'status', '--porcelain'), '');
  assert.equal(readFileSync(RECEIPT, 'utf8').trimEnd(), `reviewed ${REVIEWED}\nboundary ${BOUNDARY}\nexpected_remote ${BOUNDARY}\nresult ${head}`);
});
