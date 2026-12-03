#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { chmodSync, linkSync, lstatSync, readFileSync, realpathSync, renameSync, unlinkSync, writeFileSync } from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { parseArgs } from 'node:util';

const utf8 = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
const defaultPrefix = '> **Superseded by:**';
const fail = message => { throw new Error(message); };
const usage = 'usage: gauntlet-spec-marks write|check|recover --worktree <abs> --successor <path> --spec-dir <dir> ...';
const digest = text => createHash('sha256').update(text).digest('hex');

// Keep the bytes on both sides of the insertion, including their line endings.
function insertion(text, prefix) {
  const lines = text.match(/[^\n]*\n|[^\n]+$/g) ?? [];
  let fence;
  const outsideFence = line => {
    const marker = /^ {0,3}(`{3,}|~{3,})/.exec(line)?.[1];
    if (fence) {
      if (marker?.startsWith(fence) && line.trim() === marker) fence = undefined;
      return false;
    }
    if (marker) fence = marker;
    return !marker;
  };
  const title = lines.findIndex(line => outsideFence(line) && /^# \S/.test(line));
  if (title < 0) return;
  let end = title + 1;
  while (lines[end] !== undefined && !lines[end].trim()) end++;
  let titleQuote = true;
  for (let i = end; i < lines.length; i++) {
    const line = lines[i];
    if (!outsideFence(line)) {
      titleQuote = false;
      continue;
    }
    if (line.startsWith('## ')) break;
    if (line.startsWith(prefix) || (titleQuote && line.startsWith('>'))) end = i + 1;
    else if (line.trim()) titleQuote = false;
  }
  const eol = lines[title].endsWith('\r\n') ? '\r\n' : '\n';
  const left = lines.slice(0, end).join('');
  return { left, right: lines.slice(end).join(''), eol,
    separator: (left.endsWith('\n') ? '' : eol) + (end === title + 1 ? eol : '') };
}

function run() {
  const [action, ...args] = process.argv.slice(2);
  const keys = { write: ['branch', 'head', 'marks', 'message-file'], check: ['base', 'commit'], recover: ['branch', 'head', 'recovery-file'] }[action];
  if (!Array.isArray(keys)) fail(usage);
  const optional = action === 'write' ? ['recovery-file'] : [];
  let opt;
  try {
    opt = parseArgs({ args, options: { ...Object.fromEntries([...keys, ...optional, 'worktree', 'successor', 'mark-prefix'].map(k => [k, { type: 'string' }])),
      'spec-dir': { type: 'string', multiple: true } } }).values;
  } catch { fail(usage); }
  const recovery = opt['recovery-file'];
  if (![...keys, 'worktree', 'successor', 'spec-dir'].every(k => opt[k]) || !isAbsolute(opt.worktree) ||
      (recovery !== undefined && !isAbsolute(recovery))) fail(usage);
  const root = realpathSync(opt.worktree);
  const prefix = opt['mark-prefix'] ?? defaultPrefix;
  const successor = opt.successor;
  if (!prefix || /[\r\n\t]/.test(prefix) || !(action === 'check' ? [opt.base, opt.commit] : [opt.head]).every(s => /^[a-f0-9]{40}$/.test(s))) fail(usage);
  const gitInput = (input, ...argv) => {
    try {
      return utf8.decode(execFileSync('git', ['--literal-pathspecs', ...argv], {
        cwd: root, input, stdio: [input === undefined ? 'ignore' : 'pipe', 'pipe', 'pipe'],
        ...(argv[0] === 'cat-file' ? { maxBuffer: Infinity } : {}),
      }));
    } catch { fail(`git ${argv[0]} failed`); }
  };
  const git = (...argv) => gitInput(undefined, ...argv);
  if (realpathSync(git('rev-parse', '--show-toplevel').trimEnd()) !== root) fail('not a worktree root');
  const allowed = path => path && !isAbsolute(path) && resolve(root, path).startsWith(`${root}/`) &&
    !/[\x00-\x1f]/.test(path) && resolve(root, path) !== resolve(root, successor) && opt['spec-dir'].some(dir => {
      const folder = dir.split('/').filter(Boolean).join('/');
      return folder && `/${relative(root, dirname(resolve(root, path)))}/`.includes(`/${folder}/`);
    });
  const validMark = (line, path) => {
    if (!line.startsWith(prefix) || /[\r\n\0]/.test(line)) return false;
    if (opt['mark-prefix'] !== undefined) return line.split(/[^\w./-]+/).includes(successor) || line.includes(`[${successor}]`);
    const href = relative(dirname(path), successor);
    const start = `${prefix} [${successor}](${href.startsWith('../') ? href : `./${href}`}) - `;
    return line.startsWith(start) && line.slice(start.length).trim() !== '';
  };
  const checkedChanges = (base, commit) => {
    const reject = () => fail('not a mark-only commit');
    if (git('show', '-s', '--format=%P', commit).trimEnd() !== base) reject();
    const fields = git('diff-tree', '-r', '-z', '--raw', '--no-abbrev', '--no-renames', base, commit).split('\0');
    fields.pop();
    if (!fields.length) reject();
    const changes = new Map();
    for (let i = 0; i < fields.length; i += 2) {
      const [oldMode, newMode, before, after, status] = fields[i].slice(1).split(' ');
      const path = fields[i + 1];
      if (status !== 'M' || !/^100(644|755)$/.test(oldMode) || newMode !== oldMode || !allowed(path)) reject();
      const block = insertion(git('cat-file', 'blob', before), prefix);
      const updated = git('cat-file', 'blob', after);
      if (!block || !updated.startsWith(block.left) || !updated.endsWith(block.right)) reject();
      const addition = updated.slice(block.left.length, updated.length - block.right.length);
      if (!addition.endsWith('\n') || !addition.startsWith(block.separator)) reject();
      const marks = addition.split(/\r?\n/).filter(Boolean);
      if (!marks.length || !marks.every(line => validMark(line, path))) reject();
      changes.set(path, after);
    }
    return changes;
  };
  if (action === 'check') {
    for (const path of checkedChanges(opt.base, opt.commit).keys()) console.log(`marked\t${path}`);
    return;
  }

  const requireBranch = () => {
    if (git('branch', '--show-current').trimEnd() !== opt.branch) fail('not on the run branch');
  };
  const currentHead = () => git('rev-parse', 'HEAD').trimEnd();
  const branchHead = () => {
    requireBranch();
    if (currentHead() !== opt.head) fail('HEAD moved');
  };
  const tracked = key => git('ls-files', '-v', '-z', '--', key).startsWith('H ');
  const file = (path, abs) => {
    const stat = lstatSync(`${root}/${path}`, { throwIfNoEntry: false });
    return stat?.isFile() && realpathSync.native(`${root}/${path}`) === abs ? stat : undefined;
  };
  const matches = ({ key, prior, next, mode, permissions }, state, ...oids) => {
    const abs = resolve(root, key);
    if (!allowed(key) || !tracked(key)) return false;
    const indexed = git('ls-files', '--stage', '-z', '--', key);
    if (!oids.some(oid => indexed === `${mode} ${oid} 0\t${key}\0`)) return false;
    const stat = file(key, abs);
    return stat && (stat.mode & 0o7777) === (state === 'prior' ? permissions : permissions & 0o777) &&
      digest(readFileSync(abs)) === (state === 'prior' ? prior : next);
  };
  const restore = paths => {
    try {
      branchHead();
      git('restore', '--source', opt.head, '--staged', '--worktree', '--', ...paths);
      if (git('status', '--porcelain', '-z', '--', ...paths)) fail('dirty');
      branchHead();
    } catch { fail(`restoration not confirmed: ${paths.join(', ')}`); }
  };
  const requireBatchCommit = (commit, batch) => {
    const changes = checkedChanges(opt.head, commit);
    if (changes.size !== batch.length || !batch.every(({ key, oid }) => changes.get(key) === oid)) fail('commit does not match the mark batch');
  };
  const writeResult = (commit, batch, skipped) => {
    if (commit) console.log(`commit\t${commit}`);
    for (const { path } of batch) console.log(`marked\t${path}`);
    for (const line of skipped) console.log(line);
  };
  const identity = JSON.stringify([root, opt.branch, opt.head, successor, prefix, opt['spec-dir']]);
  if (action === 'recover') {
    requireBranch();
    const head = currentHead();
    if (!lstatSync(recovery, { throwIfNoEntry: false })) {
      if (head !== opt.head || git('status', '--porcelain', '-z')) fail('missing recovery record');
      console.log('restored');
      return;
    }
    let saved;
    try { saved = JSON.parse(readFileSync(recovery, 'utf8')); }
    catch { fail('invalid recovery record'); }
    if (saved?.identity !== identity) fail('recovery record does not match this run');
    const { batch, skipped } = saved;
    if (head !== opt.head) {
      requireBatchCommit(head, batch);
      writeResult(head, batch, skipped);
      return;
    }
    const paths = [];
    for (const item of batch) {
      if (matches(item, 'prior', item.baseOid)) continue;
      if (!matches(item, 'next', item.baseOid, item.oid)) fail(`ambiguous local changes: ${item.key}`);
      paths.push(item.key);
    }
    if (paths.length) restore(paths);
    console.log(['restored', ...paths].join('\t'));
    return;
  }

  branchHead();
  if (git('diff', '--cached', '--name-only', '-z')) fail('index has staged changes');
  const batch = [], skipped = [], seen = new Set();
  const input = readFileSync(opt.marks, 'utf8').replace(/\r?\n$/, '');
  for (const row of input ? input.split(/\r?\n/) : []) {
    const [path, mark, extra] = row.split('\t');
    if (!path || !mark || extra !== undefined) fail('invalid marks file');
    const abs = resolve(root, path);
    const key = relative(root, abs);
    const entry = allowed(path) && /^(100(?:644|755)) blob ([a-f0-9]+)\t/.exec(git('ls-tree', '-z', opt.head, '--', key));
    if (entry && (!tracked(key) || git('diff', '--name-only', '-z', opt.head, '--', key))) fail(`modified target: ${path}`);
    const stat = entry && file(path, abs);
    if (!stat) { skipped.push(`skipped\t${path}\tnot writable`); continue; }
    if (seen.has(key) || !validMark(mark, key)) fail('invalid mark');
    seen.add(key);
    const original = readFileSync(abs);
    const objectId = bytes => gitInput(bytes, 'hash-object', '--stdin', `--path=${key}`).trimEnd();
    const [, mode, baseOid] = entry;
    if (objectId(original) !== baseOid) fail(`modified target: ${path}`);
    const block = insertion(utf8.decode(original), prefix);
    if (!block) { skipped.push(`skipped\t${path}\tno title line`); continue; }
    const text = block.left + block.separator + mark + block.eol + block.right;
    batch.push({ path, key, abs, text, prior: digest(original), next: digest(text), permissions: stat.mode & 0o7777,
      mode, baseOid, oid: objectId(text) });
  }
  if (recovery) {
    // Publish the skip decisions and exact before/after fingerprints before touching any target.
    const temp = `${recovery}.${randomUUID()}`;
    writeFileSync(temp, '', { flag: 'wx', mode: 0o600 });
    try {
      writeFileSync(temp, JSON.stringify({ identity, batch: batch.map(({ abs, text, ...evidence }) => evidence), skipped }));
      linkSync(temp, recovery);
    } finally { unlinkSync(temp); }
  }
  let commit;
  if (batch.length) {
    const paths = batch.map(item => item.key);
    const written = new Set();
    let staged = false;
    const requireMatch = (item, state, oid) => {
      if (!matches(item, state, oid)) fail(`modified target: ${item.path}`);
    };
    try {
      for (const item of batch) {
        if (!file(item.key, item.abs)) fail(`modified target: ${item.path}`);
        // Replace rather than truncate: a tracked file can have hard links outside the checkout.
        const temp = join(dirname(item.abs), `.mark-${randomUUID()}`);
        writeFileSync(temp, '', { flag: 'wx', mode: 0o600 });
        try {
          writeFileSync(temp, item.text);
          chmodSync(temp, item.permissions & 0o777);
          branchHead();
          requireMatch(item, 'prior', item.baseOid);
          renameSync(temp, item.abs);
          written.add(item.key);
        } finally { if (lstatSync(temp, { throwIfNoEntry: false })) unlinkSync(temp); }
      }
      for (const item of batch) requireMatch(item, 'next', item.baseOid);
      branchHead();
      git('add', '--', ...paths);
      staged = true;
      for (const item of batch) requireMatch(item, 'next', item.oid);
      branchHead();
      git('commit', '--only', '-F', opt['message-file'], '--', ...paths);
    } catch (error) {
      const unconfirmed = [];
      for (const item of batch) {
        try {
          branchHead();
          if (matches(item, 'prior', item.baseOid)) continue;
          if (written.has(item.key) && matches(item, 'next', item.baseOid, staged ? item.oid : item.baseOid)) {
            restore([item.key]);
          } else unconfirmed.push(item.key);
        } catch { unconfirmed.push(item.key); }
      }
      if (unconfirmed.length) fail(`restoration not confirmed: ${unconfirmed.join(', ')}`);
      fail(`${error.code ?? error.message}; batch restored`);
    }
    try {
      commit = currentHead();
      requireBatchCommit(commit, batch);
    } catch { fail(`commit not confirmed: ${batch.map(item => item.path).join(', ')}`); }
  }
  writeResult(commit, batch, skipped);
}

try { run(); } catch (error) { console.error(error.code ?? error.message); process.exitCode = 1; }
