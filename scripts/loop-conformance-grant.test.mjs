import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';

const root = new URL('../', import.meta.url);
const driver = readFileSync(new URL('skills/gauntlet/implement/loop/loop.md', root), 'utf8');
const check = readFileSync(new URL('skills/gauntlet/conformance-check.md', root), 'utf8');
const gaps = readFileSync(new URL('skills/gauntlet/conformance-gaps.md', root), 'utf8');
const conformance = [check, gaps].join('\n');
const step6 = gaps.split('6. **Converge or continue**')[1].split(/\*\*Convergence\*\*|\*\*`maxFixRounds: 0`\*\*/)[0];

test('a spent counter with no prior comparison permits one more round at every progress check', () => {
  const fallback = 'when the round before is not recoverable, take one round';
  const read = path => readFileSync(new URL(`skills/gauntlet/${path}`, root), 'utf8');
  const wave = read('implement/waves/waves.md');
  for (const [label, section] of [
    ['row', driver.split('| 2 | Unresolved row attempts')[1].split('\n')[0]],
    ['seed', driver.split('\nCount seed attempts as ')[1].split('\n')[0]],
    ['verification repair', driver.split('\n   Rerun the failing checkout')[1].split('\n')[0]],
    ['wave task and re-review', wave.split('**Spent-counter test.**')[1].split('\n')[0]],
    ['conformance', step6],
  ]) assert.ok(section.includes(fallback), label);
  assert.match(wave, /Wave reaches `4 \+ N` re-reviews[^\n]+apply the same spent-counter test/);
});

