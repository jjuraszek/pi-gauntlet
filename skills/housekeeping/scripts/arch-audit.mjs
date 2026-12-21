import { spawnSync } from 'node:child_process';
import { createHash, hash } from 'node:crypto';
import { closeSync, lstatSync, openSync, readFileSync, readlinkSync, readSync, realpathSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { isDeepStrictEqual, parseArgs } from 'node:util';

const classes = ['arch-layer', 'arch-dependency', 'arch-contract', 'arch-ownership', 'arch-execution'];
const utf8 = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
const readJson = path => JSON.parse(utf8.decode(readFileSync(path)), (key, value, { source }) => {
  // Preserve the literal in rejected evidence: JSON.parse otherwise collapses 1.0 and 1e0 into 1.
  if (['caller_line', 'callee_line', 'line'].includes(key) && typeof value === 'number' && !/^-?\d+$/.test(source)) {
    return JSON.rawJSON(source);
  }
  return value;
});

function observe(tool, args, input, allowEmpty = false) {
  const { error, status, stdout, stderr } = spawnSync(tool, args, {
    input, maxBuffer: Infinity, env: { ...process.env, GIT_OPTIONAL_LOCKS: '0', GIT_NO_LAZY_FETCH: '1' },
  });
  // A child that reports a failure before reading all of stdin can also cause EPIPE.
  if (error && (error.code !== 'EPIPE' || !stderr?.length)) throw error;
  if (allowEmpty && status === 1 && !stdout.length && !stderr.length) return stdout;
  // A successful listing with a warning can still omit unreadable directories.
  if (status !== 0 || stderr.length) throw new Error(`${tool} ${args.join(' ')}: ${stderr.toString().trim() || status}`);
  return stdout;
}

function git(root, args, input, allowEmpty) {
  return observe('git', ['--no-optional-locks', '-C', root, ...args], input, allowEmpty);
}

function gitPath(root, ...args) {
  const path = resolve(root, utf8.decode(git(root, ['rev-parse', ...args])).replace(/\n$/, ''));
  return lstatSync(path, { throwIfNoEntry: false }) ? realpathSync.native(path) : path;
}

// Match os.fsdecode's surrogateescape for non-UTF-8 bytes instead of merging them into U+FFFD.
function decodePath(bytes) {
  try { return utf8.decode(bytes); }
  catch {
    let result = '';
    for (let i = 0; i < bytes.length;) {
      const byte = bytes[i];
      const size = byte < 128 ? 1 : byte < 224 ? 2 : byte < 240 ? 3 : 4;
      try {
        result += utf8.decode(bytes.subarray(i, i + size));
        i += size;
      } catch {
        result += String.fromCharCode(0xdc00 + byte);
        i++;
      }
    }
    return result;
  }
}

function paths(buffer) {
  const result = new Map();
  for (let i = 0; i < buffer.length;) {
    const end = buffer.indexOf(0, i);
    if (end < 0) throw new Error('Expected NUL-terminated Git paths');
    const raw = buffer.subarray(i, end);
    if (raw.length) result.set(decodePath(raw), raw);
    i = end + 1;
  }
  return result;
}

function compare(a, b) {
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    const diff = a.codePointAt(i) - b.codePointAt(i);
    if (diff) return diff;
  }
  return a.length - b.length;
}

function within(parent, path) {
  const rel = relative(parent, path);
  return rel !== '..' && !rel.startsWith('../') && !isAbsolute(rel);
}

// Let the filesystem follow symlinks before interpreting a subsequent '..'.
function realpathFrom(root, name) {
  return realpathSync.native(isAbsolute(name) ? name : `${root}/${name}`);
}

function worktreePath(root, path, metadata) {
  return within(root, path) && !relative(root, path).split('/').includes('.git') && !within(metadata, path);
}

function fileHash(path) {
  const digest = createHash('sha256');
  const fd = openSync(path, 'r');
  try {
    const chunk = Buffer.allocUnsafe(65536);
    for (let n; (n = readSync(fd, chunk));) digest.update(chunk.subarray(0, n));
    return digest.digest('hex');
  } finally { closeSync(fd); }
}

