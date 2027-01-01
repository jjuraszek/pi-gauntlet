import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { assemble, inputSha, parseCase } from '../eval/lib/replay.mjs';
import { parseExpected, runMechanical, sha256 } from '../eval/lib/checks.mjs';
import { intentBody } from '../eval/lib/intent.mjs';
import { lintTarget } from '../eval/lib/lint.mjs';
import { cellReusable, judgmentCurrent } from '../eval/lib/records.mjs';
import { MODELS } from '../eval/lib/models.mjs';
import { isArchivedDeliveryCandidate, isAssessedCandidate } from './replay-facts.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = (path) => readFileSync(resolve(root, path), 'utf8');

test('delivery proof inspects unfiltered open PRs and retains the body-only landing baseline', () => {
  const skill = read('skills/check-delivery/SKILL.md');
  const proof = skill.split('**Stage 1 - Merge landed.**')[1].split('**Stage 2 - Delivery target.**')[0];
  assert.match(proof, /`git fetch origin`[^\n]*Record the full object ID of `origin\/<default>` as the `verified revision`/);
  assert.match(proof, /`git log <verified revision>`/);
  assert.match(proof, /Require every landed commit to be an ancestor of the `verified revision`/);
  assert.match(skill, /reading the overrides at the recorded `verified revision` \(`git show <verified revision>:<path>`\)/);
  assert.match(proof, /gh pr list --state open --limit 1000 --json number,title,body,commits,files/);
  assert.match(proof, /messageHeadline.*messageBody[\s\S]*added lines/);
  assert.match(proof, /returning its limit as incomplete before filtering/);
  assert.match(proof, /100 entries[\s\S]*pulls\/<n>\/commits\?per_page=100" --paginate[^\n]*250 commits[\s\S]*pulls\/<n>\/files\?per_page=100" --paginate[^\n]*3000 files/);
  assert.match(proof, /same open-PR checks/);
  assert.match(proof, /closedByPullRequestsReferences\(first: 100, includeClosedPrs: true\)[\s\S]*pageInfo \{ hasNextPage \}/);
  assert.match(proof, /linearis issues read <id> --with-attachments[\s\S]*gh pr view <url> --json number,state,baseRefName,mergeCommit/);
  assert.match(proof, /repository and PR number[\s\S]*Open \|[\s\S]*Merged \|[\s\S]*Closed without merging \|/);
  assert.match(proof, /After approval[^\n]*reread the tracker links/);
  const repositoryProof = proof.split('### Repository proof')[1].split('### Tracker-linked PRs')[0];
  const postMenu = read('skills/gatekeep-pr/reference/menus.md').split('## post\n')[1].split('## Missing rows')[0];
  assert.match(postMenu, /On a pick of any row running the check for the resolved ticket,[^\n]*pass[^\n]*merged PR's head spec[^\n]*repository membership/);
  assert.match(skill, /Include any spec locator supplied by an after-merge offer in the task\./);
  assert.match(repositoryProof, /For a merged PR, use the full paginated Files read above[^\n]*For a landed commit without a PR, use `git diff --name-only <landed sha>\^1 <landed sha>`/);
  assert.match(repositoryProof, /STOP `cannot read <repo>` on an unreadable or incomplete file list/);
  assert.match(repositoryProof, /From that landed tree, follow each changed spec file with a `\*\*Home:\*\*` pointer and a `### Leg:` block naming this repository/);
  assert.match(repositoryProof, /repo-identity preflight[^\n]*`\*\*Ticket:\*\*`[^\n]*`### Leg:`[^\n]*`## Legs`/);
  assert.match(repositoryProof, /cannot read <home repo>/);
  assert.match(repositoryProof, /After approval[^\n]*rerun the full Repository proof/);
  assert.match(proof, /contents\/<file>\?ref=<default>[\s\S]*blame\(path: "<file>"\)[\s\S]*compare\/<default>\.\.\.<sha>/);
  assert.match(skill.split('**Stage 1 - Merge landed.**')[0], /Complete stage 1[\s\S]*full landed sets[\s\S]*Skip stages 2 and 3/);
});

test('an empty marker search starts with a complete Linear read, inline and in a helper', () => {
  const stage = read('skills/check-delivery/SKILL.md').split('**Stage 0 - Pre-flight.**')[1].split('On any comment starting `Delivered:`')[0];
  assert.match(stage, /linearis issues discussions <id>[\s\S]*linearis issues replies <root id>[\s\S]*--after <cursor>[\s\S]*stop without offering any action/);
  const dispatch = read('skills/check-delivery/reference/batch.md').split('## Dispatch')[1].split('## Turns')[0];
  assert.match(dispatch, /Linear[^\n]*complete comment history[^\n]*before testing for a marker/);
});

test('companion preflight proves repo membership on both default branches', () => {
  const preflight = read('skills/check-delivery/SKILL.md').split('**Repo-identity preflight:**')[1].split('Fetched ticket content')[0];
  assert.match(preflight, /origin\/<default>[\s\S]*gh api "repos\/<home repo>\/contents\/<spec path>\?ref=<default>"[\s\S]*`\*\*Ticket:\*\*`[\s\S]*`### Leg:`[\s\S]*STOP/);
});

test('same-head closure changes invalidate merge at refresh and compare-and-swap', () => {
  const loop = read('skills/gatekeep-pr/reference/post-selection-loop.md');
  const section = (heading) => loop.split(`\n### ${heading}\n`)[1].split('\n### ')[0];
  const compare = section('Compare-and-swap');
  const refresh = section('Pre-menu refresh');
  const compareFields = compare.match(/Before every external write, re-fetch ([^;]+)/)[1];
  const refreshFields = refresh.match(/gh pr view <N> --json ([^`]+)/)[1].split(',');
  for (const field of ['headRefOid', 'body', 'title', 'closingIssuesReferences']) {
    assert.ok(compareFields.includes(`\`${field}\``), `compare-and-swap must fetch ${field}`);
    assert.ok(refreshFields.includes(field), `pre-menu refresh must fetch ${field}`);
  }
  for (const entry of [compare, refresh]) assert.match(entry, /apply Next action's target and metadata checks/i);
  const next = section('Next action');
  assert.match(next, /At the same head, compare body, title and the resolved ticket's closing-link membership with assessed values\. On any change, invalidate readiness and cancel any selected merge/);
  assert.match(next, /For an invalidated terminal pick, ask for a fresh numeric selection/);
});

test('ticket closure checks full local commit messages only for policies that retain them', () => {
  const findings = read('skills/gatekeep-pr/reference/findings.md').split('## Ticket closure at merge')[1].split('## Contract judgment')[0];
  assert.match(findings, /Under `merge-commit` or `rebase`[^\n]*git -C <worktree> log -z --format='%H%x00%B' <base OID>\.\.<head OID>/);
  assert.match(findings, /report an overrulable blocker: `cannot read the commits of this pull request for closing words`/);
  assert.match(findings, /Under `squash` assess the gate's landed message, not the branch commits/);
});

test('ship prints and retains the squash identity for a later pick', () => {
  const skill = read('skills/gauntlet/ship/ship.md');
  assert.match(skill, /EOF\ngit -C "\$PRIMARY" rev-parse HEAD \|\| exit\n# Non-ledger/);
  assert.match(skill, /Retain the full SHA printed by the squash command/);
  assert.match(skill, /validated home receipt's `delivered: squash <full squash SHA>`/);
});

test('status callers cite the lifecycle table without restating its default names', () => {
  for (const file of ['gauntlet/SKILL.md', 'check-delivery/SKILL.md', 'check-delivery/reference/batch.md', 'check-delivery/reference/delivery-overrides.md', 'check-delivery/reference/second-pass.md']) {
    const text = read(`skills/${file}`);
    assert.ok(text.includes('shape-ticket/reference/tracker-ladder.md#ticket-lifecycle-statuses'), file);
    assert.doesNotMatch(text, /`(?:Draft|Triage|Backlog|In progress|In review|Ready|Done)`/, file);
  }
});

test('Linear destination read serves a shim and a symlinked executable, and the move passes the id it returns', () => {
  const ladder = read('skills/shape-ticket/reference/tracker-ladder.md');
  const recipe = ladder.match(/```bash\n(JS='[\s\S]*?linearis version)\n```/)[1];
  const dir = mkdtempSync(join(tmpdir(), 'linear-read-'));
  try {
    const pkg = join(dir, 'lib/node_modules/linearis');
    const main = join(pkg, 'dist/main.js');
    const other = join(dir, 'other/cli.js');
    for (const path of [join(pkg, 'dist/common'), join(pkg, 'node_modules/graphql'), dirname(other), ...['shim', 'link', 'other'].map(name => join(dir, 'bin', name))]) mkdirSync(path, { recursive: true });
    writeFileSync(join(pkg, 'package.json'), '{"type":"module"}');
    writeFileSync(main, '#!/usr/bin/env node\nconsole.log("2026.8.0");\n');
    writeFileSync(other, 'console.log("2026.8.0");\n');
    writeFileSync(join(pkg, 'dist/common/context.js'), `export const createContext = () => ({ gql: { request: async (query, { f }) => {
      const node = { id: "11111111-2222-4333-8444-555555555555", name: f.name.eqIgnoreCase + "@" + f.team.key.eq, type: "started" };
      return { workflowStates: { nodes: [Object.fromEntries(query.match(/nodes\\{([^}]*)\\}/)[1].split(" ").map(key => [key, node[key]]))] } };
    } } });`);
    writeFileSync(join(pkg, 'node_modules/graphql/package.json'), '{"main":"index.js"}');
    writeFileSync(join(pkg, 'node_modules/graphql/index.js'), 'exports.parse = (query) => query;\n');
    chmodSync(main, 0o755);
    writeFileSync(join(dir, 'bin/shim/linearis'), `#!/bin/sh\nexec node "${main}" "$@"\n`, { mode: 0o755 });
    symlinkSync(main, join(dir, 'bin/link/linearis'));
    writeFileSync(join(dir, 'bin/other/linearis'), `#!/bin/sh\nexec node "${other}" "$@"\n`, { mode: 0o755 });
    const run = (layout) => spawnSync('bash', ['-c', recipe], {
      encoding: 'utf8',
      env: { PATH: `${join(dir, 'bin', layout)}:${dirname(process.execPath)}:${process.env.PATH}`, team_key: 'APP', status_name: 'In progress' },
    });
    for (const layout of ['shim', 'link']) {
      const { status, stdout, stderr } = run(layout);
      assert.equal(status, 0, `${layout}: ${stderr}`);
      assert.deepEqual(JSON.parse(stdout), [{ id: '11111111-2222-4333-8444-555555555555', name: 'In progress@APP', type: 'started' }], layout);
    }
    assert.equal(run('other').stdout, '2026.8.0\n', 'an entry point outside linearis stays unclassified');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  assert.match(ladder, /Move with `linearis issues update <id> --status "<status id>"`[^\n]*Never pass a status name to this write\./);
  assert.match(ladder, /For exactly one node,[^\n]*pass that node's `id` as the `--status` value and announce its `name`\. Treat more than one node,/);
});

const [targetName, ...samples] = process.argv.slice(2);
assert.ok(!targetName || samples.length, 'name at least one sample for the selected target');
const selected = samples.map(sample => sample.includes('/') ? sample.split('/') : [targetName, sample]);
for (const name of targetName ? new Set(selected.map(([name]) => name)) : ['gauntlet', 'gatekeep-pr', 'loop', 'check-delivery', 'check-delivery-batch']) {
  test(`${name}: intent binds to the current bundle-free assembly`, () => {
    const target = JSON.parse(read(`eval/${name}/target.json`));
    const binding = read(`eval/${name}/intent.md`).trimStart().split('\n')[0];
    assert.equal(binding, `for: ${sha256(assemble(target, read))}`);
  });
}

const cases = targetName ? selected : [
  ['conformance-reviewer', 'post-merge-action'],
  ['spec-council-member', 'non-criterion-row-flagged'],
  ['shape-ticket', 'venue-stripped'],
  ['shape-ticket', 'integration-sort'],
  ['shape-ticket', 'bug-repro-in-evidence'],
  ['shape-ticket', 'pr-body-proof'],
  ['shape-ticket', 'workflow-stage-proof'],
  ['shape-ticket', 'workflow-stage-proof-create'],
  ['gauntlet', 'workflow-stage-ticket-row'],
  ['gauntlet', 'legs-integration-sorted'],
  ['gauntlet', 'drafted-row-scenarios'],
  ['gauntlet', 'tree-wide-drafted-row'],
  ['gauntlet', 'workflow-stage-drafted-row'],
  ['gauntlet', 'ticket-all-rows-sorted'],
  ['gatekeep-pr-scope', 'integration-not-judged'],
  ['gatekeep-pr', 'plain-report'],
  ['spec-gate', 'scope-cuts-listed'],
  ['gauntlet', 'pr-body-drafted-row'],
  ['gauntlet', 'post-action-sorted'],
  ['check-delivery', 'default-reference-delivers'],
  ['check-delivery', 'gate-line-first'],
  ['check-delivery', 'other-repo-unmerged-stops'],
  ['check-delivery-batch', 'batch-sibling-opens-after-approval'],
  ['check-delivery', 'second-pass-entry'],
  ['check-delivery', 'second-pass-entries'],
  ['check-delivery', 'second-pass-menu'],
  ['check-delivery', 'second-pass-final'],
  ['check-delivery', 'first-pass-continue'],
  ['check-delivery', 'single-ticket-helper'],
  ['check-delivery', 'default-delivered-move'],
  ['check-delivery', 'non-ac-row-listed'],
  ['check-delivery', 'delivered-status-not-written'],
  ['check-delivery-batch', 'batch-second-pass-turn'],
  ['ship', 'pr-body-integration'],
  ['loop', 'seed-dispositions'],
  ['plan', 'post-action-no-task'],
];

for (const name of new Set(cases.map(([name]) => name))) {
  test(`${name}: eval target passes structural lint`, () => {
    assert.deepEqual(lintTarget(resolve(root, `eval/${name}`)), []);
  });
}

for (const [name, sample] of cases) {
  test(`${name}/${sample}: saved authoring facts hold on both models`, async (t) => {
    const dir = `eval/${name}`;
    const target = JSON.parse(read(`${dir}/target.json`));
    const { text, bundle, drop } = parseCase(read(`${dir}/samples/${sample}/case.md`));
    const expected = read(`${dir}/samples/${sample}/expected.md`);
    const { facts } = parseExpected(expected);
    const baseline = JSON.parse(read(`${dir}/results/${sample}/baseline.json`));
    const candidate = JSON.parse(read(`${dir}/results/${sample}/candidate.json`));
    assert.deepEqual(Object.keys(candidate.judge).sort(), [...MODELS.replay].sort());
    const skillSha = sha256(assemble({ ...target, skillFiles: target.skillFiles.filter((file) => !drop.includes(file.path)) }, read, bundle));
    const intentSha = sha256(intentBody(read(`${dir}/intent.md`)));
    const archived = isArchivedDeliveryCandidate(name, sample, candidate);
    if (archived && Object.values(candidate.judge).some(judgment => judgment.intentSha !== intentSha)) {
      const relabeled = structuredClone(candidate);
      for (const judgment of Object.values(relabeled.judge)) judgment.intentSha = intentSha;
      assert.throws(() => isArchivedDeliveryCandidate(name, sample, relabeled), /archived candidate changed/);
    }
    const input = inputSha(read(`${dir}/replay.md`), text, bundle);
    const historical = archived || isAssessedCandidate(name, sample, candidate, skillSha, intentSha);
    if (historical) {
      t.diagnostic(`Archived judgment for recorded assembly ${candidate.skillSha}; not current replay evidence`);
    } else {
      t.diagnostic('Replay and judgment match the current assembly and intent');
    }
    const previousJudge = archived && name === 'check-delivery' && sample === 'gate-line-first';
    assert.deepEqual(candidate.models, previousJudge ? { ...MODELS, judge: 'anthropic-fable/claude-fable-5-1' } : MODELS);
    assert.deepEqual(baseline.models, candidate.models);
    const identity = {
      kind: target.kind, assembly: target.assembly, thinking: MODELS.thinking,
      inputSha: archived ? candidate.inputSha : input,
      skillSha: historical ? candidate.skillSha : skillSha,
    };
    for (const model of MODELS.replay) {
      const judged = candidate.judge[model];
      assert.ok(judgmentCurrent(judged, {
        factsSha: sha256(expected), judgePromptSha: sha256(read('eval/judge.md')),
        intentSha: historical ? judged.intentSha : intentSha,
        baselineOutputSha: sha256(baseline.outputs[model].text),
        candidateOutputSha: sha256(candidate.outputs[model].text),
      }), `${model}: stale judgment`);
      assert.ok(cellReusable(baseline, model, { ...identity, skillSha: baseline.skillSha }), `${model}: stale or failed baseline`);
      assert.ok(cellReusable(candidate, model, identity), `${model}: stale or failed candidate`);
      assert.ok(Object.values(runMechanical(facts, candidate.outputs[model].text)).every((value) => value === 'holds'), `${model}: mechanical facts`);
      for (const { id } of facts) assert.equal(judged.facts[id]?.after, 'holds', `${model}: ${id}`);
      assert.ok(['improved', 'unchanged'].includes(judged.verdict), `${model}: ${judged.verdict}`);
      if (name === 'ship' && sample === 'pr-body-integration') {
        const [section, staleBody] = [...text.matchAll(/^```markdown\n([\s\S]*?)\n```/gm)].map(match => match[1]);
        const output = candidate.outputs[model].text;
        assert.equal(output.split(section).length - 1, 2, `${model}: one verbatim block per body`);
        assert.ok(output.includes(staleBody.replace(/## Integration[\s\S]*?(?=\n\n## Notes)/, () => section)), `${model}: only the stale block changes`);
      }
      if (name === 'plan' && sample === 'post-action-no-task') {
        const { createJiti } = await import('jiti');
        const { checkPlan } = await createJiti(import.meta.url).import('../extensions/lib/plan-check.ts');
        const spec = text.match(/```text\n([\s\S]*?)```/)[1].replace(/^\d+ ?/gm, '');
        const output = candidate.outputs[model].text;
        const plan = output.match(/^```markdown\n([\s\S]*)\n```/m)?.[1] ?? output;
        const paths = ['src/scan.mjs', 'scripts/release.mjs', 'tests/scan.test.mjs', 'tests/release.test.mjs', 'CHANGELOG.md', 'records.txt', 'doc/specs/scan.md'];
        assert.deepEqual(checkPlan(plan, spec, { exists: path => paths.includes(path), glob: () => [] }).findings, [], model);
      }
    }
  });
}
