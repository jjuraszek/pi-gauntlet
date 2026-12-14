import assert from "node:assert/strict";
import { test } from "node:test";
import type { Theme } from "@earendil-works/pi-coding-agent";
import { ThemedTextWidget } from "./themed-text-widget.ts";

const dark = { muted: 94, accent: 92 };
const light = { muted: 34, accent: 32 };
const ansi = (code: number, text: string) => `\x1b[${code}m${text}\x1b[39m`;

function fixture() {
  let calls = 0;
  let palette = dark;
  const theme = {
    fg(role: string, text: string) {
      return ansi(palette[role as keyof typeof dark], text);
    },
  };
  const widget = new ThemedTextWidget(theme as unknown as Theme, (t) => {
    calls++;
    return `${t.fg("muted" as Parameters<Theme["fg"]>[0], "Label:")} ${t.fg("accent" as Parameters<Theme["fg"]>[0], "value")}`;
  });
  return {
    widget,
    theme,
    setPalette: (next: typeof dark) => { palette = next; },
    calls: () => calls,
  };
}

test("ThemedTextWidget refreshes styled output after invalidation", () => {
  const { widget, setPalette } = fixture();
  assert.equal(widget.render(40)[0].trimEnd(), `${ansi(dark.muted, "Label:")} ${ansi(dark.accent, "value")}`);
  for (const palette of [light, dark]) {
    setPalette(palette);
    widget.invalidate();
    assert.equal(widget.render(40)[0].trimEnd(), `${ansi(palette.muted, "Label:")} ${ansi(palette.accent, "value")}`);
  }
});

test("ThemedTextWidget reuses cached lines on same-width renders without re-formatting", () => {
  const { widget, calls, setPalette } = fixture();
  const first = widget.render(40);
  assert.equal(calls(), 1);
  assert.strictEqual(widget.render(40), first);
  assert.equal(calls(), 1);

  setPalette(light);
  widget.invalidate();
  const second = widget.render(40);
  assert.equal(calls(), 2);
  assert.strictEqual(widget.render(40), second);
  assert.equal(calls(), 2);
});

test("ThemedTextWidget coalesces repeated invalidations before and after initial render", () => {
  const { widget, calls, setPalette } = fixture();
  for (const [i, palette] of [light, dark].entries()) {
    widget.invalidate();
    setPalette(palette);
    widget.invalidate();
    assert.equal(calls(), i);
    assert.equal(widget.render(40)[0].trimEnd(), `${ansi(palette.muted, "Label:")} ${ansi(palette.accent, "value")}`);
    assert.equal(calls(), i + 1);
  }
});

test("ThemedTextWidget rewraps on width change without re-formatting", () => {
  const { widget, calls } = fixture();
  assert.equal(widget.render(40).length, 1);
  assert.equal(calls(), 1);
  assert.ok(widget.render(6).length > 1);
  assert.equal(calls(), 1);
});

test("ThemedTextWidget invalidates base line cache even when text is unchanged", () => {
  const { widget } = fixture();
  const before = widget.render(40);
  widget.invalidate();
  const after = widget.render(40);
  assert.notStrictEqual(after, before);
  assert.deepEqual(after, before);
});

test("ThemedTextWidget stays stale and retries after a formatting error", () => {
  const { widget, theme, setPalette } = fixture();
  widget.render(40);
  const originalFg = theme.fg;
  theme.fg = () => { throw new Error("theme broken"); };
  widget.invalidate();
  assert.throws(() => widget.render(40), /theme broken/);
  theme.fg = originalFg;
  setPalette(light);
  assert.equal(widget.render(40)[0].trimEnd(), `${ansi(light.muted, "Label:")} ${ansi(light.accent, "value")}`);
});
