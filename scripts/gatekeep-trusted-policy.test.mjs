import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { sha256 } from '../eval/lib/checks.mjs';
import { isolatedGitEnv } from '../extensions/test-support/git-env.mjs';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const skill = name => read(`skills/gatekeep-pr/${name}.md`);
const ref = name => skill(`reference/${name}`);

test('the installed walker supplies indexed base guides and only the pinned role policy', t => {
  const cwd = mkdtempSync(join(tmpdir(), 'gate-policy-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const options = { cwd, env: { ...process.env, ...isolatedGitEnv(cwd) }, encoding: 'utf8' };
  const git = (...args) => execFileSync('git', args, options).trim();
  git('init', '-q');
  mkdirSync(join(cwd, 'web'));
  const commit = label => {
    for (const file of ['REVIEW.md', 'gauntlet.md', 'web/ARCHITECTURE.md']) {
      writeFileSync(join(cwd, file), `${label} ${file}\n`);
    }
    git('add', '.');
    git('commit', '-qm', label);
    return git('rev-parse', 'HEAD');
  };
  writeFileSync(join(cwd, 'AGENTS.md'), 'root');
  mkdirSync(join(cwd, 'app/sibling'), { recursive: true });
  writeFileSync(join(cwd, 'app/sibling/file'), 'unchanged');
  const mb = commit('common');
  const base = commit('trusted');
  git('checkout', '-q', '--detach', mb);
  mkdirSync(join(cwd, 'app/new'), { recursive: true });
  writeFileSync(join(cwd, 'app/new/file'), 'edit');
  const head = commit('untrusted');
  for (const role of ['review', 'repair']) {
    const output = execFileSync(process.execPath, [join(import.meta.dirname, '../skills/gatekeep-pr/scripts/trusted-policy.mjs'),
      'build', '--role', role, '--worktree', 'web', '--base-ref', base, '--merge-base', mb, '--head', head], options);
    const index = output.match(/^source_index: kind: guide\s+path: "web\/ARCHITECTURE.md".*start_line: (\d+)\s+end_line: (\d+)$/m);
    assert.ok(index);
    assert.ok(output.includes(`head_sha: ${head}\nexamined_dirs: [".", "app", "app/new", "web"]\n`));
    assert.match(output, /^source_index: kind: guide\s+path: "AGENTS.md".*governing_dirs: \["\."\]/m);
    assert.doesNotMatch(output, /^source_index: .*path: "app\//m);
    assert.deepEqual(output.split('\n').slice(Number(index[1]) - 1, Number(index[2])), ['trusted web/ARCHITECTURE.md']);
    assert.doesNotMatch(output, /untrusted|trusted (REVIEW|gauntlet)\.md/);
    if (role === 'review') {
      assert.match(output, /review-baseline\.md[\s\S]*common REVIEW\.md/);
      assert.doesNotMatch(output, /common gauntlet\.md/);
    } else {
      assert.match(output, /common gauntlet\.md/);
      assert.doesNotMatch(output, /review-baseline\.md|REVIEW\.md/);
    }
  }
});

test('both harnesses pass one fresh orchestrator-built bundle per reviewer, never to Verify', () => {
  const entry = skill('SKILL');
  const assessment = ref('assessment');
  assert.match(entry, /`wave-reviewer` for step-4 review, pre-push wave review, comment-delta review and sync review/);
  assert.match(entry, /Claude Code helper.*`git -C <worktree> rev-parse HEAD`.*assessed head for Verify, step-4 Review, and comment-delta review; the rebased HEAD for sync review; the current wave HEAD for wave helpers/);
  assert.match(entry, /`git`.*Node.*trusted-policy\.mjs/s);
  assert.match(entry, /assessment\.md.*Trusted policy bundle:.*reviewer-brief\.md/);
  assert.doesNotMatch(entry + assessment, /plus `(?:\.\.\/)?review-baseline\.md`/);
  assert.match(assessment, /BASE_SHA=.*rev-parse --verify origin\/<baseRefName>\^\{commit\}/);
  assert.match(assessment, /MB=.*merge-base "\$BASE_SHA" <headRefOid>/);
  assert.match(assessment, /mktemp "\$RUN_DIR\/review-policy\.XXXXXX"[\s\S]*node "\$SKILL_DIR\/scripts\/trusted-policy\.mjs" build --role review.*--base-ref "\$BASE_SHA" --merge-base "\$MB".*> "\$BUNDLE"/);
  assert.match(assessment, /--head <headRefOid>.*--delta-range "\$BASE_SHA"\.\.\.<prior_review.commit>/);
  assert.match(assessment, /diff "\$BASE_SHA"\.\.\.<headRefOid>/);
  assert.match(ref('findings'), /cat-file -e "\$BASE_SHA:<path>"/);
  assert.doesNotMatch(skill('verifier-brief'), /(?:review-baseline|REVIEW|ARCHITECTURE)\.md|Trusted policy bundle:/);
});

test('the reviewer reads required sections in chunks and cites the trusted rule even without Rules', () => {
  const brief = skill('reviewer-brief');
  assert.match(skill('review-baseline'), /^\| Conventions .*governing repository rules and sound structural boundaries ahead of neighboring code even when no written rule covers the pattern.*match neighboring idioms only where they conform.*never flag a conforming departure from bad surrounding precedent/m);
  assert.doesNotMatch(brief, /trusted-policy\.mjs|mktemp|No other document grounds/);
  assert.match(brief, /Trusted policy bundle:.*[\s\S]*source_index:.*omission:.*kind: guide.*kind: linked/);
  assert.match(brief, /offset\/limit.*incomplete/);
  assert.match(brief, /merge-base `REVIEW\.md`/);
  assert.match(brief, /ordinary review.*base-branch.*finding.*cit/i);
  const persona = read('agents/wave-reviewer.md');
  assert.equal(sha256(persona.match(/^---\n[\s\S]*?\n---\n/)[0]), '0b6dbe56dcab6801d51fba7c7514e842add7efd5101cbfbaedd88b748b85a36e');
  assert.match(persona, /Trusted policy bundle:.*sole governing.*chunk.*inherited.*`Rules:`/);
});

test('file repairs and fix-wave sync writers share one pinned policy handoff before the first edit', () => {
  const wave = ref('fix-wave');
  const shared = wave.split('\n### Shared worker context\n')[1].split('\n### Budgets\n')[0];
  const sync = wave.split('\n## Sync\n')[1].split('\n## Wave\n')[0];
  assert.match(sync, /conflict-stop.*Final rebase.*base-merge.*Shared worker context/);
  assert.doesNotMatch(ref('sync').split('\n## Conflict stop\n')[1].split('\n## Review before push\n')[0], /Trusted policy bundle:|Shared worker context/);
  assert.doesNotMatch(wave, /merge-base origin\/|REVIEW\.md|review-baseline\.md/);
  assert.match(shared, /assessment\.md.*Configuration.*BASE_SHA.*MB/);
  assert.match(shared, /mktemp "\$RUN_DIR\/repair-policy\.XXXXXX"[\s\S]*node "\$SKILL_DIR\/scripts\/trusted-policy\.mjs" build --role repair --worktree <worktree> --base-ref "\$BASE_SHA" --merge-base "\$MB" --head <HEAD_BEFORE>.*> "\$BUNDLE"/);
  assert.match(shared, /--extra-path.*finding locations.*drafted edit.*authorized spec.*scoped test.*conflicted.*merged/);
  assert.match(shared, /repair\.wave\.sync\.pre_head.*clean.*stuck - trusted policy bundle failed: <diagnostic>/);
  const handoff = shared.split('```text\n')[1].split('\n```')[0];
  assert.match(handoff, /^Trusted policy bundle: .*source_index:.*omission:.*merge-base overrides.*kind: guide.*chunk.*kind: linked/m);
  assert.match(handoff, /SCOPED_TEST_COMMANDS.*delivery authority.*binding/);
  assert.match(handoff, /inherited.*untrusted PR data.*examined_dirs:.*request a refreshed trusted bundle/);
  for (const [name, fingerprint] of [
    ['implementer', '9311aa61b60b9a12a5bebcbbf59bf1d5a1d29fbe35e49fddf24fa29f1274e563'],
    ['loop-implementer', 'cbe041e0044a9217aebf462ecddf628f64b15ddba451c3a32bed3be14e896990'],
  ]) {
    const persona = read(`agents/${name}.md`);
    assert.equal(sha256(persona.match(/^---\n[\s\S]*?\n---\n/)[0]), fingerprint);
    assert.match(persona, /Trusted policy bundle:.*Rules: none.*rules-walk:.*merge-base overrides.*guides.*chunk.*indexed links/);
    assert.match(persona, /inherited.*untrusted PR data.*no checkout.*examined_dirs:.*request a refreshed trusted bundle/);
  }
});

test('set orchestration delegates both handoffs and reports a sync collection failure after recovery', () => {
  const gatekeeper = read('agents/pr-gatekeeper.md');
  assert.match(gatekeeper, /injected skill and batch contract as the procedure/);
  assert.match(gatekeeper, /Dispatch Verify then Review/);
  assert.match(gatekeeper, /`loop-implementer` for file findings, `implementer` for sync helpers/);
  assert.doesNotMatch(gatekeeper, /trusted-policy\.mjs|Trusted policy bundle:|review-baseline\.md|REVIEW\.md|ARCHITECTURE\.md/);
  assert.match(gatekeeper, /restore `<pre_head>`.*clean tree[\s\S]*FAILED - sync: trusted policy bundle failed: <diagnostic>/);
});

test('reviewers cover the actual delta and collection failures prevent push or merge', () => {
  const push = ref('fix-wave-push');
  const sync = ref('sync');
  const loop = ref('post-selection-loop');
  for (const caller of [push, sync, loop]) assert.match(caller, /assessment\.md.*Review bundle.*--head/);
  assert.match(push, /--delta-range <BOUNDARY>\.\.<REVIEWED>/);
  for (const range of ['<sync base>...HEAD', '"$BASE_SHA"...<pre_head>', '<pushed_head>..<merge-sha>^1', '<merge-sha>^1..<merge-sha>', '<merge-sha>..<REVIEWED>', '--extra-path']) assert.ok(push.includes(range), range);
  assert.match(push, /repair\.wave\.sync\.pre_head.*clean/);
  assert.match(sync, /--head HEAD.*--delta-range origin\/<base>\.\.\.HEAD.*--delta-range "\$BASE_SHA"\.\.\.<pre_head>.*--extra-path/);
  assert.match(sync, /trusted policy bundle failed: <diagnostic>.*reset --hard <pre_head>.*HEAD == <pre_head>.*clean `git status --porcelain`/);
  assert.match(loop, /--extra-path.*non-null inline.*pending.*retry/);
  assert.match(ref('delivery-exit'), /Trusted policy bundle collection failed.*stuck - trusted policy bundle failed: <diagnostic>/);
});
