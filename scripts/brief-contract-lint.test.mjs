import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { CONTRACT_FILE, LEGS_FILE, CITING_SKILLS, lintBriefGrammar, readSkillFiles } from "./brief-contract-lint.mjs";

const recoveryText = readFileSync(new URL('../skills/gauntlet-resume/reference/restore-loop.md', import.meta.url), 'utf8');
const disclosure = recoveryText.split('## Pending recovery\n')[1];
assert.match(disclosure, /List S\.\.HEAD and every dirty path/);
assert.match(disclosure, /Disclose that `interrupted` discards them through `reset --hard <S>` and `clean -fd`/);
assert.doesNotMatch(recoveryText, /not discard permission/);

const drop = "Drop the trailing `Context:` line and the preceding `Instructions:` line, if present.";
const contract = [
  drop,
  "# Handoff brief contract",
  "## Process state",
  "```text",
  "Active task: W2: producer",
  "Ledger: doc/plans/example-ledger.md",
  "Last decision: row 1 failed | check failed | retry",
  "Gate history not restored - re-validate before advancing.",
  "```",
].join("\n");
const handoff = `# Gauntlet Handoff\n\nAppends \`## Process state\`. See reference/brief-contract.md. ${drop}\n`;
const resume = "# Gauntlet Resume\n\n| brief with `## Process state` | restore |\n\nGrammar: reference/brief-contract.md.\n";
const other = "# reconstruction\n\nA brief without `## Process state` is reconstructed.\n";

const files = (overrides = {}) => [
  { rel: CONTRACT_FILE, text: contract },
  { rel: "skills/gauntlet-handoff/SKILL.md", text: handoff },
  { rel: "skills/gauntlet-resume/SKILL.md", text: resume },
  { rel: "skills/gauntlet-resume/reference/reconstruction.md", text: other },
  { rel: LEGS_FILE, text: "# coordinated\n" },
].map((f) => (f.rel in overrides ? { ...f, text: overrides[f.rel] } : f));

const rules = (fs) => lintBriefGrammar(fs).map((f) => `${f.rule}:${f.file}`).sort();

assert.equal(CONTRACT_FILE, "skills/gauntlet-resume/reference/brief-contract.md");
assert.equal(LEGS_FILE, "skills/gauntlet-resume/reference/coordinated.md");
assert.deepEqual(CITING_SKILLS, ["skills/gauntlet-handoff/SKILL.md", "skills/gauntlet-resume/SKILL.md"]);

// clean repo shape: zero findings; inline mentions of the heading are legal
assert.deepEqual(rules(files()), []);

for (const [file, text] of [[CONTRACT_FILE, contract], [CITING_SKILLS[0], handoff]]) {
  for (const field of ["Context:", "Instructions:"]) {
    assert.deepEqual(rules(files({ [file]: text.replace(field, "Other:") })), [`status-drop:${file}`]);
  }
}

// negative: a standalone heading line inserted into the producer skill
assert.deepEqual(
  rules(files({ "skills/gauntlet-handoff/SKILL.md": handoff + "\n## Process state\n" })),
  ["grammar-outside-contract:skills/gauntlet-handoff/SKILL.md"],
);

// negative: active-task line inlined into the consumer skill
assert.deepEqual(
  rules(files({ "skills/gauntlet-resume/SKILL.md": resume + "Active task: none\n" })),
  ["grammar-outside-contract:skills/gauntlet-resume/SKILL.md"],
);

for (const field of ["Ledger: doc/plans/example-ledger.md", "Last decision: row 1 failed | check failed | retry"]) {
  assert.deepEqual(
    rules(files({ "skills/gauntlet-handoff/SKILL.md": handoff + field + "\n" })),
    ["grammar-outside-contract:skills/gauntlet-handoff/SKILL.md"],
  );
}

// negative: contract lost the gate-history line
assert.deepEqual(
  rules(files({ [CONTRACT_FILE]: contract.replace("Gate history not restored - re-validate before advancing.\n", "") })),
  [`grammar-missing:${CONTRACT_FILE}`],
);

