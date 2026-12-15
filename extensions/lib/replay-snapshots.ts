import { randomUUID } from "node:crypto";
import { mkdirSync, readFileSync, readdirSync, renameSync, statSync, unlinkSync, writeFileSync } from "node:fs";
import { basename, dirname, isAbsolute, join, resolve } from "node:path";
import type { Deps } from "../telemetry.ts";
import { checkoutOf, type Checkout, type GitResult } from "./checkout.ts";
import { memberSlugOf } from "./telemetry-council.ts";
import { textOf } from "./telemetry-collect.ts";
import { telemetryRepo } from "./telemetry-branch.ts";

export const REPLAY_SNAPSHOT_CAP = 20;
export const REPLAY_SNAPSHOT_MAX_BYTES = 512 * 1024;
const roles = ["spec-council-member", "spec-council-synthesizer", "wave-reviewer", "conformance-reviewer"] as const;
export type ReplaySnapshotRole = typeof roles[number];
export interface CaptureSnapshotInput {
  spec_before?: string;
  member_critiques?: { slug: string; text: string }[];
  task_requirements?: string;
  origin_prompt?: string;
  context_rules?: string;
  diff_before?: string;
  head_mode?: "WORKTREE" | "COMMIT";
}
export interface ReplaySnapshotRecord {
  schema: 1;
  id: string;
  captured_at: string;
  repo: string;
  role: ReplaySnapshotRole;
  case_validity: "verified-catch-rate";
  run_id: string;
  round_id: string;
  spec_path?: string;
  base_sha?: string;
  head_sha?: string;
  reviewed_range?: string;
  plan_path?: string;
  anchors?: string[];
  inputs: CaptureSnapshotInput;
  observed: {
    changed: true;
    findings_text?: string;
    selected_finding_ids?: string[];
    audit_output?: string;
    spec_after?: string;
    repair_diff?: string;
  };
}

export async function replayMetadataDir({ toplevel, via }: Pick<Checkout, "toplevel" | "via">,
  git: (args: string[], cwd: string) => GitResult | Promise<GitResult>): Promise<string | undefined> {
  if (via === "git") {
    const common = await git(["rev-parse", "--path-format=absolute", "--git-common-dir"], toplevel);
    return common.code === 0 && isAbsolute(common.stdout.trim()) ? common.stdout.trim() : undefined;
  }
  const jj = join(toplevel, ".jj");
  if (!statSync(jj, { throwIfNoEntry: false })?.isDirectory()) return;
  try {
    const pointer = join(jj, "repo");
    if (statSync(pointer).isFile()) {
      const target = resolve(jj, readFileSync(pointer, "utf8").trim());
      if (basename(target) === "repo" && statSync(target).isDirectory()) return dirname(target);
    }
  } catch { /* Unreadable workspace pointers use the local metadata directory. */ }
  return jj;
}

export const snapshotStoreDir = (metadataDir: string) => join(metadataDir, "gauntlet", "replay-snapshots");
const snapshotFiles = (dir: string) => readdirSync(dir).filter(name => /^\d{8}T\d{6}Z-[a-zA-Z0-9_-]+\.json$/.test(name)).sort();

export function pruneReplaySnapshots(roleDir: string, cap = REPLAY_SNAPSHOT_CAP) {
  for (const name of snapshotFiles(roleDir).slice(0, -cap)) unlinkSync(join(roleDir, name));
}

// Keep all evidence inline: the byte limit and deletion apply to the entire case.
export function writeReplaySnapshot(metadataDir: string, record: ReplaySnapshotRecord): boolean {
  try {
    const bytes = JSON.stringify(record);
    if (Buffer.byteLength(bytes) > REPLAY_SNAPSHOT_MAX_BYTES || !roles.includes(record.role) || !/^[\w-]+$/.test(record.id)) return false;
    const dir = join(snapshotStoreDir(metadataDir), record.role);
    const stamp = new Date(record.captured_at).toISOString().replace(/[-:]|\.\d{3}/g, "");
    const file = join(dir, `${stamp}-${record.id}.json`);
    const tmp = `${file}.${randomUUID()}.tmp`;
    mkdirSync(dir, { recursive: true, mode: 0o700 });
    try {
      writeFileSync(tmp, bytes, { mode: 0o600, flag: "wx" });
      renameSync(tmp, file);
    } catch (error) {
      unlinkSync(tmp);
      throw error;
    }
    pruneReplaySnapshots(dir);
    return true;
  } catch { return false; }
}

