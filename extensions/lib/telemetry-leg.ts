import { stringify } from "yaml";
import type { ExtensionAPI, ExtensionContext } from "@earendil-works/pi-coding-agent";
import type { Deps } from "../telemetry.ts";
import { readSharedSection } from "./overrides.ts";
import { checkoutOf } from "./checkout.ts";
import { parseTrackerValue, syncTelemetryBranch, telemetryRepo, trackerRefs } from "./telemetry-branch.ts";
import { textOf } from "./telemetry-collect.ts";
import { addTokens, compact, emptyAccumulators, zeroTokens, type Accumulators, type Tokens } from "./telemetry-record.ts";

const skills = ["shape-ticket", "gatekeep-pr", "check-delivery"] as const;
type LegSkill = (typeof skills)[number];
export interface LegItem {
  kind: "ticket" | "pr";
  key?: string;
  ticket?: string;
  outcome: string;
}
export interface LegRecord {
  skill: LegSkill;
  session: string;
  author: { name?: string; email?: string };
  gauntlet_version?: string;
  models: string[];
  tokens: Omit<Tokens, "cost">;
  cost: number;
  repo: string;
  ts: string;
  items: LegItem[];
}

const legSkill = (name: string | undefined): LegSkill | undefined => skills.find((skill) => skill === name);

const ticketRef = (ref: string) => trackerRefs(ref).includes(ref);
const prRef = (ref: string) => /^(?:(?:[\w.-]+\/[\w.-]+)?#|https?:\/\/\S+\/pull\/)\d+(?:@[a-f\d]+)?$/i.test(ref);
// A bare number can name a ticket or a PR; a head SHA or pull URL names only a PR.
const headOrPullRef = (ref: string) => prRef(ref) && !/#\d+$/.test(ref);
const outcomes: Record<LegSkill, string> = {
  "shape-ticket": "written|created|repaired|closed|close failed \\(.*\\)|close by hand|dropped|declined|stopped|no-op|unfetched",
  "gatekeep-pr": "approved|merged|closed-pr|rejected|final|merge-queued|stopped|stuck - .+",
  "check-delivery": "delivered|final|manual|declined|already recorded|skipped|failed - .+",
};

const ticketCounters = /(?:written|closed|declined|dropped|no-op|stopped|unfetched|close-failed|close-by-hand)=\d+/;
const terminalMarkers: Record<LegSkill, RegExp> = {
  "shape-ticket": new RegExp(`(?<=[ ,])(?:${ticketCounters.source}|written|created|closed|dropped)(?=[ ,]|$)`),
  "gatekeep-pr": /[ ,](?:merged|approved|closed-pr|rejected|merge-queued)(?=[ ,]|$)/,
  "check-delivery": /[ ,](?:(?:delivered|final|already-recorded|manual|skipped|failed)=\d+|delivered|already-recorded|manual|write declined)(?=[ ,]|$)/,
};

interface Settlement { marker: string; lines: string[] }

function parseSettlement(text: string): Settlement | undefined {
  const trimmed = text.replace(/^(?:\r?\n)+/, "");
  if (!/^gauntlet: (?:done|stuck)\b/.test(trimmed)) return undefined;
  const [marker, ...lines] = trimmed.split(/\r?\n/);
  return { marker, lines: lines.map(line => line.trim().replace(/^[-*]\s+/, "")).filter(line => !/^#+\s/.test(line)) };
}

export function settlementItems(skill: LegSkill, text: string, trackerless = false): LegItem[] | undefined {
  const settlement = parseSettlement(text);
  return settlement && settlementRows(skill, settlement, trackerless);
}

const stripEmphasis = (ref: string) => ref.replace(/^(\*\*|__)(.+)\1$/, "$2");
const settlementLink = /\[([^\]]+)\]\(([^)\s]+)\)/;
const wholeLink = new RegExp(`^${settlementLink.source}$`);
const proseLinks = new RegExp(`(?:\\*\\*|__)?${settlementLink.source}(?:\\*\\*|__)?`, "g");

function settlementKey(skill: LegSkill, ref: string, trackerless: boolean) {
  const plain = stripEmphasis(ref);
  const link = wholeLink.exec(plain);
  const key = link ? stripEmphasis(link[1]) : plain;
  const pr = skill === "gatekeep-pr";
  if (trackerless || (pr ? prRef(key) : ticketRef(key))) return key;
  if (!link) return;
  const url = trackerRefs(link[2])[0];
  if (url?.startsWith("http") && (!pr || prRef(url))) return url;
}

const shapeDetail = new RegExp(`^(.+?): (${outcomes["shape-ticket"]})(?:\\s+\\([^)]*\\)|\\s*[,;].*)$`);
const leadingOutcome = new RegExp(`^(${outcomes["shape-ticket"]})(?=$|[\\s,;])`);
const outcomeFirst = new RegExp(`^(${outcomes["shape-ticket"]}):\\s*(.+)$`);

function shapeTableRow(line: string) {
  const cells = line.slice(1, -1).split("|").map(cell => cell.trim());
  if (cells.every(cell => /^:?-+:?$/.test(cell))) return;
  const outcome = leadingOutcome.exec(cells[1])?.[1];
  if (outcome) return [cells[0], outcome];
  for (const cell of cells) {
    const match = outcomeFirst.exec(cell);
    if (match) return [match[2].replace(/\s+\([^)]*\)$/, ""), match[1]];
  }
}

