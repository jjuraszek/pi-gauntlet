import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';

const wave = readFileSync(new URL('../skills/gatekeep-pr/reference/fix-wave.md', import.meta.url), 'utf8');
const reference = readFileSync(new URL('../skills/gatekeep-pr/reference/fix-wave-push.md', import.meta.url), 'utf8');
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

function reviewed(f, BOUNDARY, expectedRemote = BOUNDARY) {
  const REVIEWED = git(f.WT, 'rev-parse', 'HEAD');
  const vars = { WT: f.WT, MSG_DIR: f.MSG_DIR, RECEIPT: f.RECEIPT, REVIEWED, BOUNDARY };
  const receipt = `reviewed ${REVIEWED}\nboundary ${BOUNDARY}\nexpected_remote ${expectedRemote}\n`;
  writeFileSync(f.RECEIPT, receipt);
  return {
    REVIEWED, receipt,
    invoke: (name, overrides = {}) => run('bash', ['-c', recipe(`combine-${name}`)], { ...vars, ...overrides }),
  };
}

function baseMerge(f, BOUNDARY) {
  git(f.WT, 'switch', '-qc', 'base', BOUNDARY);
  const tip = f.commit('base-file');
  git(f.WT, 'switch', '-q', 'topic');
  git(f.WT, 'merge', '-q', '--no-ff', '-m', 'Take the base', '-m', 'Keep its files.\n\nExtra paragraph.', tip);
  return git(f.WT, 'rev-parse', 'HEAD');
}

function rejects(action, message) {
  assert.throws(action, err => {
    assert.notEqual(err.status, 0);
    assert.match(err.stderr.trimEnd(), message);
    assert.equal(err.stderr.trimEnd().split('\n').length, 1);
    return true;
  });
}

function wrapGit(f, body) {
  const bin = join(dirname(f.WT), 'bin');
  mkdirSync(bin);
  writeFileSync(join(bin, 'git'), `#!/bin/sh\n${body}\nexec "$REAL_GIT" "$@"\n`, { mode: 0o755 });
  return { PATH: `${bin}:${env.PATH}`, REAL_GIT: run('sh', ['-c', 'command -v git']) };
}

test('combine multiple reviewed fixes into one commit on the review boundary', t => {
  const f = fixture(t);
  const { WT, MSG_DIR, RECEIPT, commit } = f;
  const BOUNDARY = commit('original');
  const first = commit('fix-one');
  commit('fix-two');
  const { invoke, REVIEWED, receipt } = reviewed(f, BOUNDARY);
  const message = 'Keep both repairs\n\nBoth reviewed changes belong in one delivery.';
  writeFileSync(join(MSG_DIR, '1.txt'), `${message}\n`);
  for (const hook of ['pre-commit', 'commit-msg']) {
    writeFileSync(join(WT, '.git', 'hooks', hook), '#!/bin/sh\nexit 1\n', { mode: 0o755 });
  }

  assert.equal(invoke('plan'), `run 1 ${first} ${REVIEWED} 2`);
  assert.equal(git(WT, 'rev-parse', 'HEAD'), REVIEWED);
  const output = invoke('build');
  const head = git(WT, 'rev-parse', 'HEAD');
  assert.equal(output, `combined ${REVIEWED} ${head}`);
  assert.equal(git(WT, 'show', '-s', '--format=%P', head), BOUNDARY);
  assert.equal(git(WT, 'rev-parse', 'HEAD^{tree}'), git(WT, 'rev-parse', `${REVIEWED}^{tree}`));
  assert.equal(git(WT, 'show', '-s', '--format=%B', head), message);
  assert.equal(git(WT, 'status', '--porcelain'), '');
  assert.equal(readFileSync(RECEIPT, 'utf8'), `${receipt}result ${head}\n`);
  rmSync(MSG_DIR, { recursive: true });
  assert.equal(invoke('build'), output, 'receipt alone proves a completed build');
  rmSync(RECEIPT);
  rejects(() => invoke('build'), /missing push receipt/);
  writeFileSync(RECEIPT, `${receipt}result ${first}\n`);
  rejects(() => invoke('build'), /live head/);
  assert.equal(git(WT, 'rev-parse', 'HEAD'), head);
});