function entry(path, rootLength) {
  const missing = { kind: 'missing', mode: null, sha256: null };
  for (let i = path.indexOf('/', rootLength); i >= 0; i = path.indexOf('/', i + 1)) {
    if (!lstatSync(path.subarray(0, i), { throwIfNoEntry: false })?.isDirectory()) return missing;
  }
  const info = lstatSync(path, { throwIfNoEntry: false });
  if (!info) return missing;
  const mode = info.mode & 0o7777;
  if (info.isSymbolicLink()) return { kind: 'symlink', mode, sha256: hash('sha256', readlinkSync(path, { encoding: 'buffer' })) };
  if (info.isFile()) return { kind: 'file', mode, sha256: fileHash(path) };
  return { kind: 'other', mode, sha256: null };
}

function snapshot(root, metadata) {
  const index = gitPath(root, '--git-path', 'index');
  const indexHash = statSync(index, { throwIfNoEntry: false }) ? fileHash(index) : 'ABSENT';
  const sym = git(root, ['symbolic-ref', '-q', 'HEAD'], undefined, true);
  const oid = git(root, ['rev-parse', '--verify', '-q', 'HEAD'], undefined, true);
  const refs = git(root, ['show-ref'], undefined, true).toString('latin1').match(/[^\r\n]*(?:\r\n?|\n)|[^\r\n]+$/g) ?? [];
  const tracked = paths(git(root, ['ls-files', '-z']));
  const untracked = paths(git(root, ['ls-files', '--others', '--exclude-standard', '-z']));
  const prefix = Buffer.from(`${root}/`);
  const files = new Map();
  const entries = Object.create(null);
  for (const [name, raw] of [...new Map([...tracked, ...untracked])].sort(([a], [b]) => compare(a, b))) {
    if (!worktreePath(root, join(root, name), metadata)) continue;
    const path = Buffer.concat([prefix, raw]);
    entries[name] = entry(path, prefix.length);
    files.set(name, { raw, path, kind: entries[name].kind });
  }
  const state = {
    index_bytes_sha256: indexHash, head_sym: decodePath(sym).trim() || 'DETACHED', head_oid: oid.toString().trim() || 'UNBORN',
    refs_sha256: hash('sha256', Buffer.from(refs.sort().join(''), 'latin1')), worktree_entries: entries,
  };
  return { state, files };
}

function verifyClean(scope) {
  const { state } = snapshot(scope.repo_root, scope.git_common_dir);
  const { worktree_entries: files, ...other } = state;
  const changed = {};
  for (const [key, after] of Object.entries(other)) {
    if (scope[key] !== after) changed[key] = { before: scope[key], after };
  }
  const before = scope.worktree_entries;
  const names = new Set([...Object.keys(before), ...Object.keys(files)]);
  const differences = [...names].filter(name => !isDeepStrictEqual(before[name], files[name]));
  if (differences.length) changed.worktree_entries = differences.sort(compare);
  if (Object.keys(changed).length) throw new Error(JSON.stringify(changed));
  return { clean: true };
}

// fnmatchcase treats '/' like any other character, including inside a bracket range.
function skipPattern(pattern) {
  const chars = [...pattern];
  let source = '';
  for (let i = 0; i < chars.length; i++) {
    const c = chars[i];
    if (c === '*') {
      if (chars[i - 1] !== '*') source += '.*';
    } else if (c === '?') source += '.';
    else if (c === '[') {
      const negate = chars[i + 1] === '!';
      const start = i + (negate ? 2 : 1);
      const end = chars.indexOf(']', start + Number(chars[start] === ']'));
      if (end < 0) { source += '\\['; continue; }
      let set = '';
      for (let j = start; j < end; j++) {
        if (chars[j + 1] === '-' && j + 2 < end) {
          if (compare(chars[j], chars[j + 2]) <= 0) set += `${RegExp.escape(chars[j])}-${RegExp.escape(chars[j + 2])}`;
          j += 2;
        } else set += RegExp.escape(chars[j]);
      }
      source += `[${negate ? '^' : ''}${set}]`;
      i = end;
    } else source += RegExp.escape(c);
  }
  const regex = new RegExp(`^${source}$`, 'su');
  const prefix = pattern.replace(/\/+$/, '') + '/';
  return name => name.startsWith(prefix) || regex.test(name);
}