function writtenProse(lines: string[], count: number, trackerless: boolean): LegItem[] {
  const keys = new Set<string>();
  for (const line of lines) {
    for (const link of line.matchAll(proseLinks)) {
      const before = line.slice(0, link.index);
      const after = line.slice(link.index + link[0].length);
      if (!/\b(?:filed|created|written|updated|repaired)(?:\s+(?:ticket|issue))?\s+$/i.test(before) &&
          !/^(?:\s+(?:is|was|has been))?\s+(?:filed|created|written|updated|repaired)\b/i.test(after)) continue;
      const key = settlementKey("shape-ticket", link[0], trackerless);
      if (key) keys.add(key);
    }
  }
  return keys.size === count ? [...keys].map(key => ({ kind: "ticket", key, outcome: "written" })) : [];
}

function settlementRows(skill: LegSkill, { marker, lines }: Settlement, trackerless: boolean): LegItem[] {
  const row = new RegExp(`^(.+?): (${outcomes[skill]})$`);
  const items = lines.flatMap((line): LegItem[] => {
    let ticket: string | undefined;
    const annotation = skill === "gatekeep-pr" && / \((?:ref\s+)?([^()]+)\)$/.exec(line);
    if (annotation && (trackerless || ticketRef(annotation[1]))) {
      ticket = annotation[1];
      line = line.slice(0, annotation.index);
    }
    let fields: string[] | undefined;
    if (skill === "shape-ticket" && line.startsWith("|") && line.endsWith("|")) {
      fields = shapeTableRow(line);
    } else {
      const continuation = skill === "check-delivery" && /^(.+?): (delivered|final) - second pass: .+$/.exec(line);
      const match = continuation || row.exec(line) || (skill === "shape-ticket" && shapeDetail.exec(line));
      if (match) fields = match.slice(1);
    }
    if (!fields) return [];
    const [ref, outcome] = fields;
    const key = settlementKey(skill, ref, trackerless);
    if (key) return [compact<LegItem>({ kind: skill === "gatekeep-pr" ? "pr" : "ticket", key, ticket, outcome })];
    if (skill === "shape-ticket" && (outcome === "dropped" || outcome === "declined")) return [{ kind: "ticket", outcome }];
    return [];
  });
  if (skill !== "shape-ticket" || items.length) return items;
  const count = /^gauntlet: done\b.*\bwritten=([1-9]\d*)\b/.exec(marker)?.[1];
  return count ? writtenProse(lines, Number(count), trackerless) : [];
}

function settleLeg(run: { skill: LegSkill; provisional: boolean }, settlement: Settlement, trackerless: boolean) {
  const parse = (skill: LegSkill) => ({ skill, items: settlementRows(skill, settlement, trackerless) });
  const inherited = parse(run.skill);
  if (!run.provisional) {
    // A delivery check can finish inside the PR post menu before the PR itself settles.
    if (run.skill === "gatekeep-pr") {
      const delivered = parse("check-delivery").items.length > 0;
      if (!inherited.items.length && (delivered || terminalMarkers["check-delivery"].test(settlement.marker))) return;
      if (delivered && !terminalMarkers["gatekeep-pr"].test(settlement.marker) && !inherited.items.some(({ key }) => key && headOrPullRef(key))) return;
    }
    return inherited;
  }
  const keyed = skills.map(skill => skill === run.skill ? inherited : parse(skill))
    .filter(({ items }) => items.some(item => item.key !== undefined));
  if (keyed.length === 1) return keyed[0];
  const marked = keyed.filter(({ skill }) => terminalMarkers[skill].test(settlement.marker));
  return marked.length === 1 ? marked[0] : inherited;
}

