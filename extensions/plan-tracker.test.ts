import assert from "node:assert/strict";
import { test, type TestContext } from "node:test";
import { mkdtempSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Component } from "@earendil-works/pi-tui";
import registerPlanTracker, { validateSnapshot } from "./plan-tracker.ts";

type ToolResult = {
  content: { type: string; text: string }[];
  details: { action: string; tasks: { name: string; status: string; label?: string }[]; error?: string };
};

function harness(branch: unknown[] = [], cwd = process.cwd(), hasUI = true) {
  const tools: {
    name: string;
    description: string;
    exposure?: string;
    executionMode?: string;
    parameters: any;
    execute: (...args: any[]) => unknown;
    renderResult: (result: unknown, options: unknown, theme: unknown) => { text?: string };
  }[] = [];
  type Handler = (event: unknown, ctx: unknown) => Promise<{ block: boolean; reason: string } | void>;
  const handlers: { event: string; handler: Handler }[] = [];
  const pi = {
    on(event: string, handler: Handler) {
      handlers.push({ event, handler });
    },
    appendEntry(customType: string, data: unknown) {
      branch.push({ type: "custom", customType, data });
    },
    registerTool(tool: any) {
      tools.push(tool);
    },
  };
  registerPlanTracker(pi as any);
  let component: Component | undefined;
  const notifications: { message: string; level: string }[] = [];
  const theme = { fg: (_c: string, s: string) => s, bold: (s: string) => s };
  const ctx = {
    cwd,
    hasUI,
    ui: {
      notify(message: string, level: string) {
        notifications.push({ message, level });
      },
      setWidget(_id: string, cb?: (tui: unknown, theme: unknown) => Component) {
        assert.ok(hasUI, "headless plans must not call setWidget");
        component = cb?.(undefined, theme);
      },
    },
    sessionManager: { getBranch: () => branch },
  };
  const call = async (params: Record<string, unknown>): Promise<ToolResult> =>
    (await tools[0].execute("id", params, undefined, undefined, ctx)) as ToolResult;
  const fire = async (event: string, fields: Record<string, unknown> = {}) => {
    for (const h of handlers) if (h.event === event) {
      const result = await h.handler({ type: event, ...fields }, ctx);
      if (result) return result;
    }
  };
  return {
    call,
    fire,
    tool: () => tools[0],
    notifications,
    theme,
    component: () => component,
    widget: () => component?.render(1000).map(line => line.trimEnd()).join("\n"),
    parameters: () => tools[0].parameters,
    description: () => tools[0].description,
    executionMode: () => tools[0].executionMode,
  };
}

test("add appends pending tasks and preserves existing statuses", async () => {
  const { call } = harness();
  await call({ action: "init", tasks: ["a", "b", "c"] });
  await call({ action: "update", index: 0, status: "complete" });
  const res = await call({ action: "add", tasks: ["d", "e"] });
  assert.equal(res.details.error, undefined);
  assert.equal(res.details.action, "add");
  assert.deepEqual(
    res.details.tasks.map((t) => [t.name, t.status]),
    [["a", "complete"], ["b", "pending"], ["c", "pending"], ["d", "pending"], ["e", "pending"]],
  );
});

test("clear returns the empty list and reports the number of tasks removed", async () => {
  const { call } = harness();
  await call({ action: "init", tasks: ["a"] });
  const result = await call({ action: "clear" });
  assert.deepEqual(result.details, { action: "clear", tasks: [] });
  assert.equal(result.content[0].text, "Plan cleared (1 tasks removed).");
});

test("add with no active plan creates one", async () => {
  const { call } = harness();
  const res = await call({ action: "add", tasks: ["g1"] });
  assert.equal(res.details.error, undefined);
  assert.deepEqual(res.details.tasks, [{ name: "g1", status: "pending" }]);
});

test("add result carries the FULL merged list (reconstruction invariant)", async () => {
  const { call } = harness();
  await call({ action: "init", tasks: ["a"] });
  await call({ action: "update", index: 0, status: "in_progress" });
  const res = await call({ action: "add", tasks: ["b"] });
  // reconstructState rebuilds wholesale from the latest details.tasks:
  // the add result alone must reproduce the whole plan.
  assert.deepEqual(res.details.tasks, [
    { name: "a", status: "in_progress" },
    { name: "b", status: "pending" },
  ]);
});

test("add with empty/missing tasks errors and preserves state", async () => {
  const { call } = harness();
  await call({ action: "init", tasks: ["a"] });
  const res = await call({ action: "add", tasks: [] });
  assert.equal(res.details.error, "tasks required");
  assert.deepEqual(res.details.tasks, [{ name: "a", status: "pending" }]);
  const res2 = await call({ action: "add" });
  assert.equal(res2.details.error, "tasks required");
});

test("update to failed round-trips and is excluded from complete count", async () => {
  const { call } = harness();
  await call({ action: "init", tasks: ["a", "b", "c"] });
  await call({ action: "update", index: 0, status: "complete" });
  const res = await call({ action: "update", index: 1, status: "failed" });
  assert.equal(res.details.error, undefined);
  assert.deepEqual(
    res.details.tasks.map((t) => [t.name, t.status]),
    [["a", "complete"], ["b", "failed"], ["c", "pending"]],
  );
  assert.match(res.content[0].text, /1\/3 done/);
  assert.match(res.content[0].text, /1 failed/);
});

test("reconstruction preserves failed status from serialized details", async () => {
  const branch = [
    {
      type: "message",
      message: {
        role: "toolResult",
        toolName: "plan_tracker",
        details: {
          action: "update",
          tasks: [
            { name: "a", status: "complete" },
            { name: "b", status: "failed" },
          ],
        },
      },
    },
  ];
  const { call, fire } = harness(branch);
  await fire("session_start");
  const res = await call({ action: "status" });
  assert.deepEqual(
    res.details.tasks.map((t) => [t.name, t.status]),
    [["a", "complete"], ["b", "failed"]],
  );
  assert.match(res.content[0].text, /\u2717 \[1\] b/);
});

const dark = { muted: 94, success: 92, warning: 93, error: 91, dim: 90 };
const light = { muted: 34, success: 32, warning: 33, error: 31, dim: 30 };
const ansi = (code: number, text: string) => `\x1b[${code}m${text}\x1b[39m`;

async function themedWidget() {
  const h = harness();
  let calls = 0;
  const setPalette = (palette: typeof dark) => {
    h.theme.fg = (role, text) => {
      calls++;
      return ansi(palette[role as keyof typeof dark], text);
    };
  };
  setPalette(dark);
  await h.call({ action: "init", tasks: [
    { name: "done", status: "complete" },
    { name: "active", status: "in_progress" },
    { name: "broken", status: "failed" },
    { name: "omitted", status: "skipped" },
    { name: "next", status: "pending" },
  ] });
  const widget = h.component();
  assert.ok(widget);
  return { widget, theme: h.theme, setPalette, calls: () => calls };
}

test("widget follows theme changes after invalidation", async () => {
  const { widget, setPalette } = await themedWidget();
  const check = (p: typeof dark) => {
    const lines = widget.render(80);
    assert.equal(lines.length, 1);
    assert.equal(lines[0].trimEnd(),
      `${ansi(p.muted, "Tasks:")} ${ansi(p.success, "✓")}${ansi(p.warning, "→")}${ansi(p.error, "✗")}` +
      `${ansi(p.dim, "⊘")}${ansi(p.dim, "○")} ${ansi(p.muted, "(2/5)")}  active`);
  };
  check(dark);
  for (const palette of [light, dark]) {
    setPalette(palette);
    widget.invalidate();
    check(palette);
  }
});

test("widget reuses cached lines", async () => {
  const { widget, calls, setPalette } = await themedWidget();
  const check = (expectedCalls: number) => {
    const lines = widget.render(80);
    assert.equal(calls(), expectedCalls);
    assert.strictEqual(widget.render(80), lines);
    assert.equal(calls(), expectedCalls);
  };
  check(7);
  setPalette(light);
  widget.invalidate();
  check(14);
});

test("widget coalesces invalidations", async () => {
  const { widget, calls, setPalette } = await themedWidget();
  for (const [i, palette] of [light, dark].entries()) {
    widget.invalidate();
    setPalette(palette);
    widget.invalidate();
    assert.equal(calls(), i * 7);
    assert.ok(widget.render(80)[0].startsWith(ansi(palette.muted, "Tasks:")));
    assert.equal(calls(), (i + 1) * 7);
  }
});

test("widget rewraps without recoloring", async () => {
  const { widget, calls } = await themedWidget();
  assert.equal(widget.render(80).length, 1);
  const before = calls();
  assert.ok(widget.render(12).length > 1);
  assert.equal(calls(), before);
});

test("widget invalidates unchanged colors", async () => {
  const { widget } = await themedWidget();
  const before = widget.render(80);
  widget.invalidate();
  const after = widget.render(80);
  assert.notStrictEqual(after, before);
  assert.deepEqual(after, before);
});

test("widget retries failed formatting", async () => {
  const { widget, theme, setPalette } = await themedWidget();
  widget.render(80);
  theme.fg = () => { throw new Error("color unavailable"); };
  widget.invalidate();
  assert.throws(() => widget.render(80), /color unavailable/);
  setPalette(light);
  assert.ok(widget.render(80)[0].startsWith(ansi(light.muted, "Tasks:")));
});

test("widget retains its registration snapshot", async () => {
  const h = harness();
  await h.call({ action: "init", tasks: ["original"] });
  const old = h.component()!;
  const before = old.render(80);
  await h.call({ action: "init", tasks: ["replacement"] });
  assert.notStrictEqual(h.component(), old);
  assert.match(h.widget()!, /replacement$/);
  old.invalidate();
  assert.deepEqual(old.render(80), before);
});

test("widget respects empty and headless plans", async () => {
  for (const hasUI of [true, false]) {
    const h = harness([], process.cwd(), hasUI);
    await h.call({ action: "init", tasks: ["first"] });
    assert.equal(Boolean(h.component()), hasUI);
    await h.call({ action: "clear" });
    assert.equal(h.component(), undefined);
  }
});

test("widget renders failed as \u2717, keeps failed out of complete count and current", async () => {
  const { call, widget } = harness();
  await call({ action: "init", tasks: ["a", "b"] });
  await call({ action: "update", index: 0, status: "failed" });
  const w = widget();
  assert.ok(w);
  assert.match(w!, /\u2717/);
  assert.match(w!, /\(0\/2\)/);
  assert.match(w!, /b$/); // current = first pending, never the failed task
});

