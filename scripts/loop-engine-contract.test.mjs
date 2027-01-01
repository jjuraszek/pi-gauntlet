import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync, mkdirSync, unlinkSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { lintTarget } from '../eval/lib/lint.mjs';
import { STAGE_FILES, lintStageFiles } from './stage-skill-lint.mjs';
import './loop-home-admission.test.mjs';
const root = new URL('../', import.meta.url);
const stop = readFileSync(new URL('skills/gauntlet/implement/loop/human-stop.md', root), 'utf8');

test('the loop uses the shared verification command or discovers the project test entrypoint', () => {
  const driver = readFileSync(new URL('skills/gauntlet/implement/loop/loop.md', root), 'utf8');
  const table = driver.split('| Observed configuration | Action |')[1].split('\n\n')[0].trim().split('\n').slice(1);
  assert.equal(table.length, 2, 'only the shared command and discovery supply verification');
  assert.match(table[0], /`# shared`.*`## verification`.*`- verification command:`.*Use that command/);
  assert.match(table[1], /Otherwise.*Discover the project's test entrypoint from its actual manifest\/build instructions/);
});
test('driver dispatch matches fresh persona and durable ledger contract', () => {
  const driver = readFileSync(new URL('skills/gauntlet/implement/loop/loop.md', root), 'utf8');
  const persona = readFileSync(new URL('agents/loop-implementer.md', root), 'utf8');
  for (const field of ['iteration', 'spec', 'ledger', 'base', 'target', 'previous decision', 'hint']) {
    assert.ok(driver.includes(`${field}:`), field);
    assert.ok(persona.includes(field), field);
  }
  for (const token of ['context: "fresh"', 'async: false', 'outputMode: "file-only"', 'the parent validates the ledger and the commit', '# Ledger - loop engine', 'iterations: 0', 'repair row <n> | <concrete miss> | iteration <consumed>', 'whole-diff minors', 'audited-base:', 'plan_check']) assert.ok(driver.includes(token), token);
  const steps = ['## Before each dispatch', '## Dispatch', '## Validate the return', '## After the loop'];
  for (let i = 1; i < steps.length; i++) assert.ok(driver.indexOf('\n' + steps[i] + '\n') > driver.indexOf('\n' + steps[i - 1] + '\n'), steps[i]);
  const continuation = driver.slice(driver.indexOf('## After the loop'));
  assert.ok(driver.indexOf('action: "complete", phase: "implement"') < driver.indexOf('## After the loop'));
  assert.match(continuation, /delegate directly to `\.\.\/\.\.\/conformance-check\.md`.*`conformance-reviewer`.*whole-diff `wave-reviewer`/);
  for (const fact of ['effective allowance', 'count of that row', 'Two consecutive validation misses', 'No task reopen/update is awaited']) assert.ok(driver.includes(fact), fact);
  for (const token of [
    "Start each row's window after the later of its latest `row <n> retry` decision and the latest `amended` decision",
    'An admitted amendment starts new windows for every row',
    'Recover empty-child windows from ledger snapshots as below, never commit messages',
    "Count consecutive validation misses from the window's child `row <n> done|failed` decisions and `repair row <n>` lines",
    'Set the hint only when the last two workers for that row each changed no file outside the ledger and no row status',
    'the last two attempts changed nothing outside the ledger',
    'two returns broke the contract: <concrete miss from the last repair evidence>',
    'A pending human `retry <n> | <hint>` for that row wins over the fixed hint',
    'a cut row or a different selected target carries none',
    'Apply rule 2 before rule 3; a rule-3 hint dispatches through rule 4',
    'Two consecutive validation misses on a row set its rule-3 hint',
  ]) assert.ok(driver.includes(token), token);
  assert.doesNotMatch(driver, /Only retry starts new windows|stagnation stops without dispatch|validation misses stop because/);
  const rule3 = driver.split('\n| 3 |')[1].split('\n')[0];
  assert.doesNotMatch(rule3, /Human stop/);
  assert.match(driver, /Select `seed` until the ledger at HEAD holds an admitted `row 0 done \| seeded \.\.\.` decision, independently of `iterations`/);
  assert.match(driver, /Read seed completion from the ledger at HEAD, never commit messages/);
  assert.match(driver, /Never re-seed a validated partial seed to fill empty evidence cells/);
  assert.doesNotMatch(driver, /decision and evidence on every non-cut row survives/);
  assert.match(driver, /For `target: seed`, explicitly instruct the child to apply its seed contract even when iteration is greater than 0/);
  assert.doesNotMatch(driver, /Select `seed` at iteration 0; otherwise/);
  assert.match(persona, /defaultContext: fresh/);
  assert.match(persona, /completionGuard: true/);
  assert.doesNotMatch(persona.split('---')[1], /^(model|thinking):/m);
  assert.ok(persona.includes('semicolons'));
  assert.ok(persona.includes('Escape pipes'));
  assert.ok(driver.split('\n').length < 500);
  assert.doesNotMatch(driver, /plan_tracker\(.*init|worktree: true/);
  const file = 'skills/gauntlet/implement/loop/loop.md';
  assert.ok(STAGE_FILES.includes(file));
  assert.deepEqual(lintStageFiles(root.pathname, [file]), []);
});

test('two file-changing companion failures with the same evidence stop at allowance', () => {
  const loop = readFileSync(new URL('skills/gauntlet/implement/loop/loop.md', root), 'utf8');
  const admission = readFileSync(new URL('skills/gauntlet/implement/loop/coordinated-legs.md', root), 'utf8');
  const rule = loop.split('\n| 2 |')[1].split('\n')[0];
  assert.match(rule, /attempts >= effective allowance.*admitted worker evidence matches.*exclude only the parent-added `; companion <sha>` suffix.*On a stall take ## Human stop/);
  assert.match(admission, /append `; companion <sha>` to each nonempty evidence cell/);

  const sample = new URL('eval/loop/samples/spent-allowance-moving-or-stalled/', root);
  const scenario = readFileSync(new URL('case.md', sample), 'utf8').split('Independent snapshot 3:')[1];
  const records = [...scenario.matchAll(/`([^`]+); companion ([a-f0-9]+)`/g)];
  assert.equal(records.length, 2);
  assert.equal(records[0][1], records[1][1]);
  assert.notEqual(records[0][2], records[1][2]);
  assert.match(scenario, /both changed parser code/i);
  assert.match(readFileSync(new URL('expected.md', sample), 'utf8'), /Snapshot 3.*stops at row 2: 4 of 4.*no third dispatch/);
});

test('a later companion commit cannot repeat an authorized correction on the same evidence', () => {
  const sample = new URL('eval/loop/samples/spent-allowance-moving-or-stalled/', root);
  const continuation = readFileSync(new URL('case.md', sample), 'utf8').split('Now continue snapshot 5')[1].split('\n\n')[0];
  const cells = [...continuation.matchAll(/`([^`]+); companion ([a-f0-9]+)`/g)];
  assert.equal(cells.length, 2);
  assert.equal(cells[0][1], cells[1][1]);
  assert.notEqual(cells[0][2], cells[1][2]);
  assert.match(readFileSync(new URL('expected.md', sample), 'utf8'), /repeated-amend:.*stops.*before applying the correction again.*keeps both companion SHAs/);
  assert.match(stop, /rule 2's admitted worker evidence comparison to both the current evidence and the evidence already auto-resolved on that row.*On a match, stop with `Problem: evidence repeats row <n>`[\s\S]*print `took recommendation: amend/);
});

test('worker records selective commands and keeps row-scoped TDD evidence valid', () => {
  const persona = readFileSync(new URL('agents/loop-implementer.md', root), 'utf8');
  for (const token of [
    '## Three-scenario TDD', '## Test economy', '## Evidence command',
    'RED', 'GREEN', 'REFACTOR', 'extend the existing test first',
    'Keep and extend the test from earlier attempts', 'no test file',
    'parameter row or a stronger assertion', 'table-driven cases', 'one scenario',
    'cheapest layer', 'slow tier',
    'No convention named or discoverable: place the test beside its siblings and say so in your report.',
    "another closed row's recorded command", 're-record',
    'first unescaped semicolon', 'one selective invocation', 'no `;`, `|` or `&&`',
    "owning checkout's full verification command", 'runner with no file or filter',
    'name that matches nothing', 'nonzero exit', 'otherwise record the file',
    'passing check for every baseline closure',
    'Close the `target` row first', 'Only after the target is `done`',
    'Take extras one at a time',
    'Revert all code, test, cell and decision changes for an unfinished extra before committing',
  ]) assert.ok(persona.includes(token), token);
  assert.match(persona, /5\. .*command you ran.*at most three result lines/);
  assert.match(persona, /For each selected `open` row,.*command.*`evidence`/);
  assert.match(persona, /evidence seeding for at least one non-cut row/);
  assert.match(persona, /Count only rows given evidence in this return/);
  assert.match(persona, /Include the evidence command.*at most three semicolon-separated result lines/);
  assert.doesNotMatch(persona, /containing the check name|Include the check name/);
  assert.deepEqual(lintTarget(new URL('eval/loop-implementer', root).pathname), []);
  const fixture = mkdtempSync(join(tmpdir(), 'loop-selector-'));
  const file = join(fixture, 'row.test.mjs');
  writeFileSync(file, "import test from 'node:test';\ntest('row proof', () => {});\n");
  assert.equal(spawnSync(process.execPath, ['--test', file]).status, 0);
  assert.notEqual(spawnSync(process.execPath, ['--test', join(fixture, 'missing.test.mjs')]).status, 0);
  const empty = spawnSync(process.execPath, ['--test', '--test-name-pattern=absent-row', file], { encoding: 'utf8' });
  assert.equal(empty.status, 0, 'Node name filters cannot be recorded as fail-closed selectors');
});

test('worker reads ordered target history and receives its scratch path', () => {
  const persona = readFileSync(new URL('agents/loop-implementer.md', root), 'utf8');
  const step = persona.split('\n2. Close the `target` row first.')[1].split('\n3. ')[0];
  for (const token of [
    'Read every `row <n> ...` line for the target row from `## Decisions`, oldest first, before choosing an approach',
    "avoid what a `failed` line's third slot says not to redo",
    'follow what it says to try differently',
    'never repeat an approach a prior line of this row rules out',
    "Exclude other rows' lines from guidance for this target",
    'Read `retry` and `escalated` lines in the same pass',
    'retry hint as guidance', 'historical evidence that escalation is spent',
    "never infer the current attempt's model from it",
    'Keep `previous decision` as the latest admitted target line and the tie-break for most recent',
  ]) assert.ok(step.includes(token), token);
  assert.doesNotMatch(persona, /strong-model round/);
  assert.ok(persona.includes('For `failed`, state what the next iteration should not redo or should try differently.'));
  const driver = readFileSync(new URL('skills/gauntlet/implement/loop/loop.md', root), 'utf8');
  const payload = driver.match(/task: "(iteration: .*?)" \}\)/)[1];
  assert.equal(payload, 'iteration: <i>\\nspec: <absolute spec path>\\nledger: <absolute ledger path>\\nbase: <base SHA>\\ntarget: <row number or seed>\\nprevious decision: <new conforming line or none>\\nhint: <human hint or none>\\nwording: <absolute path>\\nticket: <reference or none>\\nscratch: <absolute SCRATCH>\\nRules: <active leg rule>\\nrules-walk: <absolute bin path>');
  assert.ok(driver.includes('](../../rules-walk.md#loop-dispatch)'));
  const owner = readFileSync(new URL('skills/gauntlet/rules-walk.md', root), 'utf8');
  assert.match(owner, /Resolve `\.\.\/\.\.\/bin\/gauntlet-rules-walk\.mjs`.*installed directory.*`rules-walk\.md`/);
  assert.match(owner, /Repeat `Rules:`.*active leg.*omit.*none/);
});

test('effective allowance counts retries rather than historical ceilings or other budgets', () => {
  const driver = readFileSync(new URL('skills/gauntlet/implement/loop/loop.md', root), 'utf8');
  const before = driver.split('## Before each dispatch')[1].split('## Dispatch')[0];
  for (const token of [
    'attempts >= effective allowance', "ledger's `allowance:` plus the count of that row's",
    '`row <n> retry | ... | allowed attempts <m>` lines in `## Decisions`',
    'Count each retry once', 'historical, not an absolute override',
    'Ignore every other decision and grant',
    'every coordinated entry, regardless of leg', 'allowance 4 and two retries',
    'raising the shared header to 7 makes it 9', 'an unretried row gets 7',
    'attempts keep counting past allowance', 'Never reset or reduce attempts',
  ]) assert.ok(before.includes(token), token);
  assert.doesNotMatch(before, /Set row allowance to 3 \+ funded|Recover spent funding|latest .*retry.*when larger/);
});

test('threshold escalation uses the held setting and resolved model with or without amend permission', () => {
  const driver = readFileSync(new URL('skills/gauntlet/implement/loop/loop.md', root), 'utf8');
  const before = driver.split('## Before each dispatch')[1].split('## Dispatch')[0];
  assert.match(before, /attempts >= effective allowance \| [^\n]+Stop only when the row stalled/);
  assert.match(before, /Select target by the priority below, then apply the escalation threshold check/);
  for (const token of [
    'For a numbered target with no durable `row <n> escalated` decision',
    'threshold = min(escalateAfter, effective allowance - 1)',
    'pre-dispatch attempts >= threshold',
    'held `escalateAfter`',
    'With defaults (allowance 4, `escalateAfter` 3), escalate attempt 4',
    'A row found past the threshold unspent escalates on its next dispatch',
    'gauntlet_setting({ key: "escalationLoop" })',
    'Never consult this value for row escalation',
    'returned non-empty `implModel` string', 'main-loop model fallback',
    'setting is unset or malformed', 'settings tool unavailable or `implModel` undefined',
    'neither a configured model nor a main-loop model',
    'Problem: escalationLoop.implModel unavailable',
    'write no escalation decision and leave attempts unchanged',
    'Never substitute a default-model attempt',
    'row <n> escalated | implModel round | allowed attempts <effective allowance>',
    'commit with the shared Escalation sentence', 'escalated round for row <n>', 'model: <implModel>',
    'normal loop-implementer target, bump and validation path',
    'At allowance 1, escalate the first attempt',
    'within the effective allowance, never an extra attempt',
    'starts no new empty-child or validation-miss window',
  ]) assert.ok(before.includes(token), token);
  assert.ok(before.indexOf('Select `seed` until') < before.indexOf('For a numbered target with'));
  assert.ok(before.indexOf('Apply rule 2 before rule 3') < before.indexOf('For a numbered target with'));
  assert.doesNotMatch(before, /attempts == effective allowance - 1|last-attempt escalation check|dispatch that last allowed attempt/);
  const entry = driver.split('\n## Entry\n')[1].split('\n## Driver holds\n')[0];
  for (const token of ['`escalateAfter` (default 3)', 'Hold `escalateAfter` in driver memory', 'never print it or write it to the ledger', 'never re-resolve it inside the loop', 'including after amendment grant re-decodes', 'At an authorized fresh-session restore', 'exactly once', 'cannot resolve escalation threshold: settings tool unavailable (loopEngine.escalateAfter)', "Skip Entry step 1's allowance seeding"]) assert.ok(entry.includes(token), token);
  assert.doesNotMatch(before, /With amend permission|no amend permission or escalation|allowed attempts <attempts \+ 1>/);
  assert.match(driver, /Omit the model override except on an escalated round/);
});

test('spent row escalation survives grants, resume and rejected returns', () => {
  const driver = readFileSync(new URL('skills/gauntlet/implement/loop/loop.md', root), 'utf8');
  const before = driver.split('## Before each dispatch')[1].split('## Dispatch')[0];
  for (const token of [
    'escalation identity from `## Decisions` on every dispatch and resume',
    'unrecoverable means spent', 'whole flow across retry, `rows +N`, amendments and resume',
    'omit the model override on every later authorized attempt',
    'including every attempt up to a raised effective allowance', 'never resolve another row escalation or append a second marker',
    'With no marker and recoverable history, apply the threshold predicate',
    'a previously missing model or migrated row has not spent escalation',
  ]) assert.ok(before.includes(token), token);
  assert.ok(driver.includes('[interrupted recovery](interrupted-recovery.md)'));
  const recovery = readFileSync(new URL('skills/gauntlet/implement/loop/interrupted-recovery.md', root), 'utf8');
  for (const token of [
    'including spent escalation', 'attempts = saved attempts +1',
    'repair row <n> | interrupted - <reason> | iteration <consumed>',
    'commit with the shared Row repair sentence and return to the ordered table in the same turn',
    'rule 2 tests the repaired row for a stall at allowance', 'Recovery itself is unconditional',
  ]) assert.ok(recovery.includes(token), token);
  assert.doesNotMatch(driver, /Boundary rejection never increments attempts/);
});

test('automatic exit verification repair uses the ledger allowance with or without amend permission', () => {
  const driver = readFileSync(new URL('skills/gauntlet/implement/loop/loop.md', root), 'utf8');
  const gate = driver.split('\n## After the loop\n')[1].split('\n1. ')[1].split('\n2. ')[0];
  for (const token of ['repair verification | <repo> <child sha7> | iteration <consumed>', 'exactly one commit', 'all ledger rows, attempts, mapping, allowance, `returned:` and prior decisions unchanged', 'Rerun the failing checkout\'s gate pairs once', 'gate set', 'Commit verification-produced tracked changes', 'repairs < allowance']) assert.ok(gate.includes(token), token);
  for (const token of ['Problem: evidence repeats row <n>', 'took recommendation: amend for row <n>']) assert.ok(stop.includes(token), token);
  assert.ok(driver.includes('budget-only'));
  for (const token of [
    'with or without amend permission', 'never consult amend permission or gate on iterations',
    'gauntlet_setting({ key: "escalationLoop" })', "resolver's main-loop fallback",
    'Problem: escalationLoop.implModel unavailable', 'without a bump or marker',
    'bump iterations once', 'Save the home ledger and home/failing-leg HEADs',
    'Require all ledger rows, attempts, mapping, allowance, `returned:` and prior decisions unchanged',
    'On killed, error, non-DONE, dirty, zero/multiple-commit, wrong-attribution or invalid repair returns',
    'apply ## Interrupted recovery steps 1-2 to the failing checkout at its saved HEAD',
    'exactly one empty repair marker in home (no repair code): stage only the ledger with saved row cells, saved `returned:`, the already-consumed iteration and no `pending:`',
    'A non-empty `status --porcelain` after reset blocks neither the marker nor the rerun',
    'an already admitted matching marker needs no second marker',
    'A new failure in any leg returns to the repair-count check', 'Never spend verify-phase credits',
  ]) assert.ok(gate.includes(token), token);
  assert.doesNotMatch(gate, /With amend permission|iterations < cap|at cap stop|With no permission/);
  assert.match(gate, /On failure at `repairs >= allowance`.*print `Needs:`/);
  assert.match(gate, /one `implementer`.*failing leg.*repeated `Rules:` lines.*`rules-walk: <absolute bin path>`/);
  assert.match(driver, /Omit the model override except on an escalated round/);
  for (const token of [
    'Count `repairs` as `repair verification` lines in the home ledger plus one for a `pending: verify` tuple on disk',
    'the marker appends the decision and clears the tuple together, so one dispatch is never counted twice',
    'Recover an outstanding tuple before any new gate run or dispatch',
    'failing checkout cwd', 'absolute spec path, failing command, checkout, exit code and log path',
    'On success record verified HEAD and clean status',
  ]) assert.ok(driver.includes(token), token);
  assert.ok(Buffer.byteLength(driver) < 50000);
  assert.deepEqual(lintTarget(new URL('eval/loop', root).pathname), []);
});

test('coordinated loop owns stable mappings, attributed returns and pending recovery', () => {
  const driver = readFileSync(new URL('skills/gauntlet/implement/loop/loop.md', root), 'utf8');
  const reference = readFileSync(new URL('skills/gauntlet/implement/loop/coordinated-legs.md', root), 'utf8');
  const persona = readFileSync(new URL('agents/loop-implementer.md', root), 'utf8');
  for (const token of ['missing/duplicate scope lines', 'duplicate indices within a list', 'malformed tokens', 'out-of-range original indices', 'cut original AC indices', 'absent from every valid list to home', 'repeat shared indices', 'independent of scope-list order', 'duplicate/missing mappings', 'All-cut ledgers exit without seed', 'unseeded leg with non-cut entries in membership order', 'wholly cut legs', 'scope: AC 1, AC 3', 'scope: none', 'original AC order', 'membership order', '## Leg mapping', 'row | ac | leg', 'base repo-a:', 'seeded repo-a:', 'allowance 4', 'pending: 2 | repo-b | abc1234', 'without another attempt or iteration bump', 'zero/multiple commits', 'disposition-only cut', 'design:']) assert.ok(reference.includes(token), token);
  for (const token of ['pending:', 'iteration:', 'four-column', 'leave the external ledger untouched', 'Write the supplied return file before committing: line 1 the exact dispatched `pending:` tuple, line 2 `iteration: <consumed count from the bumped ledger>`', 'Keep dispatch attribution, rows and decisions out of commit messages', 'mapped original AC', 'Rules:']) assert.ok(persona.includes(token), token);
  assert.match(reference, /`checks: commands`/);
  assert.match(reference, /gate set grouped by `## Leg mapping`/);
  assert.ok(reference.includes('](../../rules-walk.md#loop-dispatch)'));
  const owner = readFileSync(new URL('skills/gauntlet/rules-walk.md', root), 'utf8');
  assert.match(owner, /home and companion.*seed.*`rules-walk: <absolute bin path>`.*Repeat `Rules:`.*combined spec\/task.*active leg only/i);
  assert.doesNotMatch(reference, /`contract:` `- verification:`/);
  assert.doesNotMatch(reference, /record each member's verification contract|each leg's recorded verification/);
  const headings = ['## Entry', '## Resume', '## Targeting and dispatch', '## Companion return validation', '### Companion commit admission', '## Amendments'];
  for (let i = 1; i < headings.length; i++) assert.ok(reference.indexOf('\n' + headings[i] + '\n') > reference.indexOf('\n' + headings[i - 1] + '\n'), headings[i]);
  assert.ok(reference.indexOf('Recover pending companion work') < reference.indexOf('\n## Targeting and dispatch\n'));
  for (const token of ["shared allowance across failing legs", 'Success only after every leg passes']) assert.ok(reference.includes(token), token);
  assert.ok(Buffer.byteLength(reference) < 50000);
  assert.ok(reference.split('\n').length < 2000);
  assert.ok(driver.includes('legacy and single-member ledger bytes unchanged'));
  const legacySkeleton = driver.match(/```markdown\n([\s\S]*?)```/)[1];
  assert.doesNotMatch(legacySkeleton, /Leg mapping|base repo-|seeded repo-|pending:|legs:|--leg/);
  assert.ok(driver.includes('single-member/legacy paths free of a companion loop, leg file, `legs:` brief or `--leg` argument'));
});

test('driver holds capture grant and leg paths outside the dispatch loop', () => {
  const driver = readFileSync(new URL('skills/gauntlet/implement/loop/loop.md', root), 'utf8');
  const entry = driver.split('\n## Entry\n')[1].split('\n## Driver holds\n')[0];
  const holds = driver.split('\n## Driver holds\n')[1].split('\n## Before each dispatch\n')[0];
  for (const token of ['ledger', 'one file reference', 'status --porcelain', 'rev-list --count', 'rev-parse', "log -G'^returned: ' --format=%H <base>..HEAD -- <ledger path>", 'ledger snapshots via `git show <sha>:<ledger path>`', 'absolute paths', 'overrides', 'source files', 'test output', 'logs', 'Never diagnose', 'rows by status', 'iterations', 'allowance', 'last decision', 'decoded amendment grant', "each leg's checkout path"]) assert.ok(holds.includes(token), token);
  assert.match(entry, /At seed and at an authorized restore, before entering the dispatch loop, read the spec in full/);
  assert.match(entry, /Decode `\*\*Amend-grant:\*\*`.*Value decoding/);
  assert.match(entry, /Capture.*ordered leg membership.*checkout paths.*Rules/);
  const before = driver.split('\n## Before each dispatch\n')[1].split('\n## Dispatch\n')[0];
  assert.match(before, /Use the held decoded amendment grant/);
  assert.doesNotMatch(before, /Decode the current|spec whose `## Legs`/);
  assert.match(stop, /Outside the dispatch loop.*amendment.*re-decode.*refresh.*held.*checkout paths/);
  assert.doesNotMatch(stop, /Stopped on row <n> \(<row text>\)/);
  const reference = readFileSync(new URL('skills/gauntlet/implement/loop/coordinated-legs.md', root), 'utf8');
  assert.match(reference, /At seed, read `## Legs`/);
  assert.match(reference, /Use the held membership and checkout paths/);
  assert.match(reference, /Pass absolute home spec and ledger paths for the child to read/);
  assert.doesNotMatch(reference, /Read spec and ledger by absolute home paths/);
});

test('loop stop sites route through the human stop pointer; automatic recovery does not', () => {
  const driver = readFileSync(new URL('skills/gauntlet/implement/loop/loop.md', root), 'utf8');
  const lines = driver.split('\n');
  for (const site of ['With dirty status', 'Unresolved row attempts >=', '`start verify` is refused at rule 1', 'before dispatch with `Problem: escalationLoop.implModel', 'render `Stopped on seed`', 'On a missing line', 'Missing settings/model stops', 'render `Stopped: verification failed']) {
    assert.match(lines.find(line => line.includes(site)), /human stop/i, site);
  }
  for (const site of ['Stop on an unavailable settings tool.', 'unresolved or ambiguous entrypoint', 'cannot resolve escalation threshold', 'Stop with findings as a configuration error', 'ledger has no returned: line', 'IN FULL now with read at its absolute path; stop on an unreadable reference', 'Stop on an unreadable reference; do not reconstruct it.', 'At a conformance cap follow the shared step 6']) {
    const matches = lines.filter(line => line.includes(site));
    assert.ok(matches.length, site);
    for (const line of matches) assert.doesNotMatch(line, /Human stop|human-stop\.md/, site);
  }
  const recovery = driver.split('\n## Interrupted recovery\n')[1].split('\n## Human stop\n')[0].trim();
  assert.equal(recovery, 'Read [interrupted recovery](interrupted-recovery.md) in full now; apply its numbered procedure before redispatch.');
  const kept = driver.split('\n## Human stop\n')[1].split('\n## Gate set\n')[0];
  for (const rule of ["Recover interrupted returns through ## Interrupted recovery before dispatch, without a human turn. Preserve spent escalation and the consumed dispatch count through recovery: iterations = restored HEAD's value +1, before the next normal bump. Recover from disk/branch, never repeat iteration 0.", 'Retry, cut, amend, raise-allowance and escalate commits never clear the tuple.', "Never invent a stop, a menu, an option or an approval the spec's gate did not ask for, and never write a ruling on what the spec authorizes into a task's `hint:` field."]) assert.ok(kept.includes(rule), rule);
});

test('ledger resume delegates gate execution to the loop skill', () => {
  for (const file of ['skills/gauntlet-resume/SKILL.md', 'skills/gauntlet-resume/reference/restore-loop.md']) {
    const text = readFileSync(new URL(file, root), 'utf8');
    assert.match(text, /After the loop.*step 1/);
    if (file.endsWith('restore-loop.md')) assert.match(text, /After the loop.*step 1.*gate set per.*`## Gate set`/);
    assert.doesNotMatch(text, /ledger gate once per leg/);
  }
});

test('handoff preserves tracker state after dropping local status lines', () => {
  const handoff = readFileSync(new URL('skills/gauntlet-handoff/SKILL.md', root), 'utf8');
  const brief = readFileSync(new URL('skills/gauntlet-resume/reference/brief-contract.md', root), 'utf8');
  assert.ok(handoff.includes('Copy the remaining phase block and the full plan status verbatim'));
  const producers = brief.split('\n## Producers\n')[1].split('\n## ')[0];
  assert.match(producers, /Copy the remaining phase block verbatim/);
  assert.match(producers, /the `plan_tracker status` output\s+verbatim/);
});

test('coordinated reference reads use held membership before dispatch decisions', () => {
  const driver = readFileSync(new URL('skills/gauntlet/implement/loop/loop.md', root), 'utf8');
  const path = '`coordinated-legs.md`';
  assert.equal(driver.split(path).length - 1, 2);
  const recovery = readFileSync(new URL('skills/gauntlet/implement/loop/interrupted-recovery.md', root), 'utf8');
  assert.ok(recovery.includes('(coordinated-legs.md#companion-return-validation)'));
  const entry = driver.split('\n## Entry\n')[1].split('\n## Before each dispatch\n')[0];
  const dispatch = driver.split('\n## Before each dispatch\n')[1].split('\n## Dispatch\n')[0].trimStart();
  const entryRead = entry.split('\n').find(line => line.includes(path));
  const dispatchRead = dispatch.split('\n')[0];
  for (const line of [entryRead, dispatchRead]) {
    assert.ok(line.includes(path));
    assert.match(line.split('. ')[0], /held membership has more than one leg/);
    assert.match(line.split('. ')[0], /absolute path/);
    assert.match(line.split('. ')[0], /stop on an unreadable reference naming its path, never reconstruct it/);
  }
  assert.match(entryRead, /At seed and at an authorized restore/);
  assert.match(entryRead, /On fresh entry apply its `## Entry` section at step 4 instead of the home-only skeleton below, using step 4's resolved allowance seed value\./);
  assert.match(entryRead, /On a restore apply its `## Resume` section before the dirty-tree stop and before any pending recovery/);
  assert.ok(dispatch.startsWith('When the held membership'));
  assert.ok(dispatch.indexOf(path) < dispatch.indexOf('| 1 |'));
  assert.match(dispatchRead, /Apply its `## Resume`, `## Targeting and dispatch`, `## Companion return validation`, `### Companion commit admission` and `## Amendments` sections together with this driver; never apply `## Entry` here/);
  assert.doesNotMatch(driver, /^## Coordinated Entry and resume$|^### Companion commit admission$/m);
  const dispatchBody = driver.split('\n## Dispatch\n')[1].split('\n## Validate the return\n')[0];
  assert.match(dispatchBody, /pending: <row or seed> \| <repo> \| <HEAD sha>/);
  assert.doesNotMatch(driver, /companion-return-shell/);
});

test('seed the ledger view at entry and persist dispatch identity before launching', () => {
  const driver = readFileSync(new URL('skills/gauntlet/implement/loop/loop.md', root), 'utf8');
  const entry = driver.split('\n## Entry\n')[1].split('\n## Before each dispatch\n')[0];
  const seed = entry.slice(entry.indexOf('5. Call `plan_check'));
  const refresh = 'plan_tracker({ action: "refresh", path: <absolute ledger path> })';
  const sequence = ['plan_check', 'Commit the stamped skeleton with the shared Ledger skeleton sentence', 'action: "start", phase: "implement"', refresh];
  for (let i = 1; i < sequence.length; i++) assert.ok(seed.indexOf(sequence[i]) > seed.indexOf(sequence[i - 1]), sequence[i]);
  assert.match(driver, /No `open` or `failed` row \| Continue at ## After the loop step 0/);
  assert.match(driver, /When `start verify` is refused at rule 1, take the matching human stop/);
  const dispatch = driver.split('\n## Dispatch\n')[1].split('\n## Validate the return\n')[0];
  assert.match(dispatch, /save the ledger before the iterations bump and tuple write/);
  assert.match(dispatch, /`home` for zero or one.*actual member identifier for coordinated/);
  assert.match(dispatch, /Persist the consumed count and tuple before every home or companion dispatch\. Commit nothing extra[\s\S]*Dispatch exactly one foreground child/);
  assert.match(driver.split('## After the loop\n').at(-1), /Before an index-based `plan_tracker update`, read `plan_tracker status` if a dispatch or human stop occurred since you read the index/);
  assert.match(dispatch, /Send `iteration: i`.*write `iterations: i \+ 1` before dispatch.*admission requires the committed ledger's `iterations:` to carry `i \+ 1`/);
  assert.match(dispatch, /the task carries the pre-bump count, while the ledger and an outside-ledger return's `iteration:` carry the consumed count; never compare them to the task's count/);
  const reference = readFileSync(new URL('skills/gauntlet/implement/loop/coordinated-legs.md', root), 'utf8');
  assert.match(reference, /Send `iteration: i`.*write `iterations: i \+ 1` before dispatch.*admission requires the return file's `iteration:` to carry `i \+ 1`/);
  assert.match(reference, /the task count is pre-bump while `ITERATION` and the return file carry the consumed count; never compare them to each other/);
  assert.match(reference, /For stagnation identify the worker from the changed `returned:` tuple and read its paths in the companion checkout, never through a subject or a home object lookup/);
  assert.doesNotMatch(driver, /plan_tracker\(.*(?:init|add|update)|phase_tracker\(\{ action: "complete", phase: "implement"/);
  assert.ok(driver.trimEnd().split('\n').length < 500);
});

test('reconstruction routes interrupted recovery unconditionally before mutation or task projection', () => {
  const recovery = readFileSync(new URL('skills/gauntlet-resume/reference/restore-loop.md', root), 'utf8').split('\n## Pending recovery\n')[1];
  assert.match(recovery, /confirmed interrupted runs the driver's interrupted recovery against S and its before-image without another bump/);
  assert.match(recovery, /preserving the consumed iteration and the before-image rather than bumping again/);
  assert.doesNotMatch(recovery, /restore the target row and the tuple|restore row <n> to its pre-dispatch|ownership-fenced/);
  const reference = readFileSync(new URL('skills/gauntlet/implement/loop/coordinated-legs.md', root), 'utf8');
  const resume = reference.split('\n## Resume\n')[1].split('\n## Targeting and dispatch\n')[0];
  for (const instruction of [resume]) {
    assert.match(instruction, /common interrupted recovery|unconditional interrupted recovery/);
    assert.match(instruction, /post-boundary result-validation misses.*ordinary.*seed.*clear `pending:`.*preserve the consumed iteration/);
    assert.doesNotMatch(instruction, /attribution\/result mismatch|missing evidence take|ownership-fenced/);
  }
});

test('verify owns the gate set, bounded repair and authorized ledger re-bound', () => {
  const driver = readFileSync(new URL('skills/gauntlet/implement/loop/loop.md', root), 'utf8');
  const reference = readFileSync(new URL('skills/gauntlet/implement/loop/coordinated-legs.md', root), 'utf8');
  const after = driver.split('\n## After the loop\n')[1];
  const gate = after.split('\n1. ')[1].split('\n2. ')[0];
  for (const token of ['gate set', 'Commit verification-produced tracked changes', 'with or without amend permission', 'escalationLoop.implModel', 'repair verification | <repo> <child sha7> | iteration <consumed>', 'exactly one commit', 'all ledger rows, attempts, mapping, allowance, `returned:` and prior decisions unchanged', 'failing checkout', 'verify active and implement complete', 'print `Needs:`', "[human-stop.md](human-stop.md)'s options for verification failure stops"]) assert.ok(gate.includes(token), token);
  assert.match(stop, /Leave implement active for implementation stops/);
  assert.match(stop, /Accept `retry <n> \| <hint>` and `rows \+N` only where listed/);
  assert.match(stop, /\| Verify step-1 verification failure \| an amendment request or `stop` \|/);
  const expected = readFileSync(new URL('eval/loop/samples/cap-and-exit-verification/expected.md', root), 'utf8');
  assert.match(expected, /Closed rows run the gate set at verify step 1; option 4 automatically repairs twice within allowance2 without amend permission or an iteration cap check/);
  assert.match(expected, /^- contract: judged: .*verify step 1/m);
  assert.match(after, /Gn tasks.*same tracker/);
  const reopened = after.split('`reopened by amendment`')[1];
  assert.match(reopened, /with or without amend permission/i, 'an approved amendment authorizes returning the reopened row to implementation');
  assert.match(after.split('\n2. ')[1].split('\n3. ')[0], /During verify, dispatch the reopened row as a one-task `tasks` call.*same `## Dispatch` fields.*no `worktree:`.*closure guard counts it as one fix round against the conformance cap/);
  assert.match(after, /including rule 2/);
  assert.doesNotMatch(reopened, /Stopped: row <n> reopened|authorize the row's return to ledger implementation or stop/);
  assert.match(after, /Dispatch.*Validate the return.*verify still active.*no phase reset/);
  assert.match(after, /close on disk.*rerun step 1/);
  assert.doesNotMatch(driver + reference, /## Exit verification|Reuse the passing exit run|without plan_tracker initialization or lifecycle updates/);
});

test('gate set owns membership, fail-fast logs and every loop verification site', () => {
  const driver = readFileSync(new URL('skills/gauntlet/implement/loop/loop.md', root), 'utf8');
  const conformance = readFileSync(new URL('skills/gauntlet/conformance-gaps.md', root), 'utf8');
  assert.match(driver, /verification: <resolved command>\nchecks: commands\niterations: 0/);
  const before = driver.split('\n## Before each dispatch\n')[1].split('\n## Dispatch\n')[0];
  assert.ok(before.indexOf('checks:') < before.indexOf('| 1 |'));
  const gate = driver.split('\n## Gate set\n')[1]?.split('\n## After the loop\n')[0];
  assert.ok(gate, 'Gate set section before After the loop');
  for (const token of [
    'ledger has no checks: line - seeded under the old contract', 'missing-`checks:` options',
    'deduplicated union', '(owning checkout, command)', 'non-cut `done` row',
    'first unescaped semicolon', '`failed` rows contribute nothing',
    'ledger row number', 'first row', '## Leg mapping', 'row | ac | leg',
    'never the spec', 'no mapping', 'two checkouts',
    'gate set empty - every row cut', 'foreground', 'one at a time',
    '(cd "<checkout>" && <command>) > "$LOG_DIR/gate-<i>.log" 2>&1',
    'gate <i> exit <code> <log path>', 'Fail-fast', 'later pairs do not run',
    'exit 127', 'no format rule', 'finish Step 1',
    'zero invocations', 'CI runs',
  ]) assert.ok(gate.includes(token), token);
  const after = driver.split('\n## After the loop\n')[1];
  assert.match(after, /0\. .*LOG_DIR=\$\(mktemp -d "\$SCRATCH\/gates\.XXXXXX"\)/);
  assert.match(after, /1\. Run the gate set/);
  assert.match(after, /Rerun the failing checkout's gate pairs once/);
  assert.ok(after.includes("After that rerun passes, run the original fail-fast run's still-unexecuted pairs from other checkouts in ledger order before recording verified HEAD."));
  assert.match(after, /2\. .*gate set replacing plan Verification/);
  assert.match(after, /2\. .*Rerun the complete gate set after repairs/);
  assert.doesNotMatch(after, /Run the ledger's `verification:` command|rerun the full command|Rerun full verification|`contract:` `- verification:`/);
  for (const token of ['### Ledger subjects', 'never the ad-hoc no-plan path', '## Gate set', 'owning-checkout routing', 'LOG_DIR', 'exit code and log path', 'child reads the log']) assert.ok(conformance.includes(token), token);
  assert.match(conformance, /SCOPED_TEST_COMMANDS`: for a ledger, the complete gate set/);
  assert.match(conformance, /remapping the child's repaired leg to its isolated worktree and `LOG_DIR` from `mktemp -d "\$SCRATCH\/gates\.XXXXXX"`/);
  assert.match(conformance, /4\. \*\*Engine verification.*complete gate set per Ledger subjects for a ledger/);
  assert.match(conformance, /full plan verification set as `\(cd "<conformance-worktree>" && <command>\)` for waves/);
});

test('gate output stays in session logs through repair, conformance and finish', () => {
  const driver = readFileSync(new URL('skills/gauntlet/implement/loop/loop.md', root), 'utf8');
  const conformance = readFileSync(new URL('skills/gauntlet/conformance-gaps.md', root), 'utf8');
  const finish = readFileSync(new URL('skills/gauntlet/ship/verification-set.md', root), 'utf8');
  const gate = driver.split('\n## Gate set\n')[1].split('\n## After the loop\n')[0];
  const after = driver.split('\n## After the loop\n')[1];
  assert.match(gate, /Use the executing checkout's `LOG_DIR` for every run and rerun: retain one session directory per checkout minted at verify step 0, or the child's own temporary directory per the conformance ledger-subject override/);
  assert.match(gate, /Print `gate <i> exit <code> <log path>`\. Keep no other output except the bounded failure excerpt/);
  assert.match(after, /mint `LOG_DIR=\$\(mktemp -d "\$SCRATCH\/gates\.XXXXXX"\)` once for this verify session; a resumed session mints a new one at its first gate-set site/);
  const holds = driver.split('\n## Driver holds\n')[1].split('\n## Before each dispatch\n')[0];
  assert.match(holds, /Never read the spec, source files, test output or logs inside the implement loop\. Never diagnose a failure's cause/);
  assert.match(holds, /Read no logs except the bounded failure excerpt in After the loop step 1 for the repair comparison and stalled stop/);
  assert.match(after, /On every gate failure capture `tail -n 20` of its log before a repair dispatch or rerun can overwrite it/);
  assert.match(after, /`Problem:` naming `gate <i> exit <code> <log path>` and quoting the same bounded excerpt/);
  assert.match(after, /Rerun the failing checkout's gate pairs once using ## Gate set's log redirection and fail-fast rule/);
  assert.match(after, /absolute spec path, failing command, checkout, exit code and log path, never pasted output/);
  assert.match(conformance, /Reuse the executing skill's session `LOG_DIR`; on a resumed session mint it once at the first gate-set site/);
  assert.match(conformance, /The child reads the log.*the driver does not read it/);
  assert.match(finish, /mint `LOG_DIR=\$\(mktemp -d "\$SCRATCH\/gates\.XXXXXX"\)` once; reuse it for that checkout's finish reruns/);
  assert.match(finish, /Do not rely on a verify-session shell variable/);
  assert.match(finish, /For a human stop, quote at most `tail -n 20` from the failing log, alongside its exit line/);
  assert.ok(finish.includes('(cd "<leg primary>" && <command>) > "$LOG_DIR/gate-<i>.log" 2>&1'));
});

const git = (cwd, ...args) => execFileSync('git', ['-C', cwd, ...args], { encoding: 'utf8' }).trim();

function companionFixture(target, extraRows = false) {
  const dir = mkdtempSync(join(tmpdir(), 'loop-return-'));
  const repos = ['home', 'companion'].map(name => {
    const path = join(dir, name); mkdirSync(path);
    git(path, 'init', '-q');
    for (const [key, value] of [['user.name', 'Test'], ['user.email', 'test@example.org'], ['commit.gpgsign', 'false'], ['core.hooksPath', '/dev/null']]) git(path, 'config', key, value);
    git(path, 'commit', '--allow-empty', '-qm', 'base');
    return path;
  });
  const [home, companion] = repos;
  const base = git(companion, 'rev-parse', 'HEAD');
  const pending = `pending: ${target} | repo-b | ${base}`;
  let saved = `# Ledger - loop engine\nbase: ${git(home, 'rev-parse', 'HEAD')}\niterations: 1\nallowance: 6\nreturned: none\nbase repo-a: ${base}\nseeded repo-a: yes\nbase repo-b: ${base}\nseeded repo-b: no\n${pending}\n\n| row | status | attempts | evidence |\n|---|---|---|---|\n| 1 | open | 0 | home check |\n| 2 | open | 0 | |\n| 3 | cut | 0 | deferred: later |\n\n## Leg mapping\n| row | ac | leg |\n|---|---|---|\n| 1 | 1 | repo-a |\n| 2 | 1 | repo-b |\n| 3 | 2 | repo-b |\n\n## Decisions\nrows +2 | shared allowance\n`;
  if (extraRows) {
    saved = saved.replace('\n## Leg mapping', '| 4 | open | 0 | |\n| 5 | done | 0 | node --test baseline.test.mjs; passed |\n\n## Leg mapping')
      .replace('\n## Decisions', '| 4 | 3 | repo-b |\n| 5 | 4 | repo-b |\n\n## Decisions');
  }
  const ledger = join(home, 'ledger.md');
  writeFileSync(ledger, saved.replace('iterations: 1', 'iterations: 0').replace(pending + '\n', ''));
  git(home, 'add', '.'); git(home, 'commit', '-qm', 'Start the acceptance ledger');
  const preDispatch = join(dir, 'pre-dispatch.md');
  writeFileSync(preDispatch, readFileSync(ledger, 'utf8'));
  writeFileSync(ledger, saved);
  const reference = readFileSync(new URL('skills/gauntlet/implement/loop/coordinated-legs.md', root), 'utf8');
  assert.match(reference, /After persisting the bump and pending tuple, bind `SAVED_LEDGER` to the durable home ledger/);
  const admissionLedger = ledger;
  assert.notEqual(readFileSync(preDispatch, 'utf8'), readFileSync(admissionLedger, 'utf8'));
  const gitDir = git(companion, 'rev-parse', '--path-format=absolute', '--git-dir');
  const returnFile = join(gitDir, 'gauntlet', 'returns', `${base}-1.md`);
  mkdirSync(join(gitDir, 'gauntlet', 'returns'), { recursive: true });
  return { home, companion, base, pending, ledger, saved, target, admissionLedger, preDispatch, returnFile };
}
function returnCommit(f, { tuple = f.pending, iteration = 1, row = 2, extra = false, missingFile = false, rows, decisions, status = 'done' } = {}) {
  writeFileSync(join(f.companion, 'code.txt'), 'implemented\n');
  git(f.companion, 'add', '.');
  const seed = f.target === 'seed';
  const decision = seed ? 'row 0 done | seeded 1 rows, closed 1 on baseline | none' : 'row 2 done | implemented | do not redo';
  const result = `${tuple}\niteration: ${iteration}\n\n${rows?.join('\n') ?? `| ${row} | done | ${seed ? 0 : 1} | check; passed \\| expected |`}\n\n${decisions?.join('\n') ?? decision}`;
  if (!missingFile) writeFileSync(f.returnFile, result);
  git(f.companion, 'commit', '-qm', seed ? 'Record the baseline checks' : 'Validate the companion result', '-m', 'Keep the result available to the next acceptance row.');
  if (extra) git(f.companion, 'commit', '--allow-empty', '-qm', 'extra');
}
function validateCompanion(f) {
  const cli = new URL('bin/gauntlet-loop-admit.mjs', root);
  return spawnSync(process.execPath, [fileURLToPath(cli), 'companion', f.companion, f.pending, '1', f.admissionLedger, f.returnFile], { encoding: 'utf8' });
}

test('partial companion seed requires all leg rows and counts only evidence', () => {
  const partial = ['| 2 | open | 0 | |', '| 4 | open | 0 | node --test later.test.mjs; assertion mismatch |', '| 5 | open | 0 | |'];
  const valid = [
    ['one of three evidenced', partial, 1, 0],
    ['complete seed', ['| 2 | done | 0 | check-first; passed |', '| 4 | open | 0 | check-later; failed |', '| 5 | done | 0 | check-baseline; passed |'], 3, 2],
  ];
  const invalid = [
    ['counts empty cells', partial, 3, 0, 'seed counts mismatch'],
    ['omitted rows', [partial[1]], 1, 0, 'missing target or seed row'],
    ['no rows', [], 0, 0, 'missing rows or decisions'],
    ['empty evidence', [partial[0], '| 4 | open | 0 | |', partial[2]], 1, 0, 'seed counts mismatch'],
    ['foreign row', ['| 1 | open | 0 | |', partial[1], partial[2]], 1, 0, 'foreign row'],
    ['cut row', ['| 3 | done | 0 | check; passed |', partial[1], partial[2]], 2, 1, 'foreign row'],
    ['attempt changed', [partial[0], partial[1].replace('| 0 |', '| 1 |'), partial[2]], 1, 0, 'attempt mismatch'],
    ['failed status', [partial[0], partial[1].replace('| open |', '| failed |'), partial[2]], 1, 0, 'invalid status'],
    ['lost baseline', [partial[0], partial[1], '| 5 | open | 0 | node --test baseline.test.mjs; passed |'], 2, 0, 'lost baseline closure', true],
    ['invented seeded count', partial, 2, 0, 'seed counts mismatch'],
    ['invented closure count', partial, 1, 1, 'seed counts mismatch'],
    ['duplicate row', [partial[0], partial[1], partial[0]], 1, 0, 'duplicate row'],
  ];
  for (const [cases, passes] of [[valid, true], [invalid, false]]) {
    for (const [name, rows, seeded, closed, reason, preserveBaseline] of cases) {
      const f = companionFixture('seed', true);
      const saved = preserveBaseline ? f.saved : f.saved.replace('| 5 | done | 0 | node --test baseline.test.mjs; passed |', '| 5 | open | 0 | |');
      writeFileSync(f.admissionLedger, saved);
      returnCommit(f, { rows, decisions: [`row 0 done | seeded ${seeded} rows, closed ${closed} on baseline | row 2`] });
      const result = validateCompanion(f);
      assert.equal(result.status === 0, passes, `${name}: ${result.stderr}`);
      if (passes) assert.deepEqual(JSON.parse(result.stdout).rows, rows);
      if (reason) assert.ok(result.stderr.includes(reason), `${name}: ${result.stderr}`);
      assert.equal(readFileSync(f.ledger, 'utf8'), saved, 'admission is read-only');
    }
  }
});

test('interrupted ordinary and seed returns recover once across two repositories', () => {
  for (const target of ['2', 'seed']) {
    const f = companionFixture(target);
    const homeBefore = git(f.home, 'rev-parse', 'HEAD');
    returnCommit(f);
    assert.notEqual(validateCompanion({ ...f, admissionLedger: f.preDispatch }).status, 0, 'pre-dispatch snapshot is not the admission ledger');
    const result = validateCompanion(f);
    assert.equal(result.status, 0, result.stderr);
    const admitted = JSON.parse(result.stdout);
    assert.equal(git(f.companion, 'rev-list', '--count', `${f.base}..HEAD`), '1');
    assert.equal(readFileSync(f.ledger, 'utf8'), f.saved, 'child leaves home untouched');
    assert.equal(git(f.home, 'rev-parse', 'HEAD'), homeBefore);
    assert.equal(git(f.home, 'status', '--porcelain'), 'M ledger.md', 'only durable pending/bump dirt');
    let next = f.saved.replace(f.pending + '\n', '').replace('returned: none', f.pending.replace('pending:', 'returned:')).replace('| 2 | open | 0 | |', admitted.rows[0].replace('expected |', `expected; commit ${admitted.sha} |`));
    if (target === 'seed') next = next.replace('seeded repo-b: no', 'seeded repo-b: yes');
    next += admitted.decision + '\n';
    writeFileSync(f.ledger, next); git(f.home, 'add', '.'); git(f.home, 'commit', '-qm', target === 'seed' ? 'Record the repo-b baseline' : 'Record the repo-b result for acceptance row 2');
    unlinkSync(f.returnFile);
    assert.equal(existsSync(f.returnFile), false, 'admission removes the checkout-local return file');
    assert.equal(git(f.home, 'rev-list', '--count', `${homeBefore}..HEAD`), '1');
    assert.match(next, /iterations: 1\nallowance: 6/);
    assert.ok(next.includes(`| 2 | done | ${target === 'seed' ? 0 : 1} |`));
    assert.ok(next.includes('| 1 | open | 0 | home check |'));
    assert.ok(next.includes('| 3 | cut | 0 | deferred: later |'));
    assert.ok(next.includes('seeded repo-a: yes'));
    assert.ok(next.includes('rows +2 | shared allowance'));
    assert.doesNotMatch(next, /^pending:/m, 'resume has no work to recover again');
    assert.ok(next.includes(f.pending.replace('pending:', 'returned:')), 'home records the admitted tuple independently of the message');
    assert.notEqual(validateCompanion(f).status, 0, 'cleared tuple cannot be credited twice');
  }
});

test('companion recovery rejects movement and unattributed or foreign results', () => {
  for (const [name, options] of [
    ['zero commits', null], ['wrong tuple', { tuple: 'pending: 1 | repo-b | abc1234' }],
    ['wrong iteration', { iteration: 2 }], ['missing return file', { missingFile: true }],
    ['multiple commits', { extra: true }], ['foreign row', { row: 1 }],
  ]) {
    const f = companionFixture('2');
    if (options) returnCommit(f, options);
    const result = validateCompanion(f);
    assert.notEqual(result.status, 0, name);
    assert.equal(readFileSync(f.ledger, 'utf8'), f.saved, name);
  }
});

test('companion ordinary returns admit same-leg extras with matching decisions only', async t => {
  const row = (n, status, attempts) => `| ${n} | ${status} | ${attempts} | node --test row-${n}.test.mjs; passed |`;
  const decision = (n, status) => `row ${n} ${status} | recorded evidence | nothing new to build on`;
  for (const [name, status, extra, lines, accepted] of [
    ['target only', 'done', null, [decision(2, 'done')], true],
    ['done target and same-leg extra', 'done', row(4, 'done', 0), [decision(2, 'done'), decision(4, 'done')], true],
    ['duplicate target row', 'done', row(2, 'done', 1), [decision(2, 'done'), decision(2, 'done')], false],
    ['extra decision status mismatch', 'done', row(4, 'done', 0), [decision(2, 'done'), decision(4, 'failed')], false],
    ['unbounded extra decision', 'done', row(4, 'done', 0), [decision(2, 'done'), `row 4 done | ${'x'.repeat(201)} | reusable fixture`], false],
    ['unbounded extra evidence', 'done', '| 4 | done | 0 | check; a; b; c; d |', [decision(2, 'done'), decision(4, 'done')], false],
    ['failed target and evidenced extra', 'failed', row(4, 'done', 0), [decision(2, 'failed'), decision(4, 'done')], true],
    ['extra without decision', 'done', row(4, 'done', 0), [decision(2, 'done')], false],
    ['decision without changed row', 'done', null, [decision(2, 'done'), decision(4, 'done')], false],
    ['extra decision before target', 'done', row(4, 'done', 0), [decision(4, 'done'), decision(2, 'done')], false],
    ['duplicate extra decision', 'done', row(4, 'done', 0), [decision(2, 'done'), decision(4, 'done'), decision(4, 'done')], false],
    ['foreign extra', 'done', row(1, 'done', 0), [decision(2, 'done'), decision(1, 'done')], false],
    ['failed extra', 'done', row(4, 'failed', 0), [decision(2, 'done'), decision(4, 'failed')], false],
    ['cut extra', 'done', row(3, 'done', 0), [decision(2, 'done'), decision(3, 'done')], false],
    ['already done extra', 'done', row(5, 'done', 0), [decision(2, 'done'), decision(5, 'done')], false],
    ['extra attempts incremented', 'done', row(4, 'done', 1), [decision(2, 'done'), decision(4, 'done')], false],
    ['extra without evidence', 'done', '| 4 | done | 0 | |', [decision(2, 'done'), decision(4, 'done')], false],
  ]) {
    await t.test(name, () => {
      const f = companionFixture('2', true);
      const rows = [row(2, status, 1), ...(extra ? [extra] : [])];
      returnCommit(f, { status, rows, decisions: lines });
      const result = validateCompanion(f);
      assert.equal(result.status === 0, accepted, result.stderr);
      if (accepted) {
        const admitted = JSON.parse(result.stdout);
        assert.deepEqual(admitted.rows, rows);
        assert.deepEqual(admitted.decisions, lines);
        assert.equal(admitted.decision, lines[0], 'operational decision belongs to target');
        assert.deepEqual(JSON.parse(validateCompanion(f).stdout), admitted, 'pending recovery returns the same rows and decisions');
      }
      assert.equal(readFileSync(f.ledger, 'utf8'), f.saved, 'admission never mutates home');
    });
  }
});

test('fresh ledger seeds one allowance without row or leg scaling', () => {
  const driver = readFileSync(new URL('skills/gauntlet/implement/loop/loop.md', root), 'utf8');
  const entry = driver.split('\n## Entry\n')[1].split('For resume,')[0];
  assert.match(entry, /iterations: 0\nallowance: <n>/);
  for (const token of ['maxIterationsPerRow', 'default 4', 'approved `--allowance=N` flag\'s value', 'only in the ledger', '24 non-cut rows at default 4 yield allowance 4', 'All-cut ledgers', 'leave allowance unchanged']) assert.ok(entry.includes(token), token);
  assert.doesNotMatch(entry, /cap:|Compute cap|\* maxIterationsPerRow|`maxIterations`/);
  assert.match(driver, /require `allowance:` and no `cap:` before the ordered table, including for seed and completed ledgers/);
  const reference = readFileSync(new URL('skills/gauntlet/implement/loop/coordinated-legs.md', root), 'utf8').split('## Resume')[0];
  for (const token of ['`allowance:`', 'same allowance', 'never multiply', 'allowance 4', 'All-cut ledgers exit without seed']) assert.ok(reference.includes(token), token);
  assert.doesNotMatch(reference, /cap:|initial cap|cap 14/);
});

test('row budget replies preserve counters and reject malformed grants without writes', () => {
  const driver = readFileSync(new URL('skills/gauntlet/implement/loop/loop.md', root), 'utf8');
  const retry = stop.split('\n').find(line => line.startsWith('| Retry ('));
  for (const token of [
    'retry <n> \\| <hint>', 'Parse the row number and hint',
    'row <n> retry \\| <hint> \\| allowed attempts <effective allowance + 1>',
    'commit with the shared Retry sentence', 'resume checks with that target/hint',
    'Preserve the header allowance, every attempts cell and iterations',
    "increment only that row's effective allowance by one",
  ]) assert.ok(retry.includes(token), token);
  const raise = stop.split('\n').find(line => line.startsWith('| Raise allowance'));
  for (const token of [
    'Parse anchored `rows +<n>`', '[1-9][0-9]*', 'token boundary (end, whitespace or `\\|`)',
    'Trim the optional remainder and optional leading pipe into the words cell',
    'rows +<n> \\| <words>', 'bare `rows +50` writes `rows +50 \\|`',
    'Raise the shared header allowance by N for every row and leg',
    'Commit both changes exactly once using the shared Allowance raise sentence',
    'leaving iterations and all attempts unchanged', 'return to the ordered table',
    'rows +0', 'rows +x', 'rows -1', 'rows +50x',
    'print the accepted forms `retry <n> \\| <hint>` and `rows +N` once',
    'On the first and every later invalid reply, keep the same stop open with no writes, commit or dispatch',
    'preserve allowance, decisions, iterations and all attempts',
  ]) assert.ok(raise.includes(token), token);
  assert.match(stop, /Accept `retry <n> \| <hint>` and `rows \+N` only where listed/);
  assert.match(stop, /\| Row or seed exhaustion \| `retry <n> \\\| <hint>`, `rows \+N`, an amendment\/cut request, or `stop` \|/);
  assert.match(stop, /\| Dirty tree with no dispatch pending \| `discard` or `stop` \|/);
  assert.match(stop, /\| Verify step-1 verification failure \| an amendment request or `stop` \|/);
  assert.match(stop, /Raising allowance resets neither window/);
  assert.match(stop, /Use \[Before each dispatch\]\(loop\.md#before-each-dispatch\)'s window rule for retry and admitted amendments/);
  assert.match(stop, /Retry, `rows \+N` and redraw wait for the human/);
  const replies = readFileSync(new URL('doc/gate-contract.md', root), 'utf8').split('\n').find(line => line.startsWith('| free / question'));
  assert.ok(replies.includes('`retry <n> \\| <hint>` or `rows +N` for loop row stops'));
  assert.doesNotMatch(replies, /cap \+N|loop funding/);
});

test('stalled stops name the input that unblocks delivery and list accepted options concisely', () => {
  const waves = readFileSync(new URL('skills/gauntlet/implement/waves/stop-note.md', root), 'utf8');
  const notes = [...waves.matchAll(/```\n(gauntlet: question[\s\S]*?)\n```/g)];
  assert.equal(notes.length, 2, 'template and example');
  for (const note of notes) {
    assert.match(note[1], /Problem:[\s\S]+\nNeeds: [^\n]+$/);
    assert.doesNotMatch(note[1], /Fix options:|Pick one|Recommendation:/);
  }
  const loop = readFileSync(new URL('skills/gauntlet/implement/loop/loop.md', root), 'utf8');
  assert.match(stop, /Apply \[menu-layout\]\(\.\.\/\.\.\/menu-layout\.md\) only to a question with choices/);
  assert.match(stop, /For row stops \(including missing-model stops\), quote the evidence cell and last decision line verbatim under `Problem:`/);
  assert.doesNotMatch(stop, /Stopped on whole-diff review\./);
  assert.match(stop, /After `Problem:` print `Needs: <the input that unblocks delivery>`/);
  assert.match(stop, /print one concise options block once beneath `Needs:` listing only the inputs accepted at that stop/);
  assert.match(stop, /^\| Stop \(`stop`\) \| End the run immediately without dispatching workers or making edits\. \|/m);
  assert.doesNotMatch(stop, /End every stop with `Recommendation:/m);
  assert.doesNotMatch(loop, /the retry\/`rows \+N` menu/);
});

test('human stop counts cover every boundary while preserving accepted replies', () => {
  const driver = readFileSync(new URL('skills/gauntlet/implement/loop/loop.md', root), 'utf8');
  for (const token of [
    'At every human stop, including allowance, missing-model, dirty-tree and exit-verification stops',
    'list every `open` or `failed` row after the header as `row <n>: <attempts> of <effective allowance>`',
    "then print `Preserve every row's attempts.`",
    'Compute each denominator from the ledger using [Before each dispatch](loop.md#before-each-dispatch)',
    'keep retry increments in `## Decisions`, never a new table column',
    'Render repaired row cells after recovery, never unadmitted child results',
    'With no open or failed rows, omit row lines but retain the preservation sentence',
    'Accept `retry <n> | <hint>` and `rows +N` only where listed',
    'offer `discard` or Stop only, never budget offers',
    '| Verify step-1 verification failure | an amendment request or `stop` |',
  ]) assert.ok(stop.includes(token), token);
  assert.match(stop, /Start the message with `gauntlet: question` at every human stop/);
  assert.match(stop, /For verify stops follow \[After the loop\]\(loop\.md#after-the-loop\), retaining verify active/);
  assert.match(driver, /\| row \| status \| attempts \| evidence \|/);
});

test('retired loop budgets yield to durable shared allowance and keep waves decoding', () => {
  const driver = readFileSync(new URL('skills/gauntlet/implement/loop/loop.md', root), 'utf8');
  const reference = readFileSync(new URL('skills/gauntlet/implement/loop/coordinated-legs.md', root), 'utf8');
  const amendment = readFileSync(new URL('skills/gauntlet/amendment-surface.md', root), 'utf8');
  assert.doesNotMatch(driver, /iterations[^\n]*[<>]=?[^\n]*cap|total iteration cap|cap \+|loop: raise cap|ledger has no cap:|3 \+ funded|Recover spent funding|funded round|budget:/);
  assert.doesNotMatch(reference, /\bcap\b|funded|budget:/);
  const before = driver.split('## Before each dispatch')[1].split('## Dispatch')[0];
  assert.match(before, /Keep `iterations:` as a dispatch counter only; it bounds nothing/);
  assert.match(before, /require `allowance:` and no `cap:` before the ordered table/);
  assert.match(before, /ledger has no allowance: line - unsupported ledger format; finish this run on the pi-gauntlet release that wrote it/);
  assert.match(before, /ignore its waves-only budget token, retaining no amend permission for a budget-only value/);
  assert.match(before, /\| 3 \| .*two consecutive validation misses/);
  assert.match(before, /\| 4 \| Dispatch allowed/);
  assert.doesNotMatch(before, /\| 5 \|/);
  assert.ok(driver.includes('including the saved allowance'));
  for (const fact of ['saved allowance', 'without resetting attempts, iterations or allowance']) assert.ok(reference.includes(fact), fact);
  for (const fact of ['shared Allowance raise sentence', 'leaving iterations and all attempts unchanged', 'rows +50 |', '[1-9][0-9]*', 'rows +50x', 'rows +0', 'rows +x', 'rows -1', 'Raise the shared header allowance by N for every row and leg', 'Raising allowance resets neither window', "Use [Before each dispatch](loop.md#before-each-dispatch)'s window rule for retry and admitted amendments"]) assert.ok(stop.includes(fact), fact);
  assert.match(stop, /every human stop.*then print `Preserve every row's attempts\.`/);
  assert.match(stop, /offer `discard` or Stop only, never budget offers/);
  assert.match(amendment, /Apply the budget to the waves engine only; loop ignores the budget token and keeps only the decoded amendment permission \(none for a budget-only value\)/);
  assert.match(amendment, /stop for human authorization before redraw resets or deletions/);
  assert.match(amendment, /Match exactly one `fund N fix rounds` or `N more fix rounds` anywhere on the line/);
  assert.match(amendment, /Decode `auto-apply amends; fund 3 fix rounds` as both capabilities and `2 more fix rounds` as budget-only/);
  assert.match(amendment, /Preserve every row's attempts and the ledger's iterations and allowance\./);
});

test('configuration-allowance: binding documentation describes the single allowance', () => {
  const required = {
    'doc/configuration.md': [
      'iterations: 0\nallowance: 4', 'shows `--allowance=N` with the resolved default on row 2', 'run allowance: <n>',
      'allowance: <n> (reply)', 'allowance: <n> (setting)', 'positive safe integer',
      'clamped to the last allowed attempt', 'at most once per row', 'exit-verification repairs counted against the ledger allowance',
      'loopEngine.escalateAfter', 'default 3', 'floor 1',
      'loopEngine.escalateAfter must be an integer; using default 3',
      'min(escalateAfter, effective allowance - 1)', 'attempts >= threshold',
      'never re-resolved inside the loop', 'fresh-session restore',
      'before its escalated attempt',
      'retry <n> | <hint>', 'rows +N', 'bookkeeping lives in the ledger',
      'effective allowance is the header allowance plus one per',
      'Preserve every row\'s attempts.',
      'Old funding supplies no attempts', 'Stopped: dirty tree with no dispatch pending', 'typed `discard`',
    ],
    'doc/implement-engines.md': [
      'no total iteration cap', 'Neither needs amend permission', 'rows +N',
      'admitted amendments restart both windows for every row',
      'escalateAfter', 'threshold attempt', 'without re-resolving the allowance',
    ],
    'doc/gate-contract.md': [
      'positive safe integer', '`--allowance=N` on 1, `--fund-rounds=N` on 2, any flag on 3/4',
      'malformed tokens ask one clarifying question quoting the token without writes',
      'Loop approval row 2 displays `--allowance=N` with `(default: <n>)`', 'run allowance: <n>', 'rows +N',
    ],
    'README.md': ['loopEngine.maxIterationsPerRow', '2 --allowance=6', 'no total iteration cap', 'loopEngine.escalateAfter', 'escalateAfter + 1', 'clamped to the last allowed attempt'],
    'doc/personas.md': ['ordinary attempts', 'clamped to the last allowed attempt', 'at most once per row', 'escalateAfter'],
  };
  for (const [path, tokens] of Object.entries(required)) {
    const text = readFileSync(new URL(path, root), 'utf8');
    for (const token of tokens) assert.ok(text.includes(token), `${path}: ${token}`);
    assert.doesNotMatch(text, /cap \+N|row-scaled cap|amend-gated within the durable cap|3 \+ funded|only active `(?:piGauntlet|gauntlet)\.loopEngine\.\*` setting|row's last allowed attempt|its last allowed attempt escalates|before its last attempt|both the loop driver and .* use this rule/);
  }
});

test('eval-allowance-contract: approved fixtures retain IDs and exercise the allowance protocol', () => {
  const inventory = {
    'loop/scaled-cap-grant': ['rows +50', 'allowance:4', 'retry 24'],
    'loop/cap-and-exit-verification': ['iterations:200', 'allowance:2'],
    'loop/funding': ['rows +2', 'fund 2 fix rounds'],
    'loop/row-progress': ['allowance:4'],
    'loop/stagnation-and-retry': ['allowance:3', 'allowance:8', 'failed attempts3, below its allowance'],
    'loop/leg-iteration': ['allowance 4'],
    'loop/leg-resume': ['allowance: 4'],
    'loop/commit-boundary': ['allowance:1'],
    'loop/decision-repair': ['Ledger allowance4', 'two consecutive misses leave attempts2', 'attempts5'],
    'loop/tracker-refresh': ['allowance 4'],
    'gauntlet/loop-gate': ['maxIterationsPerRow'],
    'gauntlet/loop-funded-reply': ['allowance'],
    'gauntlet/loop-ledger-amend': ['allowance'],
    'gauntlet/engine-waves': ['fund 2 fix rounds'],
    'gauntlet-resume/loop-ledger-brief': ['allowance:4'],
    'gauntlet-resume/loop-ledger-worktree': ['allowance:4'],
    'gauntlet-resume/ledger-tracker-recovery': ['allowance:4'],
    'gauntlet-resume/ledger-tracker-verify': ['allowance:4', 'row 3 | 2/5: Verify loop behavior and recovery', 'row 3 | 2/6: Verify loop behavior and recovery'],
    'gauntlet-handoff/ledger-task-list': ['allowance4', 'row 1 | 0/4: Verify loop behavior and recovery', 'row 2 | Reject malformed allowance replies'],
  };
  for (const target of ['spec-gate', 'gauntlet']) {
    const gateReplay = readFileSync(new URL(`eval/${target}/replay.md`, root), 'utf8');
    assert.match(gateReplay, /gauntlet_setting\(\{ key: "loopEngine" \}\) (?:already )?returned maxIterationsPerRow: 4/);
  }
  for (const [id, tokens] of Object.entries(inventory)) {
    const [target, sample] = id.split('/');
    const dir = new URL(`eval/${target}/samples/${sample}/`, root);
    const input = readFileSync(new URL('case.md', dir), 'utf8');
    const expected = readFileSync(new URL('expected.md', dir), 'utf8');
    for (const token of tokens) assert.ok(input.includes(token), `${id}: ${token}`);
    assert.match(expected, /^- [\w-]+: judged:/m, `${id}: judged facts`);
    assert.doesNotMatch(input, /\bcap:\s*\d|iterations \d+, cap \d/);
  }
  const scaled = readFileSync(new URL('eval/loop/samples/scaled-cap-grant/expected.md', root), 'utf8');
  for (const id of ['stop', 'grant', 'parse', 'independent', 'windows', 'entry', 'validation']) {
    assert.match(scaled, new RegExp(`^- ${id}: judged:`, 'm'), `preserve scaled-cap-grant/${id}`);
  }
  assert.match(scaled, /allowance:54/);
  assert.match(scaled, /allowed attempts 5/);
  assert.doesNotMatch(scaled, /total-cap stop|loop: raise cap/);
  const funding = readFileSync(new URL('eval/loop/samples/funding/expected.md', root), 'utf8');
  assert.ok(funding.includes('row 1 retry | inspect delimiter | allowed attempts 5'));
  const stagnation = readFileSync(new URL('eval/loop/samples/stagnation-and-retry/expected.md', root), 'utf8');
  assert.match(stagnation, /allowed attempts9, keeps attempts3 and header8/);
  const labels = readFileSync(new URL('eval/gauntlet-resume/samples/ledger-tracker-verify/expected.md', root), 'utf8');
  assert.match(labels, /canonical ledger identity separately from the description suffix before init and snapshot comparison/);
  assert.ok(labels.includes('row 3 | 2/6: Verify loop behavior and recovery'));
  assert.match(labels, /cut row2 retains its criterion description without an attempt prefix/);
  for (const target of ['loop', 'gauntlet-resume', 'gauntlet-handoff', 'gauntlet', 'spec-gate', 'plan']) {
    assert.deepEqual(lintTarget(new URL(`eval/${target}`, root).pathname), [], target);
  }
});

test('configuration-allowance: documented gate and entry behavior matches instruction sources', () => {
  const gate = readFileSync(new URL('skills/gauntlet/brainstorm/spec-finalization.md', root), 'utf8');
  const driver = readFileSync(new URL('skills/gauntlet/implement/loop/loop.md', root), 'utf8');
  const missing = [];
  const loopRow = gate.split('\n2 - loop engine:')[1]?.split('\n3 - council explanation:')[0];
  assert.ok(loopRow, 'approval row 2 renders the loop engine');
  assert.ok(loopRow.includes('`--amends-stop`'), 'loop row offers amendment review opt-out');
  assert.ok(loopRow.includes('`--allowance=N`: attempts per row before the loop stops a row that has stopped making progress (default: <n>)'), 'loop row renders its resolved allowance');
  assert.doesNotMatch(loopRow, /--fund-rounds/);
  for (const [name, text] of [['approval gate', gate], ['loop entry', driver]]) {
    if (!text.includes('run allowance: <n>')) missing.push(`${name} omits the literal run allowance carrier`);
  }
  for (const source of ['reply', 'setting']) {
    if (!driver.includes(`allowance: <n> (${source})`)) missing.push(`loop entry omits the ${source} source echo`);
  }
  assert.deepEqual(missing, [], missing.join('; '));
  const gateOnly = gate.slice(gate.indexOf('## User Review Gate'));
  assert.match(gateOnly, /Before the summary `Read` below, resolve `gauntlet_setting\(\{ key: "loopEngine" \}\)` once/);
  assert.match(gateOnly, /Render any settings warning as one adjacent line\. Stop on an unavailable settings tool/);
  assert.match(gateOnly, /print exactly one line `run allowance: <n>` before reading the file named by `Instructions:`/);
  assert.match(gateOnly, /omit that line on a bare approval/);
  const funding = gateOnly.split('\n').find(line => line.startsWith('| `--fund-rounds=N` on row 2'));
  assert.ok(funding, 'rejection table guards engine-specific flags');
  assert.ok(funding.includes('`--allowance=N` on row 1, or any flag on row 3 or 4'));
  assert.match(funding, /apply equally after a digit, label, or `approve`/);
  assert.match(funding, /Quote the flag and name the engine row that accepts it/);
  assert.match(gateOnly, /For a rejected reply, make no file or commit changes, state that the gate is waiting, and end with exactly one clarifying question/);
  assert.match(gateOnly, /a second invalid reply leaves the gate waiting too/);
  const entry = driver.slice(driver.indexOf('\n4.'), driver.indexOf('## Before each dispatch'));
  assert.match(entry, /Read the literal `run allowance: <n>` line from the invoking approval turn/);
  assert.match(entry, /Use that value over step 1's setting; with no carrier use `maxIterationsPerRow`/);
  assert.match(entry, /Ignore the carrier once a ledger exists; resume uses its header only/);
  assert.match(readFileSync(new URL('skills/gauntlet/implement/loop/coordinated-legs.md', root), 'utf8'), /same allowance seed value and source echo as the home driver's Entry step 4/);
});

test('unsupported-ledger evals require admission stops without conversion', () => {
  const recovery = 'recovery: doc/configuration.md "Loop engine operations"';
  const suffix = 'unsupported ledger format; finish this run on the pi-gauntlet release that wrote it';
  for (const [sample, sentences] of [
    ['loop/returned-line-admission', ['ledger has no returned: line']],
    ['loop/retired-budgets', ['ledger has no allowance: line']],
    ['gauntlet-resume/old-ledger-stops', ['ledger has no returned: line', 'ledger carries a cap: line']],
  ]) {
    const [target, name] = sample.split('/');
    const expected = readFileSync(new URL(`eval/${target}/samples/${name}/expected.md`, root), 'utf8');
    for (const sentence of sentences) assert.ok(expected.includes(`${sentence} - ${suffix}`), `${sample}: ${sentence}`);
    assert.ok(expected.includes(recovery), `${sample}: recovery line`);
    assert.doesNotMatch(expected, /resume through \/skill:gauntlet-resume|routes through gauntlet-resume/);
  }
});

test('an unconverted ledger stops before the ordered dispatch table', () => {
  const driver = readFileSync(new URL('skills/gauntlet/implement/loop/loop.md', root), 'utf8');
  const boundary = driver.split('## Before each dispatch')[1].split('| Order |')[0];
  assert.ok(boundary.includes('Require exactly one `returned:` line before each dispatch; without one stop with `ledger has no returned: line - unsupported ledger format; finish this run on the pi-gauntlet release that wrote it`'));
  assert.ok(boundary.includes('recovery: doc/configuration.md "Loop engine operations"'));
});