test('both engines buy one more conformance round only on progress at the cap', () => {
  for (const token of ['newly `DELIVERED`', 'newly passing', 'Critical or Moderate finding gone',
    'when the block is live', 'phase_tracker({ action: "grant_fix_rounds", rounds: 1, reason: "<what the last round closed>" })',
    'closureReview.enforce` is false', 'continue without a call', 'an error reply',
    'gauntlet: gate=verify/step-6', 'human explicitly approves N more rounds']) assert.ok(step6.includes(token), token);
  assert.match(step6, /Give each gap's verdict for each round under `Problem:` and the input needed to proceed under `Needs:`; no menu\./);
  assert.doesNotMatch(driver, /rounds: <allowance - used>|funds conformance rounds from the allowance/);
  assert.match(conformance, /\*\*`maxFixRounds: 0`\*\*: skip implementer repair waves only/);
  assert.ok(Buffer.byteLength(driver) < 45_000, 'extract the driver before crossing 45 KB');
  for (const text of [check, gaps]) {
    assert.ok(Buffer.byteLength(text) < 40_000);
    assert.ok(text.trimEnd().split('\n').length < 450);
  }
});

test('conformance closure and its callers do not treat exhaustion alone as a stop', () => {
  const read = path => readFileSync(new URL(`skills/gauntlet/${path}`, root), 'utf8');
  for (const [path, text] of [
    ['implement/loop/loop.md', driver.split('\n3. Complete verify only')[1].split('\n')[0]],
    ['implement/waves/waves.md', read('implement/waves/waves.md').split('## After All Tasks Complete\n')[1].split('## Red Flags')[0]],
    ['verify/verify.md', read('verify/verify.md').split('| Intent delivered (loop closed) |')[1].split('\n')[0]],
    ['conformance-gaps.md (opt-out)', gaps.split('**`maxFixRounds: 0`**:')[1].split('\n\n')[0]],
    ['conformance-check.md (closure)', check.split('\n## Closure / conformance\n')[1].split('\n### ')[0]],
  ]) {
    assert.doesNotMatch(text, /exhaust\w*/i, path);
    assert.match(text, /step 6/i, path);
  }
});

test('active Amend-grant settles eligible accept and rescope gaps in verify via amendment-surface', () => {
  const amendment = readFileSync(new URL('skills/gauntlet/amendment-surface.md', root), 'utf8');
  assert.match(conformance, /amendment-surface\.md/);
  assert.match(conformance, /pre-grant eligibility/i);
  assert.match(conformance, /Standing amend permission active:.*unconfirmed.*`delivered:`.*`in-scope \(partial\):`.*OPEN.*`ship\/carried-open`/);
  assert.match(conformance, /\*\*Amend-grant:\*\*/);
  assert.match(conformance, /granted/);
  assert.match(conformance, /ship\/carried-open/);
  assert.match(conformance, /unnamed.*external|external.*action/i);
  assert.match(conformance, /What the run decided on its own/);
  assert.match(conformance, /--amends-stop/);
  assert.match(conformance, /reopened/);
  assert.match(amendment, /pre-grant eligibility/i);
  assert.match(amendment, /Protected redraws/);
  assert.match(amendment, /UNAUTHORIZED/);
  assert.match(amendment, /## Design/);
  assert.match(amendment, /deviates:/);
  assert.match(amendment, /never deleting.*AC row|without deleting.*row/i);
});

test('conformance checks the current share and reports only outstanding partial destinations', () => {
  const reviewer = readFileSync(new URL('agents/conformance-reviewer.md', root), 'utf8');
  assert.match(reviewer, /`delivered:`.*no `Rn`.*recorded in spec\? yes/);
  assert.match(reviewer, /malformed.*`DRIFTED`.*`recommended: fix`/);
  assert.match(reviewer, /Apply the coverage rule.*declared share.*`CONFORMS`/);
  assert.match(conformance, /AC<n> partial - deferred to <ref>.*omit.*`; delivered:`/i);
  const ship = readFileSync(new URL('skills/gauntlet/ship/ship.md', root), 'utf8');
  assert.match(ship, /Deferred\/deviates per spec: .*`; deferred:`.*`; delivered:`/);
  for (const path of ['skills/gauntlet/stale-specs.md', 'agents/stale-spec-judge.md']) {
    assert.match(readFileSync(new URL(path, root), 'utf8'), /sibling slice.*`still true`.*contradict/i, path);
  }
});

test('conformance-check runs one unified verify closure without Convergence or late demotion', () => {
  // Parallel R0 audit, partial-batch retry, and REJECT guard
  assert.match(conformance, /parallel/i);
  assert.match(conformance, /wave-reviewer/);
  assert.match(conformance, /previous-code-review-head/);
  assert.match(conformance, /REJECT/);
  assert.match(conformance, /retry only the failed reviewer once/i);

  // Cross-report reconciliation and one-batch consecutive amend-only cycle limit
  assert.match(conformance, /cross-report reconciliation/i);
  assert.match(conformance, /one consecutive amend-only/i);

  // Serial certificate groups and precondition-unavailable stop for blocking Fn/check failures
  assert.match(conformance, /Parallel-safe:/);
  assert.match(conformance, /Gn.*Fn|Fn.*Gn/i);
  assert.match(conformance, /Verify repair commit/);
  assert.match(conformance, /regardless of recommendation[^\n]*redraw/i);
  const retry = conformance.split('**Partial-batch retry.**')[1].split('\n')[0];
  assert.match(retry, /malformed output\/certificate.*retry only the failed reviewer once.*stop at `verify\/step-6` before selecting any repairs/);
  assert.doesNotMatch(conformance, /malformed after one re-ask makes every pair conflict/);
  assert.match(step6, /unattempted finish-time projection[^\n]*OPEN/i);

  // Mandatory post-repair verification: integrated HEAD check, delta conformance, delta wave-reviewer
  assert.match(conformance, /<audited-base>\.\.HEAD/);
  assert.match(conformance, /<previous-code-review-head>\.\.HEAD/);
  assert.match(conformance, /## Fix delta/);
  assert.match(conformance, /delta is author work/);
  assert.match(conformance, /whole-diff minors:/);
  assert.match(conformance, /amended.*clause/i);
  assert.match(conformance, /late missed requirement/i);

  // Unified verify/step-6 cause-to-reply table
  assert.match(conformance, /Stop cause/);
  assert.match(conformance, /Accepted replies/);

  // Convergence and late-finding recommended: none demotion removed; preflight and spec-marks retained
  assert.doesNotMatch(conformance, /\bConvergence\b/);
  assert.doesNotMatch(conformance, /first reported.*outside the repairs|late finding outside the repairs/i);
  assert.match(conformance, /recommended: none/);
  assert.match(conformance, /spec-marks:/);
});

test('step 6 re-partitions (including consecutive amend-only limit) before evaluating closure', () => {
  const repartitionIdx = step6.search(/re-run the partition \(steps 1-5/i);
  const amendLimitIdx = step6.search(/consecutive amend-only/i);
  const closureIdx = step6.indexOf('## Closure / conformance');
  assert.ok(repartitionIdx >= 0, 'step 6 must re-run partition steps 1-5');
  assert.ok(amendLimitIdx >= 0, 'step 6 must enforce the consecutive amend-only cycle limit');
  assert.ok(closureIdx >= 0, 'step 6 must state the closure condition');
  assert.ok(repartitionIdx < closureIdx, 're-partition must precede closure evaluation');
  assert.ok(amendLimitIdx < closureIdx, 'consecutive amend-only guard must precede closure evaluation');
  assert.match(step6, /finish-time `fix-now` entry only[^\n]*unattempted finish-time projection[^\n]*OPEN/i);
});

test('maxFixRounds: 0 skips only implementer repair waves and still runs step 5 delta audit after granted amends', () => {
  const zeroNote = conformance.split('**`maxFixRounds: 0`**:')[1].split('\n\n')[0];
  assert.doesNotMatch(zeroNote, /skip this loop entirely/i);
  assert.match(zeroNote, /skip implementer repair waves only/i);
  assert.match(zeroNote, /granted spec amend[^\n]*step 5[^\n]*bounded delta `conformance-reviewer` audit/i);
});