export function listReplaySnapshots(metadataDir: string, role?: ReplaySnapshotRole, warn: (message: string) => void = console.warn): ReplaySnapshotRecord[] {
  const records: ReplaySnapshotRecord[] = [];
  for (const r of roles) {
    if (role && r !== role) continue;
    const dir = join(snapshotStoreDir(metadataDir), r);
    let files: string[];
    try { files = snapshotFiles(dir); } catch { continue; }
    for (const name of files) {
      try {
        const path = join(dir, name);
        if (statSync(path).size > REPLAY_SNAPSHOT_MAX_BYTES) throw Error();
        const row = JSON.parse(readFileSync(path, "utf8"));
        if (row.schema !== 1 || row.role !== r || typeof row.id !== "string" || !row.id || !row.run_id || !row.round_id ||
            row.case_validity !== "verified-catch-rate" || !row.inputs || row.observed?.changed !== true ||
            !Number.isFinite(Date.parse(row.captured_at))) throw Error();
        records.push(row);
      } catch { warn(`Skipping invalid replay snapshot: ${r}/${name}`); }
    }
  }
  return records.sort((a, b) => Date.parse(b.captured_at) - Date.parse(a.captured_at) || b.id.localeCompare(a.id));
}

interface Child { agent: string; task: string; cwd: string }
function dispatchChildren(input: unknown, cwd: string): Child[] {
  if (!input || typeof input !== "object") return [];
  const args = input as Record<string, unknown>;
  const root = typeof args.cwd === "string" ? resolve(cwd, args.cwd) : cwd;
  const group = args.tasks ?? args.chain ?? args.parallel;
  if (Array.isArray(group)) return group.flatMap(step => dispatchChildren(step, root));
  return [{ agent: String(args.agent ?? ""), task: String(args.task ?? ""), cwd: root }];
}

export function isReplayTrial(input: unknown): boolean {
  const children = dispatchChildren(input, "/");
  return children.length > 0 && children.every(child => /^GAUNTLET_REPLAY_TRIAL: \S+(?:\r?\n|$)/.test(child.task));
}

type Stage = { checkout: Checkout; metadata: string; row: ReplaySnapshotRecord };
export interface ChildResult {
  agent: string;
  task?: string;
  model?: string;
  exitCode: number;
  savedOutputPath?: string;
  finalOutput?: string;
  messages?: { role: string; content: unknown }[];
}

export function selectedFindings(role: ReplaySnapshotRole, text: string): string[] | undefined {
  if (/(?:verdict:\s*(?:SHIP|CONFORMS|REJECT)|^(?:Declined|Carried[- ]open):)/im.test(text)) return;
  if (role === "conformance-reviewer") {
    if (!/\bGAPS\b/.test(text)) return;
    const fixes = text.split(/(?=^G\d+:)/m).flatMap(block => {
      const id = /^(G\d+):/.exec(block)?.[1];
      return id && /recommended:\s*fix\b/i.test(block) ? [id] : [];
    });
    return fixes.length ? fixes : undefined;
  }
  const blocking = text.split("\n").filter(line => /\[(Critical|Moderate)\]/i.test(line));
  if (blocking.length || /\bFIX_FIRST\b/.test(text)) return blocking.flatMap(line => line.match(/\bF\d+\b/) ?? []);
}

export function extractPrompt(task: string) {
  const heading = /^[ \t]*(?:#{1,6}[ \t]+Verbatim original prompt[ \t]*$|(?:(?:\d+\.|[-*+]|#{1,6})[ \t]+)?(?:\*\*)?(?:Verbatim[ \t]+)?Original prompt(?:[ \t]*\([^\r\n)]*\)|,[ \t]*verbatim)?(?:\*\*)?:(?:\*\*)?[ \t]*(.*))$/im.exec(task);
  if (!heading) return;
  const rest = task.slice(heading.index + heading[0].length);
  const block = (prompt: string, end: number) => ({ prompt, task: task.slice(0, heading.index) + rest.slice(end) });
  if (heading[1]) return block(heading[1], 0);
  const open = /^(?:\r?\n[ \t]*)+(`{3,})[^\r\n]*\r?\n/.exec(rest);
  if (open) {
    const body = rest.slice(open[0].length);
    let depth = 1;
    for (const line of body.matchAll(/^[ \t]*(`{3,})(.*)$/gm)) {
      if (line[1].length !== open[1].length) continue;
      if (line[2].trim()) depth++;
      else if (--depth === 0) return block(body.slice(0, line.index).replace(/\r?\n$/, ""), open[0].length + line.index + line[0].length);
    }
    return;
  }
  const end = /^End original prompt\b/im.exec(rest);
  if (end) return block(rest.slice(0, end.index).replace(/^\r?\n|\r?\n$/g, ""), end.index + end[0].length);
  const field = /^[ \t]*(?:#{1,6} |diff --git |```|(?:(?:\d+\.|[-*+])[ \t]+)?(?:\*\*)?[\w -]+(?:\*\*)?:)/m.exec(rest);
  const length = field?.index ?? rest.length;
  return block(rest.slice(0, length).trim(), length);
}