for (const [before, after] of [[2, 2], [2, 0], [0, 2], [2, 1], [1, 1], [0, 0]]) {
  test(`preserve the merge between ${before} earlier and ${after} later fixes`, t => {
    const f = fixture(t), g = (...args) => git(f.WT, ...args);
    const boundary = f.commit('original');
    const commits = (n, prefix) => Array.from({ length: n }, (_, i) => f.commit(`${prefix}-${i}`));
    const earlier = commits(before, 'earlier');
    const merge = baseMerge(f, boundary);
    const later = commits(after, 'later');
    const r = reviewed(f, boundary);
    const parts = []; let n = 0;
    function segment(shas) {
      if (!shas.length) return;
      parts.push(`run ${++n} ${shas[0]} ${shas.at(-1)} ${shas.length}`);
      if (shas.length > 1) writeFileSync(join(f.MSG_DIR, `${n}.txt`), `Deliver group ${n}\n`);
    }
    segment(earlier); parts.push(`merge ${merge}`); segment(later);
    assert.equal(r.invoke('plan'), parts.join('\n'));
    const output = r.invoke('build');
    const head = g('rev-parse', 'HEAD');
    assert.equal(output, before < 2 && after < 2 ? `unchanged ${r.REVIEWED}` : `combined ${r.REVIEWED} ${head}`);
    assert.equal(g('rev-parse', 'HEAD^{tree}'), g('rev-parse', `${r.REVIEWED}^{tree}`));
    const chain = g('rev-list', '--first-parent', '--reverse', `${boundary}..HEAD`).split('\n');
    assert.equal(chain.length, 1 + Number(before > 0) + Number(after > 0));
    const kept = chain[Number(before > 0)];
    for (const format of ['%T', '%B']) assert.equal(g('show', '-s', `--format=${format}`, kept), g('show', '-s', `--format=${format}`, merge));
    assert.equal(g('rev-parse', `${kept}^2`), g('rev-parse', `${merge}^2`));
    if (before) assert.equal(g('rev-parse', `${kept}^1^{tree}`), g('rev-parse', `${merge}^1^{tree}`));
    if (after === 1) assert.equal(g('show', '-s', '--format=%B', head), g('show', '-s', '--format=%B', r.REVIEWED));
  });
}

for (const count of [0, 1]) test(`keep a reviewed range of ${count} fixes unchanged`, t => {
  const f = fixture(t), boundary = f.commit('original');
  if (count) f.commit('nit-batch');
  const r = reviewed(f, boundary);
  assert.equal(r.invoke('build'), `unchanged ${r.REVIEWED}`);
  assert.equal(readFileSync(f.RECEIPT, 'utf8'), `${r.receipt}result ${r.REVIEWED}\n`);
  assert.equal(git(f.WT, 'rev-parse', 'HEAD'), r.REVIEWED);
});

