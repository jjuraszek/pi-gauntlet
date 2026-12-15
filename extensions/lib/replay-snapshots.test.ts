import assert from "node:assert/strict";
import { mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import {
  listReplaySnapshots, REPLAY_SNAPSHOT_CAP, REPLAY_SNAPSHOT_MAX_BYTES,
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
});
