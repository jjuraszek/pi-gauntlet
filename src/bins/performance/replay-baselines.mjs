import { readFileSync } from "node:fs";
import { join } from "node:path";
import { extractGauntletSection, mergeGauntlet, resolvePhaseModels, resolveSpecCouncil } from "../../../extensions/lib/gauntlet-settings.ts";
import { readSharedSection } from "../../../extensions/lib/overrides.ts";
import { read } from "./replay-inputs.mjs";

const modelSyntax = /^([\w.-]+\/[\w.+-]+(?:\/[\w.+-]+)*)(?::(off|minimal|low|medium|high|xhigh))?$/;
const modelId = model => typeof model === "string" ? modelSyntax.exec(model)?.[1] : undefined;

// pi --list-models prints provider, id, context, max-out, thinking and images.
function profileModels(listing) {
  const available = new Map();
  for (const line of listing.split(/\r?\n/)) {
    const [provider, id, , , thinking, images] = line.trim().split(/\s+/);
    if ([thinking, images].every(field => field === "yes" || field === "no")) available.set(`${provider}/${id}`, thinking === "yes");
  }
  return model => {
    const id = modelId(model);
    return !!id && available.has(id) && (available.get(id) || model === id || model.endsWith(":off"));
  };
}

export function modelFamily(model) {
  const name = modelId(model)?.split("/").at(-1).toLowerCase();
  return name?.match(/(?:^|[._-])(gpt|claude|gemini|llama|deepseek|qwen|mistral|grok|o[134])(?=$|[._-]|\d)/)?.[1] ?? "family uncertain";
}

function settings(dir) {
  try { return JSON.parse(readFileSync(join(dir, "settings.json"), "utf8")); }
  catch (error) {
    if (error.code === "ENOENT") return {};
    throw Error(`Cannot read ${dir}/settings.json`);
  }
}

function verification(root) {
  const shared = readSharedSection(root, "verification").match(/^- verification command:[ \t]*(.+)$/m)?.[1].trim();
  if (shared) return [shared.replace(/^`(.+)`$/, "$1"), "shared verification"];
  const commands = [];
  const manifest = read(join(root, "package.json"));
  if (manifest) {
    try {
      const { scripts, packageManager } = JSON.parse(manifest);
      const manager = packageManager?.split("@")[0] ?? "npm";
      if (scripts?.test && /^(npm|pnpm|yarn|bun)$/.test(manager)) commands.push([`${manager} test`, "package.json"]);
    } catch { /* An invalid manifest proves no entrypoint. */ }
  }
  if (/^test[ \t]*:/m.test(read(join(root, "Makefile")))) commands.push(["make test", "Makefile"]);
  if (read(join(root, "Cargo.toml"))) commands.push(["cargo test", "Cargo.toml"]);
  return commands.length === 1 ? commands[0] : [null, null];
}

function repoConfig(root, preset) {
  const project = settings(join(root, ".pi"));
  const repoBlock = extractGauntletSection(project).block;
  const g = mergeGauntlet(extractGauntletSection(preset).block, repoBlock);
  const { members, chair } = resolveSpecCouncil(g);
  const agents = layer => layer.subagents?.agentOverrides ?? {};
  const override = role => ({ ...agents(preset)[role], ...agents(project)[role] });
  const judges = [...members, chair, g.closureReview?.model,
    ...Object.keys({ ...agents(preset), ...agents(project) }).map(role => override(role).model)];
  const source = key => `${Object.hasOwn(repoBlock ?? {}, key.split(".")[1]) ? "repo" : "preset"} ${key}`;
  return { g, members, chair, judges, override, source, projectAgents: agents(project), checks: verification(root) };
}