function inventory(root, target, files, args, budget) {
  const dirs = [...(args['spec-dir'] ?? ['doc/specs', 'docs/specs']), ...(args['plan-dir'] ?? ['doc/plans', 'docs/plans'])]
    .map(dir => `/${dir.replace(/^\/+|\/+$/g, '')}/`);
  const skips = (args['skip-path'] ?? []).map(skipPattern);
  const names = [...files].filter(([name]) => within(target, join(root, name)));
  const input = Buffer.concat(names.flatMap(([, file]) => file.kind === 'file' ? [file.raw, Buffer.from([0])] : []));
  const ignored = paths(git(root, ['check-ignore', '--no-index', '-z', '--stdin'], input, true));
  const eligible = [], skipped = [];
  for (const [name, { path, kind }] of names) {
    let reason;
    if (kind !== 'file') reason = kind;
    else if (ignored.has(name)) reason = 'ignored';
    else if (dirs.some(dir => `/${name}`.includes(dir))) reason = 'spec/plan';
    else if (skips.some(matches => matches(name))) reason = 'skip-path';
    else if (readFileSync(path).includes(0)) reason = 'binary';
    if (reason) skipped.push({ path: name, reason });
    else eligible.push(name);
  }
  const selected = eligible.slice(0, budget);
  return { selected_files: selected, eligible_count: eligible.length, omitted_by_budget_count: eligible.length - selected.length, skipped };
}

function outputPath(root, path) {
  const actual = lstatSync(path, { throwIfNoEntry: false })
    ? realpathSync.native(path) : join(realpathSync.native(dirname(path)), basename(path));
  if (within(root, actual)) throw new Error('Use a run folder outside the repository');
  return actual;
}

function ruleSources(root, walker, run, target, selected) {
  const args = [walker, '--worktree', root, '--include-review', '--format', 'json'];
  const names = target === '.' ? selected : [...selected, target];
  if (names.length) {
    if (names.some(name => /[\r\n]/.test(name) || !name.trim() || !name.isWellFormed())) {
      throw new Error('rules-walk requires one nonblank path per line in UTF-8');
    }
    const manifest = outputPath(root, join(run, 'arch-walker-paths.txt'));
    writeFileSync(manifest, names.join('\n') + '\n');
    args.push('--paths-file', manifest);
  }
  try {
    const { rules, missing, review } = JSON.parse(utf8.decode(observe(process.execPath, args)));
    for (const [key, value] of Object.entries({ rules, missing })) {
      if (!Array.isArray(value) || !value.every(name => typeof name === 'string')) throw new Error(key);
    }
    if (review !== null && typeof review !== 'string') throw new Error('review');
    return { rules, missing, review };
  } catch (error) { throw new Error(`Check rules-walk at ${walker}: ${error.message}`); }
}

function discover(args) {
  const walker = args['rules-walk'];
  if (!statSync(walker, { throwIfNoEntry: false })?.isFile()) throw new Error(`Missing rules-walk: ${walker}; reinstall pi-gauntlet`);
  const root = gitPath(realpathSync.native(args.repo), '--show-toplevel');
  const target = realpathFrom(root, args.dir);
  const metadata = gitPath(root, '--git-common-dir');
  if (!args.dir || !statSync(target).isDirectory() || !worktreePath(root, target, metadata)) {
    throw new Error('Supply a repository directory outside Git metadata');
  }
  const rel = relative(root, target) || '.';
  const budget = args.budget ?? '200';
  if (!/^\+?\d+$/.test(budget) || Number(budget) < 1) throw new Error('Use a positive file budget');
  const out = outputPath(root, args.out);
  const run = dirname(out);
  const { state, files } = snapshot(root, metadata);
  const selection = inventory(root, target, files, args, Number(budget));
  if (args.baseline) {
    const previous = readJson(args.baseline);
    if (previous.repo_root !== root || previous.git_common_dir !== metadata) throw new Error('Use a baseline from this checkout');
    for (const key of Object.keys(state)) {
      if (!Object.hasOwn(previous, key)) throw new Error(`Missing baseline ${key}`);
      state[key] = previous[key];
    }
  }
  const selected = selection.selected_files;
  const sources = ruleSources(root, walker, run, rel, selected);
  const shards = [];
  for (let i = 0; i < selected.length; i += 20) {
    const name = `arch-shard-${shards.length + 1}.json`;
    writeFileSync(outputPath(root, join(run, name)), JSON.stringify(selected.slice(i, i + 20)) + '\n');
    shards.push(name);
  }
  const scope = { repo_root: root, git_common_dir: metadata, target: rel, shards, ...state, ...selection, ...sources };
  writeFileSync(out, JSON.stringify(scope) + '\n');
  return { eligible_count: selection.eligible_count, omitted_by_budget_count: selection.omitted_by_budget_count, selected_count: selected.length };
}