test("renderResult status path shows \u2717 for failed and excludes it from complete", async () => {
  const { call, tool, theme } = harness();
  await call({ action: "init", tasks: ["a", "b"] });
  await call({ action: "update", index: 0, status: "failed" });
  const res = await call({ action: "status" });
  const rendered = tool().renderResult(res as any, {}, theme as any);
  const text = (rendered as any).text as string;
  assert.match(text, /0\/2 done/);
  assert.match(text, /\u2717/);
});

test("renderResult status header appends failed count when a task has failed", async () => {
  const { call, tool, theme } = harness();
  await call({ action: "init", tasks: ["a", "b", "c"] });
  await call({ action: "update", index: 0, status: "complete" });
  await call({ action: "update", index: 1, status: "failed" });
  const res = await call({ action: "status" });
  const rendered = tool().renderResult(res as any, {}, theme as any);
  const text = (rendered as any).text as string;
  assert.match(text, /1\/3 done, 1 failed/);
});

test("renderResult status header omits failed count when no task has failed", async () => {
  const { call, tool, theme } = harness();
  await call({ action: "init", tasks: ["a", "b"] });
  await call({ action: "update", index: 0, status: "complete" });
  const res = await call({ action: "status" });
  const rendered = tool().renderResult(res as any, {}, theme as any);
  const text = (rendered as any).text as string;
  assert.match(text, /^1\/2 done\n/);
  assert.doesNotMatch(text, /failed/);
});

test("renderResult update case appends failed count when a task has failed", async () => {
  const { call, tool, theme } = harness();
  await call({ action: "init", tasks: ["a", "b", "c"] });
  await call({ action: "update", index: 0, status: "complete" });
  const res = await call({ action: "update", index: 1, status: "failed" });
  const rendered = tool().renderResult(res as any, {}, theme as any);
  const text = (rendered as any).text as string;
  assert.match(text, /^\u2713 Updated \(1\/3 done, 1 failed\)$/);
});

test("renderResult update case omits failed count when no task has failed", async () => {
  const { call, tool, theme } = harness();
  await call({ action: "init", tasks: ["a", "b"] });
  const res = await call({ action: "update", index: 0, status: "complete" });
  const rendered = tool().renderResult(res as any, {}, theme as any);
  const text = (rendered as any).text as string;
  assert.match(text, /^\u2713 Updated \(1\/2 done\)$/);
  assert.doesNotMatch(text, /failed/);
});

const S = (code: string) =>
  [...code].map((c, i) => ({
    name: `t${i}`,
    status: ({ o: "pending", ">": "in_progress", k: "complete", x: "failed", "/": "skipped" } as const)[c as "o" | ">" | "k" | "x" | "/"],
  }));

test("validateSnapshot: pending must trail every non-pending task", () => {
  for (const code of ["kkkoo", "kk>>oo", "kk>kk", "x>o", "ooo", "///", "", "k"]) {
    assert.deepEqual(validateSnapshot(S(code)), [], code);
  }
  assert.deepEqual(validateSnapshot(S("okoo")), [0]);
  assert.deepEqual(validateSnapshot(S("kkk>ookkkk")), [4, 5]);
  assert.deepEqual(validateSnapshot(S("o>")), [0]);
  assert.deepEqual(validateSnapshot(S("ook")), [0, 1]);
});

test("update past a pending index is rejected with every offender, fixes, and the current snapshot", async () => {
  const { call } = harness();
  await call({ action: "init", tasks: ["gather", "resolve evidence", "claim-check", "provision worktree", "review", "verify claims"] });
  for (const i of [0, 1, 2]) await call({ action: "update", index: i, status: "complete" });
  const res = await call({ action: "update", index: 5, status: "complete" });
  assert.equal(res.details.error, "pending-suffix violation: 3,4");
  assert.deepEqual(
    res.details.tasks.map((t) => t.status),
    ["complete", "complete", "complete", "pending", "pending", "pending"],
  );
  const text = res.content[0].text;
  assert.equal(
    text,
    [
      'Error: cannot set task 5 "verify claims" to complete: pending tasks precede it: 3 "provision worktree", 4 "review".',
      "Rule: pending tasks must trail every started or finished task.",
      "Fix first, then retry: update each listed task to in_progress (working on it now), complete, failed, or skipped (not applicable in this run); or, if the list order itself is wrong, re-init with {name, status}[] keeping every task and its true status so the untouched ones trail.",
      "Never clear, drop tasks, or record a status the work has not actually reached.",
      "Current: 0 gather=complete, 1 resolve evidence=complete, 2 claim-check=complete, 3 provision worktree=pending, 4 review=pending, 5 verify claims=pending",
    ].join("\n"),
  );
  const after = await call({ action: "status" });
  assert.deepEqual(after.details.tasks.map((t) => t.status), ["complete", "complete", "complete", "pending", "pending", "pending"]);
});

test("update -> pending is rejected in execute and names reopen and re-init", async () => {
  const { call } = harness();
  await call({ action: "init", tasks: ["a", "b", "claim-check"] });
  for (const i of [0, 1, 2]) await call({ action: "update", index: i, status: "complete" });
  const res = await call({ action: "update", index: 2, status: "pending" });
  assert.equal(res.details.error, "update cannot set pending");
  assert.deepEqual(res.details.tasks.map((t) => t.status), ["complete", "complete", "complete"]);
  assert.equal(
    res.content[0].text,
    [
      'Error: cannot set task 2 "claim-check" to pending: update never sets pending; a task is pending only from init/add.',
      "To redo it, update it to in_progress. To recreate the whole list, re-init with {name, status}[].",
      "Current: 0 a=complete, 1 b=complete, 2 claim-check=complete",
    ].join("\n"),
  );
});

test("update at index 0 / first pending index, direct jumps, and reopens are accepted", async () => {
  const { call } = harness();
  await call({ action: "init", tasks: ["a", "b", "c", "d"] });
  assert.equal((await call({ action: "update", index: 0, status: "complete" })).details.error, undefined);
  assert.equal((await call({ action: "update", index: 1, status: "failed" })).details.error, undefined);
  assert.equal((await call({ action: "update", index: 2, status: "skipped" })).details.error, undefined);
  assert.equal((await call({ action: "update", index: 0, status: "in_progress" })).details.error, undefined);
  assert.equal((await call({ action: "update", index: 1, status: "in_progress" })).details.error, undefined);
  const res = await call({ action: "status" });
  assert.deepEqual(res.details.tasks.map((t) => t.status), ["in_progress", "in_progress", "skipped", "pending"]);
});

test("wave fan-out: in_progress in increasing order succeeds, out of order is rejected naming earlier pending indices", async () => {
  const ok = harness();
  await ok.call({ action: "init", tasks: ["a", "b", "c"] });
  for (const i of [0, 1, 2]) assert.equal((await ok.call({ action: "update", index: i, status: "in_progress" })).details.error, undefined);
  const bad = harness();
  await bad.call({ action: "init", tasks: ["a", "b", "c"] });
  const res = await bad.call({ action: "update", index: 2, status: "in_progress" });
  assert.equal(res.details.error, "pending-suffix violation: 0,1");
  assert.match(res.content[0].text, /pending tasks precede it: 0 "a", 1 "b"\./);
});

test("init: strings, objects, and mixed forms normalize; ordering violation rejects the whole list", async () => {
  const { call } = harness();
  const strings = await call({ action: "init", tasks: ["a", "b"] });
  assert.deepEqual(strings.details.tasks, [{ name: "a", status: "pending" }, { name: "b", status: "pending" }]);
  const objects = await call({ action: "init", tasks: [{ name: "a", status: "complete" }, { name: "b", status: "skipped" }, "c"] });
  assert.equal(objects.details.error, undefined);
  assert.deepEqual(objects.details.tasks, [
    { name: "a", status: "complete" },
    { name: "b", status: "skipped" },
    { name: "c", status: "pending" },
  ]);
  const bad = await call({ action: "init", tasks: [{ name: "a", status: "complete" }, "b", { name: "c", status: "complete" }] });
  assert.equal(bad.details.error, "pending-suffix violation: 1");
  assert.equal(
    bad.content[0].text,
    [
      'Error: cannot init: pending tasks precede started or finished ones: 1 "b".',
      "Rule: pending tasks must trail every started or finished task.",
      "Reorder the list or restate those statuses truthfully, then retry.",
      "Proposed: 0 a=complete, 1 b=pending, 2 c=complete",
    ].join("\n"),
  );
  assert.doesNotMatch(bad.content[0].text, /Current:/);
  assert.deepEqual(bad.details.tasks.map((t) => t.status), ["complete", "skipped", "pending"]);
});

test("init ordering violation with no prior plan leaves no plan", async () => {
  const { call, widget } = harness();
  const bad = await call({ action: "init", tasks: ["a", { name: "b", status: "complete" }] });
  assert.equal(bad.details.error, "pending-suffix violation: 0");
  assert.deepEqual(bad.details.tasks, []);
  assert.equal(widget(), undefined);
});

test("skipped round-trips, replays, renders \u2298, counts as done, and is never current", async () => {
  const { call, widget, tool, theme } = harness();
  await call({ action: "init", tasks: ["a", "b", "c"] });
  await call({ action: "update", index: 0, status: "complete" });
  const res = await call({ action: "update", index: 1, status: "skipped" });
  assert.equal(res.details.error, undefined);
  assert.match(res.content[0].text, /Plan: 2\/3 done \(1 pending, 1 skipped\)/);
  assert.match(res.content[0].text, /\u2298 \[1\] b/);
  const w = widget()!;
  assert.match(w, /\u2298/);
  assert.match(w, /\(2\/3\)/);
  assert.match(w, /c$/);
  const rendered = (tool().renderResult(res as any, {}, theme as any) as any).text as string;
  assert.match(rendered, /^\u2713 Updated \(2\/3 done, 1 skipped\)$/);
  const status = await call({ action: "status" });
  const statusText = (tool().renderResult(status as any, {}, theme as any) as any).text as string;
  assert.match(statusText, /^2\/3 done, 1 skipped\n/);

  const replay = harness([{ type: "message", message: { role: "toolResult", toolName: "plan_tracker", details: res.details } }]);
  await replay.fire("session_start");
  const after = await replay.call({ action: "status" });
  assert.deepEqual(after.details.tasks.map((t) => t.status), ["complete", "skipped", "pending"]);
});

