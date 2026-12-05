#!/usr/bin/env node

// src/bins/gauntlet-spec-marks.mjs
import { execFileSync } from "node:child_process";
import { chmodSync, linkSync, lstatSync, readFileSync, realpathSync, renameSync, unlinkSync, writeFileSync } from "node:fs";
import { createHash, randomUUID } from "node:crypto";
import { dirname as dirname2, isAbsolute, join, relative as relative2, resolve } from "node:path";
import { parseArgs } from "node:util";

// src/bins/spec-mark-format.mjs
import { dirname, relative } from "node:path";
var DEFAULT_MARK_PREFIX = "> **Superseded by:**";
var DEFAULT_MARK_OPEN = `${DEFAULT_MARK_PREFIX} [`;
function defaultMarkScope(line, path, successor) {
  const href = relative(dirname(path), successor);
  const start = `${DEFAULT_MARK_OPEN}${successor}](${href.startsWith("../") ? href : `./${href}`}) - `;
  if (!line.startsWith(start) || /[\r\n\0]/.test(line)) return;
  const scope = line.slice(start.length);
  if (scope.trim()) return scope;
}

// src/bins/gauntlet-spec-marks.mjs
var utf8 = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });
var fail = (message) => {
  throw new Error(message);
};
var usage = "usage: gauntlet-spec-marks write|check|recover --worktree <abs> --successor <path> --spec-dir <dir> ...";
var digest = (text) => createHash("sha256").update(text).digest("hex");
function insertion(text, prefix) {
  const lines = text.match(/[^\n]*\n|[^\n]+$/g) ?? [];
  let fence;
  const title = lines.findIndex((line) => {
    const marker = /^ {0,3}(`{3,}|~{3,})/.exec(line)?.[1];
    if (fence) {
      if (marker?.startsWith(fence) && line.trim() === marker) fence = void 0;
      return false;
    }
    if (marker) fence = marker;
    return /^# \S/.test(line);
  });
  if (title < 0) return;
  let end = title + 1;
  while (lines[end] !== void 0 && !lines[end].trim()) end++;
  while (lines[end]?.startsWith(prefix) || lines[end]?.startsWith(">")) {
    end++;
    let next = end;
    while (lines[next] !== void 0 && !lines[next].trim()) next++;
    if (lines[next]?.startsWith(prefix) || lines[next]?.startsWith(">")) end = next;
  }
  const eol = lines[title].endsWith("\r\n") ? "\r\n" : "\n";
  const left = lines.slice(0, end).join("");
  return {
    left,
    right: lines.slice(end).join(""),
    eol,
    separator: (left.endsWith("\n") ? "" : eol) + (end === title + 1 ? eol : "")
  };
}
function run() {
  const [action, ...args] = process.argv.slice(2);
  const keys = { write: ["branch", "head", "marks", "message-file"], check: ["base", "commit"], recover: ["branch", "head", "recovery-file"] }[action];
  if (!Array.isArray(keys)) fail(usage);
  const optional = action === "write" ? ["recovery-file"] : [];
  let opt;
  try {
    opt = parseArgs({ args, options: {
      ...Object.fromEntries([...keys, ...optional, "worktree", "successor", "mark-prefix"].map((k) => [k, { type: "string" }])),
      "spec-dir": { type: "string", multiple: true }
    } }).values;
  } catch {
    fail(usage);
  }
  const recovery = opt["recovery-file"];
  if (![...keys, "worktree", "successor", "spec-dir"].every((k) => opt[k]) || !isAbsolute(opt.worktree) || recovery !== void 0 && !isAbsolute(recovery)) fail(usage);
  const root = realpathSync(opt.worktree);
  const prefix = opt["mark-prefix"] ?? DEFAULT_MARK_PREFIX;
  const successor = opt.successor;
  if (!prefix || /[\r\n\t]/.test(prefix) || !(action === "check" ? [opt.base, opt.commit] : [opt.head]).every((s) => /^[a-f0-9]{40}$/.test(s))) fail(usage);
  const gitInput = (input2, ...argv) => {
    try {
      return utf8.decode(execFileSync("git", ["--literal-pathspecs", ...argv], {
        cwd: root,
        input: input2,
        stdio: [input2 === void 0 ? "ignore" : "pipe", "pipe", "pipe"],
        ...argv[0] === "cat-file" ? { maxBuffer: Infinity } : {}
      }));
    } catch {
      fail(`git ${argv[0]} failed`);
    }
  };
  const git = (...argv) => gitInput(void 0, ...argv);
  if (realpathSync(git("rev-parse", "--show-toplevel").trimEnd()) !== root) fail("not a worktree root");
  const allowed = (path) => path && !isAbsolute(path) && resolve(root, path).startsWith(`${root}/`) && !/[\x00-\x1f]/.test(path) && resolve(root, path) !== resolve(root, successor) && opt["spec-dir"].some((dir) => {
    const folder = dir.split("/").filter(Boolean).join("/");
    return folder && `/${relative2(root, dirname2(resolve(root, path)))}/`.includes(`/${folder}/`);
  });
  const validMark = (line, path) => {
    if (opt["mark-prefix"] === void 0) return defaultMarkScope(line, path, successor) !== void 0;
    return line.startsWith(prefix) && !/[\r\n\0]/.test(line) && (line.split(/[^\w./-]+/).includes(successor) || line.includes(`[${successor}]`));
  };
  const checkedChanges = (base, commit2) => {
    const reject = () => fail("not a mark-only commit");
    if (git("show", "-s", "--format=%P", commit2).trimEnd() !== base) reject();
    const fields = git("diff-tree", "-r", "-z", "--raw", "--no-abbrev", "--no-renames", base, commit2).split("\0");
    fields.pop();
    if (!fields.length) reject();
    const changes = /* @__PURE__ */ new Map();
    for (let i = 0; i < fields.length; i += 2) {
      const [oldMode, newMode, before, after, status] = fields[i].slice(1).split(" ");
      const path = fields[i + 1];
      if (status !== "M" || !/^100(644|755)$/.test(oldMode) || newMode !== oldMode || !allowed(path)) reject();
      const block = insertion(git("cat-file", "blob", before), prefix);
      const updated = git("cat-file", "blob", after);
      if (!block || !updated.startsWith(block.left) || !updated.endsWith(block.right)) reject();
      const addition = updated.slice(block.left.length, updated.length - block.right.length);
      if (!addition.endsWith("\n") || !addition.startsWith(block.separator)) reject();
      const marks = addition.split(/\r?\n/).filter(Boolean);
      if (!marks.length || !marks.every((line) => validMark(line, path))) reject();
      changes.set(path, after);
    }
    return changes;
  };
  if (action === "check") {
    for (const path of checkedChanges(opt.base, opt.commit).keys()) console.log(`marked	${path}`);
    return;
  }
  const requireBranch = () => {
    if (git("branch", "--show-current").trimEnd() !== opt.branch) fail("not on the run branch");
  };
  const currentHead = () => git("rev-parse", "HEAD").trimEnd();
  const branchHead = () => {
    requireBranch();
    if (currentHead() !== opt.head) fail("HEAD moved");
  };
  const tracked = (key) => git("ls-files", "-v", "-z", "--", key).startsWith("H ");
  const file = (path, abs) => {
    const stat = lstatSync(`${root}/${path}`, { throwIfNoEntry: false });
    return stat?.isFile() && realpathSync.native(`${root}/${path}`) === abs ? stat : void 0;
  };
  const matches = ({ key, prior, next, mode, permissions }, state, ...oids) => {
    const abs = resolve(root, key);
    if (!allowed(key) || !tracked(key)) return false;
    const indexed = git("ls-files", "--stage", "-z", "--", key);
    if (!oids.some((oid) => indexed === `${mode} ${oid} 0	${key}\0`)) return false;
    const stat = file(key, abs);
    return stat && (stat.mode & 4095) === (state === "prior" ? permissions : permissions & 511) && digest(readFileSync(abs)) === (state === "prior" ? prior : next);
  };
  const restore = (paths) => {
    try {
      branchHead();
      git("restore", "--source", opt.head, "--staged", "--worktree", "--", ...paths);
      if (git("status", "--porcelain", "-z", "--", ...paths)) fail("dirty");
      branchHead();
    } catch {
      fail(`restoration not confirmed: ${paths.join(", ")}`);
    }
  };
  const requireBatchCommit = (commit2, batch2) => {
    const changes = checkedChanges(opt.head, commit2);
    if (changes.size !== batch2.length || !batch2.every(({ key, oid }) => changes.get(key) === oid)) fail("commit does not match the mark batch");
  };
  const writeResult = (commit2, batch2, skipped2) => {
    if (commit2) console.log(`commit	${commit2}`);
    for (const { path } of batch2) console.log(`marked	${path}`);
    for (const line of skipped2) console.log(line);
  };
  const identity = JSON.stringify([root, opt.branch, opt.head, successor, prefix, opt["spec-dir"]]);
  if (action === "recover") {
    requireBranch();
    const head = currentHead();
    if (!lstatSync(recovery, { throwIfNoEntry: false })) {
      if (head !== opt.head || git("status", "--porcelain", "-z")) fail("missing recovery record");
      console.log("restored");
      return;
    }
    let saved;
    try {
      saved = JSON.parse(readFileSync(recovery, "utf8"));
    } catch {
      fail("invalid recovery record");
    }
    if (saved?.identity !== identity) fail("recovery record does not match this run");
    const { batch: batch2, skipped: skipped2 } = saved;
    if (head !== opt.head) {
      requireBatchCommit(head, batch2);
      writeResult(head, batch2, skipped2);
      return;
    }
    const paths = [];
    for (const item of batch2) {
      if (matches(item, "prior", item.baseOid)) continue;
      if (!matches(item, "next", item.baseOid, item.oid)) fail(`ambiguous local changes: ${item.key}`);
      paths.push(item.key);
    }
    if (paths.length) restore(paths);
    console.log(["restored", ...paths].join("	"));
    return;
  }
  branchHead();
  if (git("diff", "--cached", "--name-only", "-z")) fail("index has staged changes");
  const batch = [], skipped = [], seen = /* @__PURE__ */ new Set();
  const input = readFileSync(opt.marks, "utf8").replace(/\r?\n$/, "");
  for (const row of input ? input.split(/\r?\n/) : []) {
    const [path, mark, extra] = row.split("	");
    if (!path || !mark || extra !== void 0) fail("invalid marks file");
    const abs = resolve(root, path);
    const key = relative2(root, abs);
    const entry = allowed(path) && /^(100(?:644|755)) blob ([a-f0-9]+)\t/.exec(git("ls-tree", "-z", opt.head, "--", key));
    if (entry && (!tracked(key) || git("diff", "--name-only", "-z", opt.head, "--", key))) fail(`modified target: ${path}`);
    const stat = entry && file(path, abs);
    if (!stat) {
      skipped.push(`skipped	${path}	not writable`);
      continue;
    }
    if (seen.has(key) || !validMark(mark, key)) fail("invalid mark");
    seen.add(key);
    const original = readFileSync(abs);
    const objectId = (bytes) => gitInput(bytes, "hash-object", "--stdin", `--path=${key}`).trimEnd();
    const [, mode, baseOid] = entry;
    if (objectId(original) !== baseOid) fail(`modified target: ${path}`);
    const block = insertion(utf8.decode(original), prefix);
    if (!block) {
      skipped.push(`skipped	${path}	no title line`);
      continue;
    }
    const text = block.left + block.separator + mark + block.eol + block.right;
    batch.push({
      path,
      key,
      abs,
      text,
      prior: digest(original),
      next: digest(text),
      permissions: stat.mode & 4095,
      mode,
      baseOid,
      oid: objectId(text)
    });
  }
  if (recovery) {
    const temp = `${recovery}.${randomUUID()}`;
    writeFileSync(temp, "", { flag: "wx", mode: 384 });
    try {
      writeFileSync(temp, JSON.stringify({ identity, batch: batch.map(({ abs, text, ...evidence }) => evidence), skipped }));
      linkSync(temp, recovery);
    } finally {
      unlinkSync(temp);
    }
  }
  let commit;
  if (batch.length) {
    const paths = batch.map((item) => item.key);
    const written = /* @__PURE__ */ new Set();
    let staged = false;
    const requireMatch = (item, state, oid) => {
      if (!matches(item, state, oid)) fail(`modified target: ${item.path}`);
    };
    try {
      for (const item of batch) {
        if (!file(item.key, item.abs)) fail(`modified target: ${item.path}`);
        const temp = join(dirname2(item.abs), `.mark-${randomUUID()}`);
        writeFileSync(temp, "", { flag: "wx", mode: 384 });
        try {
          writeFileSync(temp, item.text);
          chmodSync(temp, item.permissions & 511);
          branchHead();
          requireMatch(item, "prior", item.baseOid);
          renameSync(temp, item.abs);
          written.add(item.key);
        } finally {
          if (lstatSync(temp, { throwIfNoEntry: false })) unlinkSync(temp);
        }
      }
      for (const item of batch) requireMatch(item, "next", item.baseOid);
      branchHead();
      git("add", "--", ...paths);
      staged = true;
      for (const item of batch) requireMatch(item, "next", item.oid);
      branchHead();
      git("commit", "--only", "-F", opt["message-file"], "--", ...paths);
    } catch (error) {
      const unconfirmed = [];
      for (const item of batch) {
        try {
          branchHead();
          if (matches(item, "prior", item.baseOid)) continue;
          if (written.has(item.key) && matches(item, "next", item.baseOid, staged ? item.oid : item.baseOid)) {
            restore([item.key]);
          } else unconfirmed.push(item.key);
        } catch {
          unconfirmed.push(item.key);
        }
      }
      if (unconfirmed.length) fail(`restoration not confirmed: ${unconfirmed.join(", ")}`);
      fail(`${error.code ?? error.message}; batch restored`);
    }
    try {
      commit = currentHead();
      requireBatchCommit(commit, batch);
    } catch {
      fail(`commit not confirmed: ${batch.map((item) => item.path).join(", ")}`);
    }
  }
  writeResult(commit, batch, skipped);
}
try {
  run();
} catch (error) {
  console.error(error.code ?? error.message);
  process.exitCode = 1;
}
