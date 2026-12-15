import { readFileSync, statSync } from "node:fs";
import { basename, resolve } from "node:path";
import { patchApplies } from "./replay-provision.mjs";
import { gitRun } from "../../../extensions/lib/vcs.ts";
import { parseAudit } from "../../../extensions/lib/telemetry-council.ts";

export const roles = ["spec-council-member", "spec-council-synthesizer", "wave-reviewer", "conformance-reviewer", "plan-writer", "implementer", "loop-implementer"];
const compatible = {
  spec: roles,
  plan: ["wave-reviewer", "implementer"], ledger: ["loop-implementer"],
  diff: ["wave-reviewer", "conformance-reviewer"], range: ["wave-reviewer", "conformance-reviewer"],
  commit: roles.slice(2),
};

export function complete(role, inputs) {
  const { spec_before, member_critiques, diff_before, origin_prompt, task_requirements, base_sha, ledger, target } = inputs;
  const text = s => typeof s === "string" && !!s.trim();
  switch (role) {
    case "spec-council-member": return text(spec_before);
    case "spec-council-synthesizer": return text(spec_before) && Array.isArray(member_critiques) && member_critiques.length && member_critiques.every(c => text(c?.text));
    case "wave-reviewer": return text(diff_before) && (text(task_requirements) || text(spec_before));
    case "conformance-reviewer": return text(spec_before) && text(origin_prompt) && text(diff_before);
    case "plan-writer": return text(base_sha) && text(spec_before);
    case "implementer": return text(base_sha) && text(spec_before) && text(task_requirements);
    case "loop-implementer": return text(base_sha) && text(spec_before) && text(ledger) && /^\d+$/.test(target) &&
      new RegExp(`^\\|\\s*${target}\\s*\\|\\s*(open|failed)\\s*\\|`, "m").test(ledger);
  }
}

export function read(path) {
  try { if (statSync(path).isFile()) return readFileSync(path, "utf8"); } catch { /* Missing case input. */ }
}

// A partial clone must not populate its object store during discovery.
export function git(root, ...args) {
  const result = gitRun(args, root, undefined, { raw: true, env: { GIT_NO_LAZY_FETCH: "1", GIT_OPTIONAL_LOCKS: "0" } });
  if (result.ok) return result.stdout;
}

export function commit(root, rev) {
  if (/^[a-f0-9]{4,64}(?:\^)?$/i.test(rev)) return git(root, "rev-parse", "--verify", `${rev}^{commit}`)?.trim();
}

export function patch(root, base, head) {
  if (base && head) return git(root, "diff", "--no-ext-diff", "--no-textconv", "--binary", base, head, "--");
}