export function reviewRange(task: string, conformance: boolean, fallback?: string) {
  const range = conformance || /^## Fix delta\b/m.test(task) ? /\b([a-f0-9]{7,64})\.\.([a-f0-9]{7,64}|HEAD)\b/i.exec(task)
    : /^(?:Review range|Git diff range):[ \t]*(\w+)\.\.(\w+)/m.exec(task)
      ?? /\bgit diff[ \t]+(\w+)\.\.(\w+)/i.exec(task)
      ?? /\b([a-f0-9]{7,64})\.\.(HEAD)\b/i.exec(task);
  const base = /^(?:\*\*Base:\*\*|BASE_SHA:)\s*(\w+)/m.exec(task)?.[1] ?? range?.[1] ?? fallback;
  const head = /^(?:\*\*Head:\*\*|HEAD_SHA:)\s*(\w+)/m.exec(task)?.[1] ?? range?.[2] ?? "HEAD";
  if (!base || !/^[a-z0-9]+$/i.test(base) || !/^[a-z0-9]+$/i.test(head)) return;
  return { base, head };
}

export function repairedFindings(role: ReplaySnapshotRole, ids: string[], task: string, delta: boolean) {
  const repaired = /^Repaired findings:[ \t]*(.*)$/m.exec(task)?.[1];
  if (role === "wave-reviewer" && repaired === undefined) {
    if (delta && /^## (?:Fix delta\b|Previous review report \(re-review trigger\)\s*$)/m.test(task)) return ids;
    return;
  }
  const named = /^Re-audit:[ \t]*(.*)$/m.exec(task)?.[1] ?? repaired;
  if (named === undefined && /^## (?:Fix delta|Previous review report)\b/m.test(task)) return ids;
  const requested = named?.match(/\b[GF]\d+\b/g);
  const selected = ids.filter(id => requested?.includes(id));
  if (selected.length) return selected;
}

export function createReplayCapture(deps: Deps) {
  const calls = new Map<string, { child: Child; stage?: Stage }[]>();
  const reviews = new Map<string, Stage>();
  let council: Stage | undefined;
  const read = (path: string) => {
    try { return deps.fs.readFile(path); } catch { return undefined; }
  };
  const key = (run: string, role: string, checkout: Checkout) => JSON.stringify([run, role, checkout.toplevel]);
  const childOutput = (result: ChildResult, fallback: unknown) =>
    (result.savedOutputPath && read(result.savedOutputPath)) || result.finalOutput ||
    (Array.isArray(result.messages) && textOf(result.messages.findLast(m => m?.role === "assistant")?.content)) || textOf(fallback);

  async function patch(checkout: Checkout, base: string, head: string) {
    const range = head === "WORKTREE" ? [base, "--", "."] : [`${base}..${head}`];
    const result = checkout.via === "jj"
      ? await deps.jj?.(["diff", "--git", "--from", base, "--to", head === "WORKTREE" ? "@" : head === "HEAD" ? "@-" : head], checkout.toplevel)
      : await deps.git(["diff", "--binary", ...range], checkout.toplevel);
    if (result?.code === 0) return result.stdout;
  }

  async function committedTip(checkout: Checkout) {
    try {
      const head = checkout.via === "jj"
        ? await deps.jj?.(["--ignore-working-copy", "--color=never", "log", "-r", "@-", "--no-graph", "-T", "commit_id"], checkout.toplevel)
        : await deps.git(["rev-parse", "HEAD"], checkout.toplevel);
      if (head?.code === 0 && /^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(head.stdout.trim())) return head.stdout.trim();
    } catch { /* The checkout may have no committed tip. */ }
  }

  async function correlatedFindings(before: ReplaySnapshotRecord, { row, checkout }: Stage, task: string) {
    if (before.inputs.head_mode !== row.inputs.head_mode || before.spec_path !== row.spec_path) return;
    const ids = before.observed.selected_finding_ids ?? [];
    const trigger = /^## Previous review report \(re-review trigger\)\s*$/m.test(task);
    if (row.head_sha === "WORKTREE") {
      if (trigger && row.base_sha === before.base_sha && row.plan_path === before.plan_path &&
          JSON.stringify(row.anchors) === JSON.stringify(before.anchors)) return ids;
      return;
    }
    if (!row.inputs.diff_before || row.head_sha === before.head_sha) return;
    const delta = row.base_sha === before.head_sha;
    const selected = repairedFindings(row.role, ids, task, delta);
    if (!selected) return;
    if (delta) return selected;
    if (row.base_sha !== before.base_sha || checkout.via !== "git") return;
    const ancestor = await deps.git(["merge-base", "--is-ancestor", before.head_sha!, "HEAD"], checkout.toplevel);
    if (ancestor.code === 0) return selected;
  }

  async function review(stage: Stage, task: string, siblings: Child[], prompt?: string, previous?: Stage, fallback?: string) {
    const { row, checkout } = stage;
    const conformance = row.role === "conformance-reviewer";
    const inline = conformance ? /^diff --git [\s\S]*?(?=^```|^\w[\w -]*:|(?![\s\S]))/m.exec(task)?.[0] : undefined;
    if (inline) task = task.replace(inline, "");
    const range = reviewRange(task, conformance, fallback);
    const reAudit = conformance && /^Re-audit:/m.test(task);
    if (!range && !inline && !reAudit) return;
    const head = !range || range.head === "HEAD" ? await committedTip(checkout) : range.head;
    if (!head) return;
    let base = range?.base ?? (inline ? undefined : previous?.row.head_sha);
    if (!range && inline) {
      for (const sibling of siblings) {
        if (sibling.agent !== "wave-reviewer" || /^(?:## Fix delta\b|\*\*Head:\*\*[ \t]*WORKTREE\b)/m.test(sibling.task)) continue;
        const sha = /^\*\*Base:\*\*[ \t]*([a-f0-9]{7,40})\b/im.exec(sibling.task)?.[1];
        if (sha && (await checkoutOf(sibling.cwd, deps.git, deps.jj))?.toplevel === checkout.toplevel) {
          base = sha;
          break;
        }
      }
    }
    if (!base && !inline) return;
    const mode = head === "WORKTREE" ? "WORKTREE" : "COMMIT";
    if (!previous && row.role === "conformance-reviewer" && !prompt?.trim()) return;
    const rules = [...task.matchAll(/^Rules:[ \t]*(.+\.md)$/gm)].flatMap(([, path]) => {
      const text = read(resolve(checkout.toplevel, path));
      return text ? [`${path}\n${text}`] : [];
    });
    if (rules.length) row.inputs.context_rules = rules.join("\n");
    const plan = /^planPath:[ \t]*(.+)$/m.exec(task)?.[1]?.trim();
    if (plan) {
      row.plan_path = plan;
      row.anchors = /^anchors?:[ \t]*(.+)$/m.exec(task)?.[1]?.match(/### Task \d+:/g) ?? [];
      const sections = read(resolve(checkout.toplevel, plan))?.split(/(?=^#{1,2} |^### Task \d+:)/m);
      const selected = row.anchors.map(anchor => sections?.find(section => section.startsWith(anchor)));
      if (!selected.length || selected.some(section => !section)) return;
      row.inputs.task_requirements = selected.join("\n");
    }
    row.base_sha = base;
    row.head_sha = head;
    if (base) row.reviewed_range = `${base}..${head}`;
    row.inputs.head_mode = mode;
    row.inputs.origin_prompt = prompt;
    row.inputs.diff_before = inline && !range ? inline : await patch(checkout, base!, head);
    if (previous) {
      const before = previous.row;
      const selected = await correlatedFindings(before, stage, task);
      if (selected) {
        const repairBase = before.base_sha ?? before.head_sha!;
        const after = mode === "WORKTREE" ? row.inputs.diff_before : await patch(checkout, repairBase, "HEAD");
        if (after !== undefined && after !== before.inputs.diff_before) {
          before.observed.selected_finding_ids = selected;
          before.observed.repair_diff = after;
          writeReplaySnapshot(previous.metadata, before);
          row.inputs.origin_prompt ??= before.inputs.origin_prompt;
        }
      }
    }
    if (row.role === "conformance-reviewer" && !row.inputs.origin_prompt?.trim()) return;
    if (row.inputs.diff_before) return stage;
  }

  async function start(child: Child, siblings: Child[], run: string, members: string[], fallback?: string, boundSpec?: string): Promise<Stage | undefined> {
    const { agent, cwd } = child;
    let task = child.task;
    const apply = agent === "spec-council-applier";
    if (!apply && agent !== "conformance-reviewer" && agent !== "wave-reviewer") return;
    const checkout = await checkoutOf(cwd, deps.git, deps.jj);
    if (!checkout) return;
    const reviewKey = key(run, agent, checkout);
    const previous = reviews.get(reviewKey);
    reviews.delete(reviewKey);
    const conformance = agent === "conformance-reviewer";
    // Quoted requests may themselves contain spec paths, ranges or re-audit markers.
    const block = conformance ? extractPrompt(task) : undefined;
    if (block) task = block.task;
    const spec = /\bSpec:[ \t]*`?([^`\r\n]+?\.md)(?=[`.\s]|$)/m.exec(task)?.[1]
      ?? (conformance ? /(?:^|[\s`(])((?:\/[^\s`()]*\/)?docs?\/specs\/[^\s`()]+?\.md)\b/m.exec(task)?.[1]
        ?? (boundSpec && resolve(checkout.toplevel, boundSpec)) : undefined);
    if (!spec) return;
    const spec_before = read(resolve(cwd, spec));
    if (!spec_before) return;
    const metadata = await replayMetadataDir(checkout, deps.git);
    if (!metadata) return;
    const id = randomUUID().replaceAll("-", "").slice(0, 12);
    const row: ReplaySnapshotRecord = {
      schema: 1, id, captured_at: deps.now(), repo: (deps.telemetryRepo ?? telemetryRepo)(checkout.toplevel),
      run_id: run, round_id: id, role: apply ? "spec-council-member" : agent, spec_path: resolve(cwd, spec),
      case_validity: "verified-catch-rate", inputs: { spec_before }, observed: { changed: true },
    };
    const stage = { checkout, metadata, row };
    if (!apply) return review(stage, task, siblings, block?.prompt, previous, fallback);
    row.base_sha = await committedTip(checkout);
    const paths = task.split("Member critiques (probe evidence only):")[1]?.split("Human input")[0]
      .split(/\r?\n/).map(line => line.trim()).filter(isAbsolute) ?? [];
    row.inputs.member_critiques = [...new Set([...paths, ...members])].flatMap(path => {
      const text = read(path);
      return text?.trim() ? [{ slug: memberSlugOf(path) ?? basename(path, ".md"), text }] : [];
    });
    return stage;
  }

  return {
    childOutput,
    clear() { calls.clear(); reviews.clear(); council = undefined; },
    async call(id: string, run: string, input: unknown, cwd: string, members: string[], fallback?: string, boundSpec?: string) {
      const entries = [];
      const children = dispatchChildren(input, cwd);
      for (const child of children) {
        const stage = await start(child, children, run, members, fallback, boundSpec).catch(() => undefined);
        entries.push({ child, stage });
      }
      if (entries.some(entry => entry.stage)) calls.set(id, entries);
    },
    result(id: string, details: unknown, content: unknown) {
      const entries = calls.get(id);
      calls.delete(id);
      const results = (details as { results?: ChildResult[] })?.results;
      if (!entries || !Array.isArray(results)) return;
      for (const [index, result] of results.entries()) {
        if (result.exitCode !== 0) continue;
        const entry = entries[index];
        const sameRole = entries.filter(e => e.child.agent === result.agent);
        const match = sameRole.length === 1 ? sameRole[0]
          : entry?.child.agent === result.agent && (!result.task || entry.child.task === result.task) ? entry
          : sameRole.find(e => e.child.task === result.task);
        const stage = match?.stage;
        if (!stage) continue;
        if (result.agent === "spec-council-applier") { council = stage; continue; }
        const output = childOutput(result, entries.length === 1 ? content : undefined);
        const ids = selectedFindings(stage.row.role, output);
        if (!ids) continue;
        stage.row.observed = { changed: true, selected_finding_ids: ids, findings_text: output };
        reviews.set(key(stage.row.run_id, stage.row.role, stage.checkout), stage);
      }
    },
    audit(text?: string) {
      if (!council) return;
      const { row } = council;
      const after = read(row.spec_path!);
      if (!after || after === row.inputs.spec_before || !text) { council = undefined; return; }
      row.observed = { changed: true, audit_output: text, spec_after: after };
    },
    // A well-formed applier result can still be rolled back before the parent reports it.
    acceptCouncil() {
      if (!council) return;
      const { row, metadata } = council;
      council = undefined;
      const current = read(row.spec_path!);
      if (!row.observed.audit_output || !current || current === row.inputs.spec_before) return;
      const { member_critiques, ...inputs } = row.inputs;
      writeReplaySnapshot(metadata, { ...row, inputs });
      if (member_critiques?.length) writeReplaySnapshot(metadata, { ...row, role: "spec-council-synthesizer" });
    },
  };
}
