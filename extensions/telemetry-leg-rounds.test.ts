import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, test } from "node:test";
import { parse, stringify } from "yaml";
import type { Deps } from "./telemetry.ts";
import { isolatedGitEnv } from "./test-support/git-env.mjs";
import { resolveTelemetry } from "./lib/gauntlet-settings.ts";

const gitEnv = isolatedGitEnv(mkdtempSync(join(tmpdir(), "telemetry-leg-rounds-env-")));
const originalGitEnv = Object.fromEntries(Object.keys(gitEnv).map(key => [key, process.env[key]]));
Object.assign(process.env, gitEnv);
// vcs.ts snapshots the environment at import time, including publisher subprocess settings.
const { default: registerTelemetry, realFs } = await import("./telemetry.ts");

const originalDepth = process.env.PI_SUBAGENT_DEPTH;
process.env.PI_SUBAGENT_DEPTH = "0";
after(() => {
  for (const [key, value] of Object.entries(originalGitEnv)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  if (originalDepth === undefined) delete process.env.PI_SUBAGENT_DEPTH;
  else process.env.PI_SUBAGENT_DEPTH = originalDepth;
});

async function legSession(trackerless = false) {
  const root = mkdtempSync(join(tmpdir(), "telemetry-switch-"));
  if (trackerless) writeFileSync(join(root, "gauntlet.md"), "# shared\n## issue-tracker\n- tracker: none\n");
  const records = new Map<string, string>();
  const handlers = new Map<string, ((event: any, ctx: any) => unknown)[]>();
  let round = 0;
  registerTelemetry({
    on: (name: string, handler: (event: any, ctx: any) => unknown) => handlers.set(name, [...(handlers.get(name) ?? []), handler]),
    sendMessage: () => {},
  } as any, {
    fs: realFs, now: () => `2026-11-06T12:34:5${round++}Z`,
    settings: () => ({ telemetry: resolveTelemetry({}), specDirs: [], planDirs: [], errors: [], versions: {} }),
    git: async (args) => ({ code: 0, stderr: "", stdout: args[0] === "config" ? "Tester\n" : `${root}\n${root}/.git\n${root}/.git\n` }),
    telemetryRepo: () => "team/product",
    syncTelemetryBranch: (_root, incoming) => {
      for (const [path, bytes] of incoming) records.set(path, bytes);
      return { ok: true, committed: true, pushed: true };
    },
  });
  const ctx = { cwd: root, sessionManager: { getBranch: () => [], getSessionId: () => "same-session" } };
  const emit = async (name: string, event: unknown = {}) => {
    for (const handler of handlers.get(name) ?? []) await handler(event, ctx);
  };
  const say = (text: string, input: number, cost: number) => emit("message_end", {
    message: { role: "assistant", content: [{ type: "text", text }], usage: { input, cost } },
  });
  const settle = async (text: string) => {
    await say(`gauntlet: ${text}`, 1, 0.125);
    await emit("agent_settled", { aborted: false });
  };
  await emit("session_start");
  return { emit, say, settle, records };
}

test("plain follow-ups keep provisional usage and split PR and delivery costs at settlement", async () => {
  const { emit, say, records } = await legSession();
  await emit("input", { source: "interactive", text: "/skill:shape-ticket" });
  await say("gauntlet: done settled\n#42: written", 1, 0.1);
  await emit("agent_settled", { aborted: false });
  await emit("before_agent_start", { messageType: "user", prompt: "Review PR 7" });
  await say("I'll load the PR review skill.", 2, 0.25);
  await emit("tool_call", { type: "tool_call", toolCallId: "load-skill", toolName: "read", input: { path: "skills/gatekeep-pr/SKILL.md" } });
  await emit("message_end", { message: {
    role: "assistant", usage: { input: 3, cost: 0.5 },
    content: [{ type: "thinking", thinking: "Review complete" }, { type: "text", text: "gauntlet: done merged\n#7@abc123: merged (#42)" }],
  } });
  await emit("agent_settled", { aborted: false });
  assert.equal(records.size, 2, "the PR seals before any delivery work");
  await emit("before_agent_start", { messageType: "user", prompt: "Check delivery of #42" });
  await say("gauntlet: done delivered\n#42: delivered", 7, 0.125);
  await emit("agent_settled", { aborted: false });
  const rows = [...records.values()].map(bytes => parse(bytes));
  assert.deepEqual(rows.map(row => [row.skill, row.tokens.input, row.cost]), [
    ["shape-ticket", 1, 0.1], ["gatekeep-pr", 5, 0.75], ["check-delivery", 7, 0.125],
  ]);
  assert.deepEqual(rows[1].items, [{ kind: "pr", key: "#7@abc123", ticket: "#42", outcome: "merged" }]);
  assert.deepEqual(rows[2].items, [{ kind: "ticket", key: "#42", outcome: "delivered" }]);
  assert.match([...records.keys()][1], /\/gatekeep-pr\//);
  assert.match([...records.keys()][2], /\/check-delivery\//);
});

for (const [ticket, terminals, closing, item, input, cost, trackerless] of [
  ["ABC-52", ["done final\nABC-52: final", "done already-recorded"], "done merged\n#7@abcd: merged (ABC-52)", { key: "#7@abcd", ticket: "ABC-52", outcome: "merged" }, 7, 0.625],
  ["#17", ["done final=1\n#17: final"], "done merged\n#7@abcd: merged (#17)", { key: "#7@abcd", ticket: "#17", outcome: "merged" }, 6, 0.5],
  ["#17", ["done final\n#17: final"], "done final\n#7@abcd: final", { key: "#7@abcd", outcome: "final" }, 6, 0.5],
  ["team/product#17", ["done final\nteam/product#17: final"], "done final\nhttps://example.test/team/product/pull/7: final", { key: "https://example.test/team/product/pull/7", outcome: "final" }, 6, 0.5],
  ["local item", ["done final\nlocal item: final"], "done final\n#7@abcd: final", { key: "#7@abcd", outcome: "final" }, 6, 0.5, true],
] as const) {
  test(`queued input and nested ${terminals[0].split("\n")[0]} for ${ticket} keep all spend with the open PR`, async () => {
    const { emit, say, settle, records } = await legSession(trackerless);
    await emit("input", { source: "interactive", text: "/skill:gatekeep-pr #7" });
    await say("Assessing the PR", 4, 0.25);
    await emit("input", { source: "interactive", text: `/skill:check-delivery ${ticket}` });
    await emit("before_agent_start", { messageType: "user", prompt: '<skill name="check-delivery" location="skills/check-delivery/SKILL.md">' });
    await emit("tool_call", { toolName: "read", input: { path: "skills/check-delivery/SKILL.md" } });
    for (const terminal of terminals) await settle(terminal);
    assert.equal(records.size, 0);
    await settle(closing);
    assert.equal(records.size, 1);
    const row = parse([...records.values()][0]);
    assert.deepEqual([row.skill, row.tokens.input, row.cost], ["gatekeep-pr", input, cost]);
    assert.deepEqual(row.items, [{ kind: "pr", ...item }]);
  });
}

for (const [text, expected, items, trackerless] of [
  ["done final\nABC-52: final", "check-delivery", [{ kind: "ticket", key: "ABC-52", outcome: "final" }]],
  ["stuck write declined\n#17: declined", "check-delivery", [{ kind: "ticket", key: "#17", outcome: "declined" }]],
  ["done declined=1\n#17: declined", "shape-ticket", [{ kind: "ticket", key: "#17", outcome: "declined" }]],
  ["done final=1\nlocal item: final", "check-delivery", [{ kind: "ticket", key: "local item", outcome: "final" }], true],
  ["done settled\n#17: declined", "gatekeep-pr", []],
  ["done dropped=1\nDraft title: dropped", "gatekeep-pr", []],
  ["done delivered", "gatekeep-pr", []],
] as const) {
  test(`provisional PR follow-up attributes ${text.split("\n")[0]} to ${expected}`, async () => {
    const { emit, settle, records } = await legSession(trackerless);
    await emit("input", { source: "interactive", text: "/skill:gatekeep-pr #7" });
    await settle("done approved\n#7@abcd: approved");
    await emit("before_agent_start", { messageType: "user", prompt: "Continue" });
    await settle(text);
    await emit("before_agent_start", { messageType: "user", prompt: "And the draft?" });
    await settle(trackerless ? "done settled" : "done dropped=1\nDraft title: dropped");
    const [, followUp, draft] = [...records.values()].map(bytes => parse(bytes));
    assert.deepEqual([followUp.skill, followUp.items], [expected, items]);
    assert.equal(draft.skill, expected, "a keyless draft cannot change the last settled skill");
    assert.deepEqual(draft.items, expected === "shape-ticket" ? [{ kind: "ticket", outcome: "dropped" }] : []);
  });
}

for (const [skill, section, lines] of [
  ["shape-ticket", "tickets", ["#42: written", "team/product#42: no-op", "https://example.test/team/product/issues/42: written"]],
  ["gatekeep-pr", "prs", ["#42@abc123: approved", "https://example.test/team/product/pull/42@def456: merged", "#42@fed321: approved"]],
] as const) {
  test(`${skill} repeats append distinct records and digest chronological rounds`, async () => {
    const root = mkdtempSync(join(tmpdir(), "telemetry-rounds-"));
    const records = new Map<string, string>();
    const handlers = new Map<string, ((event: any, ctx: any) => unknown)[]>();
    let round = 0;
    const timestamps = ["2026-11-06T12:34:56.001Z", "2026-11-06T12:34:56.002Z", "2026-11-06T12:34:56.002Z"];
    const deps: Deps = {
      fs: realFs, now: () => timestamps[round],
      settings: () => ({ telemetry: resolveTelemetry({}), specDirs: [], planDirs: [], errors: [], versions: { "pi-gauntlet": "8.2.1" } }),
      git: async (args) => ({ code: 0, stderr: "", stdout: args[0] === "config" ? "Tester\n" : `${root}\n${root}/.git\n${root}/.git\n` }),
      telemetryRepo: () => "team/product",
      syncTelemetryBranch: (_root, incoming) => {
        for (const [path, bytes] of incoming) records.set(path, bytes);
        return { ok: true, committed: true, pushed: true };
      },
    };
    registerTelemetry({
      on: (name: string, handler: (event: any, ctx: any) => unknown) => handlers.set(name, [...(handlers.get(name) ?? []), handler]),
      sendMessage: () => {},
    } as any, deps);
    const ctx = { cwd: root, sessionManager: { getBranch: () => [], getSessionId: () => round < 2 ? "same-session" : "third-session" } };
    const emit = async (name: string, event: unknown = {}) => {
      for (const handler of handlers.get(name) ?? []) await handler(event, ctx);
    };
    await emit("session_start");
    for (round = 0; round < lines.length; round++) {
      if (round === 2) {
        await emit("before_agent_start", { messageType: "user", prompt: "What is the weather?" });
        await emit("message_end", { message: { role: "assistant", content: [{ type: "text", text: "It is sunny." }] } });
        await emit("agent_settled", { aborted: false });
        assert.equal(records.size, 2, "an unrelated follow-up without settlement writes nothing");
        await emit("session_switch");
        await emit("before_agent_start", { messageType: "user", prompt: "Check that again" });
        await emit("message_end", { message: { role: "assistant", content: [{ type: "text", text: `gauntlet: done settled\n${lines[round]}` }] } });
        await emit("agent_settled", { aborted: false });
        assert.equal(records.size, 2, "session navigation clears the remembered skill");
      }
      if (round === 1) {
        await emit("input", { source: "interactive", text: "Check that again" });
        await emit("before_agent_start", { messageType: "user", prompt: "Check that again" });
      } else {
        await emit("input", { source: "interactive", text: `/skill:${skill}` });
      }
      await emit("message_end", { message: { role: "assistant", content: [{ type: "text", text: `gauntlet: done settled\n${lines[round]}` }], usage: { input: round + 1, cost: 0.25 } } });
      await emit("agent_settled", { aborted: false });
      assert.equal(records.size, round + 1, "repeating in one second must not overwrite an earlier leg");
    }
    assert.deepEqual([...records.values()].map(bytes => parse(bytes).tokens.input), [1, 2, 3], "each leg starts with fresh counters");
    const write = (path: string, bytes: string) => {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, bytes);
    };
    // Reverse file order and repeat one leg to exercise chronological sorting and identity deduplication.
    for (const [i, bytes] of [...records.values()].reverse().entries()) write(join(root, `round-${i}.yaml`), bytes);
    const first = parse([...records.values()][0]);
    write(join(root, "z-duplicate.yaml"), stringify(first));
    const other = { ...first, repo: "other/product", session: "other-session", items: [{ ...first.items[0], key: "#42" }] };
    write(join(root, "a-other-repo.yaml"), stringify(other));
    write(join(root, "bad-leg.yaml"), stringify({ skill, ts: timestamps[0] }));
    const cli = new URL("../src/bins/gauntlet-performance.mjs", import.meta.url).pathname;
    const invoke = (args: string[], entrypoint = cli) => {
      const result = spawnSync(process.execPath, [entrypoint, "--dir", root, ...args], { cwd: root, encoding: "utf8" });
      assert.equal(result.status, 0, result.stderr);
      return result.stdout;
    };
    const digest = JSON.parse(invoke(["--all-versions", "--json"]));
    assert.deepEqual(JSON.parse(invoke(["--all-versions", "--json"], new URL("../bin/gauntlet-performance.mjs", import.meta.url).pathname)), digest);
    assert.equal(digest.runs.length, 0, "legs are not brainstorming runs");
    assert.equal(digest[section].length, 2, "repo-local numbers must not merge across repositories");
    const group = digest[section].find((row: any) => row.repo === "team/product");
    assert.equal(group.key, "team/product#42");
    assert.equal(group.rounds.length, 3, "a different head or session is another round of the same ref");
    assert.deepEqual(group.rounds.map((r: any) => [r.session, r.ts, r.items[0].outcome]), [
      ["same-session", timestamps[0], skill === "shape-ticket" ? "written" : "approved"],
      ["same-session", timestamps[1], skill === "shape-ticket" ? "no-op" : "merged"],
      ["third-session", timestamps[2], skill === "shape-ticket" ? "written" : "approved"],
    ]);
    assert.deepEqual(digest.skipped.map((s: any) => s.reason).sort(), ["duplicate leg", "not a leg record"]);
    assert.match(invoke(["--all-versions"]), new RegExp(`${section}\\n[\\s\\S]*team/product#42\\s+3`));
    assert.deepEqual(JSON.parse(invoke(["--since", "8.2.2", "--json"]))[section], []);
  });
}