export function requirements(plan, anchors) {
  if (!plan) return;
  const blocks = plan.split(/(?=^#{1,2} |^### Task \d+:)/m).filter(s => s.startsWith("### Task "));
  if (!anchors.length) return blocks.length === 1 ? blocks[0] : undefined;
  const selected = anchors.map(anchor => blocks.find(s => s.startsWith(anchor)));
  if (selected.every(Boolean)) return selected.join("\n");
}

export function bindInputs(values, repos, requested, cwd) {
  const groups = new Map();
  for (const raw of values) {
    const [item, ...bindings] = raw.split(/,(?=(?:repo|role|outcome)=)/);
    const fields = Object.fromEntries(bindings.map(v => [v.slice(0, v.indexOf("=")), v.slice(v.indexOf("=") + 1)]));
    const [, type, value] = /^(spec|diff|plan|ledger|range|commit):(.+)$/.exec(item) ?? [];
    if (!type) throw Error(`Invalid --input ${item}`);
    const targets = repos.filter(r => !fields.repo || [r.repo, basename(r.primary), basename(r.repo)].includes(fields.repo) ||
      r.roots.includes(resolve(cwd, fields.repo)));
    if (targets.length !== 1) throw Error(`Bind ${item} to one selected repo= path or name`);
    const candidates = requested.filter(role => compatible[type].includes(role) && (!fields.role || fields.role === role));
    if (candidates.length !== 1) throw Error(`Bind ${item} to one compatible role=`);
    const role = candidates[0], repo = targets[0];
    const key = `${repo.primary}:${role}`;
    const groupsForRole = groups.get(key) ?? [];
    let group = groupsForRole.at(-1);
    if (!group || group[type]) {
      group = { role, repo };
      groupsForRole.push(group);
      groups.set(key, groupsForRole);
    }
    group[type] = value;
    if (fields.outcome) group.outcome = fields.outcome;
  }
  return [...groups.values()].flat();
}

function patchPaths(root, input) {
  if (!input) return new Set();
  const result = gitRun(["apply", "--numstat", "-z", "-"], root, undefined, { raw: true, input });
  if (!result.ok) return new Set();
  return new Set(result.stdout.split("\0").filter(Boolean).map(row => row.replace(/^[^\t]+\t[^\t]+\t/, "")));
}

function isStrictDescendant(root, tip, after) {
  return tip && tip !== after && git(root, "merge-base", "--is-ancestor", tip, after) !== undefined;
}

function matchesRepairBase(repo, parent, after, diff) {
  if (patchApplies(repo, parent, diff)) return true;
  const current = git(repo.primary, "rev-parse", "--verify", "HEAD^{commit}")?.trim();
  return isStrictDescendant(repo.primary, current, after) && patchApplies(repo, current, diff);
}

export function explicitCase(group, cwd, warnings) {
  const { repo: { primary }, role, spec, plan, ledger, diff, range, outcome } = group;
  const paths = [];
  const load = value => {
    if (!value) return;
    const path = resolve(cwd, value);
    paths.push(path);
    return read(path);
  };
  const inputs = { spec_before: load(spec) };
  let base = commit(primary, group.commit), head;
  if (range) {
    if (!/^[a-f0-9]{4,64}\.\.[a-f0-9]{4,64}$/i.test(range)) throw Error(`Invalid range for ${role}`);
    const [from, to] = range.split("..");
    base = commit(primary, from);
    head = commit(primary, to);
  } else if (role.endsWith("-reviewer") && !diff && base) {
    head = base;
    base = commit(primary, `${head}^`);
  }
  if (group.commit && !base || range && !(base && head)) throw Error(`Unreadable commit or range for ${role}`);
  inputs.base_sha = base;
  inputs.diff_before = diff ? load(diff) : patch(primary, base, head);
  if (inputs.diff_before && !/^diff --git |^--- .+\r?\n\+\+\+ /m.test(inputs.diff_before)) throw Error(`Expected a patch for ${role}`);
  if (diff && base && inputs.diff_before && !patchApplies(group.repo, base, inputs.diff_before)) {
    throw Error(`Supplied diff:${diff} does not apply to ${base} for ${role}`);
  }
  if (plan) {
    const [path, anchor] = plan.split("#");
    const number = anchor?.match(/^(?:task[- ]?)?(\d+)/i)?.[1];
    inputs.task_requirements = requirements(load(path), anchor ? [number ? `### Task ${number}:` : anchor] : []);
  }
  if (ledger) {
    const [path, row] = ledger.split("#row=");
    inputs.ledger = load(path);
    inputs.target = row ?? /^pending:[ \t]*(\d+)\s*\|/m.exec(inputs.ledger)?.[1] ?? /^\|\s*(\d+)\s*\|\s*open\s*\|/m.exec(inputs.ledger)?.[1];
  }
  let observed, outcome_basis;
  if (outcome && role.startsWith("spec-council-")) {
    const audit_output = load(outcome);
    const applied = parseAudit(audit_output ?? "")?.filter(item => item.disposition === "applied").length;
    if (!applied) throw Error(`Cannot verify council audit for ${role}`);
    observed = { audit_output };
    outcome_basis = `applied council audit (${applied} applied)`;
  } else if (outcome && role.endsWith("-reviewer")) {
    const after = commit(primary, outcome), tip = head ?? inputs.base_sha;
    const warning = `${group.repo.repo}: ${role} outcome_rejected: `;
    if (after && tip && !isStrictDescendant(primary, tip, after)) {
      warnings.push(warning + "commit is not a verified strict descendant of the reviewed tip");
    } else {
      const parent = after && commit(primary, `${after}^`);
      const repair_diff = after ? patch(primary, parent, after) : load(outcome);
      const reviewed = patchPaths(primary, inputs.diff_before);
      const overlap = [...patchPaths(primary, repair_diff)].filter(path => reviewed.has(path)).length;
      if (!overlap || repair_diff === inputs.diff_before) {
        warnings.push(warning + "expected a distinct repair patch overlapping reviewed files");
      } else if (after && !tip && !matchesRepairBase(group.repo, parent, after, inputs.diff_before)) {
        warnings.push(warning + "reviewed patch does not apply to the repair parent or an ancestor HEAD");
      } else {
        observed = { repair_diff };
        const basis = !after ? "patch" : tip ? "descendant commit" : "repair commit";
        outcome_basis = `${basis} overlapping ${overlap} reviewed file${overlap === 1 ? "" : "s"}`;
      }
    }
  } else if (outcome) throw Error(`Cannot verify outcome for ${role}`);
  const times = paths.map(path => statSync(path, { throwIfNoEntry: false })?.mtimeMs ?? 0);
  const capturedAt = times.length ? new Date(Math.max(...times)).toISOString() : head && git(primary, "log", "-1", "--format=%cI", head)?.trim();
  return { role, inputs, observed, outcome_basis, capturedAt, specPath: spec && resolve(cwd, spec), provenance: "user-supplied" };
}
