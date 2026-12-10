import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { after, test } from "node:test";
import {
  registerActiveWorktree,
  replayActiveWorktree,
  WORKTREE_EVENT_CHANNEL,
  type ActiveWorktreeDeps,
  type ActiveWorktreeEvent,
  type WorktreeToolDetails,
} from "./lib/active-worktree.ts";
import type { GitResult } from "./lib/checkout.ts";
import registerPhaseTracker from "./phase-tracker.ts";

const tempDirs: string[] = [];
after(() => {
  for (const dir of tempDirs) rmSync(dir, { recursive: true, force: true });
});

function createGitFixture() {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "active-worktree-test-")));
  tempDirs.push(root);
  const git = (...args: string[]) =>
    execFileSync("git", ["-C", root, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
  git("init", "-q");
  git("-c", "user.email=t@example.com", "-c", "user.name=t", "commit", "-q", "--allow-empty", "-m", "init");
  const primaryBranch = git("branch", "--show-current");
  const worktree = join(root, ".worktrees", "feature-x");
  mkdirSync(join(root, ".worktrees"), { recursive: true });
  git("worktree", "add", "-q", worktree, "-b", "feature-x");
  return { primary: root, primaryBranch, worktree: realpathSync(worktree), worktreeBranch: "feature-x" };
}

function createEventBus() {
  const listeners = new Map<string, Set<(data: unknown) => void>>();
  return {
    emit(channel: string, data: unknown) {
      for (const handler of listeners.get(channel) ?? []) {
        try {
          handler(data);
        } catch {
          // Matches Pi EventBus handler error isolation.
        }
      }
    },
    on(channel: string, handler: (data: unknown) => void) {
      const set = listeners.get(channel) ?? new Set();
      set.add(handler);
      listeners.set(channel, set);
      return () => set.delete(handler);
    },
    listenerCount(channel: string) {
      return listeners.get(channel)?.size ?? 0;
    },
  };
}

function createHarness(options: {
  cwd: string;
  hasUI?: boolean;
  branch?: unknown[];
  deps?: ActiveWorktreeDeps;
  viaPhaseTracker?: boolean;
}) {
  const handlers = new Map<string, ((event: unknown, ctx: unknown) => unknown)[]>();
  const tools: { name: string; exposure?: string; executionMode?: string; parameters?: unknown; execute: (...args: any[]) => Promise<any> }[] = [];
  const events = createEventBus();
  let branch = options.branch ?? [];

  const ctx = {
    cwd: options.cwd,
    hasUI: options.hasUI ?? false,
    ui: options.hasUI ? { setWidget: () => {} } : undefined,
    isIdle: () => true,
    sessionManager: { getBranch: () => branch },
  };

  const pi = {
    events,
    appendEntry(customType: string, data: unknown) {
      branch.push({ type: "custom", customType, data });
    },
    on(event: string, handler: (event: unknown, context: unknown) => unknown) {
      const list = handlers.get(event) ?? [];
      list.push(handler);
      handlers.set(event, list);
    },
    registerTool(tool: { name: string; exposure?: string; executionMode?: string; parameters?: unknown; execute: (...args: any[]) => Promise<any> }) {
      tools.push(tool);
    },
    sendMessage() {},
  };

  if (options.viaPhaseTracker) {
    registerPhaseTracker(pi as any);
  } else {
    registerActiveWorktree(pi as any, { env: { PI_SUBAGENT_DEPTH: "0" }, ...options.deps });
  }

  const emitLifecycle = async (name: string, event: unknown = { type: name }) => {
    for (const handler of handlers.get(name) ?? []) {
      await handler(event, ctx);
    }
  };

  const callWorktree = async (params: { action: "bind" | "release"; path?: string }) => {
    const tool = tools.find((t) => t.name === "gauntlet_worktree");
    assert.ok(tool, "gauntlet_worktree tool should be registered");
    return (await tool.execute("call-1", params, undefined, undefined, ctx)) as {
      content: { type: string; text: string }[];
      details: WorktreeToolDetails;
    };
  };

  return { pi, events, ctx, tools, emitLifecycle, callWorktree, setBranch: (next: unknown[]) => (branch = next) };
}

test("headless run with zero listeners completes bind, release, and lifecycle events without error", async () => {
  const { primary, primaryBranch, worktree, worktreeBranch } = createGitFixture();
  const h = createHarness({ cwd: primary, hasUI: false });

  assert.equal(WORKTREE_EVENT_CHANNEL, "gauntlet:worktree");
  assert.equal(h.events.listenerCount(WORKTREE_EVENT_CHANNEL), 0);

  const tool = h.tools.find((t) => t.name === "gauntlet_worktree");
  assert.ok(tool);
  assert.equal(tool.exposure, "model-only");
  assert.equal(tool.executionMode, "sequential");

  const bound = await h.callWorktree({ action: "bind", path: worktree });
  assert.deepEqual(bound.details, {
    action: "bind",
    path: worktree,
    branch: worktreeBranch,
    isPrimary: false,
  });

  const released = await h.callWorktree({ action: "release" });
  assert.deepEqual(released.details, {
    action: "release",
    path: primary,
    branch: primaryBranch,
    isPrimary: true,
  });

  await h.emitLifecycle("session_shutdown");
  await h.emitLifecycle("session_start", { type: "session_start", reason: "new" });
});

test("standalone phase-tracker registration completes worktree bind and release headless with no footer listener", async () => {
  const { primary, primaryBranch, worktree, worktreeBranch } = createGitFixture();
  const prevDepth = process.env.PI_SUBAGENT_DEPTH;
  process.env.PI_SUBAGENT_DEPTH = "0";
  try {
    const h = createHarness({ cwd: primary, hasUI: false, viaPhaseTracker: true });
    assert.equal(h.events.listenerCount(WORKTREE_EVENT_CHANNEL), 0);

    const bound = await h.callWorktree({ action: "bind", path: worktree });
    assert.deepEqual(bound.details, {
      action: "bind",
      path: worktree,
      branch: worktreeBranch,
      isPrimary: false,
    });

    const released = await h.callWorktree({ action: "release" });
    assert.deepEqual(released.details, {
      action: "release",
      path: primary,
      branch: primaryBranch,
      isPrimary: true,
    });
  } finally {
    if (prevDepth === undefined) delete process.env.PI_SUBAGENT_DEPTH;
    else process.env.PI_SUBAGENT_DEPTH = prevDepth;
  }
});

function phaseSnapshot(overrides: Partial<Record<"brainstorm" | "plan" | "implement" | "verify" | "ship", string>> = {}) {
  const base: Record<string, { status: string }> = {
    brainstorm: { status: "not_started" },
    plan: { status: "not_started" },
    implement: { status: "not_started" },
    verify: { status: "not_started" },
    ship: { status: "not_started" },
  };
  for (const [k, v] of Object.entries(overrides)) {
    if (v) base[k] = { status: v };
  }
  return base;
}

test("bind handles relative path, switching worktrees, primary bind, and rejects missing/non-dir/non-repo paths", async () => {
  const { primary, primaryBranch, worktree, worktreeBranch } = createGitFixture();
  const wrapperPath = join("wrapper-checkouts", "run-42");
  execFileSync("git", ["-C", primary, "worktree", "add", "-q", wrapperPath, "-b", "feature-y"]);
  const nonRepo = realpathSync(mkdtempSync(join(tmpdir(), "non-repo-")));
  tempDirs.push(nonRepo);
  const filePath = join(primary, "file.txt");
  writeFileSync(filePath, "hello\n");

  const h = createHarness({ cwd: primary, hasUI: false });
  const emitted: ActiveWorktreeEvent[] = [];
  h.events.on(WORKTREE_EVENT_CHANNEL, (e) => emitted.push(e as ActiveWorktreeEvent));

  // Relative path against ctx.cwd
  const rel = relative(primary, worktree);
  const b1 = await h.callWorktree({ action: "bind", path: rel });
  assert.equal(b1.details.error, undefined);
  assert.deepEqual(emitted, [{ path: worktree, branch: worktreeBranch }]);

  // Switch to a wrapper-managed checkout whose directory name differs from its branch
  const b2 = await h.callWorktree({ action: "bind", path: wrapperPath });
  assert.equal(b2.details.isPrimary, false);
  assert.deepEqual(emitted.at(-1), { path: realpathSync(join(primary, wrapperPath)), branch: "feature-y" });

  // Invalid binds emit nothing and preserve prior state
  for (const bad of [undefined, join(primary, "does-not-exist"), filePath, nonRepo]) {
    const res = await h.callWorktree({ action: "bind", path: bad });
    assert.ok(res.details.error);
    assert.equal(res.details.path, undefined);
    assert.equal(res.details.isPrimary, undefined);
  }
  assert.equal(emitted.length, 2);

  // Bind on primary emits primary with isPrimary: true
  const bp = await h.callWorktree({ action: "bind", path: primary });
  assert.deepEqual(bp.details, { action: "bind", path: primary, branch: primaryBranch, isPrimary: true });
  assert.deepEqual(emitted.at(-1), { path: primary, branch: primaryBranch });
});

test("release after deletion, phase_tracker transitions, redraw, refused skip ship, force-restart, and gatekeep-pr marker", async () => {
  const { primary, primaryBranch, worktree, worktreeBranch } = createGitFixture();
  const h = createHarness({ cwd: primary, hasUI: false });
  const emitted: ActiveWorktreeEvent[] = [];
  h.events.on(WORKTREE_EVENT_CHANNEL, (e) => emitted.push(e as ActiveWorktreeEvent));

  // Start gauntlet run and bind worktree
  await h.emitLifecycle("tool_result", {
    type: "tool_result",
    toolName: "phase_tracker",
    isError: false,
    details: { action: "start", phases: phaseSnapshot({ brainstorm: "in_progress" }) },
  });
  await h.callWorktree({ action: "bind", path: worktree });

  // Sticky gauntletRunActive: assistant terminal marker during gauntlet does not release
  await h.emitLifecycle("tool_result", {
    type: "tool_result",
    toolName: "phase_tracker",
    isError: false,
    details: { action: "complete", phases: phaseSnapshot({ brainstorm: "complete" }) },
  });
  await h.emitLifecycle("message_end", {
    type: "message_end",
    message: { role: "assistant", content: [{ type: "text", text: "gauntlet: done\n" }] },
  });
  assert.deepEqual(emitted, [{ path: worktree, branch: worktreeBranch }]);

  const binding = { type: "message", message: { role: "toolResult", toolName: "gauntlet_worktree", details: { action: "bind", path: worktree, isPrimary: false } } };
  for (const rejection of [{ isError: false, error: "reason required" }, { isError: true }]) {
    const result = { toolName: "phase_tracker", isError: rejection.isError, details: { action: "skip", error: rejection.error, phases: phaseSnapshot({ ship: "skipped" }) } };
    await h.emitLifecycle("tool_result", { type: "tool_result", ...result });
    assert.equal(emitted.length, 1);
    assert.equal(replayActiveWorktree([binding, { type: "message", message: { role: "toolResult", ...result } }]).boundPath, worktree);
  }

  // Reset emits primary, then redraw rebinds (linked -> primary -> linked)
  await h.emitLifecycle("tool_result", {
    type: "tool_result",
    toolName: "phase_tracker",
    isError: false,
    details: { action: "reset", phases: phaseSnapshot() },
  });
  assert.deepEqual(emitted.at(-1), { path: primary, branch: primaryBranch });
  await h.callWorktree({ action: "bind", path: worktree });
  assert.deepEqual(emitted.at(-1), { path: worktree, branch: worktreeBranch });

  await h.emitLifecycle("tool_result", { type: "tool_result", toolName: "phase_tracker", isError: false, details: { action: "complete", phases: phaseSnapshot({ ship: "complete" }) } });
  assert.deepEqual(emitted.at(-1), { path: primary, branch: primaryBranch });
  await h.emitLifecycle("tool_result", { type: "tool_result", toolName: "phase_tracker", details: { action: "reset", phases: phaseSnapshot() } });
  await h.callWorktree({ action: "bind", path: worktree });

  // Accepted skip ship emits primary; subsequent force start stays released until explicit bind
  await h.emitLifecycle("tool_result", {
    type: "tool_result",
    toolName: "phase_tracker",
    isError: false,
    details: { action: "skip", phases: phaseSnapshot({ ship: "skipped" }) },
  });
  assert.deepEqual(emitted.at(-1), { path: primary, branch: primaryBranch });
  const countAfterSkip = emitted.length;
  await h.emitLifecycle("tool_result", {
    type: "tool_result",
    toolName: "phase_tracker",
    isError: false,
    details: { action: "start", phases: phaseSnapshot({ implement: "in_progress", ship: "skipped" }) },
  });
  assert.equal(emitted.length, countAfterSkip);

  // gatekeep-pr flow (no active gauntlet run): terminal marker releases automatically
  await h.callWorktree({ action: "release" });
  await h.callWorktree({ action: "bind", path: worktree });
  const countBeforeMarker = emitted.length;
  for (const [text, expectedPath] of [["\n    gauntlet: done", worktree], ["\ngauntlet: stuck\n#12: stuck - blocked\n", null]] as const) {
    const message = { role: "assistant", content: [{ type: "text", text }] };
    await h.emitLifecycle("message_end", { type: "message_end", message });
    assert.equal(emitted.at(-1)?.path, expectedPath ?? primary);
    assert.equal(replayActiveWorktree([binding, { type: "message", message }]).boundPath, expectedPath);
  }
  assert.equal(emitted.length, countBeforeMarker + 1);
  assert.deepEqual(emitted.at(-1), { path: primary, branch: primaryBranch });

  // Release succeeds even after linked worktree is deleted on disk
  await h.callWorktree({ action: "bind", path: worktree });
  execFileSync("git", ["-C", primary, "worktree", "remove", "--force", worktree]);
  execFileSync("git", ["-C", primary, "checkout", "-q", "-B", "release-2"]);
  const relAfterDelete = await h.callWorktree({ action: "release" });
  assert.deepEqual(emitted.at(-1), { path: primary, branch: "release-2" });
  assert.deepEqual(relAfterDelete.details, { action: "release", path: primary, branch: "release-2", isPrimary: true });
});

test("session replacement (shutdown + fresh start), session_tree, cold startup, primary-start scope, and subagent guard", async () => {
  const { primary, primaryBranch, worktree, worktreeBranch } = createGitFixture();

  // Cold idle startup emits nothing
  const hCold = createHarness({ cwd: primary, hasUI: false, branch: [] });
  const coldEvents: ActiveWorktreeEvent[] = [];
  hCold.events.on(WORKTREE_EVENT_CHANNEL, (e) => coldEvents.push(e as ActiveWorktreeEvent));
  await hCold.emitLifecycle("session_start", { type: "session_start", reason: "startup" });
  assert.deepEqual(coldEvents, []);

  // Active session shutdown emits primary on outgoing bus
  await hCold.callWorktree({ action: "bind", path: worktree });
  await hCold.emitLifecycle("session_shutdown");
  assert.deepEqual(coldEvents, [
    { path: worktree, branch: worktreeBranch },
    { path: primary, branch: primaryBranch },
  ]);

  // Fresh instance session_start with reason "new" / "resume" / "fork" on idle branch emits primary
  for (const reason of ["new", "resume", "fork"] as const) {
    const hFresh = createHarness({ cwd: primary, hasUI: false, branch: [] });
    const freshEvents: ActiveWorktreeEvent[] = [];
    hFresh.events.on(WORKTREE_EVENT_CHANNEL, (e) => freshEvents.push(e as ActiveWorktreeEvent));
    await hFresh.emitLifecycle("session_start", { type: "session_start", reason });
    assert.deepEqual(freshEvents, [{ path: primary, branch: primaryBranch }]);
  }

  // Fresh instance session_start with active branch replays live worktree; session_tree navigates away -> primary
  const boundBranch = [
    {
      type: "message",
      message: {
        role: "toolResult",
        toolName: "gauntlet_worktree",
        isError: false,
        details: { action: "bind", path: worktree, branch: worktreeBranch, isPrimary: false },
      },
    },
  ];
  const hReplay = createHarness({ cwd: primary, hasUI: false, branch: boundBranch });
  const replayEvents: ActiveWorktreeEvent[] = [];
  hReplay.events.on(WORKTREE_EVENT_CHANNEL, (e) => replayEvents.push(e as ActiveWorktreeEvent));
  await hReplay.emitLifecycle("session_start", { type: "session_start", reason: "resume" });
  assert.deepEqual(replayEvents, [{ path: worktree, branch: worktreeBranch }]);

  hReplay.setBranch([]);
  await hReplay.emitLifecycle("session_tree");
  assert.deepEqual(replayEvents.at(-1), { path: primary, branch: primaryBranch });

  // session_tree back to a bound branch re-emits canonical worktree path and live branch
  execFileSync("git", ["-C", worktree, "checkout", "-q", "-b", "feature-x-live"]);
  hReplay.setBranch(boundBranch);
  await hReplay.emitLifecycle("session_tree");
  assert.deepEqual(replayEvents.at(-1), { path: worktree, branch: "feature-x-live" });
  assert.equal(replayEvents.length, 3);
  hReplay.setBranch([]);
  await hReplay.emitLifecycle("session_tree");
  assert.deepEqual(replayEvents.at(-1), { path: primary, branch: primaryBranch });
  assert.equal(replayEvents.length, 4);
  execFileSync("git", ["-C", worktree, "checkout", "-q", worktreeBranch]);

  // Primary-start scope: session rooted in a linked checkout emits no override events
  const hLinked = createHarness({ cwd: worktree, hasUI: false });
  const linkedEvents: ActiveWorktreeEvent[] = [];
  hLinked.events.on(WORKTREE_EVENT_CHANNEL, (e) => linkedEvents.push(e as ActiveWorktreeEvent));
  await hLinked.callWorktree({ action: "bind", path: worktree });
  await hLinked.callWorktree({ action: "release" });
  assert.deepEqual(linkedEvents, []);

  // Nested subagent (PI_SUBAGENT_DEPTH > 0) returns normal details without emitting
  const hSub = createHarness({ cwd: primary, hasUI: false, deps: { env: { PI_SUBAGENT_DEPTH: "1" } } });
  const subEvents: ActiveWorktreeEvent[] = [];
  hSub.events.on(WORKTREE_EVENT_CHANNEL, (e) => subEvents.push(e as ActiveWorktreeEvent));
  const subBind = await hSub.callWorktree({ action: "bind", path: worktree });
  assert.deepEqual(subBind.details, { action: "bind", path: worktree, branch: worktreeBranch, isPrimary: false });
  assert.deepEqual(subEvents, []);

  execFileSync("git", ["-C", primary, "worktree", "remove", "--force", worktree]);
  const deleted = createHarness({ cwd: primary, branch: boundBranch });
  const deletedEvents: ActiveWorktreeEvent[] = [];
  deleted.events.on(WORKTREE_EVENT_CHANNEL, (e) => deletedEvents.push(e as ActiveWorktreeEvent));
  await deleted.emitLifecycle("session_start", { type: "session_start", reason: "resume" });
  assert.deepEqual(deletedEvents, [{ path: primary, branch: primaryBranch }]);

  // session_tree from idle state to a branch whose bound worktree was deleted on disk clears binding and emits primary once
  const hTreeDeleted = createHarness({ cwd: primary, hasUI: false, branch: [] });
  const treeDeletedEvents: ActiveWorktreeEvent[] = [];
  hTreeDeleted.events.on(WORKTREE_EVENT_CHANNEL, (e) => treeDeletedEvents.push(e as ActiveWorktreeEvent));
  await hTreeDeleted.emitLifecycle("session_start", { type: "session_start", reason: "startup" });
  assert.deepEqual(treeDeletedEvents, []);
  hTreeDeleted.setBranch(boundBranch);
  await hTreeDeleted.emitLifecycle("session_tree");
  assert.deepEqual(treeDeletedEvents, [{ path: primary, branch: primaryBranch }]);
  hTreeDeleted.setBranch([]);
  await hTreeDeleted.emitLifecycle("session_tree");
  assert.equal(treeDeletedEvents.length, 1);

  // Non-repo ctx.cwd release falls back to { path: realpath(cwd), branch: null }
  const nonRepo = realpathSync(mkdtempSync(join(tmpdir(), "non-repo-cwd-")));
  tempDirs.push(nonRepo);
  const fail = (): GitResult => ({ code: 128, stdout: "" });
  const hNonRepo = createHarness({ cwd: nonRepo, hasUI: false, deps: { gitFn: fail, jjFn: fail } });
  const nonRepoEvents: ActiveWorktreeEvent[] = [];
  hNonRepo.events.on(WORKTREE_EVENT_CHANNEL, (e) => nonRepoEvents.push(e as ActiveWorktreeEvent));
  const nonRepoRel = await hNonRepo.callWorktree({ action: "release" });
  assert.deepEqual(nonRepoRel.details, { action: "release", path: nonRepo, branch: null, isPrimary: true });
  assert.deepEqual(nonRepoEvents, [{ path: nonRepo, branch: null }]);
});