function baseline({ role, slot }, config, session, user) {
  const { g, members, chair, source, override, projectAgents } = config;
  const agent = override(role);
  const agentKey = `subagents.agentOverrides.${role}`;
  const seat = role === "spec-council-member";
  const escalated = slot === "escalation";
  const special = escalated ? ["gauntlet.escalationLoop.implModel", g.escalationLoop?.implModel]
    : seat ? [`gauntlet.specCouncil.members[${slot}]`, members[slot]]
    : role === "spec-council-synthesizer" ? ["gauntlet.specCouncil.chair", chair]
    : role === "conformance-reviewer" ? ["gauntlet.closureReview.model", g.closureReview?.model] : null;
  const deployKey = special?.[0] ?? `${agentKey}.model`;
  const thinkingMode = special ? escalated ? "call-site suffix" : "call-site suffix only; pinned xhigh" : `${agentKey}.thinking`;
  const phase = escalated || role.startsWith("spec-council-") ? null : role === "plan-writer" ? "plan"
    : role === "conformance-reviewer" ? "verify" : "implement";
  const choices = [[user, "user"]];
  if (special) choices.push([special[1], source(deployKey)]);
  if (!seat && !escalated) choices.push([agent.model, `${projectAgents[role]?.model ? "repo" : "preset"} ${agentKey}.model`]);
  if (phase) choices.push([resolvePhaseModels(g).phaseModels[phase], source(`gauntlet.phaseModels.${phase}`)]);
  choices.push([session, "session"]);
  const [model, baselineSource] = choices.find(([value]) => value !== undefined && value !== null) ?? [null, null];
  const thinking = !special && !user && agent.thinking;
  const baseline = model && thinking && model === modelId(model) ? `${model}:${thinking}` : model;
  return { deployKey, thinkingMode, baseline, baselineSource, ...(seat && { members }) };
}

function chooseJudge(contestants, configured, session, explicit) {
  const families = new Set(contestants.map(modelFamily));
  const distinct = configured.filter(m => contestants.every(c => modelId(m) !== modelId(c)));
  const unknown = "family uncertain";
  const independent = distinct.find(m => !families.has(unknown) && modelFamily(m) !== unknown && !families.has(modelFamily(m)));
  const judge = explicit ?? independent ?? distinct[0] ?? session ?? null;
  const family = modelFamily(judge);
  const notes = [];
  if (family === unknown || families.has(unknown)) notes.push(unknown);
  if (family !== unknown && families.has(family) || judge && contestants.some(m => modelId(m) === modelId(judge))) notes.push(`overlap: ${family}`);
  return { judge, judgeDisclosure: notes.join("; ") || `distinct family: ${family}` };
}

export function planReplay(repos, slots, cases, agentDir, values, matrix) {
  const session = values["session-model"];
  const available = profileModels(values["profile-stdin"] ? readFileSync(0, "utf8") : "");
  const preset = settings(agentDir);
  const configs = new Map(repos.map(r => [r.repo, repoConfig(r.primary, preset)]));
  const blockers = [], contestants = [], judges = new Set();
  let dispatchCount = 0;
  for (const item of slots) {
    const { repo, role, slot } = item;
    const key = `${repo}:${role}:${slot}`;
    const config = configs.get(repo);
    const request = matrix?.find(m => m.repo === repo && m.role === role && m.slot === slot);
    const [verificationCommand, verificationSource] = request?.verificationCommand ? [request.verificationCommand, "user"] : config.checks;
    Object.assign(item, baseline(item, config, session, request?.baseline), { verificationCommand, verificationSource, verificationCwd: "." });
    item.baselineDispatchable = available(item.baseline);
    if (!matrix) continue;
    const { candidates, caseIds } = request;
    if (!Array.isArray(candidates) || !candidates.length) throw Error(`${key}: missing candidates`);
    if (!item.baselineDispatchable) blockers.push(`${key}: missing or unavailable baseline ${item.baseline ?? ""}`);
    for (const model of candidates) if (!available(model)) blockers.push(`${key}: invalid or unavailable candidate ${model}`);
    if (role.endsWith("implementer") && !verificationCommand) blockers.push(`${key}: missing verification command`);
    contestants.push(item.baseline, ...candidates);
    for (const model of config.judges) if (available(model)) judges.add(model);
    const eligible = cases.filter(c => c.repo === repo && c.role === role);
    const selected = caseIds ? eligible.filter(c => caseIds.includes(c.id)) : eligible.slice(0, 3);
    if (!selected.length || caseIds && selected.length !== caseIds.length) blockers.push(`${key}: missing cases`);
    item.omitted = {};
    for (const c of eligible) if (!selected.includes(c)) item.omitted[c.provenance] = (item.omitted[c.provenance] ?? 0) + 1;
    item.selected = selected.map(({ id, inputDigest, judgeOutcomeRef }) => ({ id, inputDigest, judgeOutcomeRef }));
    item.candidates = candidates;
    item.dispatchCount = selected.length * (1 + 2 * candidates.length);
    dispatchCount += item.dispatchCount;
  }
  if (!matrix) return {};
  if (slots.length !== matrix.length) throw Error("Duplicate or unknown replay slot in matrix");
  const choice = chooseJudge(contestants, [...judges], session, values.judge);
  if (!available(choice.judge)) blockers.push(`Missing or unavailable judge ${choice.judge ?? ""}`);
  return { ...choice, blockers, dispatchCount };
}
