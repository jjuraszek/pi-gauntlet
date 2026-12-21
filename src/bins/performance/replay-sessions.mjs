import { readdirSync } from "node:fs";
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { textOf } from "../../../extensions/lib/telemetry-collect.ts";
import { memberSlugOf, parseAudit } from "../../../extensions/lib/telemetry-council.ts";
import { extractPrompt, isReplayTrial, repairedFindings, reviewRange, selectedFindings } from "../../../extensions/lib/replay-snapshots.ts";
import { commit, git, isStrictDescendant, patch, read, requirements, roles } from "./replay-inputs.mjs";

function* sessionFiles(dir, warnings) {
  let entries;
  try { entries = readdirSync(dir, { withFileTypes: true }); }
  catch { warnings.push(`Unreadable session directory: ${dir}`); return; }
  for (const entry of entries) {
    const file = join(dir, entry.name);
    if (entry.isDirectory()) yield* sessionFiles(file, warnings);
    else if (entry.isFile() && file.endsWith(".jsonl")) yield file;
  }
}

function* tasks(input, cwd) {
  const root = resolve(cwd, input.cwd ?? ".");
  if (input.agent && typeof input.task === "string") yield { ...input, cwd: root };
  else for (const step of input.tasks ?? input.chain ?? input.parallel ?? []) yield* tasks(step, root);
}

// Reconstruct only unambiguous edits to bytes actually present at this point in the transcript.
function applyEdits(before, edits) {
  if (typeof before !== "string") return;
  for (const { oldText, newText } of edits) {
    if (!oldText || typeof newText !== "string" || before.split(oldText).length !== 2) return;
    before = before.replace(oldText, () => newText);
  }
  return before;
}

export function retainedSpec(repo, path) {
  if (!path || !isAbsolute(path)) return { specPath: path };
  const root = repo.roots.find(r => path.startsWith(r + sep));
  const live = root && relative(root, path);
  if (repo.kind !== "git" || root === repo.primary) return { specPath: live ?? path };

  // The checkout prefix can disappear. Match the longest repository directory, even for an uncommitted draft.
  const parts = path.split(sep);
  const paths = parts.slice(1).map((_, i) => parts.slice(i + 1).join("/"));
  const dirs = git(repo.primary, "--literal-pathspecs", "ls-tree", "-dz", "--name-only", "HEAD", "--",
    ...paths.slice(0, -1).map(dirname))?.split("\0");
  let recorded = paths.find(p => dirs?.includes(dirname(p)));
  if (!recorded) {
    // A deleted directory or root-level spec may only have a file addition in history.
    const log = git(repo.primary, "--literal-pathspecs", "log", "--format=", "--name-only", "-z", "--diff-filter=A", "--no-renames", "HEAD", "--", ...paths);
    const added = new Set(log?.split("\0"));
    recorded = paths.find(p => added.has(p));
  }
  return { specPath: live ?? recorded ?? path, specKey: recorded ?? relative(repo.primary, path) };
}