export function registerLegTelemetry(pi: ExtensionAPI, deps: Deps, runBound: () => boolean): () => Accumulators | undefined {
  let active: { skill: LegSkill; provisional: boolean; session: string; ts: string; acc: Accumulators; models: Set<string> } | undefined;
  let terminal: Settlement | undefined;
  let lastSkill: LegSkill | undefined;
  let architecture = false;
  const ticketSettlement = new RegExp(`^gauntlet: (?:done|stuck) ${ticketCounters.source}(?:,|$)`);
  const architectureCommand = /^\/skill:housekeeping\s+--architecture(?:\s|$)/;
  const trackerless = (root: string) => parseTrackerValue(readSharedSection(root, "issue-tracker", deps.fs)) === "none";
  const enabled = (ctx: ExtensionContext) => Number(process.env.PI_SUBAGENT_DEPTH ?? "0") === 0 && deps.settings(ctx.cwd).telemetry.enabled;
  const reset = () => { active = undefined; terminal = undefined; };
  const suppressArchitecture = () => {
    reset();
    lastSkill = undefined;
    architecture = true;
  };
  const start = (skill: LegSkill | undefined, ctx: ExtensionContext, provisional = false) => {
    if (architecture || !skill || !enabled(ctx) || runBound()) return;
    if (active) {
      if (active.provisional && !provisional) {
        active.skill = skill;
        active.provisional = false;
        lastSkill = skill;
      }
      return;
    }
    lastSkill = skill;
    active = { skill, provisional, session: ctx.sessionManager.getSessionId(), ts: deps.now(), acc: emptyAccumulators(), models: new Set() };
    if (ctx.model) active.models.add(`${ctx.model.provider}/${ctx.model.id}`);
    terminal = undefined;
  };
  const notify = (reason: string) => pi.sendMessage({
    customType: "telemetry-warning", content: `telemetry: not pushed (${reason.split("\n")[0]})`, display: true,
  });

  for (const event of ["session_start", "session_switch", "session_fork", "session_tree", "session_shutdown"] as const) {
    pi.on(event, async () => { reset(); lastSkill = undefined; architecture = false; });
  }
  pi.on("input", async (event, ctx) => {
    terminal = undefined;
    if (architectureCommand.test(event.text)) return suppressArchitecture();
    if (event.source !== "extension") start(legSkill(/^\/skill:([^\s]+)/.exec(event.text)?.[1]), ctx);
  });
  pi.on("before_agent_start", async (event, ctx) => {
    terminal = undefined;
    if (event.messageType === "user") {
      const name = /^<skill name="([^"]+)" location="/.exec(event.prompt)?.[1];
      if (architectureCommand.test(event.prompt) || (name === "housekeeping" && /\n<\/skill>\n\n--architecture(?:\s|$)/.test(event.prompt))) return suppressArchitecture();
      const skill = legSkill(name);
      start(skill ?? lastSkill, ctx, !skill);
    }
  });
  pi.on("tool_call", async (event, ctx) => {
    terminal = undefined;
    if (event.toolName !== "read") return;
    const path = (event.input as { path?: unknown }).path;
    if (typeof path !== "string") return;
    if ((!active || active.provisional) && /(?:^|\/)skills\/housekeeping\/reference\/architecture\.md$/.test(path)) return suppressArchitecture();
    start(legSkill(/(?:^|\/)skills\/([^/]+)\/SKILL\.md$/.exec(path)?.[1]), ctx);
  });
  pi.on("model_select", async (event, ctx) => {
    if (active && enabled(ctx) && !runBound()) active.models.add(`${event.model.provider}/${event.model.id}`);
  });
  pi.on("message_end", async (event, ctx) => {
    if (event.message.role !== "assistant") return;
    if (architecture || (active && enabled(ctx) && !runBound())) {
      if (active && event.message.provider && event.message.model) active.models.add(`${event.message.provider}/${event.message.model}`);
      terminal = parseSettlement(textOf(event.message.content));
    } else terminal = undefined;
  });
  // agent_end can precede queued follow-on work; only the final live message at settlement seals.
  pi.on("agent_settled", async (event, ctx) => {
    // Each nested ticket can settle before housekeeping reports the whole walk.
    if (architecture) {
      if (event.aborted || (terminal && !ticketSettlement.test(terminal.marker))) architecture = false;
      return;
    }
    if (!active || !terminal || event.aborted || !enabled(ctx) || runBound()) return;
    const run = active;
    const settlement = terminal;
    try {
      const checkout = await checkoutOf(ctx.cwd, deps.git, deps.jj);
      if (!checkout || checkout.via !== "git") {
        reset();
        return notify(checkout ? "jj workspace: no git remote" : "no repository");
      }
      const settled = settleLeg(run, settlement, trackerless(checkout.toplevel));
      if (!settled) return;
      const { skill, items } = settled;
      lastSkill = skill;
      reset();
      const repo = (deps.telemetryRepo ?? telemetryRepo)(checkout.toplevel);
      const [name, email] = await Promise.all([
        deps.git(["config", "user.name"], checkout.toplevel),
        deps.git(["config", "user.email"], checkout.toplevel),
      ]);
      const { cost, ...tokens } = Object.values(run.acc.phases).reduce((total, phase) => addTokens(total, phase.tokens ?? zeroTokens()), zeroTokens());
      for (const persona of Object.values(run.acc.personas)) for (const model of persona.models) run.models.add(model);
      const record: LegRecord = {
        skill, session: run.session, ts: run.ts, repo, items,
        author: compact({ name: name.stdout.trim() || undefined, email: email.stdout.trim() || undefined }),
        gauntlet_version: deps.settings(ctx.cwd).versions["pi-gauntlet"], models: [...run.models], tokens, cost,
      };
      const stamp = run.ts.replace(/[-:]/g, "");
      const path = `${repo}/${skill}/${stamp}-${run.session}.yaml`;
      const result = (deps.syncTelemetryBranch ?? syncTelemetryBranch)(checkout.toplevel, new Map([[path, stringify(record)]]), deps.settings(ctx.cwd).telemetry.remote);
      if (!result.ok) notify(result.reason ?? "unknown failure");
    } catch (error) {
      reset();
      notify(String((error as Error).message ?? error));
    }
  });
  return () => runBound() ? undefined : active?.acc;
}
