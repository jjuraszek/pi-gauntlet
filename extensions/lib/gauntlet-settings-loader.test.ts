import assert from "node:assert/strict";
import { after, test } from "node:test";
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { loadGauntletSettings } from "./gauntlet-settings-loader.ts";

const tempDirs: string[] = [];
after(() => { for (const d of tempDirs) rmSync(d, { recursive: true, force: true }); });
const tmp = () => { const d = realpathSync(mkdtempSync(join(tmpdir(), "settings-loader-test-"))); tempDirs.push(d); return d; };
const gitRepo = () => { const d = tmp(); execFileSync("git", ["init", "-q", d]); return d; };

test("settings resolve from the checkout root when cwd is a subdirectory (AC 2)", () => {
  const repo = gitRepo();
  mkdirSync(join(repo, ".pi"));
  mkdirSync(join(repo, "doc"));
  writeFileSync(join(repo, ".pi", "settings.json"), JSON.stringify({ piGauntlet: { specCouncil: { members: ["p/m"] } } }));
  const loaded = loadGauntletSettings(join(repo, "doc"), "/tmp/pi-gauntlet-test-agent");
  assert.equal(loaded.root, repo);
  assert.deepEqual(loaded.gauntlet.specCouncil, { members: ["p/m"] });
  assert.deepEqual(loaded.errors, []);
});

test("outside any checkout the loader falls back to cwd", () => {
  const dir = tmp();
  mkdirSync(join(dir, ".pi"));
  writeFileSync(join(dir, ".pi", "settings.json"), JSON.stringify({ piGauntlet: { flowGuards: { enforce: false } } }));
  const loaded = loadGauntletSettings(dir, "/tmp/pi-gauntlet-test-agent");
  assert.equal(loaded.root, dir);
  assert.deepEqual(loaded.gauntlet.flowGuards, { enforce: false });
});

test("each layer selects its own namespace before the repo replaces preset sections", () => {
  const agentDir = tmp(), dir = tmp();
  mkdirSync(join(dir, ".pi"));
  const preset = { telemetry: { enabled: true, remote: "preset" }, specIndex: { readLimit: 7 } };
  const repo = { telemetry: { enabled: false } };
  const merged = { telemetry: { enabled: false }, specIndex: { readLimit: 7 } };
  for (const [global, project, gauntlet, legacyLayers] of [
    [{ gauntlet: preset }, { gauntlet: repo }, merged, []],
    [{ gauntlet: preset }, { piGauntlet: repo }, merged, ["project"]],
    [{ piGauntlet: preset }, { gauntlet: repo }, merged, ["global"]],
    [{ piGauntlet: preset }, { piGauntlet: repo }, merged, ["global", "project"]],
    [{ gauntlet: preset }, { gauntlet: {}, piGauntlet: repo }, preset, []],
  ] as const) {
    writeFileSync(join(agentDir, "settings.json"), JSON.stringify(global));
    writeFileSync(join(dir, ".pi", "settings.json"), JSON.stringify(project));
    const loaded = loadGauntletSettings(dir, agentDir);
    const label = JSON.stringify([global, project]);
    assert.deepEqual(loaded.gauntlet, gauntlet, label);
    assert.deepEqual(loaded.legacyLayers, legacyLayers, label);
    assert.deepEqual(loaded.errors, [], label);
  }
});

test("settings resolve through the jj fallback in a plain jj workspace (no .git)", () => {
  const dir = tmp();
  mkdirSync(join(dir, ".jj", "repo"), { recursive: true }); // primary jj checkout marker
  mkdirSync(join(dir, ".pi"));
  mkdirSync(join(dir, "doc"));
  writeFileSync(join(dir, ".pi", "settings.json"), JSON.stringify({ piGauntlet: { specCouncil: { members: ["p/jj"] } } }));
  const jjCheckout = () => ({ toplevel: dir, isPrimary: true, via: "jj" as const });
  const loaded = loadGauntletSettings(join(dir, "doc"), "/tmp/pi-gauntlet-test-agent", jjCheckout);
  assert.equal(loaded.root, dir);
  assert.deepEqual(loaded.gauntlet.specCouncil, { members: ["p/jj"] });
  assert.deepEqual(loaded.errors, []);
});
