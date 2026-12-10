import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, realpathSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { registerActiveWorktree, WORKTREE_EVENT_CHANNEL, type ActiveWorktreeDeps, type WorktreeToolDetails } from "./lib/active-worktree.ts";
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
