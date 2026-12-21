import { execFileSync } from 'node:child_process';
import { accessSync, constants, readFileSync, statSync } from 'node:fs';
import { posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const reserved = new Set(['.pi/gauntlet.md', 'gauntlet.md', 'doc/gauntlet.md']);
const utf8 = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
const env = { ...process.env, GIT_NO_LAZY_FETCH: '1', GIT_NO_REPLACE_OBJECTS: '1', GIT_LITERAL_PATHSPECS: '1' };
const run = (tool, ...args) => execFileSync(tool, args, { env, maxBuffer: Infinity, stdio: ['ignore', 'pipe', 'inherit'] });
const git = (root, ...args) => utf8.decode(run('git', '-C', root, ...args)).replace(/\n$/, '');
const array = strings => `[${strings.map(s => JSON.stringify(s)).join(', ')}]`;

function commit(root, rev) {
  const sha = git(root, 'rev-parse', '--verify', '--end-of-options', `${rev}^{commit}`);
  if (!/^[0-9a-f]{40}$/.test(sha)) throw new Error(`Expected a full commit SHA for ${rev}`);
  return sha;
}

function diffPaths(root, span) {
  return git(root, 'diff', '-z', '--name-only', '--no-renames', span, '--').split('\0').slice(0, -1);
}

function extraPaths(root, paths, ranges) {
  const extra = new Set();
  for (const value of paths) {
    const path = posix.normalize(value).replace(/\/$/, '');
    if (!value || value.startsWith('/') || path === '..' || path.startsWith('../')) {
      throw new Error(`Supply a repository-relative --extra-path: ${value}`);
    }
    extra.add(path);
  }
  for (const range of ranges) {
    const match = /^(.+?)(\.{2,3})(.+)$/.exec(range);
    if (!match) throw new Error(`Use --delta-range from..to or from...to: ${range}`);
    const [, left, dots, right] = match;
    for (const path of diffPaths(root, commit(root, left) + dots + commit(root, right))) extra.add(path);
  }
  return [...extra];
}

function walk(walker, root, rev, policy, ...args) {
  const raw = run(process.execPath, walker, '--worktree', root, '--rev', rev, ...args, `--include-${policy}`, '--format', 'json');
  let data;
  try { data = JSON.parse(utf8.decode(raw)); }
  catch (error) { throw new Error(`Invalid walker JSON: ${error.message}`); }
  const nonempty = s => typeof s === 'string' && s.length > 0;
  if (data?.rev !== rev || !(data[policy] === null || nonempty(data[policy])) ||
      !Array.isArray(data.missing) || !data.missing.every(path => typeof path === 'string') ||
      !Array.isArray(data.entries) || !data.entries.every(entry => nonempty(entry?.path) &&
        ['guide', 'linked'].includes(entry.kind) && Array.isArray(entry.governingDirs) &&
        entry.governingDirs.length && entry.governingDirs.every(nonempty))) {
    throw new Error(`Unsupported walker JSON for ${rev}: check ${walker}`);
  }
  return data;
}

function blob(root, rev, path) {
  const entry = git(root, 'ls-tree', '-z', rev, '--', path);
  const mode = entry.split(' ', 1)[0];
  if (!['100644', '100755'].includes(mode) || entry.slice(entry.indexOf('\t') + 1) !== `${path}\0`) {
    throw new Error(`Expected regular blob at ${rev}:${path}, got mode ${mode || 'missing'}`);
  }
  return run('git', '-C', root, 'show', `${rev}:${path}`, '--');
}

function section(kind, path, revision, dirs, bytes) {
  const labels = `kind: ${kind}\tpath: ${JSON.stringify(path)}\trevision: ${revision}\tgoverning_dirs: ${array(dirs)}`;
  let content;
  try { content = utf8.decode(bytes); }
  catch { throw new Error(`Expected UTF-8 in ${path}`); }
  // The separator LF counts toward the next frame's line offset but not the indexed bytes.
  if (!content.endsWith('\n')) content += '\n';
  return { labels, content, size: bytes.length };
}

function emit(header, sections, omissions) {
  let start = header.length + sections.length + omissions.length + 2;
  for (const { labels, content, size } of sections) {
    const end = start + content.split('\n').length - 2;
    header.push(`source_index: ${labels}\tbytes: ${size}\tstart_line: ${start}\tend_line: ${end}`);
    start = end + 3;
  }
  for (const [path, reason] of omissions) header.push(`omission: path: ${JSON.stringify(path)}\treason: ${reason}`);
  process.stdout.write(header.join('\n') + '\n');
  for (const { labels, content } of sections) {
    process.stdout.write(`section_begin: ${labels}\n${content}section_end: ${labels}\n`);
  }
}

function build(args) {
  const walker = args['rules-walk'] ?? fileURLToPath(new URL('../../../bin/gauntlet-rules-walk.mjs', import.meta.url));
  if (!statSync(walker, { throwIfNoEntry: false })?.isFile()) throw new Error(`Supply the installed rules walker: ${walker}`);
  accessSync(walker, constants.R_OK);
  const review = args.role === 'review';
  const sections = [];
  if (review) {
    const baseline = args.baseline ?? new URL('../review-baseline.md', import.meta.url);
    sections.push(section('role_policy', 'review-baseline.md', 'shipped', ['.'], readFileSync(baseline)));
  }
  const root = git(args.worktree, 'rev-parse', '--show-toplevel');
  const base = commit(root, args['base-ref']);
  const mb = commit(root, args['merge-base']);
  const head = commit(root, args.head);
  const span = `${base}...${head}`;
  const extra = extraPaths(root, args['extra-path'], args['delta-range']);
  const guides = walk(walker, root, base, 'overrides', '--diff', span, ...extra.map(path => `--path=${path}`));
  const examined = new Set(['.']);
  for (const path of [...diffPaths(root, span), ...extra]) {
    for (let dir = posix.dirname(path); !examined.has(dir); dir = posix.dirname(dir)) examined.add(dir);
  }
  const policy = review ? 'review' : 'overrides';
  const rolePath = walk(walker, root, mb, policy)[policy];
  const precedence = review ? 'merge-base REVIEW.md over shipped baseline' : 'merge-base overrides';
  const dirs = [...examined].sort((a, b) => Buffer.compare(Buffer.from(a), Buffer.from(b)));
  const header = [
    `role: ${args.role}`, `worktree_root: ${root}`, `base_ref: ${args['base-ref']}`, `base_sha: ${base}`,
    `merge_base_sha: ${mb}`, `head_sha: ${head}`, `examined_dirs: ${array(dirs)}`,
    `precedence: ${precedence}; base guides and links govern architecture and conventions`,
  ];
  if (rolePath) sections.push(section('role_policy', rolePath, mb, ['.'], blob(root, mb, rolePath)));
  else header.push(`role_policy_absent: ${review ? 'REVIEW.md' : 'overrides'}`);
  const omissions = guides.missing.map(path => [path, 'missing or outside repository']);
  guides.entries.sort((a, b) => (a.kind === 'linked') - (b.kind === 'linked'));
  for (const { path, kind, governingDirs } of guides.entries) {
    if (path === guides.overrides || reserved.has(path)) omissions.push([path, 'reserved for merge-base overrides']);
    else if (!review && posix.basename(path) === 'review-baseline.md') omissions.push([path, 'excluded by repair role']);
    else sections.push(section(kind, path, base, governingDirs, blob(root, base, path)));
  }
  emit(header, sections, omissions);
}

const usage = `Usage: node trusted-policy.mjs build --role <review|repair> --worktree <dir> --base-ref <rev> --merge-base <rev> --head <rev>
  [--delta-range <from..to|from...to> ...] [--extra-path <path> ...] [--baseline <file>] [--rules-walk <path>]`;
try {
  const required = ['worktree', 'base-ref', 'merge-base', 'head'];
  const { values, positionals } = parseArgs({ allowPositionals: true, options: {
    ...Object.fromEntries([...required, 'role', 'baseline', 'rules-walk'].map(name => [name, { type: 'string' }])),
    'extra-path': { type: 'string', multiple: true, default: [] }, 'delta-range': { type: 'string', multiple: true, default: [] },
    help: { type: 'boolean', short: 'h' },
  } });
  if (values.help) console.log(usage);
  else if (positionals.length !== 1 || positionals[0] !== 'build' || !['review', 'repair'].includes(values.role) ||
           required.some(key => !values[key])) throw new Error(usage);
  else build(values);
} catch (error) {
  console.error('trusted-policy:', error.code === 'ENOENT' && error.path === 'git' ? 'Make git available on PATH' : error.message);
  process.exitCode = 1;
}