test("all tasks skipped renders (M/M)", async () => {
  const { call, widget } = harness();
  await call({ action: "init", tasks: ["a", "b"] });
  await call({ action: "update", index: 0, status: "skipped" });
  await call({ action: "update", index: 1, status: "skipped" });
  assert.match(widget()!, /\(2\/2\)/);
});

test("legacy-invalid snapshot: first update is rejected listing legacy offenders; truthful object-form re-init repairs it", async () => {
  const branch = [
    {
      type: "message",
      message: {
        role: "toolResult",
        toolName: "plan_tracker",
        details: {
          action: "update",
          tasks: [
            { name: "a", status: "pending" },
            { name: "b", status: "pending" },
            { name: "c", status: "complete" },
          ],
        },
      },
    },
  ];
  const { call, fire } = harness(branch);
  await fire("session_start");
  const rejected = await call({ action: "update", index: 0, status: "complete" });
  assert.equal(rejected.details.error, "pending-suffix violation: 1");
  assert.deepEqual(rejected.details.tasks.map((t) => t.status), ["pending", "pending", "complete"]);
  const repaired = await call({
    action: "init",
    tasks: [{ name: "a", status: "complete" }, { name: "b", status: "skipped" }, { name: "c", status: "complete" }],
  });
  assert.equal(repaired.details.error, undefined);
  assert.deepEqual(repaired.details.tasks.map((t) => t.status), ["complete", "skipped", "complete"]);
});

const descriptions = [
  "Keep cut requirements visible", "Reject malformed allowance replies", "Verify loop behavior and recovery",
  "Report failed checks", "Preserve completed work", "Start the next criterion",
];
const spec = (criteria = descriptions) => `# Spec\n\n## Acceptance criteria\n${criteria.map(text => `- [ ] ${text}`).join("\n")}\n`;
function ledgerFixture(prefix: string) {
  const dir = mkdtempSync(join(tmpdir(), prefix));
  execFileSync("git", ["init", "-q", dir]);
  writeFileSync(join(dir, "spec.md"), spec(descriptions.map(text => `${text}\n  in-scope`)));
  return dir;
}
const ledger = (rows: string[], tail = "", pending = "") => [
  "# Ledger - loop engine", "**Spec:** `spec.md`", pending,
  "| row | status | attempts | evidence |", "|---|---|---|---|",
  ...rows.map(row => `| ${row} |`), "", "## Decisions", tail,
].join("\n");

function mainSession(t: TestContext) {
  const depth = process.env.PI_SUBAGENT_DEPTH;
  process.env.PI_SUBAGENT_DEPTH = "0";
  t.after(() => {
    if (depth === undefined) delete process.env.PI_SUBAGENT_DEPTH;
    else process.env.PI_SUBAGENT_DEPTH = depth;
  });
}

test("a lone worker dispatch shows the bound ledger row in progress before the worker runs", async (t) => {
  mainSession(t);
  const dir = ledgerFixture("plan-dispatch-");
  const path = join(dir, "ledger.md");
  const rows = ["1 | open | 0 |"];
  writeFileSync(path, ledger(rows, "", "returned: none"));
  const branch: unknown[] = [{ type: "message", message: { role: "toolResult", toolName: "plan_check", details: { status: "pass", planPath: path } } }];
  const h = harness(branch, dir);
  const seed = await h.call({ action: "refresh", path });
  assert.equal(seed.details.tasks[0].status, "pending");
  branch.push({ type: "message", message: { role: "toolResult", toolName: "plan_tracker", details: seed.details } });

  writeFileSync(path, ledger(rows, "", "pending: 1 | home | abc1234\nreturned: none"));
  const input = { agent: "loop-implementer", task: "target: 1" };
  const dispatch = { type: "toolCall", id: "dispatch", name: "subagent", arguments: input };
  await h.fire("message_end", { message: { role: "assistant", content: [dispatch, { type: "toolCall", id: "write", name: "bash", arguments: {} }] } });
  const before = branch.length;
  assert.match((await h.fire("tool_call", { toolCallId: "dispatch", toolName: "subagent", input }))?.reason ?? "", /ledger write.*alone/);
  assert.equal(branch.length, before);
  await h.fire("message_end", { message: { role: "assistant", content: [dispatch] } });
  await h.fire("tool_call", { toolCallId: "dispatch", toolName: "subagent", input });
  const expected = [{ name: "row 1", status: "in_progress", label: descriptions[0] }];
  assert.deepEqual(branch.slice(before), [{
    type: "custom", customType: "plan-tracker-snapshot", data: { tasks: expected },
  }]);
  assert.match(h.widget()!, /\u2192/);
  assert.deepEqual((await h.call({ action: "status" })).details.tasks, expected);

  writeFileSync(path, ledger(rows, "", "pending: seed | home | abc1234\nreturned: none"));
  const seedDispatch = () => h.fire("tool_call", { toolName: "subagent", input: {} });
  await seedDispatch();
  const afterSeed = branch.length;
  await seedDispatch();
  assert.equal(branch.length, afterSeed);
});

test("loop redraw rejects oversized UTF-8 lists without limiting explicit calls", async (t) => {
  mainSession(t);
  const dir = ledgerFixture("plan-overflow-");
  const path = join(dir, "ledger.md");
  const branch: unknown[] = [{ type: "message", message: { role: "toolResult", toolName: "plan_check", details: { status: "pass", planPath: path } } }];
  const h = harness(branch, dir);
  const name = "\u00e9".repeat(16_384);
  const carried = { name, status: "pending" };
  assert.deepEqual((await h.call({ action: "init", tasks: [name] })).details.tasks, [carried]);
  const widget = h.widget();
  const dispatch = () => h.fire("tool_call", { toolName: "subagent", input: {} });

  for (const [index, [row, status]] of [["open", "pending"], ["cut", "skipped"]].entries()) {
    writeFileSync(path, ledger([`1 | ${row} | 0 |`], "", "pending: seed | home | abc1234\nreturned: none"));
    const projected = [{ name: "row 1", status, label: descriptions[0] }, carried];
    assert.equal(await dispatch(), undefined);
    assert.equal(await dispatch(), undefined);
    assert.equal(branch.length, 1);
    assert.equal(h.widget(), widget);
    assert.deepEqual((await h.call({ action: "status" })).details.tasks, [carried]);
    assert.equal(h.notifications.length, index + 1);
    const notice = h.notifications[index];
    assert.equal(notice.level, "warning");
    assert.match(notice.message, new RegExp(String(Buffer.byteLength(JSON.stringify({ tasks: projected })))));
    assert.match(notice.message, /32768/);
  }
  assert.deepEqual((await h.call({ action: "refresh", path })).details.tasks, [
    { name: "row 1", status: "skipped", label: descriptions[0] }, carried,
  ]);
  assert.equal(h.notifications.length, 2);
});

function wavesFixture(t: TestContext, plan = "## Wave 1 - Setup\n### Task 40: First\n### Task 4: Added\n### Task 5: Third\n## Wave 2\n### Task 9: Later\n") {
  mainSession(t);
  const dir = mkdtempSync(join(tmpdir(), "plan-waves-"));
  writeFileSync(join(dir, "plan.md"), plan);
  return dir;
}

const waveItem = (field: string, plan = "plan.md") => ({ agent: "implementer", task: `planPath: ${plan}; ${field}; Spec: spec.md` });
const waveDispatch = (h: ReturnType<typeof harness>, input: unknown) => h.fire("tool_call", { toolName: "subagent", input });

test("waves dispatch starts exact plan tasks across supported carriers", async (t) => {
  const dir = wavesFixture(t);
  const first = waveItem("anchor: ### Task 40:");
  const added = waveItem('anchor: "### Task 4:"');
  for (const [name, input] of [
    ["single item with anchor array", waveItem('anchors: ["### Task 40:", "### Task 4:"]')],
    ["task batch", { tasks: [first, added] }],
    ["chain", { chain: [first, { parallel: [added] }] }],
  ] as const) await t.test(name, async () => {
    const stamp = { type: "message", message: { role: "toolResult", toolName: "plan_check", details: { status: "pass", planPath: "plan.md" } } };
    const branch: unknown[] = [stamp];
    const h = harness(branch, dir);
    await h.call({ action: "init", tasks: ["W1: First", "W1: Added", "W2: Later"] });
    assert.equal(await waveDispatch(h, input), undefined);
    const expected = [
      { name: "W1: First", status: "in_progress" }, { name: "W1: Added", status: "in_progress" },
      { name: "W2: Later", status: "pending" },
    ];
    assert.deepEqual(branch, [stamp, { type: "custom", customType: "plan-tracker-snapshot", data: { tasks: expected } }]);
    assert.deepEqual((await h.call({ action: "status" })).details.tasks, expected);
  });
});

test("waves dispatch resolves a zero-padded wave and preserves the manifest title", async (t) => {
  const dir = wavesFixture(t, "## Wave 01 - Foundation\n### Task 1: Build  \n");
  const h = harness([], dir);
  await h.call({ action: "init", tasks: ["W1: Build  "] });
  assert.equal(await waveDispatch(h, waveItem("anchor: ### Task 1:")), undefined);
  assert.deepEqual((await h.call({ action: "status" })).details.tasks, [{ name: "W1: Build  ", status: "in_progress" }]);
});

test("waves dispatch rejects an aggregate overflow without starting the task", async (t) => {
  const branch: unknown[] = [];
  const h = harness(branch, wavesFixture(t));
  const { details: { tasks } } = await h.call({ action: "init", tasks: ["W1: First", "a".repeat(16_384), "b".repeat(16_384)] });
  const widget = h.widget();
  const dispatch = () => waveDispatch(h, waveItem("anchor: ### Task 40:"));
  assert.equal(await dispatch(), undefined);
  assert.equal(await dispatch(), undefined);
  assert.equal(branch.length, 0);
  assert.equal(h.widget(), widget);
  assert.deepEqual((await h.call({ action: "status" })).details.tasks, tasks);
  const next = [{ ...tasks[0], status: "in_progress" }, ...tasks.slice(1)];
  assert.equal(h.notifications.length, 1);
  assert.equal(h.notifications[0].level, "warning");
  assert.match(h.notifications[0].message, new RegExp(String(Buffer.byteLength(JSON.stringify({ tasks: next })))));
  assert.match(h.notifications[0].message, /32768/);
});

