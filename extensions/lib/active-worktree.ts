import { isAbsolute, resolve } from "node:path";
import { StringEnum } from "@earendil-works/pi-ai";
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { Type } from "@sinclair/typebox";
import { checkoutOfSync, gitSync, jjSync, resolveActiveCheckout, resolvePrimaryCheckout, type PrimaryCheckout } from "./checkout.ts";
import { textOf } from "./telemetry-collect.ts";

export const WORKTREE_EVENT_CHANNEL = "gauntlet:worktree";

export interface ActiveWorktreeEvent {
  path: string;
  branch: string | null;
}

export interface ActiveWorktreeDeps {
  env?: NodeJS.ProcessEnv;
  gitFn?: typeof gitSync;
  jjFn?: typeof jjSync;
}

export interface WorktreeToolDetails {
  action: "bind" | "release";
  path?: string;
  branch?: string | null;
  isPrimary?: boolean;
  error?: string;
}

export interface ActiveWorktreeState {
  boundPath: string | null;
  gauntletRunActive: boolean;
  shipTerminal: boolean;
}

export type ActiveWorktreeReducerEvent =
  | {
      kind: "tool_result";
      toolName: string;
      isError?: boolean;
      details?: unknown;
    }
  | {
      kind: "assistant_message";
      text: string;
    };

export const INITIAL_ACTIVE_WORKTREE_STATE: ActiveWorktreeState = {
  boundPath: null,
  gauntletRunActive: false,
  shipTerminal: false,
};

const TERMINAL_MARKER_RE = /^gauntlet: (?:done|stuck)\b/;

export function reduceActiveWorktreeState(
  state: ActiveWorktreeState,
  event: ActiveWorktreeReducerEvent,
): ActiveWorktreeState {
  if (event.kind === "assistant_message") {
    if (state.boundPath !== null && !state.gauntletRunActive) {
      const firstLine = event.text.split(/\r?\n/).find((line) => line.trim().length > 0)?.trim() ?? "";
      if (TERMINAL_MARKER_RE.test(firstLine)) {
        return { ...state, boundPath: null };
      }
    }
    return state;
  }

  if (event.isError === true) return state;
  const details = event.details as Record<string, unknown> | undefined;
  if (!details || typeof details !== "object" || details.error) return state;

  if (event.toolName === "phase_tracker") {
    const action = details.action;
    const shipStatus = (details.phases as { ship?: { status?: unknown } } | undefined)?.ship?.status;
    const nextShipTerminal = shipStatus === "complete" || shipStatus === "skipped";
    const enteredShipTerminal = nextShipTerminal && !state.shipTerminal;

    if (action === "reset") {
      return { boundPath: null, gauntletRunActive: false, shipTerminal: false };
    }
    if (enteredShipTerminal) {
      return { boundPath: null, gauntletRunActive: false, shipTerminal: true };
    }
    if (action === "start" || action === "substep" || action === "grant_fix_rounds") {
      return { boundPath: state.boundPath, gauntletRunActive: true, shipTerminal: nextShipTerminal };
    }
    return { boundPath: state.boundPath, gauntletRunActive: state.gauntletRunActive, shipTerminal: nextShipTerminal };
  }

  if (event.toolName === "gauntlet_worktree") {
    const d = details as unknown as WorktreeToolDetails;
    if (d.action === "bind") {
      return {
        ...state,
        boundPath: d.isPrimary ? null : typeof d.path === "string" ? d.path : null,
      };
    }
    if (d.action === "release") {
      return {
        ...state,
        boundPath: null,
        gauntletRunActive: false,
      };
    }
  }

  return state;
}

export function replayActiveWorktree(entries: readonly unknown[]): ActiveWorktreeState {
  let state: ActiveWorktreeState = { ...INITIAL_ACTIVE_WORKTREE_STATE };
  for (const entry of entries) {
    if (!entry || typeof entry !== "object") continue;
    const record = entry as {
      type?: unknown;
      message?: {
        role?: unknown;
        toolName?: unknown;
        isError?: unknown;
        details?: unknown;
        content?: unknown;
      };
    };
    if (record.type !== "message" || !record.message) continue;
    const msg = record.message;
    if (msg.role === "toolResult" && typeof msg.toolName === "string") {
      state = reduceActiveWorktreeState(state, {
        kind: "tool_result",
        toolName: msg.toolName,
        isError: msg.isError === true,
        details: msg.details,
      });
    } else if (msg.role === "assistant") {
      state = reduceActiveWorktreeState(state, {
        kind: "assistant_message",
        text: textOf(msg.content),
      });
    }
  }
  return state;
}

const WorktreeParams = Type.Object({
  action: StringEnum(["bind", "release"] as const, {
    description: "Action: bind (publish linked worktree focus) or release (return focus to primary checkout)",
  }),
  path: Type.Optional(
    Type.String({
      description: "Worktree directory path (required for bind; absolute or relative to session cwd)",
    }),
  ),
});