// negative: producer skill stopped citing the contract
assert.deepEqual(
  rules(files({ "skills/gauntlet-handoff/SKILL.md": handoff.replace("reference/brief-contract.md", "the contract") })),
  ["cite-missing:skills/gauntlet-handoff/SKILL.md"],
);

// findings name the offending line text
const [hit] = lintBriefGrammar(files({ "skills/gauntlet-handoff/SKILL.md": handoff + "\n## Process state  \n" }));
assert.equal(hit.text, "## Process state");

const root = fileURLToPath(new URL("..", import.meta.url));
const realFiles = readSkillFiles(root);
assert.deepEqual(rules(realFiles), []);
const real = (rel) => realFiles.find((f) => f.rel === rel).text;
const routes = real("skills/gauntlet-resume/SKILL.md");
const actualContract = real(CONTRACT_FILE);
const coordinated = real(LEGS_FILE);
const reconstruction = real("skills/gauntlet-resume/reference/reconstruction.md");
const loop = real("skills/gauntlet-resume/reference/restore-loop.md");
const planRestore = real("skills/gauntlet-resume/reference/restore-plan.md");
const realHandoff = real("skills/gauntlet-handoff/SKILL.md");
assert.match(realHandoff, /Read no phase file from status/);
assert.ok(loop.includes("resume: <spec> (loop engine)"), "exact ledger skip reason");
for (const rel of ["skills/gauntlet-resume/SKILL.md", CONTRACT_FILE, "skills/gauntlet-resume/reference/reconstruction.md"]) {
  assert.ok(!real(rel).includes("resume: <spec> (loop engine)"), `${rel}: the ledger restore is stated only in restore-loop.md`);
}
const mutated = realFiles.map((f) =>
  f.rel === "skills/gauntlet-handoff/SKILL.md" ? { ...f, text: f.text + "\n## Process state\n" } : f,
);
assert.deepEqual(rules(mutated), ["grammar-outside-contract:skills/gauntlet-handoff/SKILL.md"]);

const admission = loop.split("## Ledger admission")[1].split("## Spec with ledger")[0];
const ledgerRestore = loop.split("## Spec with ledger")[1];
for (const token of ["Skip Entry step 1's allowance seeding", "After the loop", "latest operational"]) assert.ok(ledgerRestore.includes(token), token);
assert.ok(admission.includes("ledger has no allowance: line - unsupported ledger format; finish this run on the pi-gauntlet release that wrote it"));
for (const token of [
  'original one-commit `<pre-dispatch HEAD>..HEAD`',
  'unchanged home HEAD', 'iterations-bump-plus-tuple dirt',
  'Resolve `gauntlet_setting({ key: "loopEngine" })` exactly once',
  'retain `escalateAfter` in driver memory',
  'cannot resolve escalation threshold: settings tool unavailable (loopEngine.escalateAfter)',
  'header plus one per matching retry decision', "ignore the retry's audit ceiling",
  'at or above its effective allowance uses rule 2: dispatch a moving row',
]) assert.ok(ledgerRestore.includes(token), token);
assert.doesNotMatch(ledgerRestore, /ledger has no cap:|loop: raise cap|legacy `cap \+N` grant|funding and retry allowances/);