function text(item, key) {
  const value = item[key];
  if (typeof value !== 'string' || !value.trim()) throw new Error(`Expected nonempty ${key}`);
  return value.trim();
}

function anchor(scope, item, prefix = '') {
  const root = scope.repo_root;
  const path = realpathFrom(root, item[`${prefix}file`]);
  if (!worktreePath(root, path, scope.git_common_dir) || !statSync(path).isFile()) throw new Error(`Not a repository file: ${path}`);
  const file = relative(root, path);
  const line = item[`${prefix}line`];
  const quote = text(item, `${prefix}quote`);
  if (!Number.isInteger(line) || line < 1) throw new Error(`Invalid line for ${file}`);
  const actual = utf8.decode(readFileSync(path)).split(/\r\n?|\n/)[line - 1];
  if (!actual?.includes(quote)) throw new Error(`Missing quotation at ${file}:${line}`);
  return { file, line, quote };
}

function checkCandidate(scope, item) {
  if (!classes.includes(item.class_id)) throw new Error('Unknown class_id');
  const checked = { class_id: item.class_id };
  for (const key of ['boundary', 'currently', 'target', 'explanation']) checked[key] = text(item, key);
  let caller = anchor(scope, item, 'caller_');
  let callee = anchor(scope, item, 'callee_');
  if (caller.file === callee.file || ![caller, callee].some(endpoint => scope.selected_files.includes(endpoint.file))) {
    throw new Error('Expected two distinct files with at least one selected endpoint');
  }
  if (item.class_id === 'arch-ownership' && compare(caller.file, callee.file) > 0) [caller, callee] = [callee, caller];
  for (const [prefix, endpoint] of Object.entries({ caller, callee })) {
    for (const [key, value] of Object.entries(endpoint)) checked[`${prefix}_${key}`] = value;
  }
  let source = item.rule_source;
  if (!isDeepStrictEqual(source, { kind: 'inferred' })) {
    if (source?.kind !== 'documented') throw new Error('Expected inferred or documented rule_source');
    source = { kind: 'documented', ...anchor(scope, source) };
    if (!scope.rules.includes(source.file) && source.file !== scope.review) throw new Error('Rule source not discovered');
  }
  return { ...checked, rule_source: source };
}

function validate(scope, args) {
  const candidates = [], dropped = [], not_reviewed = [];
  if (args.shard && args.shard.length !== args.candidates.length) throw new Error('Pair each --candidates file with its own --shard');
  for (const [i, path] of args.candidates.entries()) {
    const assigned = args.shard ? readJson(args.shard[i]) : scope.selected_files;
    if (!Array.isArray(assigned) || !assigned.every(name => scope.selected_files.includes(name))) throw new Error(`Unexpected manifest for ${path}`);
    let payload;
    try {
      payload = readJson(path);
      if (!Array.isArray(payload.candidates) || !Array.isArray(payload.not_reviewed)) throw new Error('Expected candidates and not_reviewed arrays');
      for (const skipped of payload.not_reviewed) {
        if (!assigned.includes(skipped.path)) throw new Error('Unassigned not_reviewed path');
        not_reviewed.push({ path: skipped.path, reason: text(skipped, 'reason') });
      }
    } catch (error) { throw new Error(`Invalid shard output ${path}: ${error.message}`); }
    for (const item of payload.candidates) {
      try { candidates.push(checkCandidate(scope, item)); }
      catch (error) { dropped.push({ candidate: item, reason: error.message }); }
    }
  }
  return { candidates, dropped, not_reviewed, omitted_by_budget_count: scope.omitted_by_budget_count };
}

