#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { chmodSync, lstatSync, readFileSync, realpathSync, renameSync, unlinkSync, writeFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { parseArgs } from 'node:util';

const utf8 = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
const defaultPrefix = '> **Superseded by:**';
const fail = message => { throw new Error(message); };
const usage = 'usage: gauntlet-spec-marks write|check --worktree <abs> --successor <path> --spec-dir <dir> ...';

// Keep the bytes on both sides of the insertion, including their line endings.
function insertion(text, prefix) {
  const lines = text.match(/[^\n]*\n|[^\n]+$/g) ?? [];
  let fence;
  const title = lines.findIndex(line => {
    const marker = /^ {0,3}(`{3,}|~{3,})/.exec(line)?.[1];
    if (fence) {
      if (marker?.startsWith(fence) && line.trim() === marker) fence = undefined;
      return false;
    }
    if (marker) fence = marker;
    return /^# \S/.test(line);
  });
  if (title < 0) return;
  let end = title + 1;
  while (lines[end] !== undefined && !lines[end].trim()) end++;
  while (lines[end]?.startsWith(prefix) || lines[end]?.startsWith('>')) {
    end++;
    let next = end;
    while (lines[next] !== undefined && !lines[next].trim()) next++;
    if (lines[next]?.startsWith(prefix) || lines[next]?.startsWith('>')) end = next;
  }
  const eol = lines[title].endsWith('\r\n') ? '\r\n' : '\n';
  const left = lines.slice(0, end).join('');
  return { left, right: lines.slice(end).join(''), eol,
    separator: (left.endsWith('\n') ? '' : eol) + (end === title + 1 ? eol : '') };
}

function run() {
  const [action, ...args] = process.argv.slice(2);
  const keys = action === 'write' ? ['branch', 'head', 'marks', 'message-file'] : action === 'check' ? ['base', 'commit'] : fail(usage);
  let opt;
  try {
    opt = parseArgs({ args, options: { ...Object.fromEntries([...keys, 'worktree', 'successor', 'mark-prefix'].map(k => [k, { type: 'string' }])),
      'spec-dir': { type: 'string', multiple: true } } }).values;
  } catch { fail(usage); }
  if (![...keys, 'worktree', 'successor', 'spec-dir'].every(k => opt[k]) || !isAbsolute(opt.worktree)) fail(usage);
  const root = realpathSync(opt.worktree);
  const prefix = opt['mark-prefix'] ?? defaultPrefix;
  const successor = opt.successor;
  if (!prefix || /[\r\n\t]/.test(prefix) || !(action === 'write' ? [opt.head] : [opt.base, opt.commit]).every(s => /^[a-f0-9]{40}$/.test(s))) fail(usage);
  const git = (...argv) => {
    try { return utf8.decode(execFileSync('git', ['--literal-pathspecs', ...argv], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] })); }
    catch { fail(`git ${argv[0]} failed`); }
  };
  if (realpathSync(git('rev-parse', '--show-toplevel').trimEnd()) !== root) fail('not a worktree root');
  const allowed = path => path && !isAbsolute(path) && resolve(root, path).startsWith(`${root}/`) &&
    !/[\x00-\x1f]/.test(path) && resolve(root, path) !== resolve(root, successor) && opt['spec-dir'].some(dir => {
      const folder = dir.split('/').filter(Boolean).join('/');
      return folder && `/${relative(root, dirname(resolve(root, path)))}/`.includes(`/${folder}/`);
    });
  const validMark = (line, path) => {
    if (!line.startsWith(prefix) || /[\r\n\0]/.test(line)) return false;
    if (prefix !== defaultPrefix) return line.split(/[^\w./-]+/).includes(successor) || line.includes(`[${successor}]`);
    const href = relative(dirname(path), successor);
    const start = `${prefix} [${successor}](${href.startsWith('../') ? href : `./${href}`}) - `;
    return line.startsWith(start) && line.slice(start.length).trim() !== '';
  };
  if (action === 'check') {
    const reject = () => fail('not a mark-only commit');
    if (git('show', '-s', '--format=%P', opt.commit).trimEnd() !== opt.base) reject();
    const fields = git('diff-tree', '-r', '-z', '--raw', '--no-abbrev', '--no-renames', opt.base, opt.commit).split('\0');
    fields.pop();
    if (!fields.length) reject();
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
    }
    return;
  }

  const branchHead = () => {
    if (git('branch', '--show-current').trimEnd() !== opt.branch) fail('not on the run branch');
    if (git('rev-parse', 'HEAD').trimEnd() !== opt.head) fail('HEAD moved');
  };
  branchHead();
  if (git('diff', '--cached', '--name-only', '-z')) fail('index has staged changes');
  const batch = [], skipped = [], seen = new Set();
  const input = readFileSync(opt.marks, 'utf8').replace(/\r?\n$/, '');
  for (const row of input ? input.split(/\r?\n/) : []) {
    const [path, mark, extra] = row.split('\t');
    if (!path || !mark || extra !== undefined) fail('invalid marks file');
    const abs = resolve(root, path);
    const key = relative(root, abs);
    if (!allowed(path) || !/^100(644|755) blob /.test(git('ls-tree', '-z', opt.head, '--', key)) ||
        !lstatSync(`${root}/${path}`, { throwIfNoEntry: false })?.isFile() || realpathSync.native(`${root}/${path}`) !== abs) {
      skipped.push(`skipped\t${path}\tnot writable`); continue;
    }
    if (seen.has(key) || !validMark(mark, key)) fail('invalid mark');
    seen.add(key);
    if (!git('ls-files', '-v', '-z', '--', key).startsWith('H ') || git('diff', '--name-only', '-z', opt.head, '--', key)) fail(`modified target: ${path}`);
    const block = insertion(utf8.decode(readFileSync(abs)), prefix);
    if (!block) { skipped.push(`skipped\t${path}\tno title line`); continue; }
    batch.push({ path, key, abs, text: block.left + block.separator + mark + block.eol + block.right });
  }
  if (batch.length) {
    const paths = batch.map(item => item.key);
    try {
      for (const item of batch) {
        // Replace rather than truncate: a tracked file can have hard links outside the checkout.
        const temp = join(dirname(item.abs), `.mark-${randomUUID()}`);
        writeFileSync(temp, '', { flag: 'wx', mode: 0o600 });
        try {
          writeFileSync(temp, item.text);
          chmodSync(temp, lstatSync(item.abs).mode & 0o777);
          renameSync(temp, item.abs);
        } finally { if (lstatSync(temp, { throwIfNoEntry: false })) unlinkSync(temp); }
      }
      git('add', '--', ...paths);
      branchHead();
      git('commit', '--only', '-F', opt['message-file'], '--', ...paths);
    } catch (error) {
      try {
        branchHead();
        git('restore', '--source', opt.head, '--staged', '--worktree', '--', ...paths);
        if (git('status', '--porcelain', '-z', '--', ...paths)) fail('dirty');
        branchHead();
      } catch { fail(`restoration not confirmed: ${paths.join(', ')}`); }
      fail(`${error.code ?? error.message}; batch restored`);
    }
    console.log(`commit\t${git('rev-parse', 'HEAD').trimEnd()}`);
    for (const { path } of batch) console.log(`marked\t${path}`);
  }
  for (const line of skipped) console.log(line);
}

try { run(); } catch (error) { console.error(error.code ?? error.message); process.exitCode = 1; }