for (const [route, continuation] of [
  ["implement with a ledger", /reuse the ledger per `reference\/restore-loop\.md` step 9/],
  ["verify with `Ledger:`", /`After the loop` step 1 per `reference\/restore-loop\.md` step 9; never start implement/],
]) {
  const row = routes.split("\n").find(line => line.startsWith("| " + route));
  assert.match(row, continuation, route);
}
const noLedgerRoute = reconstruction.split("## Spec without plan")[1].split("\n").find(line => line.startsWith("  - `loop`:"));
assert.match(noLedgerRoute, /label Entry steps 1-5 explicitly in the response/);
assert.match(noLedgerRoute, /Entry step 1: resolved settings; Entry step 2: verification; Entry step 3: driver's plan skip; Entry step 4: clean named-branch check and ledger creation; Entry step 5: `plan_check`, commit and implement start/);
for (const token of ["after check 6", "start brainstorm", "skip brainstorm resume: <spec path>", "absolute worktree/spec paths and plan directory", "no `../../gauntlet/plan/plan.md` body or task tracker"]) assert.ok(noLedgerRoute.includes(token), token);
const taskNames = loop.split("### Ledger task names")[1].split("## Pending recovery")[0];
for (const token of ['^(row \\d+(?: \\(\\S+\\))?) \\| .+$', 'never derive identity from the description', 'Keep Gn and every other task name byte-identical', 'Never restore labels from a brief', 'changed description or denominator is not drift or a second task']) assert.ok(taskNames.includes(token), token);
assert.ok(!taskNames.includes('^\\d+/\\d+: '), 'no numeric-prefix label form');
const ledgerGrammar = actualContract.split("## Brief grammar")[1].split("## Producers")[0];
assert.match(ledgerGrammar, /Permit task rows beside a ledger/);
assert.match(ledgerGrammar, /Reject a block mixing these fields with `Active task` or missing either loop field/);
assert.doesNotMatch(ledgerGrammar, /carrying task rows with a ledger|Never initialize a task tracker/);
const ledgerStatus = "Plan: 0/1 done (1 in progress)\n\n  → [0] row 1\n";
assert.deepEqual(rules(files({ [CONTRACT_FILE]: contract.replace("Ledger: ", "```\n```text\n" + ledgerStatus + "Ledger: ") })), []);
for (const [name, pattern] of [
  ["implement", /implement brief or worktree: `start implement`\.[\s\S]*Apply `## Pending recovery` before any dispatch/],
  ["verify and ship", /verify or ship brief, first `plan_tracker init` with only its non-ledger tasks[\s\S]*Then `plan_check[\s\S]*verify or ship brief: `skip implement R`; `start verify`[\s\S]*Apply `## Pending recovery` before any dispatch/],
]) assert.match(ledgerRestore, pattern, `${name}: phase and ledger task restoration order`);
assert.doesNotMatch(ledgerRestore, /plan_tracker\(\{ action: "refresh"|plan_tracker refresh/i);
for (const token of ["pre-dispatch", "## Interrupted recovery", "without a human turn", "already-consumed iteration"]) assert.ok(ledgerRestore.includes(token), token);
assert.doesNotMatch(ledgerRestore, /exclusive checkout|ownership-fenced|recovery incomplete|recovery-incomplete|owned-job exit|verified process identity\/exit|discard-authorization/);
const interrupted = readFileSync(join(root, 'skills/gauntlet/implement/loop/interrupted-recovery.md'), 'utf8');
for (const sample of ["interrupted-ownership", "ledger-tracker-recovery"]) {
  const sampleDir = join(root, "eval/gauntlet-resume/samples", sample);
  const input = readFileSync(join(sampleDir, "case.md"), "utf8");
  const expected = readFileSync(join(sampleDir, "expected.md"), "utf8");
  assert.match(input, /bundle\+: skills\/gauntlet\/implement\/loop\/interrupted-recovery\.md/, sample);
  assert.match(interrupted, /repair row <n> \| interrupted - <reason> \| iteration <consumed>/, sample);
  assert.match(expected, /without (?:another|a second).*bump/, sample);
  assert.doesNotMatch(expected, /recovery incomplete|provenance.*before.*reset|stops for discard\/reset authorization/, sample);
}
const heldRecovery = loop.split('## Pending recovery\n')[1];
assert.match(heldRecovery, /Recover before dispatch or verification on every ledger restore/);
assert.match(heldRecovery, /With no `pending:`, read `returned:` from the committed home ledger/);
assert.match(heldRecovery, /log -G'\^returned: ' --format=%H <base>\.\.HEAD -- <ledger path>/);
assert.match(heldRecovery, /introducing commit's ledger `iterations:` as the consumed count, never the live ledger's/);
assert.match(heldRecovery, /Read no commit message/);
assert.match(heldRecovery, /matching target\/home identity.*before-image iterations \+1/);
assert.match(heldRecovery, /A companion tuple is already settled.*do not require its deleted return file or look up its SHA in home/);
assert.match(heldRecovery, /later repair or approved ledger mutation from its ledger diff, not a subject/);
assert.match(heldRecovery, /Was home return <sha> admitted before the later commits or dirty changes/);
assert.match(heldRecovery, /Keep bytes, counters and tasks unchanged until answered/);
assert.match(ledgerRestore, /Only at a missing-history stop, render a row whose `pending:` tuple stays on disk as `row <n> in_progress \(pending tuple restored\)`/);
assert.match(ledgerRestore, /verify or ship:[^\n]*\[conformance-check\.md\]\(\.\.\/\.\.\/gauntlet\/conformance-check\.md\) verify closure.*stored `\(report, reviewed HEAD\)` pair for bounded delta checks when available, otherwise fresh R0/);
assert.match(ledgerRestore, /Stop for missing history only when the tuple or before-image is unrecoverable/);
assert.match(ledgerRestore, /wrong attribution, unexpected home dirt and home movement as interrupted boundaries/);
assert.match(ledgerRestore, /Never send a ledger task list through task-plan repair/);

const producer = actualContract.split("## Producers")[1].split("## Tracker output grammar")[0];
const processRow = actualContract.split("\n").find(line => line.startsWith("| `## Process state`"));
for (const [name, text] of [["process table", processRow], ["producer and loop", producer]]) {
  assert.match(text, /one or more consecutive/ , name);
  assert.match(text, /home first/ , name);
  assert.match(text, /record order/ , name);
}
assert.match(processRow, /optional single `Rework base: <40-char sha>` after all PR pairs/);
assert.match(producer, /optional single `Rework base: <40-char sha>` after all PR pairs, then, for more than one member only, the coordinated block from `coordinated\.md`, then the gate-history line after the last pair, rework-base line, or block/);
assert.match(producer, /loop alternative above, retaining the optional PR pairs and rework base before the gate-history line/);
assert.match(producer, /Copy the full rework base only from the top-level record when present; never invent a boundary for incomplete sync/);
const identityRestore = reconstruction.split("## PR pairs")[1];
for (const token of ["first pair only", "later pairs", "brief lists <brief order>, record lists <record order>", "top-level", "all paired full pre-rework heads", "Before any tracker write"]) assert.ok(identityRestore.includes(token), token);
assert.ok(identityRestore.includes("brief names PR #N on <headRefName>, worktree is on <branch>"));
assert.match(identityRestore, /Carry the optional full rework base downstream; "Candidates" prefers it over the first pair's head as its scan base/);
const candidateRules = reconstruction.split("## Candidates")[1].split("## Spec without plan")[0];
for (const token of ["first pair's", "## Problem", "Read candidate contents before choosing", "exclude exactly those paths", "before the multi-spec prompt", "Keep this explicit exclusion set authoritative through plan/ledger pairing", "skip that pair", "Never promote an excluded member spec", "Never choose by filename"]) assert.ok(candidateRules.includes(token), token);
assert.ok(realHandoff.includes("every top-level PR identity"));
assert.match(realHandoff, /Never refresh or mutate either tracker/);
const amendment = real("skills/gauntlet/amendment-surface.md");
assert.match(amendment, /skip `plan-writer` and `plan_check`/);
assert.match(amendment, /Commit spec \+ ledger together/);
assert.match(amendment, /During verify, return a row re-bound by an approved amendment to the owning engine's ledger implementation without a second authorization, with or without amend permission/);
assert.match(amendment, /## Dispatch[^\n]*## Validate the return/);
assert.match(realHandoff, /copy the optional top-level rework base after the pairs as the contract specifies/);
assert.match(candidateRules, /use its full `Rework base:` SHA as `<base>` when present, else the first pair's full `Pre-rework head:` SHA/);
assert.match(candidateRules, /Without the optional pairs, including a bare worktree, use the ordinary base/);

const legBlock = [
  'legs:',
  '  - repo: repo-a',
  '    worktree: /tmp/repo-a/run',
  '    branch: feature/shared-change',
  '    HEAD: <sha>',
  '    dirty: clean',
  '  - repo: repo-b',
  '    worktree: missing',
  '    branch: feature/shared-change',
  '    HEAD: <sha>',
  '    dirty: unavailable',
  '    receipt: /tmp/repo-a/run/.pi/gauntlet/receipts/spec.md/repo-b',
].join('\n');
const gateLine = 'Gate history not restored - re-validate before advancing.';
const legsFile = '# coordinated\n```text\n' + legBlock + '\n' + gateLine + '\n```\n';
assert.deepEqual(rules(files({ [LEGS_FILE]: legsFile })), []);
for (const [name, text] of [
  ['ordered fields', legsFile.replace('    branch: feature/shared-change\n    HEAD: <sha>', '    HEAD: <sha>\n    branch: feature/shared-change')],
  ['placement', legsFile.replace(legBlock + '\n', '').replace(gateLine, gateLine + '\n' + legBlock)],
  ['missing tree spelling', legsFile.replace('worktree: missing', 'worktree: gone')],
]) {
  assert.ok(lintBriefGrammar(files({ [LEGS_FILE]: text })).some(f => f.rule === 'legs-layout'), name);
}
assert.deepEqual(rules(files({ [LEGS_FILE]: legsFile.replace(/    receipt: .*\n/, '') })), []);
for (const rel of ['skills/gauntlet-handoff/SKILL.md', CONTRACT_FILE]) {
  for (const line of legBlock.split('\n')) {
    const base = rel === CONTRACT_FILE ? contract : handoff;
    assert.ok(lintBriefGrammar(files({ [rel]: base + '\n' + line + '\n' })).some(f => f.rule === 'grammar-outside-contract' && f.file === rel), `${rel}: ${line}`);
  }
}
assert.ok(coordinated.includes('worktree: missing'));
assert.ok(!actualContract.includes('## Coordinated'));
const coordinatedAdmission = coordinated.split('\n## Coordinated admission\n')[1];
for (const token of [
  "brief's `worktree: missing`",
  '[Locate a leg tree](../../gauntlet/legs.md#locate-a-leg-tree)',
  'declared primary and recorded branch',
  'Use a found tree as the companion worktree for the remaining admission checks',
  'Keep an explicit brief `worktree:` path as recorded',
  'empty lookup authorizes no recreation, receipt or approval',
  'Admit a missing companion tree only after live receipt validation',
]) assert.ok(coordinatedAdmission.includes(token), token);
assert.doesNotMatch(coordinatedAdmission, /Resolve an absent location from the leg|Render that derivation in the stop/);
assert.ok(!routes.includes('3b. **Coordinated admission.**'));

for (const [name, text, tokens] of [
  ["handoff home pin", realHandoff, ["Run worktree: <home worktree>", '"was told to work in"', "Coordinated brief grammar"]],
  ["entry checks", coordinated, ["home is <repo>; restart there", "**Check 3b. Coordinated admission.**", "per leg"]],
  ["admission", coordinated, ["declared primary", "canonical git common directory", "full `**Home:**` tuple", "every companion receipt", "correctly stripped plan", "original scoped ACs", "Preserve receipts"]],
  ["ledger recovery", loop, ["pending:", "before dispatch or verification"]],
  ["task-plan restore", planRestore, ["## Process-state restore", "## Spec with plan", "`plan_tracker init`"]],
  ["seed refusal", real("skills/gauntlet-resume/reference/seed.md"), ["`**Home:**`", "home repo, branch and spec path", "Never create a run from a leg file"]],
]) {
  for (const token of tokens) assert.ok(text.includes(token), `${name}: ${token}`);
}

console.log("brief-contract lint fixtures pass");