function summarize(scope, verified) {
  for (const key of ['candidates', 'dropped', 'not_reviewed']) {
    if (!Array.isArray(verified[key])) throw new Error(`Expected verified ${key} array`);
  }
  const grouped = new Map(classes.map(name => [name, []]));
  for (const item of verified.candidates) {
    const checked = checkCandidate(scope, item);
    grouped.get(checked.class_id).push({ ...checked, clear: item.clear === true });
  }
  const cards = [];
  for (const [class_id, findings] of grouped) {
    if (!findings.length) continue;
    const sources = new Map(), edges = new Set(), list = [];
    for (const finding of findings) {
      const { rule_source: source, caller_file: caller, caller_line: start, callee_file: callee, callee_line: end } = finding;
      if (source.kind === 'documented') sources.set(JSON.stringify(source), source);
      const edge = JSON.stringify([caller, start, callee, end]);
      if (edges.has(edge)) continue;
      edges.add(edge);
      list.push(`${list.length + 1}. ${caller}:${start} -> ${callee}:${end} | ${finding.boundary} | currently ${finding.currently} -> target ${finding.target}`);
    }
    cards.push({ class_id, count: list.length, rule_sources: sources.size ? [...sources.values()] : [{ kind: 'inferred' }],
      recommended: sources.size || findings.some(item => item.clear) ? 1 : 2, hotspots: list.slice(0, 3), list });
  }
  return { classes: cards, dropped: verified.dropped, not_reviewed: verified.not_reviewed, omitted_by_budget_count: scope.omitted_by_budget_count };
}

const usage = `Usage: node arch-audit.mjs <command> [options]
  discover --repo <dir> --dir <rel> --rules-walk <file> [--spec-dir <dir> ...] [--plan-dir <dir> ...]
           [--skip-path <pattern> ...] [--budget <n>] [--baseline <scope>] --out <file>
  validate --scope <file> --candidates <file> ... [--shard <file> ...] --out <file>
  summarize --scope <file> --verified <file> --out <file>
  verify-clean --scope <file>`;

function main([mode, ...argv]) {
  const required = new Map([['discover', ['repo', 'dir', 'rules-walk', 'out']], ['validate', ['scope', 'candidates', 'out']],
    ['summarize', ['scope', 'verified', 'out']], ['verify-clean', ['scope']]]);
  if (!required.has(mode)) throw new Error(usage);
  const names = [...required.get(mode)];
  if (mode === 'discover') names.push('budget', 'baseline', 'spec-dir', 'plan-dir', 'skip-path');
  if (mode === 'validate') names.push('shard');
  const repeat = ['spec-dir', 'plan-dir', 'skip-path', 'candidates', 'shard'];
  const options = Object.fromEntries(names.map(name => [name, { type: 'string', multiple: repeat.includes(name) }]));
  const { values: args } = parseArgs({ args: argv, options });
  for (const name of required.get(mode)) if (!args[name]) throw new Error(`Supply --${name} for ${mode}`);
  if (mode === 'discover') return discover(args);
  const scope = readJson(args.scope);
  if (mode === 'verify-clean') return verifyClean(scope);
  const out = outputPath(scope.repo_root, args.out);
  const checked = mode === 'validate' ? validate(scope, args) : summarize(scope, readJson(args.verified));
  writeFileSync(out, JSON.stringify(checked) + '\n');
  const key = mode === 'validate' ? 'candidates' : 'classes';
  return { [key]: checked[key].length, dropped: checked.dropped.length, not_reviewed: checked.not_reviewed.length };
}

try {
  const argv = process.argv.slice(2);
  console.log(argv.includes('-h') || argv.includes('--help') ? usage : JSON.stringify(main(argv)));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