function transcriptCase(repo, child, files, output, waveBase, previous) {
  const { agent, cwd } = child;
  const conformance = agent === "conformance-reviewer";
  const block = conformance ? extractPrompt(child.task) : undefined;
  let task = block?.task ?? child.task;
  // A quoted review can contain its own range and requirements.
  const quoted = previous?.output?.trim();
  if (quoted && /^(?:Re-audit:|## Previous review report\b)/m.test(task)) {
    const report = /^## Previous review report \(re-review trigger\)[ \t]*\r?\n([\s\S]*?)^## Fix delta\b/m.exec(task)?.[1].trim();
    if (report && !report.includes(quoted)) previous = undefined;
    else task = task.replace(quoted, "");
  }
  const specPath = /\bSpec:[ \t]*([^;\n]+?\.md)(?=[.;\s]|$)/i.exec(task)?.[1];
  const absoluteSpec = specPath && resolve(cwd, specPath);
  const source = path => path && (files.get(resolve(cwd, path)) ?? read(resolve(cwd, path)));
  const inputs = { spec_before: source(specPath) };
  let role = agent, observed, headSha;
  const range = reviewRange(task, conformance);
  const base = range?.base ?? /^(?:\*\*Base:\*\*|BASE_SHA:|base:)[ \t]*(\w+)/im.exec(task)?.[1];
  if (agent === "spec-council-applier") {
    if (!specPath || !files.get(resolve(cwd, specPath)) || !parseAudit(output)?.some(i => i.disposition === "applied")) return;
    role = "spec-council-member";
    observed = { audit_output: output };
    files.delete(resolve(cwd, specPath));
  } else if (agent === "spec-council-synthesizer") {
    const paths = /^Member critiques.*?:[ \t]*\r?\n([\s\S]*?)(?=^Coverage:|$(?![\s\S]))/m.exec(task)?.[1]?.trim().split(/\r?\n/) ?? [];
    inputs.member_critiques = paths.map(path => ({ slug: memberSlugOf(path) ?? basename(path, ".md"), text: isAbsolute(path) && read(path) }));
  } else if (agent !== "spec-council-member") {
    inputs.base_sha = commit(repo.primary, base ?? waveBase);
    if (agent.endsWith("-reviewer")) {
      headSha = commit(repo.primary, range?.head);
      if (headSha) inputs.head_mode = "COMMIT";
      inputs.diff_before = patch(repo.primary, inputs.base_sha, headSha) ??
        /^(?:Diff:|```diff)\s*\n([\s\S]*?)(?=^```|^End diff|$(?![\s\S]))/im.exec(task)?.[1];
      if (conformance) inputs.origin_prompt = block?.prompt;
    }
    if (agent === "wave-reviewer" || agent === "implementer") {
      const plan = /\bplanPath:[ \t]*([^;\n]+)/.exec(task)?.[1];
      const anchors = /\banchors?:[ \t]*([^;\n]+)/.exec(task)?.[1]?.match(/### Task \d+:/g) ?? [];
      const inline = /^## Requirements\/Plan\s*\n([\s\S]*?)^## Git Range/m.exec(task)?.[1] ?? /^Requirements:[ \t]*(.+)$/im.exec(task)?.[1]
        ?? /^### Task \d+:[\s\S]+/m.exec(task)?.[0];
      inputs.task_requirements = requirements(source(plan), anchors) ?? (!plan && inline || undefined);
      if (plan && !inputs.task_requirements) return;
    }
    if (agent === "loop-implementer") {
      inputs.target = /^target:[ \t]*(\d+)/m.exec(task)?.[1];
      inputs.ledger = source(/^ledger:[ \t]*(.+)$/m.exec(task)?.[1]);
      if (!inputs.target || /^pending:[ \t]*(\d+)\s*\|/m.exec(inputs.ledger)?.[1] !== inputs.target) inputs.ledger = undefined;
    }
  }
  if (role.startsWith("spec-council-") && repo.kind === "git") {
    inputs.base_sha = commit(repo.primary, base);
  }
  const row = { role, specPath: absoluteSpec, inputs, observed, headSha };
  if (previous) pairReview(repo, previous, row, task);
  return row;
}

// Bounded deltas need not repeat the prior review's inputs, but must not contradict them.
function pairReview(repo, previous, row, task) {
  if (!previous.headSha || !row.headSha || row.inputs.base_sha !== previous.headSha || !row.inputs.diff_before ||
      !previous.inputs.base_sha || !previous.inputs.diff_before || (row.specPath && previous.specPath !== row.specPath) ||
      (row.inputs.origin_prompt !== undefined && previous.inputs.origin_prompt !== row.inputs.origin_prompt) ||
      (row.inputs.task_requirements !== undefined && previous.inputs.task_requirements !== row.inputs.task_requirements)) return;
  const ids = selectedFindings(row.role, previous.output);
  const selected = ids && repairedFindings(row.role, ids, task, true);
  if (!selected?.length || !isStrictDescendant(repo.primary, previous.headSha, row.headSha)) return;
  const after = patch(repo.primary, previous.inputs.base_sha, row.headSha);
  if (after !== undefined && after !== previous.inputs.diff_before) {
    previous.observed = { repair_diff: after, selected_finding_ids: selected, findings_text: previous.output };
  }
}

function scanSession(lines, header, repo, emit) {
  const files = new Map(), results = new Map(), calls = [];
  for (const line of lines) {
    if (!line.trim()) continue;
    const { message, timestamp } = JSON.parse(line);
    if (message?.role === "toolResult") results.set(message.toolCallId, message);
    if (message?.role === "assistant" && Array.isArray(message.content)) {
      for (const block of message.content) if (block?.type === "toolCall") calls.push({ ...block, timestamp });
    }
  }
  const reviews = new Map(), reconstructed = [];
  let waveBase;
  for (const { id, name, arguments: args, timestamp } of calls) {
    const result = results.get(id);
    if (!args || result?.isError) continue;
    if (name === "bash") {
      waveBase = /^wave \d+ base ([a-f0-9]+)/im.exec(textOf(result?.content))?.[1] ?? waveBase;
    } else if (name === "write" || name === "edit") {
      const path = resolve(header.cwd, args.path);
      files.set(path, name === "write" ? args.content : applyEdits(files.get(path), args.edits ?? [args]));
    } else if (name === "subagent" && !isReplayTrial(args)) {
      const children = [...tasks(args, header.cwd)];
      for (const [index, child] of children.entries()) {
        if (!roles.includes(child.agent) && child.agent !== "spec-council-applier") continue;
        const item = result?.details?.results?.[index];
        if (item && (item.exitCode !== 0 || item.agent !== child.agent)) continue;
        const output = item?.finalOutput || textOf(item?.messages?.findLast(m => m.role === "assistant")?.content) ||
          (item?.savedOutputPath && read(item.savedOutputPath)) ||
          (children.length === 1 ? textOf(result?.content) : "");
        const key = `${child.cwd}:${child.agent}`;
        const previous = reviews.get(key);
        reviews.delete(key);
        const row = transcriptCase(repo, child, files, output, waveBase, previous);
        if (!row) continue;
        if (row.role.endsWith("-reviewer")) {
          row.output = output;
          reviews.set(key, row);
        }
        reconstructed.push({ row, capturedAt: timestamp ?? header.timestamp, roundId: `${id}:${index}` });
      }
    }
  }
  for (const { row, capturedAt, roundId } of reconstructed) {
    const spec = retainedSpec(repo, row.specPath);
    const path = spec.specKey ?? spec.specPath;
    if (repo.kind === "git" && row.role.startsWith("spec-council-") && !row.inputs.base_sha && path && !path.startsWith(".." + sep)) {
      const added = git(repo.primary, "--literal-pathspecs", "log", "-1", "--format=%H", "--diff-filter=A", "--no-renames", "HEAD", "--", path)?.trim();
      if (added) row.inputs.base_sha = commit(repo.primary, `${added}^`);
    }
    emit(repo, { ...row, ...spec, provenance: "session-transcript", capturedAt, runId: header.id, roundId });
  }
}

export function scanSessions(dir, repos, emit, warnings) {
  for (const file of sessionFiles(dir, warnings)) {
    try {
      const [first, ...lines] = read(file).split("\n");
      const header = JSON.parse(first);
      if (header.type !== "session" || typeof header.cwd !== "string" || !header.cwd.trim()) {
        warnings.push(`Skipping session without cwd: ${file}`);
        continue;
      }
      const owner = repos.flatMap(repo => repo.roots.map(root => ({ repo, root })))
        .filter(({ root }) => header.cwd === root || header.cwd.startsWith(root + sep))
        .sort((a, b) => b.root.length - a.root.length)[0];
      if (owner) scanSession(lines, header, owner.repo, emit);
    } catch { warnings.push(`Skipping unreadable session: ${file}`); }
  }
}