for (const [name, count] of [['keep one signed fix', 1], ['combine two signed fixes', 2]]) {
  test(`${name} with signature display enabled`, t => {
    const f = fixture(t), g = (...args) => git(f.WT, ...args);
    const boundary = f.commit('original');
    const key = join(dirname(f.WT), 'signing-key');
    run('ssh-keygen', ['-q', '-t', 'ed25519', '-N', '', '-f', key]);
    const signers = join(dirname(f.WT), 'allowed-signers');
    writeFileSync(signers, `${env.GIT_COMMITTER_EMAIL} ${readFileSync(`${key}.pub`, 'utf8')}`);
    g('config', 'gpg.format', 'ssh');
    g('config', 'gpg.ssh.allowedSignersFile', signers);
    g('config', 'user.signingKey', key);
    g('config', 'commit.gpgsign', 'true');
    g('config', 'log.showSignature', 'true');
    const first = f.commit('fix-one');
    if (count > 1) {
      f.commit('fix-two');
      writeFileSync(join(f.MSG_DIR, '1.txt'), 'Keep both repairs.\n');
    }
    const r = reviewed(f, boundary);

    assert.equal(r.invoke('plan'), `run 1 ${first} ${r.REVIEWED} ${count}`);
    const output = r.invoke('build');
    const head = g('rev-parse', 'HEAD');
    assert.equal(output, count === 1 ? `unchanged ${r.REVIEWED}` : `combined ${r.REVIEWED} ${head}`);
    if (count === 1) assert.equal(head, r.REVIEWED);
    assert.equal(g('rev-parse', 'HEAD^'), boundary);
    g('verify-commit', head);
  });
}

