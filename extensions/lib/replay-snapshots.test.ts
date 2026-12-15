import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import {
  listReplaySnapshots, replayMetadataDir, REPLAY_SNAPSHOT_CAP, REPLAY_SNAPSHOT_MAX_BYTES,
  type ReplaySnapshotRecord, snapshotStoreDir, writeReplaySnapshot,
} from "./replay-snapshots.ts";

test("council snapshots keep the newest 20 accepted changes and skip oversized UTF-8 records", (t) => {
  const metadata = mkdtempSync(join(tmpdir(), "replay-metadata-"));
  t.after(() => rmSync(metadata, { recursive: true, force: true }));
  assert.equal(REPLAY_SNAPSHOT_CAP, 20);
  assert.equal(REPLAY_SNAPSHOT_MAX_BYTES, 512 * 1024);
  assert.equal(snapshotStoreDir(metadata), join(metadata, "gauntlet", "replay-snapshots"));
  const role = "spec-council-member";
  const dir = join(snapshotStoreDir(metadata), role);
  const records: ReplaySnapshotRecord[] = Array.from({ length: 22 }, (_, i) => ({
    schema: 1, id: i.toString(16).padStart(12, "0"), repo: "team/app", role,
    captured_at: new Date(Date.UTC(2026, 0, 1, 0, 0, i)).toISOString(),
    case_validity: "verified-catch-rate", run_id: "run", round_id: `round-${i}`,
    inputs: { spec_before: `# Draft ${i}\n` },
    observed: { changed: true, audit_output: "Applied: F1", spec_after: `# Revised ${i}\n` },
  }));
  writeReplaySnapshot(metadata, records[0]);
  writeFileSync(join(dir, "000-not-a-snapshot.json"), "{}");
  for (const record of records.slice(1, 21).reverse()) writeReplaySnapshot(metadata, record);
  writeReplaySnapshot(metadata, { ...records[21], inputs: { spec_before: "\u00e9".repeat(270_000) } });
  assert.deepEqual(listReplaySnapshots(metadata, role), records.slice(1, 21).reverse());
  const files = readdirSync(dir);
  assert.ok(files.includes("000-not-a-snapshot.json"));
  assert.equal(files.length, 21);
  writeFileSync(join(dir, files.sort().at(-1)!), "{");
  writeFileSync(join(dir, files.at(-2)!), JSON.stringify({ ...records[0], id: null }));
  const warnings: string[] = [];
  assert.equal(listReplaySnapshots(metadata, undefined, message => warnings.push(message)).length, 18);
  assert.equal(warnings.length, 2);
  assert.deepEqual(readdirSync(dir).sort(), files);
});

test("linked Git and added jj workspaces resolve shared metadata without creating directories", async t => {
  const root = mkdtempSync(join(tmpdir(), "snapshot-root-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const toplevel = join(root, "added");
  const git = async (args: string[]) => {
    assert.deepEqual(args, ["rev-parse", "--path-format=absolute", "--git-common-dir"]);
    return { code: 0, stdout: `${root}/.git\n` };
  };
  assert.equal(await replayMetadataDir({ toplevel, via: "git" }, git), join(root, ".git"));
  assert.equal(await replayMetadataDir({ toplevel, via: "git" }, () => ({ code: 1, stdout: "" })), undefined);
  const jj = { toplevel, via: "jj" as const };
  assert.equal(await replayMetadataDir(jj, git), undefined);
  mkdirSync(join(toplevel, ".jj"), { recursive: true });
  assert.equal(await replayMetadataDir(jj, git), join(toplevel, ".jj"));
  mkdirSync(join(root, ".jj/repo"), { recursive: true });
  writeFileSync(join(toplevel, ".jj/repo"), "../../.jj/repo\n");
  assert.equal(await replayMetadataDir(jj, git), join(root, ".jj"));
  assert.deepEqual(readdirSync(join(root, ".jj")), ["repo"]);
});