test("waves dispatch resolves a task appended by an amendment by name", async (t) => {
  const branch: unknown[] = [];
  const h = harness(branch, wavesFixture(t));
  const original = [{ name: "W1: First", status: "complete" }, { name: "W2: Later", status: "complete" }];
  await h.call({ action: "init", tasks: original });
  await h.call({ action: "add", tasks: ["W1: Added"] });
  assert.equal(await waveDispatch(h, waveItem('anchor: "### Task 4:"')), undefined);
  assert.deepEqual((await h.call({ action: "status" })).details.tasks, [...original, { name: "W1: Added", status: "in_progress" }]);
  assert.equal(branch.length, 1);
});

test("waves dispatch refuses atomically in resolution, wave, then list order", async (t) => {
  const dir = wavesFixture(t);
  const later = waveItem("anchor: ### Task 9:");
  const first = waveItem("anchor: ### Task 40:");
  const added = waveItem("anchor: ### Task 4:");
  const restored = [{ name: "W1: First", status: "in_progress" }, { name: "W2: Later", status: "in_progress" }];
  const restoredOutOfOrder = [
    { name: "W1: First", status: "pending" }, { name: "W1: Added", status: "pending" },
    { name: "W1: Third", status: "in_progress" },
  ];
  for (const [name, tasks, input, reason, fix] of [
    ["missing entry before wave check", ["W1: First", "W2: Later"], { tasks: [later, added] }, /### Task 4: expected "W1: Added", found 0/, /add.*re-init/s],
    ["ambiguous entry without partial start", ["W1: First", "W1: Added", "W1: Added"], { tasks: [first, added] }, /### Task 4: expected "W1: Added", found 2/, /add.*re-init/s],
    ["missing exact heading", ["W1: First"], waveItem("anchor: ### Task 0:"), /### Task 0:.*found 0/, /re-init/],
    ["unreadable plan", ["W1: First"], waveItem("anchor: ### Task 40:", "missing.md"), /### Task 40:.*found 0/, /re-init/],
    ["earlier pending wave before list order", ["W1: First", "W2: Later"], later, /0: W1: First \(pending\)/, /plan_tracker\(\{ action: "update", index, status \}\)/],
    ["earlier wave still running after restore", restored, later, /0: W1: First \(in_progress\)/, /plan_tracker\(\{ action: "update", index, status \}\)/],
    ["split wave list order", ["W1: First", "W1: Added"], added, /0: W1: First \(pending\)/, /update each listed task.*re-init/s],
    ["pending gap before an already-started task after restore", restoredOutOfOrder, first, /^Start order: 1: W1: Added \(pending\)\.\nRule: pending tasks must trail every started or finished task\./, /update each listed task.*re-init/s],
  ] as const) await t.test(name, async () => {
    const branch: unknown[] = tasks === restored || tasks === restoredOutOfOrder
      ? [{ type: "custom", customType: "plan-tracker-snapshot", data: { tasks } }]
      : [];
    const h = harness(branch, dir);
    if (branch.length) await h.fire("session_start");
    else await h.call({ action: "init", tasks });
    const initial = await h.call({ action: "status" });
    const entries = branch.slice();
    const blocked = await waveDispatch(h, input);
    assert.equal(blocked?.block, true);
    assert.match(blocked?.reason ?? "", reason);
    assert.match(blocked?.reason ?? "", fix);
    assert.deepEqual(branch, entries);
    assert.deepEqual((await h.call({ action: "status" })).details.tasks, initial.details.tasks);
  });
});

test("waves dispatch leaves repairs, reviewers, unanchored tasks, other lists and worker sessions alone", async (t) => {
  const dir = wavesFixture(t);
  const first = waveItem("anchor: ### Task 40:");
  const later = waveItem("anchor: ### Task 9:");
  const started = [{ name: "W1: First", status: "in_progress" }, "W2: Later"];
  for (const [name, tasks, input, depth] of [
    ["same-wave repair", started, first, "0"],
    ["reviewer", started, { ...later, agent: "wave-reviewer" }, "0"],
    ["unanchored", started, waveItem("Repair the task"), "0"],
    ["no plan path", started, { ...later, task: "anchor: ### Task 9:" }, "0"],
    ["not a waves list", ["G1: First"], later, "0"],
    ["worker session", ["W1: First", "W2: Later"], later, "1"],
  ] as const) await t.test(name, async () => {
    process.env.PI_SUBAGENT_DEPTH = depth;
    const branch: unknown[] = [];
    const h = harness(branch, dir);
    const initial = await h.call({ action: "init", tasks });
    assert.equal(await waveDispatch(h, input), undefined);
    assert.deepEqual(branch, []);
    assert.deepEqual((await h.call({ action: "status" })).details.tasks, initial.details.tasks);
  });
});

const assistantText = (text: string) => ({
  type: "message", message: { role: "assistant", content: [{ type: "text", text }], stopReason: "stop" },
});
const workerResult = { type: "message", message: { role: "toolResult", toolName: "subagent", isError: false, details: { results: [] } } };
const storedPlan = (tasks: ToolResult["details"]["tasks"]) => ({ type: "custom", customType: "plan-tracker-snapshot", data: { tasks } });

async function dispatchLoopWorker(h: ReturnType<typeof harness>, branch: unknown[], target: string, id: string) {
  const input = { agent: "loop-implementer", task: `target: ${target}` };
  const message = { role: "assistant", content: [{ type: "toolCall", id, name: "subagent", arguments: input }] };
  branch.push({ type: "message", message });
  await h.fire("message_end", { message });
  const before = branch.length;
  assert.equal(await h.fire("tool_call", { toolCallId: id, toolName: "subagent", input }), undefined);
  return branch.slice(before);
}

test("dispatch records the judged return before starting an immediate retry", async (t) => {
  mainSession(t);
  const dir = ledgerFixture("plan-retry-");
  const path = join(dir, "ledger.md");
  const first = "1 | home | abc1234";
  const next = "1 | home | def5678";
  const failedReturn = ["1 | failed | 1 | check failed", "2 | done | 0 | check passed"];
  const returnDecisions = "row 1 failed | check failed | retry\nrow 2 done | check passed | none";
  const firstRow = { name: "row 1", label: descriptions[0] };
  const otherRow = { name: "row 2", label: descriptions[1] };
  for (const [name, rows, decisions, otherStatus] of [
    ["admitted failure", failedReturn, returnDecisions, "complete"],
    ["numbered repair", ["1 | failed | 1 | iteration 1: duplicate decision", "2 | open | 0 |"], "repair row 1 | duplicate decision | iteration 1", "pending"],
  ] as const) await t.test(name, async () => {
    const branch: unknown[] = [{ type: "message", message: { role: "toolResult", toolName: "plan_check", details: { status: "pass", planPath: "ledger.md" } } }];
    const h = harness(branch, dir);
    writeFileSync(path, ledger(["1 | open | 0 |", "2 | open | 0 |"], "", `pending: ${first}\nreturned: none`));
    assert.deepEqual(await dispatchLoopWorker(h, branch, "1", "dispatch"), [
      storedPlan([{ ...firstRow, status: "pending" }, { ...otherRow, status: "pending" }]),
      storedPlan([{ ...firstRow, status: "in_progress" }, { ...otherRow, status: "pending" }]),
    ]);
    branch.push(workerResult);
    writeFileSync(path, ledger([...rows], decisions, `returned: ${first}`) + `\npending: ${next}`);
    const other = { ...otherRow, status: otherStatus };
    assert.deepEqual(await dispatchLoopWorker(h, branch, "1", "redispatch"), [
      storedPlan([{ ...firstRow, status: "failed" }, other]),
      storedPlan([{ ...firstRow, status: "in_progress" }, other]),
    ]);
  });
});

test("only a marked parent repair can publish statuses after a worker duplicates a decision", async (t) => {
  mainSession(t);
  const dir = ledgerFixture("plan-repair-");
  const path = join(dir, "ledger.md");
  const tuple = "1 | home | abc1234";
  for (const [name, previous] of [
    ["duplicate retry", "row 1 retry | new input | allowed attempts 2"],
    ["duplicate repair", "repair row 1 | rejected return | iteration 1"],
  ]) await t.test(name, async () => {
    const branch: unknown[] = [{ type: "message", message: { role: "toolResult", toolName: "plan_check", details: { status: "pass", planPath: path } } }];
    const h = harness(branch, dir);
    const first = { name: "row 1", status: "failed", label: descriptions[0] };
    const other = { name: "row 2", status: "pending", label: descriptions[1] };
    const dispatched = [{ ...first, status: "in_progress" }, other];
    writeFileSync(path, ledger(["1 | failed | 1 | old miss", "2 | open | 0 |"], previous, `pending: ${tuple}`));
    assert.deepEqual(await dispatchLoopWorker(h, branch, "1", "dispatch"), [storedPlan([first, other]), storedPlan(dispatched)]);
    writeFileSync(path, ledger(["1 | done | 2 | check passed", "2 | done | 0 | check passed"], `${previous}\n${previous}`, `returned: ${tuple}`));
    branch.push(workerResult);
    const read = { role: "assistant", content: [{ type: "toolCall", id: "read-ledger", name: "read", arguments: { path } }] };
    branch.push({ type: "message", message: read });
    await h.fire("message_end", { message: read });
    await h.fire("tool_call", { toolCallId: "read-ledger", toolName: "read", input: { path } });
    branch.push(
      { type: "message", message: { role: "toolResult", toolName: "read", content: [{ type: "text", text: readFileSync(path, "utf8") }] } },
      assistantText("I have the worker's result."),
    );
    const before = branch.length;
    await h.fire("agent_settled", { aborted: false });
    assert.deepEqual(branch.slice(before), [], "unmarked stop stored an unjudged list");
    const reloaded = harness(branch, dir);
    await reloaded.fire("session_start");
    assert.deepEqual(branch.slice(before), [], "reload stored an unjudged list");
    if (name === "duplicate retry") assert.deepEqual((await reloaded.call({ action: "status" })).details.tasks, dispatched);

    writeFileSync(path, ledger(["1 | failed | 2 | repair", "2 | open | 0 |"], `${previous}\nrepair row 1 | rejected return | iteration 2`, `returned: ${tuple}`));
    branch.push(assistantText("gauntlet: question\nRetry the repaired row?"));
    await reloaded.fire("agent_settled", { aborted: false });
    assert.deepEqual(branch.slice(before + 1), [storedPlan([first, other])]);
  });
});

test("a marked stop after a rejected seed stores no row changes", async (t) => {
  mainSession(t);
  const dir = ledgerFixture("plan-seed-repair-");
  const path = join(dir, "ledger.md");
  const rows = ["1 | open | 0 |"];
  const tuple = "seed | home | abc1234";
  const branch: unknown[] = [{ type: "message", message: { role: "toolResult", toolName: "plan_check", details: { status: "pass", planPath: path } } }];
  const h = harness(branch, dir);
  writeFileSync(path, ledger(rows, "", `pending: ${tuple}\nreturned: none`));
  const initial = storedPlan([{ name: "row 1", status: "pending", label: descriptions[0] }]);
  assert.deepEqual(await dispatchLoopWorker(h, branch, "seed", "seed-dispatch"), [initial]);

  const returned = `returned: ${tuple}`;
  writeFileSync(path, ledger(["1 | done | 0 | baseline"], "", returned));
  branch.push(workerResult);
  writeFileSync(path, ledger(rows, "repair seed | seed miss: missing decision | iteration 1", returned));
  branch.push(assistantText("gauntlet: question\nRetry the seed?"));
  const before = branch.length;
  await h.fire("agent_settled", { aborted: false });
  assert.deepEqual(branch.slice(before), []);
});

test("a human stop redraws on parent evidence, not on an older blocked dispatch", async (t) => {
  mainSession(t);
  const dir = ledgerFixture("plan-stop-");
  const path = join(dir, "ledger.md");
  const blocked = { type: "message", message: { role: "toolResult", toolName: "subagent", isError: true, details: {} } };
  const row = { name: "row 1", label: descriptions[0] };
  const completed = [{ ...row, status: "complete" }];
  const returned = "returned: 1 | home | abc1234";
  const failedLedger = ledger(["1 | failed | 1 | check failed"], "row 1 failed | worker result | retry", returned);
  for (const [name, results, text, status] of [
    ["question after admitted failed return", [workerResult], "gauntlet: question\nRetry?", "failed"],
    ["gate after admitted failed return", [workerResult], "gauntlet: gate=verify/step-6 recommended=1\r\nChoose.", "failed"],
    ["marker mentioned after the first line", [workerResult], "Check failed.\ngauntlet: question", undefined],
    ["blocked dispatch publishes a reopened row", [blocked], "Dispatch blocked.", "pending"],
    ["older blocked dispatch", [blocked, workerResult], "Check failed.", undefined],
  ] as const) await t.test(name, async () => {
    const branch: unknown[] = [{ type: "message", message: { role: "toolResult", toolName: "plan_check", details: { status: "pass", planPath: path } } }];
    if (status === "pending") {
      branch.push(storedPlan(completed));
      writeFileSync(path, ledger(["1 | open | 1 | reopened by amendment"], "amended | 1 item(s) | Re-bound row", returned));
    } else {
      writeFileSync(path, failedLedger);
    }
    branch.push(...results, assistantText(text));
    const before = branch.length;
    const h = harness(branch, dir);
    if (status === "pending") {
      await h.fire("session_start");
      assert.deepEqual((await h.call({ action: "status" })).details.tasks, completed);
      assert.equal(branch.length, before);
    }
    await h.fire("agent_settled", { aborted: true });
    assert.equal(branch.length, before);
    await h.fire("agent_settled", { aborted: false });
    const expected = status ? [{ ...row, status }] : [];
    assert.deepEqual(branch.slice(before), status ? [storedPlan(expected)] : []);
    assert.deepEqual((await h.call({ action: "status" })).details.tasks, expected);
  });
});

test("branch activation reconciles a stale list only at a marked stop without a newer worker result", async (t) => {
  mainSession(t);
  const dir = ledgerFixture("plan-activate-");
  const path = join(dir, "ledger.md");
  writeFileSync(path, ledger(["1 | failed | 1 |"], "repair row 1 | rejected return | iteration 1", "returned: 1 | home | abc1234"));
  const gate = { name: "G1: check", status: "in_progress" };
  for (const event of ["session_start", "session_switch", "session_fork", "session_tree"]) {
    const branch: any[] = [
      { type: "message", message: { role: "toolResult", toolName: "plan_check", details: { status: "pass", planPath: path } } },
      { type: "custom", customType: "plan-tracker-snapshot", data: { tasks: [{ name: "row 1", status: "in_progress" }, gate] } },
      assistantText("gauntlet: question\nRetry?"),
    ];
    const returnedBranch = [...branch, workerResult];
    const reloaded = harness(returnedBranch, dir);
    await reloaded.fire(event);
    assert.equal(returnedBranch.length, 4, `${event}: stored a list after a newer worker result`);
    assert.deepEqual((await reloaded.call({ action: "status" })).details.tasks, branch[1].data.tasks, event);

    const h = harness(branch, dir);
    await h.fire(event);
    assert.deepEqual(branch.at(-1).data.tasks, [{ name: "row 1", status: "failed", label: descriptions[0] }, gate], event);
    await h.fire(event);
    assert.equal(branch.length, 4, event);
    branch.length = 0;
    await h.fire(event);
    assert.equal(branch.length, 0, event);
    assert.equal(h.widget(), undefined, event);
  }
});

test("taking over a bound list leaves a later gatekeep dispatch unbound", async (t) => {
  mainSession(t);
  const dir = ledgerFixture("plan-takeover-");
  const path = join(dir, "ledger.md");
  const gatekeepPath = join(dir, "gatekeep.md");
  writeFileSync(path, ledger(["1 | open | 0 |"]));
  writeFileSync(gatekeepPath, ledger(["2 | open | 0 |"], "", "pending: 2 | gatekeep | abc1234"));
  for (const action of ["init", "clear"] as const) await t.test(action, async () => {
    const branch: unknown[] = [{ type: "message", message: { role: "toolResult", toolName: "plan_check", details: { status: "pass", planPath: path } } }];
    const h = harness(branch, dir);
    const seed = await h.call({ action: "refresh", path });
    assert.deepEqual(seed.details.tasks, [{ name: "row 1", status: "pending", label: descriptions[0] }]);
    branch.push({ type: "message", message: { role: "toolResult", toolName: "plan_tracker", details: seed.details } });
    const takeover = await h.call(action === "init" ? { action, tasks: ["gather"] } : { action });
    assert.equal(takeover.details.error, undefined);
    branch.push({ type: "message", message: { role: "toolResult", toolName: "plan_tracker", details: takeover.details } });

    const input = { agent: "loop-implementer", context: "fresh", async: false, cwd: dir, task: `ledger: ${gatekeepPath}\ntarget: 2` };
    const message = { role: "assistant", content: [{ type: "toolCall", id: "dispatch", name: "subagent", arguments: input }] };
    branch.push({ type: "message", message });
    await h.fire("message_end", { message });
    const before = branch.length;
    assert.equal(await h.fire("tool_call", { toolCallId: "dispatch", toolName: "subagent", input }), undefined);
    assert.deepEqual(branch.slice(before), []);
    assert.deepEqual((await h.call({ action: "status" })).details.tasks, action === "init" ? [{ name: "gather", status: "pending" }] : []);
    assert.deepEqual(h.notifications, []);
  });
});

test("a marked restore stop merges ledger rows after init precedes plan_check", async (t) => {
  mainSession(t);
  const dir = ledgerFixture("plan-restore-mixed-");
  const path = join(dir, "ledger.md");
  writeFileSync(path, ledger(["1 | open | 0 |"]));
  const branch: unknown[] = [];
  const h = harness(branch, dir);
  const gate = { name: "G1: check", status: "in_progress" };
  const init = await h.call({ action: "init", tasks: [gate] });
  assert.equal(init.details.error, undefined);
  branch.push(
    { type: "message", message: { role: "toolResult", toolName: "plan_tracker", details: init.details } },
    { type: "message", message: { role: "toolResult", toolName: "plan_check", details: { status: "pass", planPath: path } } },
    assistantText("gauntlet: question\nContinue from the restored plan?"),
  );
  const before = branch.length;
  await h.fire("agent_settled", { aborted: false });
  const tasks = [gate, { name: "row 1", status: "pending", label: descriptions[0] }];
  assert.deepEqual(branch.slice(before), [{ type: "custom", customType: "plan-tracker-snapshot", data: { tasks } }]);
  assert.deepEqual((await h.call({ action: "status" })).details.tasks, tasks);
  assert.deepEqual(h.notifications, []);
});

test("session activation leaves the last snapshot untouched when the bound ledger is deleted", async (t) => {
  mainSession(t);
  const dir = ledgerFixture("plan-missing-ledger-");
  const path = join(dir, "ledger.md");
  writeFileSync(path, ledger(["1 | open | 0 |"]));
  const branch: unknown[] = [
    { type: "message", message: { role: "toolResult", toolName: "plan_check", details: { status: "pass", planPath: path } } },
    assistantText("gauntlet: question\nContinue?"),
  ];
  const h = harness(branch, dir);
  const beforeStop = branch.length;
  await h.fire("agent_settled", { aborted: false });
  const tasks = [{ name: "row 1", status: "pending", label: descriptions[0] }];
  assert.deepEqual(branch.slice(beforeStop), [{ type: "custom", customType: "plan-tracker-snapshot", data: { tasks } }]);
  unlinkSync(path);

  const reloaded = harness(branch, dir);
  const beforeActivation = branch.length;
  await reloaded.fire("session_start");
  assert.deepEqual(branch.slice(beforeActivation), []);
  assert.deepEqual((await reloaded.call({ action: "status" })).details.tasks, tasks);
  assert.deepEqual(reloaded.notifications, []);
});

test("an unprojectable bound ledger preserves the stored list, warns once, and blocks dispatch and verify start", async (t) => {
  mainSession(t);
  const dir = ledgerFixture("plan-restore-verify-");
  const path = join(dir, "ledger.md");
  const branch: unknown[] = [{ type: "message", message: { role: "toolResult", toolName: "plan_check", details: { status: "pass", planPath: path } } }];
  const h = harness(branch, dir);
  const verify = () => h.fire("tool_call", { toolName: "phase_tracker", input: { action: "start", phase: "verify" } });
  writeFileSync(path, ledger(["1 | open | 0 |"], "", "returned: none"));
  assert.equal(await verify(), undefined);
  assert.equal(branch.length, 1, "verify start without active implement must not store a list");

  const stop = () => h.fire("agent_settled", { aborted: false });
  branch.push(assistantText("gauntlet: question\nContinue?"));
  await stop();
  assert.deepEqual(branch.slice(2), [storedPlan([{ name: "row 1", status: "pending", label: descriptions[0] }])]);
  const before = structuredClone(branch);
  const widget = h.widget();
  assert.ok(widget);

  writeFileSync(path, "# Ledger - loop engine\n");
  const reason = `refresh: ${path} row table malformed at line 1`;
  const warnings = [{ message: reason, level: "warning" }];
  assert.equal(await stop(), undefined);
  assert.deepEqual(branch, before, "marked stop must not change branch entries");
  assert.equal(h.widget(), widget, "marked stop must preserve the list");
  assert.deepEqual(h.notifications, warnings);

  assert.equal(await h.fire("session_switch"), undefined);
  assert.deepEqual(branch, before, "branch activation must not change branch entries");
  assert.equal(h.widget(), widget, "branch activation must preserve the list");
  assert.deepEqual(h.notifications, warnings, "branch activation must not repeat the warning");

  const input = { agent: "loop-implementer", task: "target: 1" };
  const message = { role: "assistant", content: [{ type: "toolCall", id: "dispatch", name: "subagent", arguments: input }] };
  const entry = { type: "message", message };
  branch.push(entry);
  await h.fire("message_end", { message });
  assert.deepEqual(await h.fire("tool_call", { toolCallId: "dispatch", toolName: "subagent", input }), { block: true, reason });
  assert.deepEqual(await verify(), { block: true, reason });
  assert.deepEqual(branch, [...before, entry]);
  assert.equal(h.widget(), widget);
  assert.deepEqual(h.notifications, warnings);
});

test("refresh projects ledger states, numeric pending targets and live leg mappings", async () => {
  const dir = ledgerFixture("plan-refresh-");
  const path = join(dir, "ledger.md");
  const cases = [
    {
      name: "cut, baseline, dispatched, failed, in flight and pending without cap",
      text: ledger(["1 | cut | 0 | deferred: #1", "2 | done | 0 | baseline", "3 | done | 1 | check \\| passed", "4 | failed | 1 | check failed", "5 | open | 0 |", "6 | open | 0 |"], "row 3 done | passed | row 4\n## Notes\nrow 2 done | not a decision | none", "pending: 5 | home | abc1234"),
      expected: [["row 1", "skipped"], ["row 2", "skipped"], ["row 3", "complete"], ["row 4", "failed"], ["row 5", "in_progress"], ["row 6", "pending"]],
    },
    {
      name: "child-closed extra is complete without a budget prefix while baseline stays skipped",
      text: ledger([
        "1 | done | 1 | node --test primary.test.mjs; 1 passed", "2 | open | 0 |",
        "3 | done | 0 | node --test extra.test.mjs; 1 passed", "4 | done | 0 | baseline",
      ], "row 1 done | Added parser | lib/parser.mjs supplies the parser\nrow 3 done | Reused parser | extra.test.mjs covers the shared path", "allowance: 4"),
      expected: [["row 1", "complete"], ["row 3", "complete"], ["row 4", "skipped"], ["row 2", "pending"]],
      labels: [`1/4: ${descriptions[0]}`, descriptions[2], descriptions[3], `0/4: ${descriptions[1]}`],
    },
    { name: "retry overrides failed", text: ledger(["1 | failed | 1 | failed"], "", "pending: 1 | home | abc1234"), expected: [["row 1", "in_progress"]] },
    { name: "leading-zero target names its numeric row", text: ledger(["1 | open | 0 |"], "", "pending: 01 | home | abc1234"), expected: [["row 1", "in_progress"]] },
    { name: "done beats stale pending", text: ledger(["1 | done | 1 | passed"], "row 1 done | passed | none", "pending: 1 | home | abc1234"), expected: [["row 1", "complete"]] },
    { name: "cut beats stale pending and all cut are skipped", text: ledger(["1 | cut | 0 | deferred: #1"], "", "pending: 1 | home | abc1234"), expected: [["row 1", "skipped"]] },
    { name: "seed names no row", text: ledger(["1 | failed | 1 | failed", "2 | open | 0 |"], "", "pending: seed | home | abc1234"), expected: [["row 1", "failed"], ["row 2", "pending"]] },
    {
      name: "mapped home and companion tasks sort non-pending first",
      text: ledger(["1 | open | 0 |", "2 | done | 1 | passed", "3 | failed | 1 | failed"], "row 2 done | passed | row 3\n\n## Leg mapping\n| row | ac | leg |\n|---|---|---|\n| 1 | 1 | repo-a |\n| 2 | 1 | repo-b |\n| 3 | 2 | repo-a |", "pending: 3 | repo-a | abc1234"),
      expected: [["row 2 (repo-b)", "complete"], ["row 3 (repo-a)", "in_progress"], ["row 1 (repo-a)", "pending"]],
    },
  ];
  for (const row of cases) {
    writeFileSync(path, row.text);
    const h = harness([], dir);
    const result = await h.call({ action: "refresh", path: "ledger.md" });
    assert.equal(result.details.error, undefined, row.name);
    assert.equal(result.details.action, "refresh", row.name);
    assert.deepEqual(result.details.tasks.map(t => [t.name, t.status]), row.expected, row.name);
    if (row.labels) assert.deepEqual(result.details.tasks.map(t => t.label), row.labels, row.name);
    assert.deepEqual(validateSnapshot(result.details.tasks as any), [], row.name);
    assert.deepEqual((await h.call({ action: "status" })).details.tasks, result.details.tasks, row.name);
    const done = result.details.tasks.filter(t => ["complete", "skipped"].includes(t.status)).length;
    assert.ok(h.widget()!.includes(`(${done}/${row.expected.length})`), row.name);
  }
});

test("refresh ignores returned attribution and repair and amended decisions", async () => {
  const dir = ledgerFixture("plan-refresh-returned-");
  const path = join(dir, "ledger.md");
  const h = harness([], dir);
  const text = ledger([
    "1 | done | 1 | check passed", "2 | failed | 1 | check failed", "3 | open | 0 |",
  ], "row 1 done | check passed | row 2", "allowance: 4");
  writeFileSync(path, text);
  const baseline = await h.call({ action: "refresh", path: "ledger.md" });
  assert.equal(baseline.details.error, undefined);
  assert.deepEqual(baseline.details.tasks.map(t => [t.name, t.status]), [
    ["row 1", "complete"], ["row 2", "failed"], ["row 3", "pending"],
  ]);
  const decisions = [
    "repair row 2 | missing decision | iteration 2",
    "repair seed | seed miss: empty evidence | iteration 3",
    "repair verification | home abc1234 | iteration 4",
    "amended | 1 item(s) | Clarify evidence",
  ].join("\n");
  for (const returned of ["none", "2 | home | abc1234"]) {
    writeFileSync(path, text.replace("allowance: 4", `allowance: 4\nreturned: ${returned}`) + "\n" + decisions);
    const result = await h.call({ action: "refresh", path: "ledger.md" });
    assert.equal(result.details.error, undefined, returned);
    assert.deepEqual(result.details, baseline.details, returned);
  }
});

test("refresh replaces only whole ledger names, preserves Gn statuses and replays its snapshot", async () => {
  const dir = ledgerFixture("plan-refresh-kept-");
  const path = join(dir, "ledger.md");
  writeFileSync(path, ledger(["1 | open | 0 |", "2 | open | 0 |", "3 | done | 1 | passed"], "row 3 done | passed | row 1"));
  const h = harness();
  await h.call({ action: "init", tasks: [
    { name: "row 99", status: "complete" }, { name: "row 8 (old-repo)", status: "failed" },
    { name: "G1: closed", status: "complete" }, { name: "G2: working", status: "in_progress" },
    "row 4 notes", "G3: pending",
  ] });
  const result = await h.call({ action: "refresh", path });
  assert.equal(result.details.error, undefined);
  assert.deepEqual(result.details.tasks, [
    { name: "row 3", status: "complete", label: descriptions[2] },
    { name: "G1: closed", status: "complete" }, { name: "G2: working", status: "in_progress" },
    { name: "row 1", status: "pending", label: descriptions[0] }, { name: "row 2", status: "pending", label: descriptions[1] },
    { name: "row 4 notes", status: "pending" }, { name: "G3: pending", status: "pending" },
  ]);
  assert.deepEqual(validateSnapshot(result.details.tasks as any), []);
  const replay = harness([{ type: "message", message: { role: "toolResult", toolName: "plan_tracker", details: result.details } }]);
  await replay.fire("session_start");
  assert.deepEqual((await replay.call({ action: "status" })).details.tasks, result.details.tasks);
  assert.equal(replay.widget(), h.widget());
});

test("allowance labels count retry decisions, preserve identity and render on every status surface", async () => {
  const dir = ledgerFixture("plan-allowance-");
  const path = join(dir, "ledger.md");
  const text = ledger([
    "1 | cut | 3 | deferred: #1", "2 | done | 0 | baseline", "3 | open | 2 | check",
    "4 | failed | 7 | failed", "5 | done | 1 | passed", "6 | open | 0 | check",
  ], [
    "row 3 retry | hint | allowed attempts 5", "row 3 retry | next | allowed attempts 99",
    "row 3 escalated | implModel round | allowed attempts 100", "cap +20 | historical | cap 40",
    "row 4 retry | hint | allowed attempts 8", "row 5 done | passed | row 3",
    "## Notes", "row 3 retry | not a decision | allowed attempts 101",
    "## Leg mapping", "| row | ac | leg |", "|---|---|---|",
    "| 1 | 1 | repo-a |", "| 2 | 2 | repo-a |", "| 3 | 3 | repo-b |",
    "| 4 | 4 | repo-a |", "| 5 | 5 | repo-b |", "| 6 | 6 | repo-a |",
  ].join("\n"), "allowance: 4\npending: 3 | repo-b | abc1234");
  writeFileSync(path, text);
  const h = harness();
  await h.call({ action: "init", tasks: [{ name: "G1: fixed", status: "complete" }, "2/5: G2: pending"] });
  const result = await h.call({ action: "refresh", path });
  assert.equal(result.details.error, undefined);
  assert.deepEqual(result.details.tasks, [
    { name: "row 1 (repo-a)", status: "skipped", label: `${descriptions[0]} (repo-a)` },
    { name: "row 2 (repo-a)", status: "skipped", label: `${descriptions[1]} (repo-a)` },
    { name: "row 3 (repo-b)", status: "in_progress", label: `2/6: ${descriptions[2]} (repo-b)` },
    { name: "row 4 (repo-a)", status: "failed", label: `7/5: ${descriptions[3]} (repo-a)` },
    { name: "row 5 (repo-b)", status: "complete", label: `1/4: ${descriptions[4]} (repo-b)` },
    { name: "G1: fixed", status: "complete" },
    { name: "row 6 (repo-a)", status: "pending", label: `0/4: ${descriptions[5]} (repo-a)` },
    { name: "2/5: G2: pending", status: "pending" },
  ]);
  assert.match(h.widget()!, /2\/6: Verify loop behavior and recovery \(repo-b\)$/);
  assert.doesNotMatch(h.widget()!, /row 3/);
  assert.match(result.content[0].text, /\[2\] row 3 \(repo-b\) \| 2\/6: Verify loop behavior and recovery \(repo-b\)/);
  const status = await h.call({ action: "status" });
  assert.match(status.content[0].text, /\[4\] row 5 \(repo-b\) \| 1\/4: Preserve completed work \(repo-b\)/);
  const rendered = h.tool().renderResult(status, {}, h.theme).text!;
  assert.match(rendered, /row 3 \(repo-b\) \| 2\/6: Verify loop behavior and recovery \(repo-b\)/);
  assert.match(rendered, /row 4 \(repo-a\) \| 7\/5: Report failed checks \(repo-a\)/);
  const replay = harness([{ type: "message", message: { role: "toolResult", toolName: "plan_tracker", details: status.details } }]);
  await replay.fire("session_start");
  assert.equal(replay.widget(), h.widget());
  assert.deepEqual((await replay.call({ action: "status" })).details.tasks, status.details.tasks);

  writeFileSync(path, text.replace("allowance: 4", "allowance: 7"));
  const raised = await h.call({ action: "refresh", path });
  assert.deepEqual(raised.details.tasks.map(t => [t.name, t.status]), result.details.tasks.map(t => [t.name, t.status]));
  assert.equal(raised.details.tasks.find(t => t.name === "row 3 (repo-b)")!.label, `2/9: ${descriptions[2]} (repo-b)`);
  assert.equal(raised.details.tasks.find(t => t.name === "row 5 (repo-b)")!.label, `1/7: ${descriptions[4]} (repo-b)`);
  assert.equal(raised.details.tasks.length, result.details.tasks.length);
  writeFileSync(path, text.replace("allowance: 4", "cap: 49"));
  const withoutAllowance = await h.call({ action: "refresh", path });
  assert.equal(withoutAllowance.details.error, undefined);
  assert.deepEqual(withoutAllowance.details.tasks.filter(t => t.name.startsWith("row ")).map(t => t.label),
    descriptions.map((description, i) => `${description} (${[2, 4].includes(i) ? "repo-b" : "repo-a"})`));
});

test("refresh compacts long criteria while preserving budgets, owners and short criteria", async () => {
  const dir = ledgerFixture("plan-compact-labels-");
  const path = join(dir, "ledger.md");
  const compact = "Verify that refreshed ledger labels keep complete words within the";
  const long = `${compact} description budget while retaining attempts and repository ownership`;
  writeFileSync(join(dir, "spec.md"), spec([long, descriptions[1]]));
  for (const mapped of [false, true]) {
    const owner = mapped ? " (repo-a)" : "";
    writeFileSync(path, ledger(["1 | open | 2 | check", "2 | open | 0 |"], mapped
      ? "## Leg mapping\n| row | ac | leg |\n|---|---|---|\n| 1 | 1 | repo-a |\n| 2 | 2 | repo-a |" : "", "allowance: 4"));
    const h = harness([], dir);
    const result = await h.call({ action: "refresh", path });
    assert.equal(result.details.error, undefined);
    assert.deepEqual(result.details.tasks, [
      { name: `row 1${owner}`, status: "pending", label: `2/4: ${compact}...${owner}` },
      { name: `row 2${owner}`, status: "pending", label: `0/4: ${descriptions[1]}${owner}` },
    ]);
    assert.ok(`${compact}...`.length <= 80);
    assert.ok(h.widget()!.endsWith(`2/4: ${compact}...${owner}`));
    assert.ok(result.content[0].text.includes(`row 1${owner} | 2/4: ${compact}...${owner}`));
  }
});

test("allowance labels tolerate surrounding whitespace in the header value", async () => {
  const dir = ledgerFixture("plan-allowance-whitespace-");
  const path = join(dir, "ledger.md");
  const h = harness();
  const labels = [];
  for (const header of ["allowance: 4", "allowance:  4", "allowance: 4 "]) {
    writeFileSync(path, ledger(["1 | open | 0 |"], "", header));
    const result = await h.call({ action: "refresh", path });
    assert.equal(result.details.error, undefined, header);
    labels.push(result.details.tasks[0].label);
  }
  assert.deepEqual(labels, Array(3).fill(`0/4: ${descriptions[0]}`));
});

test("single-repo labels are projection-only and cannot enter through init or add", async () => {
  const dir = ledgerFixture("plan-label-input-");
  const path = join(dir, "ledger.md");
  writeFileSync(path, ledger(["3 | open | 2 | check"], "row 3 retry | hint | allowed attempts 99", "allowance: 4"));
  const h = harness();
  const projected = await h.call({ action: "refresh", path });
  assert.deepEqual(projected.details.tasks, [{ name: "row 3", status: "pending", label: `2/5: ${descriptions[2]}` }]);
  assert.match(h.widget()!, /2\/5: Verify loop behavior and recovery$/);
  const init = await h.call({ action: "init", tasks: [{ name: "row 3", status: "in_progress", label: "9/9" }] });
  assert.deepEqual(init.details.tasks, [{ name: "row 3", status: "in_progress" }]);
  const added = await h.call({ action: "add", tasks: [{ name: "G1: check", status: "pending", label: "9/9" }] });
  assert.ok(added.details.tasks.every(t => !Object.hasOwn(t, "label")));
  const objectSchema = h.parameters().args[0].tasks.args[0].args[0].args[0][1];
  assert.deepEqual(Object.keys(objectSchema.args[0]), ["name", "status"]);
});

test("refresh resolves the owning root, normalizes original AC text, and keeps labels stable across status changes", async () => {
  const dir = ledgerFixture("plan-descriptions-");
  const nested = join(dir, "doc", "plans");
  mkdirSync(nested, { recursive: true });
  const path = join(nested, "ledger.md");
  writeFileSync(join(dir, "spec.md"), [
    "# Spec", "```md", "## Acceptance criteria", "- [ ] Not a criterion", "```",
    "## Acceptance Criteria", "- [x] Keep   cut requirements", "  visible",
    "  deferred: #1", "    disposition continuation", "- [ ] Reject malformed allowance replies",
    "  elsewhere: repo-b#2", "- [ ] Verify loop behavior", "  and recovery | row 99 is only text",
    "  venue: staging", "  in-scope", "## Design", "- [ ] Not an acceptance criterion",
  ].join("\n"));
  const text = ledger(["1 | cut | 0 | deferred", "2 | done | 0 | baseline", "3 | open | 2 | check"], "", "allowance: 4");
  writeFileSync(path, text);
  const h = harness([], nested);
  const first = await h.call({ action: "refresh", path: "ledger.md" });
  assert.equal(first.details.error, undefined);
  assert.deepEqual(first.details.tasks.map(t => t.label), [
    "Keep cut requirements visible", descriptions[1], "2/4: Verify loop behavior and recovery | row 99 is only text venue: staging",
  ]);
  assert.match(first.content[0].text, /row 3 \| 2\/4: Verify loop behavior and recovery \| row 99 is only text/);
  for (const [status, tail, pending] of [
    ["failed", "", ""], ["failed", "", "pending: 3 | home | abc1234"],
    ["done", "row 3 done | passed | none", ""],
  ]) {
    writeFileSync(path, text.replace("| 3 | open", `| 3 | ${status}`).replace("allowance: 4", `allowance: 4\n${pending}`) + tail);
    const next = await h.call({ action: "refresh", path });
    assert.equal(next.details.error, undefined);
    assert.deepEqual(next.details.tasks.map(t => [t.name, t.label]), first.details.tasks.map(t => [t.name, t.label]));
  }
  writeFileSync(join(dir, "spec.md"), spec([descriptions[0], descriptions[1], "Verify amended behavior"]));
  const amended = await h.call({ action: "refresh", path });
  assert.equal(amended.details.tasks[2].name, "row 3");
  assert.equal(amended.details.tasks[2].label, "2/4: Verify amended behavior");
  assert.equal(amended.details.tasks.length, 3);
});

test("refresh keeps criterion prose but strips terminal slice dispositions and wrapped trailers", async () => {
  const dir = ledgerFixture("plan-slices-");
  const path = join(dir, "ledger.md");
  writeFileSync(join(dir, "spec.md"), spec([
    "Create records\n  delivered: #12",
    "Show records\n  in-scope (partial): UI; delivered: #12",
    "Edit records\n  in-scope (partial): API; deferred: #70",
    "Delete records\n  in-scope (partial): API;\n  deferred: #70",
    "List records\n  in-scope (partial): UI;\n  delivered: #12",
    "Status\n  delivered: message accepted\n  bounced: address rejected\n  in-scope",
    "Example\n  ~~~\n  delivered: #12\n  ~~~",
  ]));
  writeFileSync(path, ledger(["1 | cut | 0 | delivered: #12", ...[2, 3, 4, 5, 6, 7].map(n => `${n} | open | 0 |`)]));
  const result = await harness().call({ action: "refresh", path });
  assert.equal(result.details.tasks[0].status, "skipped");
  assert.deepEqual(result.details.tasks.map(t => t.label), [
    "Create records", "Show records", "Edit records", "Delete records", "List records",
    "Status delivered: message accepted bounced: address rejected", "Example delivered: #12",
  ]);
});

test("coordinated labels use mapped original AC indices, including shared criteria", async () => {
  const dir = ledgerFixture("plan-original-ac-");
  writeFileSync(join(dir, "spec.md"), spec([descriptions[0], `${descriptions[1]}\n  delivered: #12`,
    `${descriptions[2]}\n  in-scope (partial): API; deferred: #70`]));
  const path = join(dir, "ledger.md");
  writeFileSync(path, ledger(["1 | cut | 0 | cut", "2 | open | 1 | check", "3 | open | 0 | check"], [
    "## Leg mapping", "| row | ac | leg |", "|---|---|---|",
    "| 1 | 2 | repo-a |", "| 2 | 3 | repo-a |", "| 3 | 3 | repo-b |",
  ].join("\n"), "allowance: 4"));
  const result = await harness().call({ action: "refresh", path });
  assert.equal(result.details.error, undefined);
  assert.deepEqual(result.details.tasks.map(t => [t.name, t.label]), [
    ["row 1 (repo-a)", `${descriptions[1]} (repo-a)`],
    ["row 2 (repo-a)", `1/4: ${descriptions[2]} (repo-a)`],
    ["row 3 (repo-b)", `0/4: ${descriptions[2]} (repo-b)`],
  ]);
});

test("refresh rejects an unresolvable repository root without changing initialized tasks", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "plan-no-checkout-"));
  try {
    execFileSync("git", ["-C", dir, "rev-parse", "--show-toplevel"], { stdio: "ignore" });
    t.skip("temporary directory is inside a git repository");
    return;
  } catch {}
  writeFileSync(join(dir, "spec.md"), spec(["Keep prior tasks"]));
  const path = join(dir, "ledger.md");
  writeFileSync(path, ledger(["1 | open | 0 |"], "", "allowance: 4"));
  const h = harness([], dir);
  const initial = await h.call({ action: "init", tasks: [{ name: "G1: closed", status: "complete" }, "G2: pending"] });
  const result = await h.call({ action: "refresh", path });
  assert.match(result.details.error!, /cannot resolve repository root for Spec reference/);
  assert.equal(result.details.tasks, undefined);
  assert.deepEqual((await h.call({ action: "status" })).details.tasks, initial.details.tasks);
});

test("refresh rejects missing specs, missing criteria and empty descriptions atomically", async () => {
  const dir = ledgerFixture("plan-spec-errors-");
  const path = join(dir, "ledger.md");
  const valid = ledger(["1 | open | 0 | check"], "", "allowance: 4");
  writeFileSync(path, valid);
  const h = harness();
  const initial = await h.call({ action: "refresh", path });
  assert.equal(initial.details.error, undefined);
  const widget = h.widget();
  const cases = [
    { text: valid.replace("**Spec:** `spec.md`", ""), spec: spec(), error: /missing Spec reference/ },
    { text: valid.replace("`spec.md`", "`absent.md`"), spec: spec(), error: /cannot read spec .*absent\.md:/ },
    { text: valid, spec: "# Spec\n## Design\n- [ ] Not an AC", error: /row 1: spec .*spec\.md AC 1 is missing/ },
    { text: valid, spec: spec(["  \n  deferred: #1"]), error: /row 1: spec .*spec\.md AC 1 has an empty description/ },
    { text: ledger(["7 | open | 0 | check"]), spec: spec(), error: /row 7: spec .*spec\.md AC 7 is missing/ },
    { text: valid + "\n## Leg mapping\n| row | ac | leg |\n|---|---|---|\n| 1 | 9 | repo-a |", spec: spec(), error: /row 1: spec .*spec\.md AC 9 is missing/ },
  ];
  for (const row of cases) {
    writeFileSync(path, row.text);
    writeFileSync(join(dir, "spec.md"), row.spec);
    const result = await h.call({ action: "refresh", path });
    assert.match(result.details.error!, row.error);
    assert.equal(result.details.tasks, undefined);
    assert.equal(h.widget(), widget);
    assert.deepEqual((await h.call({ action: "status" })).details.tasks, initial.details.tasks);
  }
});

test("status rows round-trip through the brief identity grammar without description drift or duplicate tasks", async () => {
  const contract = readFileSync(new URL("../skills/gauntlet-resume/reference/restore-loop.md", import.meta.url), "utf8");
  const suffixPattern = contract.match(/suffix pattern `([^`]+)`/);
  assert.ok(suffixPattern, "ledger restore must document its suffix pattern");
  const suffix = new RegExp(suffixPattern[1]);
  const restoreName = (name: string) => suffix.exec(name)?.[1] ?? name;
  for (const [input, expected] of [
    ["row 3", "row 3"], ["row 3 (repo-b)", "row 3 (repo-b)"],
    ["2/5: row 3", "2/5: row 3"], ["2/5: row 3 (repo-b)", "2/5: row 3 (repo-b)"],
    ["row 3 | 2/5: Verify | row 99", "row 3"],
    ["row 3 (repo-b) | 2/5: Verify | row 99", "row 3 (repo-b)"],
    ["2/5: G3: pending", "2/5: G3: pending"], ["G1: row 3 | description", "G1: row 3 | description"],
    ["row 3 notes | description", "row 3 notes | description"],
  ]) assert.equal(restoreName(input), expected);
  const dir = ledgerFixture("plan-brief-roundtrip-");
  const path = join(dir, "ledger.md");
  writeFileSync(join(dir, "spec.md"), spec([descriptions[0], descriptions[1], `${descriptions[2]} | row 99 is text`]));
  const text = ledger(["2 | cut | 0 | cut", "3 | done | 2 | passed"], "row 3 done | passed | none", "allowance: 5");
  writeFileSync(path, text);
  const h = harness();
  await h.call({ action: "init", tasks: [{ name: "G1: failed", status: "failed" }, { name: "G2: repair", status: "in_progress" }, "2/5: G3: pending"] });
  await h.call({ action: "refresh", path });
  const status = await h.call({ action: "status" });
  const brief = status.content[0].text;
  const statuses: Record<string, string> = { "\u2713": "complete", "\u2192": "in_progress", "\u2717": "failed", "\u2298": "skipped", "\u25cb": "pending" };
  const restored = [...brief.matchAll(/^\s*([\u2713\u2192\u2717\u2298\u25cb]) \[\d+\] (.+)$/gm)]
    .map(([, glyph, name]) => ({ name: restoreName(name), status: statuses[glyph] }));
  assert.deepEqual(restored, status.details.tasks.map(({ name, status }) => ({ name, status })));
  const resumed = harness();
  const init = await resumed.call({ action: "init", tasks: restored });
  assert.equal(init.details.error, undefined);
  assert.ok(init.details.tasks.every(t => !Object.hasOwn(t, "label")));
  writeFileSync(path, text.replace("allowance: 5", "allowance: 6"));
  const refreshed = await resumed.call({ action: "refresh", path });
  assert.deepEqual(refreshed.details.tasks.map(({ name, status }) => ({ name, status })), restored);
  assert.match(refreshed.content[0].text, /row 3 \| 2\/6: Verify loop behavior and recovery \| row 99 is text/);
  assert.equal(refreshed.details.tasks.filter(t => t.name === "row 3").length, 1);
});

test("refresh rejects unreadable or malformed ledgers atomically, including absent numeric pending rows", async () => {
  const dir = ledgerFixture("plan-refresh-error-");
  const path = join(dir, "ledger.md");
  const valid = ledger(["1 | open | 0 |"]);
  const h = harness();
  const initial = await h.call({ action: "init", tasks: [{ name: "G1: closed", status: "complete" }, "G2: pending"] });
  const widget = h.widget();
  const cases = [
    { name: "missing path", path: undefined, text: valid, error: /refresh: cannot read .*path required/ },
    { name: "unreadable path", path: join(dir, "absent.md"), text: valid, error: /refresh: cannot read .*absent\.md:/ },
    { name: "wrong discriminator", path, text: "# Plan", error: /line 1 is "# Plan", not a loop ledger/ },
    { name: "missing header", path, text: valid.replace("| row | status | attempts | evidence |", "| row | state | attempts | evidence |"), error: /row table malformed at line \d+/ },
    { name: "nonnumeric row", path, text: valid.replace("| 1 | open", "| x | open"), error: /row table malformed at line 6/ },
    { name: "invalid status", path, text: valid.replace("| 1 | open", "| 1 | unknown"), error: /row table malformed at line 6/ },
    ...["x", "-1", "1.5", ""].map(attempts => ({ name: `invalid attempts ${attempts}`, path, text: valid.replace("| 0 |", `| ${attempts} |`), error: /row table malformed at line 6/ })),
    { name: "absent pending row", path, text: "pending: 2 | home | abc1234", error: /pending: names row 2 which is absent/ },
    { name: "zero pending row", path, text: "pending: 0 | home | abc1234", error: /pending: names row 0 which is absent/ },
    { name: "leading-zero absent row", path, text: "pending: 02 | home | abc1234", error: /pending: names row 2 which is absent/ },
    { name: "absent mapping row", path, text: valid + "\n## Leg mapping\n| row | ac | leg |\n|---|---|---|\n| 2 | 1 | repo-a |", error: /leg mapping names row 2 which is absent/ },
  ];
  for (const row of cases) {
    writeFileSync(path, row.text.startsWith("pending:") ? ledger(["1 | open | 0 |"], "", row.text) : row.text);
    const result = await h.call({ action: "refresh", path: row.path });
    assert.match(result.details.error!, row.error, row.name);
    assert.equal(result.details.tasks, undefined, row.name);
    assert.equal(h.widget(), widget, row.name);
    assert.deepEqual((await h.call({ action: "status" })).details.tasks, initial.details.tasks, row.name);
    if (row.path) assert.ok(result.content[0].text.includes(row.path), row.name);
  }
});

test("registration: model-only, sequential, tasks schema is Array<Union<String, Object>>, description carries the contract", () => {
  const { tool, executionMode, parameters, description } = harness();
  assert.equal(tool().exposure, "model-only");
  assert.equal(executionMode(), "sequential");
  const tasksSchema = parameters().args[0].tasks.args[0];
  assert.equal(tasksSchema.kind, "Array");
  assert.equal(tasksSchema.args[0].kind, "Union");
  assert.deepEqual(tasksSchema.args[0].args[0].map((s: { kind: string }) => s.kind), ["String", "Object"]);
  assert.match(description(), /skipped/);
  assert.match(description(), /pending tasks must trail every started or finished task/);
  assert.match(description(), /update never sets pending/);
});