export function registerActiveWorktree(pi: ExtensionAPI, deps: ActiveWorktreeDeps = {}): void {
  const env = deps.env ?? process.env;
  const gitFn = deps.gitFn ?? gitSync;
  const jjFn = deps.jjFn ?? jjSync;
  let state: ActiveWorktreeState = { ...INITIAL_ACTIVE_WORKTREE_STATE };

  const isTopLevel = (): boolean => Number(env.PI_SUBAGENT_DEPTH || 0) === 0;
  const isPrimaryStart = (cwd: string): boolean => checkoutOfSync(cwd, gitFn, jjFn)?.isPrimary !== false;

  const emit = (cwd: string, payload: ActiveWorktreeEvent): void => {
    if (!isTopLevel() || !isPrimaryStart(cwd)) return;
    pi.events.emit(WORKTREE_EVENT_CHANNEL, payload);
  };

  const emitPrimary = (cwd: string): PrimaryCheckout => {
    const primary = resolvePrimaryCheckout(cwd, gitFn, jjFn);
    emit(cwd, { path: primary.path, branch: primary.branch });
    return primary;
  };

  pi.registerTool({
    name: "gauntlet_worktree",
    label: "Active Worktree",
    description: "Publish active worktree focus changes on pi.events for downstream UI extensions.",
    exposure: "model-only",
    executionMode: "sequential",
    parameters: WorktreeParams,
    async execute(_toolCallId, params, _signal, _onUpdate, ctx) {
      if (params.action === "bind") {
        if (!params.path || typeof params.path !== "string" || !params.path.trim()) {
          const error = "path is required for bind";
          const details: WorktreeToolDetails = { action: "bind", error };
          return { content: [{ type: "text", text: `Error: ${error}` }], details };
        }
        const absPath = isAbsolute(params.path) ? params.path : resolve(ctx.cwd, params.path);
        const resolved = resolveActiveCheckout(absPath, gitFn, jjFn);
        if (!resolved) {
          const error = `Not a valid git or jj checkout directory: ${absPath}`;
          const details: WorktreeToolDetails = { action: "bind", error };
          return { content: [{ type: "text", text: `Error: ${error}` }], details };
        }
        const details: WorktreeToolDetails = {
          action: "bind",
          path: resolved.path,
          branch: resolved.branch,
          isPrimary: resolved.isPrimary,
        };
        state = reduceActiveWorktreeState(state, {
          kind: "tool_result",
          toolName: "gauntlet_worktree",
          details,
        });
        emit(ctx.cwd, { path: resolved.path, branch: resolved.branch });
        return {
          content: [
            {
              type: "text",
              text: `Bound active worktree: ${resolved.path}${resolved.branch ? ` (${resolved.branch})` : ""}`,
            },
          ],
          details,
        };
      }

      if (params.action === "release") {
        const primary = emitPrimary(ctx.cwd);
        const details: WorktreeToolDetails = {
          action: "release",
          path: primary.path,
          branch: primary.branch,
          isPrimary: true,
        };
        state = reduceActiveWorktreeState(state, {
          kind: "tool_result",
          toolName: "gauntlet_worktree",
          details,
        });
        return {
          content: [
            {
              type: "text",
              text: `Released active worktree to primary: ${primary.path}${primary.branch ? ` (${primary.branch})` : ""}`,
            },
          ],
          details,
        };
      }

      const error = `Unknown action: ${String(params.action)}`;
      const details: WorktreeToolDetails = { action: "release", error };
      return { content: [{ type: "text", text: `Error: ${error}` }], details };
    },
  });

  pi.on("tool_result", async (event, ctx) => {
    if (event.toolName !== "phase_tracker") return;
    const hadBound = state.boundPath !== null;
    state = reduceActiveWorktreeState(state, {
      kind: "tool_result",
      toolName: event.toolName,
      isError: event.isError,
      details: event.details,
    });
    if (hadBound && state.boundPath === null) {
      emitPrimary(ctx.cwd);
    }
  });

  pi.on("message_end", async (event, ctx) => {
    if (event.message.role !== "assistant") return;
    if (state.boundPath === null || state.gauntletRunActive) return;
    const next = reduceActiveWorktreeState(state, {
      kind: "assistant_message",
      text: textOf(event.message.content),
    });
    if (next.boundPath === null) {
      state = next;
      emitPrimary(ctx.cwd);
    }
  });

  pi.on("session_shutdown", async (_event, ctx) => {
    const hadBound = state.boundPath !== null;
    state = { ...INITIAL_ACTIVE_WORKTREE_STATE };
    if (hadBound) {
      emitPrimary(ctx.cwd);
    }
  });

  pi.on("session_start", async (event, ctx) => {
    const replayed = replayActiveWorktree(ctx.sessionManager.getBranch());
    const reason = (event as { reason?: string } | undefined)?.reason;
    if (replayed.boundPath !== null) {
      const resolved = resolveActiveCheckout(replayed.boundPath, gitFn, jjFn);
      if (resolved) {
        state = { ...replayed, boundPath: resolved.isPrimary ? null : resolved.path };
        emit(ctx.cwd, { path: resolved.path, branch: resolved.branch });
        return;
      }
      state = { ...replayed, boundPath: null };
      emitPrimary(ctx.cwd);
      return;
    }
    state = replayed;
    if (reason === "new" || reason === "resume" || reason === "fork") {
      emitPrimary(ctx.cwd);
    }
  });

  pi.on("session_tree", async (_event, ctx) => {
    const hadBound = state.boundPath !== null;
    const replayed = replayActiveWorktree(ctx.sessionManager.getBranch());
    if (replayed.boundPath !== null) {
      const resolved = resolveActiveCheckout(replayed.boundPath, gitFn, jjFn);
      if (resolved) {
        state = { ...replayed, boundPath: resolved.isPrimary ? null : resolved.path };
        emit(ctx.cwd, { path: resolved.path, branch: resolved.branch });
        return;
      }
      state = { ...replayed, boundPath: null };
      emitPrimary(ctx.cwd);
      return;
    }
    state = replayed;
    if (hadBound) {
      emitPrimary(ctx.cwd);
    }
  });
}
