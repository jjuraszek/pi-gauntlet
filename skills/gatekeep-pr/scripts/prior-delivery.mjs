import { spawnSync } from 'node:child_process';
import { accessSync, constants, readFileSync, statSync } from 'node:fs';
import { delimiter, join } from 'node:path';
import { parseArgs } from 'node:util';

const name = String.raw`[\p{L}\p{N}_.-]+`;
const repo = `${name}/${name}`;
const sha = '[0-9a-fA-F]{7,40}';
const oid = /^[0-9a-fA-F]{40}$/;
const pr = `(${repo})?#(\\p{Nd}+)`;
const pull = `https?://github\\.com/(${repo})/pull/(\\p{Nd}+)/?`;
const partial = 'in-scope (partial)';
const trailer = /;\s*(deferred|delivered):/;
const full = pattern => new RegExp(`^(?:${pattern})$`, 'u');

function parseDisposition(raw, dirs) {
  const text = raw.trim();
  const colon = text.indexOf(':');
  const disposition = (colon < 0 ? text : text.slice(0, colon)).trim() || 'in-scope';
  let body = colon < 0 ? '' : text.slice(colon + 1).trim();
  const row = { disposition, share: '', ref: '', trailer: '' };
  if (disposition === 'elsewhere') row.ref = body;
  if (![partial, 'delivered', 'deferred'].includes(disposition)) return row;

  let destination = disposition;
  if (disposition === partial) {
    row.trailer = 'invalid';
    const parts = body.split(trailer);
    row.share = parts[0].trim();
    if (parts.length !== 3 || !row.share) return row;
    [, destination, body] = parts;
  }
  if (disposition !== 'deferred' && (colon < 0 || /[\n-\r\x1c-\x1e\x85\u2028\u2029]/.test(text) || trailer.test(body))) return row;

  const folders = dirs.map(dir => RegExp.escape(dir.replace(/\/+$/, ''))).join('|');
  const path = `(?:${folders})/(?:(?!\\.\\./)${name}/)*${name}`;
  const deferred = `https?://[^\\s,;()\`<>]+|${path}|${pr}|[A-Z][A-Z0-9]+-\\p{Nd}+`;
  // Consume URLs and paths before looking for embedded ticket numbers or SHAs.
  const tokens = new RegExp(String.raw`(?<![\p{L}\p{N}_/#-])(?:${deferred}|${sha})(?![\p{L}\p{N}_/-])`, 'gu');
  const refs = Array.from(body.matchAll(tokens), match => match[0].replace(/\.+$/, ''));
  if (disposition === 'deferred') {
    const allowed = full(deferred);
    if (refs.some(ref => allowed.test(ref))) row.ref = body;
  } else if (refs.length === 1 && full(destination === 'deferred' ? deferred : `${pr}|${pull}|${sha}`).test(refs[0])) {
    row.ref = refs[0];
    if (disposition === partial) row.trailer = destination;
  }
  return row;
}

function lookup(...args) {
  const result = spawnSync('gh', args, { encoding: 'utf8' });
  if (result.status !== 0) throw new Error(`unresolved: ${result.stderr?.trim() || 'gh lookup failed'}`);
  let data;
  try {
    data = JSON.parse(result.stdout, (key, value, { source }) =>
      key === 'ahead_by' && !/^-?\d+$/.test(source) ? null : value);
  } catch {
    throw new Error('unreadable gh response');
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('incomplete gh response');
  return data;
}

function resolveCitation(ref, base) {
  if (full(sha).test(ref)) return ref;
  const match = full(pr).exec(ref) ?? full(pull).exec(ref);
  if (!match) throw new Error('invalid prior PR or commit citation');
  const [, ownerRepo, number] = match;
  const { state, mergeCommit } = lookup('pr', 'view', number, '-R', ownerRepo ?? base, '--json', 'state,mergeCommit');
  if (!state) throw new Error('incomplete PR state');
  if (state !== 'MERGED') throw new Error(`unmerged PR: ${state}`);
  if (typeof mergeCommit?.oid !== 'string' || !oid.test(mergeCommit.oid)) throw new Error('missing merge commit OID');
  return mergeCommit.oid;
}

function verify(base, branch, worktree, ref) {
  if (!full(repo).test(base) || !branch || !statSync(worktree, { throwIfNoEntry: false })?.isDirectory()) {
    throw new Error('supply the assessed owner/repo, base branch and existing worktree');
  }
  for (const tool of ['gh', 'git']) {
    const available = process.env.PATH?.split(delimiter).some(dir => {
      const file = join(dir, tool);
      try {
        accessSync(file, constants.X_OK);
        return statSync(file).isFile();
      } catch { return false; }
    });
    if (!available) throw new Error(`make ${tool} available on PATH`);
  }
  const commit = resolveCitation(ref, base);
  const encoded = encodeURIComponent(branch).replace(/[!'()*]/g, c => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
  const tip = lookup('api', `repos/${base}/branches/${encoded}`).commit?.sha;
  if (typeof tip !== 'string' || !oid.test(tip)) throw new Error('missing assessed base tip');
  const git = (...args) => spawnSync('git', ['-C', worktree, ...args], {
    encoding: 'utf8', env: { ...process.env, GIT_NO_LAZY_FETCH: '1', GIT_NO_REPLACE_OBJECTS: '1' },
  });
  // A short SHA must identify an object, not a similarly named local branch.
  const local = commit.length === 40 ? commit : git('rev-parse', `--disambiguate=${commit}`).stdout.trim();
  if (oid.test(local)) {
    const { status } = git('merge-base', '--is-ancestor', local, tip);
    if (status === 0) return;
    if (status === 1 && git('rev-parse', '--is-shallow-repository').stdout.trim() === 'false') {
      throw new Error(`${commit} is not an ancestor of ${tip}`);
    }
  }
  const comparison = lookup('api', `repos/${base}/compare/${encoded}...${commit}`);
  if (!Number.isInteger(comparison.ahead_by) || !comparison.status) throw new Error('incomplete base comparison');
  if (comparison.ahead_by !== 0 || !['behind', 'identical'].includes(comparison.status)) {
    throw new Error(`${commit} is not an ancestor of the assessed base`);
  }
}

const usage = `Usage: node prior-delivery.mjs parse [--spec-dir <dir> ...] < disposition
       node prior-delivery.mjs verify -- <owner/repo> <branch> <worktree> <PR or SHA>`;
try {
  const { values, positionals: [mode, ...args] } = parseArgs({ allowPositionals: true, options: {
    help: { type: 'boolean', short: 'h' }, 'spec-dir': { type: 'string', multiple: true },
  } });
  if (values.help) console.log(usage);
  else if (mode === 'parse' && !args.length) {
    const row = parseDisposition(readFileSync(0, 'utf8'), values['spec-dir'] ?? ['doc/specs', 'docs/specs']);
    console.log(JSON.stringify(row));
    if (row.trailer === 'invalid' || (row.disposition === 'delivered' && !row.ref)) {
      throw new Error('Use one line, one valid ref and exactly one trailer for a nonempty partial share.');
    }
  } else if (mode === 'verify' && args.length === 4 && !values['spec-dir']) {
    try {
      verify(...args);
      console.log(JSON.stringify({ prior_verified: true }));
    } catch ({ message }) {
      const [base, branch, , ref] = args;
      console.log(JSON.stringify({ prior_verified: false, reason: message }));
      throw new Error(`Check ${ref} on ${base}/${branch}: ${message}`);
    }
  } else throw new Error(usage);
} catch ({ message }) {
  console.error(message);
  process.exitCode = 1;
}
