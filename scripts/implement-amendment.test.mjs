import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('only ledger consent edits and batch preparation load the loop stop procedure', () => {
  const text = read('skills/gauntlet/amendment-surface.md');
  const pointer = text.split('\n').find(line => line.includes('`implement/loop/human-stop.md`'));
  assert.match(pointer, /At .*consent edit or batch preparation.*resolved plan directory.*`# Ledger - loop engine`.*reuse the full procedure of `implement\/loop\/human-stop\.md` only if it is still available in the current context; otherwise read it in full now with `read` at its absolute path before acting\. Stop on an unreadable file naming its path; never reconstruct it\./);
  assert.match(pointer, /Decoding the grant at seed or restore triggers no read/);
  for (const site of ['**Writers.**', '## 1. Prepare']) assert.ok(text.indexOf(pointer) < text.indexOf(site));
  assert.match(read('skills/gauntlet/implement/loop/unreachable-returns.md'), /At the start of the amendment, reuse the full procedure of \[`human-stop\.md`\]\(human-stop\.md\) only if it is still available in the current context; otherwise read it in full now with `read` at its absolute path before acting\. Stop on an unreadable file naming its path; never reconstruct it\. Form one amend item/);
});

test('plan-writer keeps write and edit tools and ordinary planning contract', () => {
  const text = read('agents/plan-writer.md');
  assert.equal(text.match(/^---\n[\s\S]*?\n---/)[0], `---
name: plan-writer
description: Writes, checks, and repairs the gauntlet implementation plan for one approved spec in a fresh context; the plan file is its only output. Dispatched only by the gauntlet plan step or gauntlet-performance forward evaluation; not for direct dispatch.
tools: read, grep, find, ls, bash, edit, write, plan_check
inheritProjectContext: false
inheritSkills: false
completionGuard: true
systemPromptMode: replace
---`);
  assert.equal(text.includes('## Implement-only amendment modes'), false);
  for (const marker of ['four absolute paths', '`Findings:`', '`Amend:`', 'preserve every task title and wave position', 'Never call `plan_tracker`, `phase_tracker`, or `subagent`']) assert.ok(text.includes(marker), marker);
});

test('handoff and implement entry establish originals with path-scoped staging', () => {
  const plans = read('skills/gauntlet/plan/plan.md');
  const handoff = plans.slice(plans.indexOf('\n## Execution Handoff\n'));
  assert.ok(handoff.indexOf('git -C') < handoff.indexOf('action: "init"'));
  assert.match(handoff, /status --porcelain -- "<home-relative plan path>"/);
  assert.ok(handoff.indexOf('status --porcelain') < handoff.indexOf('add --'));
  assert.match(handoff, /On empty output, skip staging and commit/);
  assert.match(handoff, /Stop on any status, staging or commit failure/);
  assert.match(handoff, /add -- "<home-relative plan path>"/);
  assert.match(handoff, /commit -F - -- "<home-relative plan path>"/);
  assert.ok(handoff.includes('compose the plan message from the spec H1 and bound ticket'));
  assert.ok(handoff.includes('[Subject, Body and Word sources](../commit-message.md)'));
  assert.ok(handoff.includes('supplying the composed message on stdin'));
  const prerequisites = read('skills/gauntlet/implement/waves/waves.md').split('## Prerequisites')[1].split('## Fix delta')[0];
  assert.match(prerequisites, /status --porcelain -- "<home-relative plan path>" "<home-relative spec path>"/);
  assert.match(prerequisites, /add -- "<home-relative plan path>" "<home-relative spec path>"/);
});

test('amendment-surface uses one unified main-loop path for every caller', () => {
  const text = read('skills/gauntlet/amendment-surface.md');
  for (const retired of [
    '## Implement-local maintenance boundaries',
    'Implement callers only, with a task plan',
    'Amend-prepare:',
    'Amend-apply:',
    'APPLY_SCHEMA',
    'the main loop never edits the plan text',
    'anchor repair (the `plan-writer` amend dispatch',
  ]) {
    assert.equal(text.includes(retired), false, `retired token still present: ${retired}`);
  }
  for (const required of [
    'edit affected plan entries directly with `edit`',
    'dispatch `plan-writer`',
    '`Amend:`',
    'plan_check({ planPath })',
    'reconcile `plan_tracker`',
    'Commit spec + plan together',
    '**Amend-grant:**',
    '**Value decoding**',
    '# Ledger - loop engine',
    'Preserve scope indices on disposition-only amendments',
  ]) {
    assert.ok(text.includes(required), `missing required token: ${required}`);
  }
});