for (const rewrite of [false, true]) test(`push only the built commit after HEAD advances (${rewrite ? 'lease' : 'fast-forward'})`, t => {
  const f = fixture(t), remote = join(dirname(f.WT), 'remote.git');
  git(f.WT, 'init', '--bare', remote);
  const original = f.commit('original');
  const pushed = f.commit('earlier-fix');
  git(f.WT, 'push', remote, 'topic');
  if (rewrite) git(f.WT, 'commit', '--amend', '-qm', 'Replayed fix');
  const boundary = git(f.WT, 'rev-parse', 'HEAD');
  f.commit('ci-fix-one'); f.commit('ci-fix-two');
  const r = reviewed(f, boundary, pushed);
  writeFileSync(join(f.MSG_DIR, '1.txt'), 'Repair the failing import check.\n');
  const result = r.invoke('build').split(' ').at(-1);
  assert.equal(git(f.WT, 'rev-parse', 'HEAD'), result);
  f.commit('unreviewed');

  const section = rewrite ? wave.split('\n## Sync\n')[1] : reference.split('\n## Evidence after push\n')[1];
  const args = section.match(/`git (?:-C <worktree> )?(push [^`]+)`/)[1].split(' ');
  git(f.WT, ...args.map(arg => arg.replaceAll('<head_ref>', 'topic').replace('<head_url>', remote)
    .replace('<expected_remote_head>', pushed).replace('<build_result>', result)));
  assert.deepEqual(git(remote, 'rev-list', 'topic').split('\n'), [result, boundary, original]);
  assert.equal(git(remote, 'rev-parse', 'topic^{tree}'), git(f.WT, 'rev-parse', `${r.REVIEWED}^{tree}`));
});

test('combine from the replayed boundary, never the old tip or a second parent', t => {
  const f = fixture(t), original = f.commit('original');
  const pushed = f.commit('pr-change');
  git(f.WT, 'switch', '-qc', 'upstream', original);
  f.commit('upstream-change');
  git(f.WT, 'switch', '-q', 'topic');
  git(f.WT, 'rebase', 'upstream');
  const replayed = git(f.WT, 'rev-parse', 'HEAD');
  f.commit('repair-one'); f.commit('repair-two');
  const merge = baseMerge(f, replayed);
  const baseParent = git(f.WT, 'rev-parse', `${merge}^2`);
  for (const boundary of [pushed, baseParent]) {
    const r = reviewed(f, boundary, pushed);
    for (const block of ['plan', 'build']) {
      rejects(() => r.invoke(block), /boundary is not on the reviewed first-parent chain/);
      assert.equal(git(f.WT, 'rev-parse', 'HEAD'), merge);
      assert.equal(readFileSync(f.RECEIPT, 'utf8'), r.receipt);
    }
  }
  writeFileSync(join(f.MSG_DIR, '1.txt'), 'Keep the repairs on the replayed head.\n');
  reviewed(f, replayed, pushed).invoke('build');
  assert.equal(git(f.WT, 'rev-parse', 'HEAD~2'), replayed);
  assert.equal(git(f.WT, 'rev-parse', 'HEAD^2'), baseParent);
});

test('reject clean head movement after review, even with identical files', t => {
  const f = fixture(t), boundary = f.commit('original');
  f.commit('one'); f.commit('two');
  const r = reviewed(f, boundary);
  git(f.WT, 'commit', '-q', '--allow-empty', '-m', 'unreviewed');
  const head = git(f.WT, 'rev-parse', 'HEAD');
  rejects(() => r.invoke('build'), /live head/);
  assert.equal(git(f.WT, 'rev-parse', 'HEAD'), head);
});

test('reject missing or empty later messages before building the earlier run', t => {
  const f = fixture(t), boundary = f.commit('original');
  f.commit('one'); f.commit('two'); baseMerge(f, boundary); f.commit('three'); f.commit('four');
  const r = reviewed(f, boundary);
  writeFileSync(join(f.MSG_DIR, '1.txt'), 'Keep the earlier pair.');
  for (const empty of [false, true]) {
    if (empty) writeFileSync(join(f.MSG_DIR, '2.txt'), '');
    rejects(() => r.invoke('build'), /missing or empty message for run 2/);
    assert.equal(git(f.WT, 'fsck', '--unreachable', '--no-reflogs'), '');
    assert.equal(git(f.WT, 'rev-parse', 'HEAD'), r.REVIEWED);
  }
});

for (const failure of ['signing', 'wrong tree', 'reset', 'status']) test(`stop on ${failure} failure`, t => {
  const f = fixture(t), boundary = f.commit('original');
  f.commit('one'); f.commit('two');
  const r = reviewed(f, boundary);
  writeFileSync(join(f.MSG_DIR, '1.txt'), 'Keep both repairs.');
  let vars = {}, error;
  switch (failure) {
    case 'signing':
      git(f.WT, 'config', 'commit.gpgsign', 'true');
      git(f.WT, 'config', 'gpg.program', 'false');
      error = /sign|gpg/i; break;
    case 'wrong tree':
      vars = wrapGit(f, 'if [ "$3" = commit-tree ]; then shift 4; exec "$REAL_GIT" -C "$WT" commit-tree "$BOUNDARY^{tree}" "$@"; fi');
      error = /files differ from the reviewed head/; break;
    case 'reset':
      vars = wrapGit(f, 'if [ "$3" = reset ]; then echo reset-denied >&2; exit 1; fi');
      error = new RegExp(`reset-denied.*local head ${r.REVIEWED}`); break;
    case 'status':
      vars = wrapGit(f, 'if [ "$3" = status ]; then echo "?? late"; exit 0; fi');
      error = /local head [0-9a-f]+/; break;
  }
  rejects(() => r.invoke('build', vars), error);
  const head = git(f.WT, 'rev-parse', 'HEAD');
  if (failure === 'status') assert.notEqual(head, r.REVIEWED); else assert.equal(head, r.REVIEWED);
});

test('only the final pre-push check calls the combine step, on all three push paths', () => {
  const evidence = reference.split('\n## Evidence after push\n')[1];
  assert.equal(evidence.match(/run `## Combine before push`/g)?.length, 1);
  assert.match(evidence, /merge-tree check.*After the final review passes.*run `## Combine before push`.*delivery, `fix nits`, and `rebase`.*Push once/s);
  assert.match(wave, /Permit orchestrator commits and one soft reset only through `fix-wave-push\.md` `## Combine before push`/);
  const read = name => readFileSync(new URL(`../skills/gatekeep-pr/reference/${name}.md`, import.meta.url), 'utf8');
  assert.match(read('post-selection-loop'), /closure lines for the reviewed head mapped to the pushed SHA/);
  assert.match(read('post-selection-loop'), /The orchestrator never edits a tracked file\./);
  assert.match(read('findings'), /Record `R<n>` as resolved.*pre-push reviewer of the head mapped to the pushed SHA/);
});
