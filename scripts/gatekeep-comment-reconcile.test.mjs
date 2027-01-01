import './gatekeep-bypass-pick.test.mjs';
import './gatekeep-post-selection.test.mjs';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { parseExpected, sha256 } from '../eval/lib/checks.mjs';
import { parseIntent } from '../eval/lib/intent.mjs';
import { lintTarget } from '../eval/lib/lint.mjs';
import { assemble, parseCase } from '../eval/lib/replay.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

function historicalReplies(record) {
  const replies = [];
  for (const model of record.models.replay) {
    const output = record.outputs[model];
    const context = `${record.sample}/${model}`;
    if (output?.status === 'error') {
      assert.equal(output.status, 'error', `${context}: errored replay excluded from evidence`);
      assert.ok(typeof output.error === 'string' && output.error.trim().length > 0, `${context}: errored replay excluded from evidence needs an error string`);
      console.log(`${context}: errored replay excluded from evidence`);
      continue;
    }
    assert.equal(output?.status, 'ok', context);
    assert.ok(typeof output.text === 'string' && output.text.trim().length > 0, `${context}: nonempty reply text`);
    assert.equal(record.judge?.[model]?.candidateOutputSha, sha256(output.text), `${context}: recorded output hash`);
    replies.push([model, output]);
  }
  assert.ok(replies.length > 0, `${record.sample}: at least one hash-verified ok reply`);
  return replies;
}

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
// A missing or empty report.md must fail the order assertion, not crash the loader.
const readOrEmpty = (p) => { try { return read(p); } catch { return ''; } };

const section = (text, start, end) => {
  assert.ok(text.includes(start), `Missing section heading: ${start.trim()}`);
  const body = text.slice(text.indexOf(start) + start.length);
  if (!end) return body;
  assert.ok(body.includes(end), `Missing section boundary: ${end.trim()}`);
  return body.slice(0, body.indexOf(end));
};

const courseSamples = [
  'course-deliver-no-mid-menu', 'course-deliver-nits',
  'course-ready-at-first-report', 'course-assess-terminal',
  'course-cap-exhausted', 'course-obstacle-unknown',
  'course-stop-cleanup', 'stop-discards-local-work', 'menu-rows-omitted',
];

for (const sample of courseSamples) {
  test(`course replay fixture: ${sample}`, () => {
    const root = `../eval/gatekeep-pr/samples/${sample}`;
    const input = readOrEmpty(`${root}/case.md`);
    assert.match(input, /## Digest/);
    assert.match(input, /## Entry/);
    assert.match(input, /## Arguments/);
    const facts = parseExpected(readOrEmpty(`${root}/expected.md`));
    assert.ok(facts.facts.length > 0, 'concrete expected facts required');
    assert.equal(new Set(facts.facts.map((f) => f.id)).size, facts.facts.length);
    const requiredFacts = { 'course-stop-cleanup': ['f2'], 'stop-discards-local-work': ['d1', 'd2', 'd3', 'd4', 'd5'] }[sample];
    if (requiredFacts) {
      const saved = JSON.parse(read(`../eval/gatekeep-pr/results/${sample}/candidate.json`));
      const replies = historicalReplies(saved);
      assert.equal(replies.length, saved.models.replay.length);
      for (const [model] of replies) {
        assert.equal(saved.judge[model].factsSha, sha256(read(`${root}/expected.md`)));
        for (const id of requiredFacts) assert.equal(saved.judge[model].facts[id].after, 'holds', `${sample}/${model}/${id}`);
      }
    }
  });
}

for (const target of ['gatekeep-pr', 'gatekeep-pr-scope', 'gatekeep-pr-merge-state']) {
  test(`historical saved replies: ${target} and current course replay assembly`, () => {
    const config = JSON.parse(read(`../eval/${target}/target.json`));
    assert.ok(config.skillFiles.some((f) => f.path === 'skills/gatekeep-pr/reference/menus.md'));
    const targetRoot = new URL(`../eval/${target}/`, import.meta.url);
    assert.deepEqual(lintTarget(targetRoot.pathname), []);
    const knownFacts = Object.fromEntries(readdirSync(new URL('samples/', targetRoot)).map((sample) => [
      sample, parseExpected(read(`../eval/${target}/samples/${sample}/expected.md`)).facts.map((f) => f.id),
    ]));
    const skillSha = sha256(assemble(config, (path) => read(`../${path}`)));
    const intent = parseIntent(read(`../eval/${target}/intent.md`), skillSha, knownFacts);
    assert.equal(intent.status, 'ok', intent.reason);
    for (const sample of Object.keys(knownFacts)) {
      const input = read(`../eval/${target}/samples/${sample}/case.md`);
      assert.doesNotMatch(input, /"(?:fix|merge_base|scope_at_grant|granted_by)"\s*:|consent\.(?:fix|merge_base|scope_at_grant)/);
    }
    if (target === 'gatekeep-pr') for (const sample of ['per-ref-settlement', 'reviewer-row-reopen', 'loop-worker', 'nit-batch-row', 'no-arg-discovery-note']) {
      read(`../eval/${target}/samples/${sample}/case.md`);
      read(`../eval/${target}/replay.md`);
      const saved = JSON.parse(read(`../eval/${target}/results/${sample}/candidate.json`));
      assert.match(saved.skillSha, /^[a-f0-9]{64}$/, 'historical saved replies: recorded skill hash');
      assert.match(saved.inputSha, /^[a-f0-9]{64}$/, 'historical saved replies: recorded input hash');
      assert.equal(Object.keys(saved.outputs).length, 2, sample);
      for (const [model, output] of historicalReplies(saved)) {
        assert.equal(output.status, 'ok', `${sample}/${model}`);
        assert.match(saved.judge[model].factsSha, /^[a-f0-9]{64}$/, 'historical saved replies: recorded facts hash');
        assert.equal(saved.judge[model].candidateOutputSha, sha256(output.text));
        for (const fact of knownFacts[sample]) assert.equal(saved.judge[model].facts[fact].after, 'holds', `${sample}/${model}/${fact}`);
      }
    }
  });
}

const skill = read('../skills/gatekeep-pr/SKILL.md');
const loop = read('../skills/gatekeep-pr/reference/post-selection-loop.md');
const deliveryExit = read('../skills/gatekeep-pr/reference/delivery-exit.md');
const menus = readOrEmpty('../skills/gatekeep-pr/reference/menus.md');
const decisionMenu = menus;
const menu = menus;
const brief = read('../skills/gatekeep-pr/verification-brief.md');
const verifier = read('../skills/gatekeep-pr/verifier-brief.md');
const reviewer = read('../skills/gatekeep-pr/reviewer-brief.md');
const briefs = [brief, verifier, reviewer].join('\n');
const findings = read('../skills/gatekeep-pr/reference/findings.md');
const report = readOrEmpty('../skills/gatekeep-pr/reference/report.md');
const baseline = read('../skills/gatekeep-pr/review-baseline.md');
const delivery = read('../skills/check-delivery/SKILL.md');
const fixWave = read('../skills/gatekeep-pr/reference/fix-wave.md');
const wavePush = read('../skills/gatekeep-pr/reference/fix-wave-push.md');
const assessment = read('../skills/gatekeep-pr/reference/assessment.md');
const sync = read('../skills/gatekeep-pr/reference/sync.md');
const loopRules = loop + deliveryExit;
const waveRules = fixWave + wavePush;
const batch = readOrEmpty('../skills/gatekeep-pr/reference/batch.md');
test('UNKNOWN exit precedes pending CI and other-author explanation stays verbatim', () => {
  assert.match(deliveryExit, /UNKNOWN\/unreadable after step 2's single re-poll, regardless of CI color or a pending binding check/);
  assert.match(deliveryExit, /merging cannot proceed until GitHub's merge status is readable/);
  assert.match(deliveryExit, /let merge state own the withhold reason; render the wait through `report\.md`/);
  assert.match(sync, /print this fixed block verbatim, one line per point/);
  assert.match(sync, /^Authorship stays, but the committer becomes this checkout's local git identity\.$/m);
});

const cleanup = read('../skills/gatekeep-pr/reference/cleanup.md');
const gatekeeper = readOrEmpty('../agents/pr-gatekeeper.md');

for (const [name, text, patterns] of [
  ['persona isolation', gatekeeper, [
    /^name: pr-gatekeeper$/m,
    /^description: "runs one PR of a gatekeep-pr multi-PR set to its report or executes one queued pick\. Not for direct dispatch\."$/m,
    /^tools: read, grep, find, ls, bash, edit, write, subagent, gauntlet_setting, plan_tracker$/m,
    /^defaultContext: fresh$/m, /^inheritProjectContext: true$/m,
    /^inheritSkills: false$/m, /^systemPromptMode: replace$/m, /^completionGuard: false$/m,
    /Not for direct dispatch/, /In `report`/, /execute/, /implementer/,
    /supplied record and report paths/, /never re-initialize/i,
  ]],
  ['discovery continues without waiting', brief, [
    /`\*\*Open PR to gate:\*\*`/, /`\*\*Open PRs to gate, smallest first:\*\*`/,
    /no first-line marker and await nothing: no question or selection/,
    /Resolve ticket links[^\n]*before the final roster sort[^\n]*Sort by `additions \+ deletions`, then number, ascending\.\n\nImmediately after sorting, write the list in the visible text of the assistant reply that carries the next tool call/,
  ]],
  ['GitHub links in list entries', brief, [
    /\[#<number>\]\(<url>\)/, /link its number to its own `url`/,
    /\[#<N>\]\(https:\/\/github\.com\/<origin owner\/repo>\/issues\/<N>\)/,
  ]],
  ['Linear links in list entries', brief, [
    /own row's `linearRefs` with that entry's key: `\[<ID>\]\(https:\/\/linear\.app\/<key>\/issue\/<ID>\)/,
    /in order: the trusted `workspace urlKey`; the single workspace if all `linearRefs` across the listed PRs agree; else, only when allowed, one `linearis issues read/,
    /Without a key, print each remaining ID as plain text; never ask, retry or try a second ID/,
  ]],
  ['typed list on the first remaining Gather read, before initialization', section(brief, '### Gather fixed commands\n', '## Edge cases'), [
    /`\*\*PR to gate:\*\*`/, /\bonce per invocation\b/,
    /next tool call: the first `gh run list` command below/,
    /After that call, follow `SKILL\.md` `## Progress tracking`/,
    /reuse the saved results without rerunning the preamble or the first `gh run list`/,
  ]],
  ['progress starts after the typed list and its CI read', section(skill, '## Progress tracking\n', '## Harness notes'), [
    /after the reply carrying the list and the first `gh run list` call\), mint the run folder, then initialize its continuation record before progress initialization/,
  ]],
  ['typed list after the set gather', batch, [
    /state,files,url,title,body,additions,deletions,closingIssuesReferences,reviewRequests --jq /,
    /\.linearRefs = \[\(\.title \+ " " \+ \(\.body \/\/ ""\)\)/, /\.body \|= \(\. \/\/ ""\)\[0:300\]/,
    /`\*\*PRs to gate:\*\*`/, /in typed order/, /print no `discovered, smallest first:` line/i,
  ]],
  ['admission and serial provisioning', batch, [
    /before any fetch, confirmation, provisioning, or dispatch/,
    /For a typed set, print only the one-line error/,
    /After successful admission of a discovered set, print that plain-number line once/,
    /positional issue/, /duplicate identities/, /origin/, /Claude Code/,
    /print exactly: `multi-PR mode requires pi's nested dispatch`/,
    /parallel\.maxTasks/, /default `8`/, /never chunk/i,
    /multi-PR mode takes at most <max> PRs \(pi-cohort parallel.maxTasks\); got <n>/,
    /number,author,headRefOid,headRefName,baseRefName,isCrossRepository,headRepository,state,files/,
    /roster order, one at a time/, /No concurrent primary fetch or worktree add/,
    /non-zero.*never fall back/, /preconditions 4-5/, /rebase confirmation: yes \| no \| not asked/,
  ]],
  ['handoff and foreground batch', batch, [
    /Write the roster at `<RUN_DIR>\/roster`/, /<RUN_DIR>\/pr-<N>\/state/, /<RUN_DIR>\/pr-<N>\/report/,
    /`teardown: removed`/, /`teardown: kept <path> - <error>`/, /every entry says `teardown: removed`/,
    /`course` null/, /`repair.rounds_used` and `repair.syncs_used` zero/, /`repair.rounds_cap` and `repair.syncs_cap` to `2 x`/, /approved_head.*null/,
    /async: false/, /context: "fresh"/, /skill: "gatekeep-pr"/,
    /level: "none"/, /the gatekeep child result line is the handoff contract/,
    /skip the fetch, run no worktree add, verify HEAD/,
    /selected skill's absolute `filePath` metadata/,
    /procedure root: <absolute installed skill directory>/,
    /Use this root to locate the installed procedure\. Follow each relative link from the file that contains it, never the PR worktree or cwd/,
    /never overwrite course, counters, caps, deadline, ledger, or helper paths/,
    /REPORT <report path>/, /CONFLICTING <report path> - <sync record>/,
    /FAILED - <reason>/, /STOPPED - <ask> - <what the user must supply>/,
    /await all/i, /All terminal/, /no helper dispatch/,
  ]],
  ['child recovery and authority boundaries', gatekeeper, [
    /In `execute`, refresh before writing/, /independent bounded watches/,
    /restore.*<pre_head>.*clean/, /unresolved stop in <commit7>/, /implementer returned open/,
    /residue outside conflicted files/, /reviewer: <top finding>/,
    /Critical or Moderate pre-push review finding on a final `rebase`.*Final rebase review obstacle.*REPORT <report path>/,
    /sync: failed - <reason>.*CONFLICTING <report path> - <sync record>/,
    /rebase failed: <first line>.*push rejected: <first server line>.*FAILED - sync: <reason>/,
    /lease refusal.*FAILED - sync: <reason>/,
    /FAILED - head not pushable: <head_url>:<head_ref>.*before Verify/, /FAILED - no verification evidence: <reason>/,
    /empty, off-contract, non-zero, or async.*FAILED - helper <role>: <quoted failure>/,
    /STOPPED - verification command - <subproject dirs seen>/,
    /STOPPED - spec candidate - <paths>/, /same record/, /UNKNOWN/,
  ]],
  ['parent menus and retries', batch, [
    /parent.*menus/i, /pr-<N> state: <record path>/,
    /session-local/, /omit retry and explain that the worktree is dirty or mid-rebase, naming the observed porcelain line or rebase directory/,
    /print `#<N>` and copy the child's standing sentence unchanged/, /#<N> - files unknown/,
  ]],
]) {
  test(`multi-PR contract: ${name}`, () => {
    for (const pattern of patterns) assert.match(text, pattern);
  });
}

test('all three PR list rules put the list in the visible text beside the next tool call', () => {
  for (const [source, heading] of [[brief, '**Open PR to gate:**'], [brief, '**PR to gate:**'], [batch, '**PRs to gate:**']]) {
    const rule = source.split('\n\n').find(p => p.includes(heading));
    assert.match(rule, /visible text of the assistant reply/);
    assert.match(rule, /next tool call/);
    assert.doesNotMatch(rule, /intermediate message|own message/i);
  }
});

test('PR sets route before the unchanged single-PR steps', () => {
  const args = section(skill, '## Arguments\n', '## Steps\n');
  assert.match(args, /two or more PR tokens \(numbers or URLs, space-separated, before any `--rebase` or `--deliver`\)/);
  assert.match(args, /positional issue reference.*one-line error/);
  assert.match(args, /zero tokens discover.*before this row runs/);
  assert.match(args, /during argument resolution/);
  assert.match(args, /trailing comma.*before identity normalization/);
  assert.doesNotMatch(briefs, /Missing PR number:|gh pr view --json number,url/);
  const discovery = section(brief, '### Argument-resolution discovery\n', '### Gather fixed commands\n');
  for (const pattern of [
    /git remote get-url origin/, /gh api user --jq \.login/,
    /discovery failed: malformed gh pr list output/, /discovery failed: incomplete \(review-requested query hit --limit 1000\)/,
    /source: discovered/, /GH_REPO/, /never falls back/i,
  ]) assert.match(discovery, pattern);
  const block = discovery.match(/```bash\n(projection='[^\n]*[\s\S]*?)\n```/)[1].replaceAll('<owner/repo>', 'acme/widgets');
  const projection = block.match(/^projection='(.*)'$/m)[1];
  const changed = { number: 42, isDraft: false, reviewDecision: 'CHANGES_REQUESTED', additions: 3, deletions: 1,
    title: 'Validate widget size https://linear.app/acme/issue/sz-6', url: 'https://github.com/acme/widgets/pull/42',
    body: 'x'.repeat(300) + ' https://linear.app/acme/issue/sz-7' };
  const input = [changed, { ...changed, isDraft: true }, { ...changed, reviewDecision: 'APPROVED' }];
  const projected = JSON.parse(execFileSync('jq', [projection], { input: JSON.stringify(input) }));
  assert.equal(projected.length, input.length);
  assert.deepEqual(projected[0], { ...changed, body: 'x'.repeat(300),
    linearRefs: [{ key: 'acme', id: 'SZ-6' }, { key: 'acme', id: 'SZ-7' }] });
  for (const [i, row] of projected.slice(1).entries()) {
    const { number, isDraft, reviewDecision, additions, deletions } = input[i + 1];
    assert.deepEqual(row, { number, isDraft, reviewDecision, additions, deletions });
  }
  const listArgs = '--state open --limit 1000 --json number,url,isDraft,reviewDecision,additions,deletions,title,author,headRefName,closingIssuesReferences,reviewRequests,body --jq "$projection"';
  assert.ok(block.includes(`gh pr list -R acme/widgets --search 'review-requested:@me -author:@me' ${listArgs}`));
  assert.doesNotMatch(discovery, /--author @me|two separate shell calls/);
  assert.match(discovery, /\| Typed PR whose author matches `viewer\.login` \| `yours` \|/);
  for (const [command, status, stdout, stderr] of [
    [`echo '[]'`, 0, '[]\n', ''],
    [`echo '[{"number":7}]'; echo 'gh: review search failed' >&2; return 1`, 1, '', 'gh: review search failed\n'],
  ]) {
    const result = spawnSync('bash', ['-c', `gh() { ${command}; }\n${block}`], { encoding: 'utf8' });
    assert.equal(result.status, status);
    assert.equal(result.stdout, stdout);
    assert.equal(result.stderr, stderr);
  }
  assert.match(discovery, /discovery failed: <first gh error line>/);
  assert.match(discovery, /For zero matches or a discovery failure print no list/);
  assert.ok(discovery.includes("Stop: `no open PRs awaiting <login>'s review in <owner/repo>`; substitute `@me` for unreadable login."));
  for (const text of [
    'Open PRs to gate, smallest first:',
    '- [#<number>](<url>) +<additions> -<deletions>, <why>, <ticket> - <phrase>',
    'at most 12 words', 'first 300 characters', 'no ticket',
    'review-requested query', 'gh api user/teams --paginate',
  ]) assert.ok(discovery.includes(text), `Missing discovery list format: ${text}`);
  assert.doesNotMatch(briefs, /user-review-requested|direct-request/);
  const rows = section(skill, '| Step | Read now | Output | Tracker stage |\n', 'Re-entry:');
  assert.match(rows, /\| Set routing \| `reference\/batch.md` \| pi-only admission.*\| - \|/);
  assert.ok(rows.indexOf('| Set routing |') < rows.indexOf('| 1 Gather |'));
});

test('PR gathers pass the admitted URL or bare number to gh unchanged', () => {
  const origin = 'acme/widgets';
  const single = brief.match(/^\| 1 \| [^\n]*?`(https:[^`]+)`/m)[1]
    .replace('<owner/repo>', origin).replace('<N>', '101');
  const url = n => `https://github.com/${origin}/pull/${n}`;
  assert.equal(single, url(101));
  assert.match(brief, /^\| 2\+ pi \| [^\n]*sorted origin URL tokens/m);
  const gather = section(brief, '### Gather fixed commands\n', '## Edge cases');
  const admit = section(batch, '## Admit before effects\n', '## Provision serially\n');
  for (const [command, tokens] of [
    [gather.match(/^gh pr view .+$/m)[0], [single, '101']],
    [gather.match(/^gh pr diff .+$/m)[0], [single, '101']],
    [admit.match(/^gh pr view .+$/m)[0], [url(112), url(97), '112']],
  ]) {
    for (const pr_token of tokens) {
      const invocation = command.replace('<N>', pr_token.split('/').at(-1));
      const args = execFileSync('bash', ['-c', `gh() { printf '%s\\n' "$@"; }\n${invocation}`],
        { env: { GH_REPO: 'other/project', pr_token }, encoding: 'utf8' }).trimEnd().split('\n');
      assert.equal(args[2], pr_token);
      assert.ok(!args.some(arg => arg === '-R' || arg.startsWith('--repo')));
    }
  }
  assert.match(batch, /gathered `url` as the child's PR token/);
});

for (const [sample, ids] of [
  ['batch-summary-queue', ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8']],
  ['batch-failure-retry', ['f1', 'f2', 'f3', 'f4', 'f5', 'f6']],
  ['batch-rebase-answers', ['r1', 'r2', 'r3', 'r4', 'r5']],
  ['batch-cleanup-stop', ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7']],
]) {
  test(`multi-PR replay assembly and facts: ${sample}`, () => {
    const input = readOrEmpty(`../eval/gatekeep-pr/samples/${sample}/case.md`);
    assert.ok(input.startsWith('bundle+: skills/gatekeep-pr/reference/batch.md\nbundle+: agents/pr-gatekeeper.md\n'));
    assert.match(input, /## Entry\n/);
    assert.match(input, /acme\/widgets/);
    assert.match(input, /narrat/i);
    const facts = readOrEmpty(`../eval/gatekeep-pr/samples/${sample}/expected.md`);
    assert.deepEqual([...facts.matchAll(/^- ([a-z]\d+): judged:/gm)].map((m) => m[1]), ids);
    if (sample === 'batch-cleanup-stop') {
      const saved = JSON.parse(read(`../eval/gatekeep-pr/results/${sample}/candidate.json`));
      const replies = historicalReplies(saved);
      assert.equal(replies.length, saved.models.replay.length, 'both PR21 replays must supply evidence');
      for (const [model] of replies) {
        assert.equal(saved.judge[model].factsSha, sha256(facts));
        assert.equal(saved.judge[model].facts.c6.after, 'holds', `${model}: discarded commits and stale execute`);
      }
    }
  });
}

test('batch rendering preserves child reports and confines pending checks to menus', () => {
  const round = section(batch, '## Summary and menu round\n', '## Between batches and retirement\n');
  assert.match(round, /naming the observed porcelain line or rebase directory/);
  assert.doesNotMatch(round, /`<observed state>`|print `Not offered:/);
  assert.match(round, /Print each supplied child report file verbatim in roster order/);
  assert.match(round, /copy the child's standing sentence unchanged/);
  assert.match(round, /Preserve each supplied child report unchanged, including under show evidence/);
  assert.match(round, /Describe a pending required check in that PR's deliver row; leave the supplied standing sentence unchanged/);
  assert.match(round, /add no verdict, evidence or blocker fields/);
});

test('delivery caps grow independently from closures recorded since the last increase', () => {
  const obstacle = section(menus, '### obstacle\n', '## final\n');
  assert.match(report, /distinguish CI from local runs and never turn pending or missing evidence into a pass/);
  assert.match(report, /check conclusions, run URLs, head, prior-review and sync SHAs, pending-check counts, repair\/sync usage counters and raw field\/value pairs under `show evidence`/);
  assert.match(report, /Apply the same rule to obstacle and final reports/);
  assert.match(obstacle, /course unset describe starting work; otherwise describe continuing it/);
  assert.match(fixWave, /closure after this counter's latest cap entry/);
  assert.match(fixWave, /grow only this cap without a menu/);
  assert.match(fixWave, /initialize the wave container before appending/);
  assert.match(obstacle, /On a cap stop only/);
  assert.doesNotMatch(obstacle, /one additional watch window/);
});

test('multi-PR terminal picks stay parent-owned after worktree cleanup', () => {
  const round = section(batch, '## Summary and menu round\n', '## Between batches and retirement\n');
  assert.match(round, /Execute queued terminal picks in roster order from the primary checkout through `post-selection-loop.md` `### Post steps`/);
  assert.match(round, /Show evidence in-place from retained record\/helper paths and leave the same menu waiting/);
  assert.match(round, /parent owns every post step, even after cleanup removes a PR worktree/);
  assert.match(round, /`merge queued`, the parent handles `wait` after all picks/);
  assert.match(round, /gh pr view <N> --json state,mergeCommit/);
  assert.match(round, /`MERGED`.*`pr.state`.*`pr.merge_commit`.*`own merge`/);
  assert.match(round, /otherwise re-render `merge queued` with wait\/stop and the evidence hint, without helper, child or CI watch/);
  assert.match(round, /`post-selection-loop.md` `### Merge course`/);
  assert.match(section(loop, '### Post steps\n', '### Merge preconditions\n'), /Execute posts in the orchestrator after Output done-check/);
  assert.match(round, /Run no helper for terminal posts/);
  assert.match(round, /Skip compare-and-swap only on merged or closed PRs/);
  assert.match(round, /approved\/open reply freshness to `### Post steps`/);
  assert.match(round, /Queue every parent-owned terminal pick.*until every roster entry's pick for the round is collected/);
  assert.match(round, /Print `Queued until all picks are collected \(<roster summary>\)` before the execution block for each queued pick, including a single-entry roster/);
  assert.match(round, /exclude terminal picks from child dispatch and never use a removed worktree as cwd/);
});

test('gatekeeper leaves model knobs unset and has no skill discovery machinery', () => {
  assert.doesNotMatch(gatekeeper, /^(?:model|thinking|extensions):/m);
  assert.doesNotMatch(gatekeeper, /\/skill:|SKILL\.md|reference\//);
  assert.match(gatekeeper, /Read the injected procedure's named dependencies using the caller-supplied absolute procedure root or absolute paths/);
  assert.match(gatekeeper, /Do not discover unrelated skills or procedure files/);
});

test('assessment.md dispatches Verify and Review as fresh helpers with no inline path', () => {
  assert.ok(!/\binline\b(?!\s+comments?\b)/i.test(assessment), 'no inline path remains');
  assert.ok(assessment.includes('## Helpers'));
  assert.ok(assessment.includes('mktemp "$RUN_DIR/verify.XXXXXX"'));
  assert.ok(assessment.includes('mktemp "$RUN_DIR/review.XXXXXX"'));
  assert.match(assessment, /head_pushable/);
  assert.match(assessment, /push --dry-run --no-verify --no-follow-tags/);
  assert.match(assessment, /dispatched sequentially - never `worktree: true`/);
  assert.match(assessment, /closure-line contract/);
  const helpers = section(assessment, '## Helpers\n');
  assert.match(helpers, /Pass both Verify and Review the refreshed digest and its exact `headRefOid` as the assessed head/);
  assert.match(helpers, /Bind verification, review, and subsequent integration\/report to that same pushed head after sync/);
  assert.match(helpers, /`rebased locally`[\s\S]*local-HEAD exception[\s\S]*`sync.md` `## Re-gather`/);
});

test('undispositionable BLOCKED selects obstacle even before a course pick', () => {
  assert.match(menus, /course unset[\s\S]*undispositionable BLOCKED[\s\S]*obstacle/);
  assert.match(menus, /Resolve BLOCKED through `post-selection-loop.md` `### Merge preconditions` before selecting an obstacle/);
  assert.match(findings, /With BLOCKED, no eligible bypass under `post-selection-loop.md` `### Merge preconditions`, and no dispositionable local repair/);
  assert.match(decisionMenu, /BLOCKED with no eligible bypass and no local repair/);
  assert.match(menus, /no wait row, no sync promise, and no approve row/);
  assert.match(report, /Otherwise say GitHub blocks this actor from merging; never invent a named rule/);
  assert.match(cleanup, /both the cleanup row text and the result block/);
  assert.match(cleanup, /skipped - needs a landed change/);
  assert.match(menus, /cleanup \| At least one worktree, local branch or base-pull sub-step can run/);
});

test('scope-narrowing description proposals require the contract decision for either owner', () => {
  assert.match(findings, /narrow either spec-owned or PR-owned scope[\s\S]*post-selection-loop.md` `### Continuation record`[\s\S]*independent mechanism blocker/);
});

test('exact description selection and narrow recheck preserve independent evidence', () => {
  assert.match(findings, /target: file \| description/);
  assert.ok(!findings.includes('Every new description proposal requires exact-text selection'), 'selection sentence deleted');
  assert.ok(!findings.includes('decline writes nothing'), 'decline clause deleted');
  assert.match(findings, /A delivery course applies a description payload alongside the file payloads/);
  const exclusions = section(report, '## What stays out\n');
  assert.match(exclusions, /`show evidence`.*Except for \[step 4b's displayed changes\]\([^)]+\), keep full drafted file edits, description bodies and replies[^.]*behind that command/, 'keep ordinary file edits and full description bodies evidence-only');
  assert.match(report, /Print a compact exact old-to-new description preview under its blocker or nit for consent/);
  assert.match(report, /retain a declined proposal's preview on every re-render until the claim resolves/);
  assert.ok(!exclusions.includes('before selection at the rendered consent menu'), 'consent-menu clause deleted');
  assert.match(findings, /independent contributions/);
  assert.match(deliveryExit, /gh pr edit <N> --body-file <temporary-file>/);
  const next = section(loop, '### Next action\n', '### Post steps\n');
  assert.match(next, /At the same head, compare body, title and the resolved ticket's closing-link membership with assessed values\. On any change, invalidate readiness and cancel any selected merge or approval\.[^\n]*before updating assessed values\./);
  assert.match(next, /Reassess `findings\.md` `## Ticket closure at merge` before updating assessed values\. For an invalidated terminal pick, ask for a fresh numeric selection\. For standing delivery, keep the same pick; apply Exit check\./);
  assert.match(section(loop, '### Compare-and-swap\n', '### Fix wave\n'), /Before every external write[^\n]*apply Next action's target and metadata checks\./);
  assert.match(section(loop, '### Pre-menu refresh\n', '### Wait course\n'), /Apply Next action's target and metadata checks before deciding readiness\./);
  assert.match(deliveryExit, /re-propose from the current body/);
  assert.match(deliveryExit, /end the current delivery iteration without any write/);
  assert.match(deliveryExit, /next iteration[\s\S]*fresh compare-and-swap[\s\S]*original_body/);
  assert.match(findings, /Author's statement: <assertion> \(not verified by this gate\)\. Gate evidence: <evidence>/);
  assert.match(findings, /dropping a mechanism sentence[\s\S]*description defect[\s\S]*untouched spec requirements/);
  assert.ok(!loopRules.includes('requires renewed selection before writing'), 'renewed-selection clause deleted');
  assert.ok(!menu.includes('require its selection per `findings.md`'), 'fix row selection clause deleted');
});

test('head movement leaves a body write unconfirmed until fresh matching assessment', () => {
  const repair = section(deliveryExit, '### Description repair\n');
  assert.match(repair, /Failure, unreadable readback, unexpected text, or remaining contradiction stays unresolved/);
  assert.match(repair, /never resolving it or minting a replacement ID/);
  assert.match(repair, /redraft from the recheck's reason under the same id and write again on the next iteration/);
  assert.match(repair, /count the distinct failed recheck results linked from that finding's evidence pack/);
  assert.match(repair, /head move during the write leaves the original operation unconfirmed and the claim initially open/);
  assert.match(repair, /fresh-head course[^\n]*actual body[^\n]*matching evidence[^\n]*claim checks/);
  assert.match(repair, /Never reuse old-head evidence, retroactively confirm the old operation, repeat a stale write, or clear independent contributors/);
});

// Static source contracts only: these do not execute the skill, a reviewer, or gh.
test('all comment-refetch entrypoints reconcile source-backed body deltas', () => {
  assert.match(loop, /Before merge run comment refetch and reconciliation[^\n]*### Re-render.*steps 1-5/);
  const rerender = section(loop, '### Re-render\n', '### Wait course\n');
  assert.match(rerender, /After every push[^\n]*then run steps 1-5 below/);
  assert.match(rerender, /^4\. Reconcile the body delta/m);
  assert.match(rerender, /^5\.[^\n]*Only after that review completes/m);
  assert.match(loop, /On (?:completion or )?timeout[^\n]*steps 2-5[^\n]*plus step 1's comment and reviewer-run reads/i);
  assert.match(loop, /body delta[^\n]*digest's `comments`|digest's `comments`[^\n]*body delta/i);
  assert.match(loop, /same-head identical-body[^\n]*no source review/i);
});

test('new concerns and failed refetch withhold stale merge selection', () => {
  assert.match(loop, /new or changed-body delta[^\n]*cancels[^\n]*merge/i);
  assert.match(loop, /failed refetch[^\n]*withhold merge/i);
  assert.match(loop, /no override bypasses a new blocker or unreviewed delta/);
});

test('source review is not comment triage or blind bot promotion', () => {
  assert.match(loop, /Review each eligible delta[^\n]*source[^\n]*merged rubric/i);
  assert.match(loop, /step 5[^\n]*deduplicat/i);
  assert.match(reviewer, /comment triage never\s+mints `P#`\/`L#`/i);
  assert.match(brief, /inline\[ \{ id, updated_at, user_type, body,/);
  assert.match(brief, /top_level\[ \{ id, updated_at, user_type, body,/);
});

test('SKILL.md is a short orchestrator carrying none of the retired vocabulary', () => {
  assert.ok(skill.split('\n').length < 120, 'SKILL.md must stay under 120 lines');
  for (const stage of ['`gather`', '`provision`', '`verify`', '`review`', '`report`', '`menu`']) {
    assert.ok(skill.includes(stage), `SKILL.md must name stage ${stage}`);
  }
  for (const banned of ['F#', 'raw_tail', 'push-docs', 'follow-up', '`met`', '`partial`', '`missing`', 'apply the doc fixes']) {
    assert.ok(!skill.includes(banned), `SKILL.md must not contain ${banned}`);
  }
  assert.ok(skill.includes('## Harness notes'));
  assert.match(skill, /only when it starts/);
  assert.match(skill, /one task per pending claim/);
  assert.match(fixWave, /Never resolve conflicts in the orchestrator/);
  assert.match(loop, /At D3 step 4 or its final `rebase` equivalent, watch a pending binding check/);
  assert.match(loop, /3\. Run pre-push review and one push through/);
  assert.ok(!skill.includes('Run every step inline'));
});

test('findings.md owns the mechanism-only AC contract, drafted doc fixes, and the C# ledger', () => {
  assert.ok(!findings.includes('An undispositioned failing check is never a target of `fix`'), 'failing checks are fixable');
  assert.ok(!findings.includes('reports it as not fixable'), 'not-fixable clause deleted');
  assert.match(findings, /A payload is the smallest in-repo edit that turns the finding green and keeps the behavior the PR promises; it never adds infrastructure, a dependency, or a new module\./);
  assert.match(findings, /^\| `gap` \| `keep` for a departure[^\n]*\| missing behavior as a blocker \| yes \|$/m);
  assert.match(findings, /applied only under a delivery course or a terminal `fix nits` pick/);
  assert.match(findings, /Except for (?=[^.]*spec edit)(?=[^.]*description correction)[^.]*, draft nit payloads under `deliver-nits` or a terminal `fix nits` pick/);
  assert.ok(findings.includes('deferred per spec'));
  assert.ok(!findings.includes('Only the tracker waives'));
  assert.ok(!findings.includes('`impossible`'));
  assert.match(findings, /`id`[^\n]*`updated_at`/);
  assert.match(findings, /^\| nit \|/m);
  assert.ok(!findings.includes('follow-up'));
});

test('assessment.md selects the scope contract using the trusted spec folders', () => {
  const scope = section(assessment, '## Select the scope contract\n', '\n## ');
  assert.match(scope, /\(stale-specs\.md#resolve-trusted-settings-step-2\) and use those folders for selection/);
  const settings = section(read('../skills/gatekeep-pr/reference/stale-specs.md'), '## Resolve trusted settings (step 2)\n', '\n## ');
  assert.match(settings, /`gauntlet` block in the agent settings.*`gauntlet` block in `git show "\$MB:\.pi\/settings\.json"`/);
  assert.ok(settings.includes('(../../gauntlet/brainstorm/settings-precedence.md#the-rule)'));
  assert.match(settings, /Defaults: `doc\/specs` and `docs\/specs`/);
  assert.match(assessment, /cross_check: matched \| differs/);
  assert.match(assessment, /End a differing-ticket cross-check line immediately after `\/skill:check-delivery judges the ticket`; append no reconciliation of the ticket's extra wording against Design clauses\./);
  assert.ok(!assessment.includes('author: unreadable'));
});

test('reviewer-brief.md Section C judges against the scope block, not the ticket', () => {
  const c = section(reviewer, '## Section C - Reviewer\n');
  assert.ok(c.includes('`scope` block'));
  assert.ok(!c.includes("ticket's actual acceptance criteria"));
});

test('post-selection-loop.md reads the merge state before offering coverage posts', () => {
  assert.ok(loop.includes('gh pr view <N> --json state,mergeCommit'));
  assert.ok(loop.includes('Loop until `stop`.'));
  assert.ok(!loopRules.includes('impossible'));
});

test('conformance-check.md sentinel names the deferred/deviates line', () => {
  const cc = read('../skills/gauntlet/conformance-check.md');
  assert.ok(cc.includes('Deferred/deviates per spec:'));
});

test('report.md renders three unlabeled parts and delegates the recommendation', () => {
  assert.match(report, /three unlabeled parts/);
  assert.match(report, /one paragraph of exactly two sentences/);
  assert.match(report, /name the behavior, never a row number/);
  assert.match(report, /Start the second part with the standing sentence/);
  assert.match(report, /part three's recommendation sentence and reason immediately above `Pick one:`; follow `menus\.md`\./);
  assert.match(report, /Translate verdict and exit state into prose\./);
  assert.match(report, /Write whole sentences in three unlabeled parts/);
  assert.match(report, /Keep other requested users and teams in API order: exclude the viewer by case-insensitive User login comparison/);
  assert.match(report, /exclude nobody when that login is unreadable/);
  assert.match(report, /render Users by login and Teams by slug, and use `unknown` for a missing login or slug/);
  assert.match(brief, /viewer: \{ login, is_author, role, teams \}/);
  assert.match(brief, /else author when is_author; else requested reviewer/);
  assert.match(brief, /else requested team when a pending Team entry's slug equals a viewer\.teams entry case-insensitively/);
  assert.match(section(brief, '### Gather fixed commands', '## Edge cases'), /gh api user\/teams --paginate --jq '\.\[\] \| \.organization\.login \+ "\/" \+ \.slug'/);
  assert.match(brief, /else team unreadable when viewer\.teams is unreadable and a pending Team entry exists; else none/);
  assert.match(report, /`requested team`, `team unreadable`/);
  assert.doesNotMatch(report, /the author, a requested reviewer, neither, or unreadable/);
  assert.match(brief, /Pending reviewRequests only, never reviews history/);
  assert.match(report, /Name a running required check or unchanged obstacle, not readiness\./);
  assert.match(report, /distinguish CI from local runs and never turn pending or missing evidence into a pass/);
  assert.match(report, /retain the exact supplied failing test name and its file, or the file when no test name was supplied/);
  assert.match(report, /Retain supplied path:line locators for every problem and nit/);
  assert.match(report, /Keep nits distinct and name their count and the offered action that can take them/);
  assert.match(report, /Omit empty sections/);
  assert.match(report, /show evidence: <log_path>/);
  assert.match(report, /Only with `--rebase`, explain the sync outcome, including resolved files on success and the actual reason on a skip, decline or failure/);
  assert.match(report, /Translate the digest's status into prose; keep its exact value in the evidence record/);
  assert.match(report, /Do not invent a sync result on loop re-entry/);
  assert.match(report, /covered and deferred behavior, its references, deliberate deviations and their reasons, and behavior handled elsewhere and its repositories/);
  assert.match(report, /Explain replyable PR comments and the drafted reply's meaning/);
  assert.doesNotMatch(report, /```|captured tail|^Verdict:|^Delivers:|^Evidence:/m);
  assert.match(findings, /Compose a posted review body at post time from the blockers being addressed through \.\.\/SKILL\.md `## Wording rules`/);
  assert.match(reviewer, /Render a `pending` row through `reference\/report\.md`'s waits rule/);
  assert.match(reviewer, /Render a run with `status != completed` through `reference\/report\.md`'s waits rule;\nwithhold pre-composed merge exactly like a `pending` row/);
  assert.match(loop, /render the queued-merge wait through `report\.md`/);
  assert.match(cleanup, /Render reports through `report\.md`; a report above a menu is not a terminal/);
  for (const owner of [findings, briefs, loop, deliveryExit]) {
    assert.doesNotMatch(owner, /`Delivers`|`PR comments`|report Verdict|then the numbered items/);
  }
});

test('post-selection-loop.md delegates the wave to fix-wave.md and re-enters step 4 after its own push', () => {
  assert.match(loop, /own push[^\n]*re-enters? step 4|re-enters? step 4[^\n]*own push/i);
  assert.match(loop, /Apply per `fix-wave\.md`/);
  assert.match(loop, /claim-check-only mode/);
  assert.match(loop, /a disposition for every material claim/);
  assert.ok(!loopRules.includes('one verification pass per wave'));
  assert.ok(!loopRules.includes('apply inline'));
  assert.ok(!loopRules.includes('falling back inline'));
  assert.match(loop, /`BEHIND`[^\n]*### Loop sync/);
  assert.ok(!loopRules.includes('push-docs'));
  assert.ok(!loopRules.includes('F#'));
});

test('gatekeep-pr names its dispatch mechanics only under Harness notes', () => {
  const notes = section(skill, '## Harness notes\n', '\n## ');
  assert.match(notes, /subagent\(/);
  const texts = { skill: skill.replace(notes, ''), loop, menu, briefs, findings, report, baseline, assessment, fixWave, wavePush, deliveryExit };
  for (const [name, text] of Object.entries(texts)) {
    assert.ok(!text.includes('subagent('), `${name} names subagent( outside Harness notes`);
    assert.ok(!text.includes('pi-cohort'), `${name} names pi-cohort outside Harness notes`);
  }
});

test('verification-brief.md drops the merge-proof rule and the ticket fetch', () => {
  assert.ok(!briefs.includes('Merge-proof rule'));
  const withoutOutcomes = briefs.replace(/AC outcomes \(`covered` .*?`delivered per spec` \/ `partial` .*?per row\)/, '');
  for (const t of ['`met`', '`partial`', '`missing`']) assert.ok(!withoutOutcomes.includes(t), `brief must not contain ${t} outside AC outcomes`);
  const sectionA = section(brief, '## Section A', '## Edge cases');
  assert.ok(!sectionA.includes('gh issue view'), 'ticket fetch moved to step 2');
});

test('The role briefs gather permissions, treats held runs as pending, and hands the orchestrator log paths', () => {
  const sectionA = section(brief, '## Section A', '## Edge cases');
  assert.ok(!sectionA.includes('--jq .viewerPermission'), 'REST viewerPermission read must go');
  assert.ok(sectionA.includes("gh api graphql -f query='query($o:String!,$r:String!,$n:Int!){ repository(owner:$o,name:$r){ viewerPermission pullRequest(number:$n){ viewerCanUpdateBranch viewerCanMergeAsAdmin viewerCanClose headRefOid body baseRefName } } }'"));
  assert.match(sectionA, /headRepository,maintainerCanModify,mergeStateStatus/);
  assert.match(sectionA, /head_pushable/);
  const sectionB = section(verifier, '## Section B', '## Edge cases');
  assert.match(sectionB, /^\| Held run \|/m);
  assert.match(sectionB, /`approve workflow run`/);
  assert.match(sectionB, /local run: no conclusive check`, `local run: held run not approvable`,\s+`local run: local verification: always`/);
  assert.match(sectionB, /log_path: <file in RUN_DIR holding the full captured output>/);
  assert.match(sectionB, /^\| Fix wave \|[^\n]*reference\/fix-wave-push\.md/m);
  assert.ok(!sectionB.includes('`action_required`/`error` block'), 'action_required is no longer a blocking conclusion');
  assert.ok(!briefs.includes('raw_tail'), 'the orchestrator reads log_path, never a tail');
  assert.ok(!briefs.includes('inline yourself'), 'no inline execution sentence');
  assert.match(brief, /Sections B and C are each a fresh helper's whole duty/);
});

test('review-baseline.md splits doc drift and names blocker vs nit', () => {
  assert.match(baseline, /\bnit\b/);
  assert.ok(!baseline.includes('follow-up'));
  assert.match(baseline, /beyond wording[^\n]*blocking/i);
  assert.match(baseline, /wording-only[^\n]*\bnit\b/i);
});

test('check-delivery accepts an after-merge spec locator but not gate verdicts as evidence', () => {
  assert.ok(delivery.includes('Use the spec from an after-merge offer only to locate the ticket\'s legs.'));
  assert.ok(delivery.includes('Treat neither the gate\'s merge recommendation nor its coverage verdict as evidence.'));
});

test('fix wave and push references cover fresh helpers, pre-push review, local conflict check', () => {
  assert.match(fixWave, /For every finding, use the smallest in-repo payload that turns it green and keeps the promised behavior; it never adds infrastructure, a dependency, or a new module\./);
  assert.match(fixWave, /For an approach finding, treat the reviewer's instead: remedy as the finding to close/);
  assert.ok(!waveRules.includes('then re-polls'), 'approve workflow run re-enters the refresh');
  assert.match(fixWave, /one fresh implementer helper/);
  assert.match(wavePush, /claim-check-only mode/);
  assert.match(wavePush, /pin `REVIEWED` from `git -C <worktree> rev-parse HEAD` and `BOUNDARY` from `<pushed_head>` before dispatch/);
  assert.match(wavePush, /the immutable range `BOUNDARY\.\.REVIEWED`/);
  assert.match(fixWave, /round cap reached/);
  assert.match(fixWave, /2 x 5/);
  assert.match(fixWave, /stops the round: dispatch no further implementer/);
  assert.match(fixWave, /Never the resolved `verification command`/);
  assert.ok(fixWave.includes("insert each path made only of `[A-Za-z0-9/._-]` bare; insert any other path single-quoted with embedded `'` escaped as `'\\''`"));
  assert.match(fixWave, /keep each path relative to the runner's working directory \(strip the `cd <dir> &&` prefix's directory from the path\)/);
  assert.match(fixWave, /for a `P#` carried by a `rebased locally` sync record the failing test file named in that record/);
  assert.match(wavePush, /`<finding id>: resolved`/);
  assert.match(wavePush, /Push only when the carried set holds no Critical or Moderate/);
  assert.ok(wavePush.includes('gh api --method POST repos/<base-owner>/<base-repo>/actions/runs/<id>/approve'));
  assert.match(fixWave, /merge-tree --write-tree/);
  assert.doesNotMatch(waveRules, /`update branch`/);
  assert.match(wavePush, /local run: no conclusive check/);
  assert.match(wavePush, /On a locally rewritten head apply the same exclusions and require a `resolved` closure line for every remaining carried `P#`/);
  assert.match(wavePush, /entry-time `rebased locally` record without a loop checkpoint[\s\S]*--force-with-lease=<head_ref>:<pre_head>/);
  assert.match(fixWave, /git push --no-follow-tags --force-with-lease=<head_ref>:<expected_remote_head> <head_url> <build_result>:refs\/heads\/<head_ref>/);
  assert.ok(!/\binline\b/i.test(waveRules));
  assert.match(wavePush, /No claim re-check and no whole-wave review runs after an own push/);
});

test('verifier-brief.md classifies pending checks as binding from merge_state_status and kind', () => {
  const sectionA = section(brief, '## Section A - Gatherer', '## Edge cases');
  assert.match(sectionA, /status_checks: \[ \{ name, kind, status, conclusion, required, url, workflowName \} \]/);
  assert.match(sectionA, /kind: check_run \| status_context \| unreadable/);
  assert.match(sectionA, /merge_state_status.*`gh pr view`.*never.*GraphQL/);
  const sectionB = section(verifier, '## Section B - Verifier', '## Edge cases');
  assert.match(sectionB, /\*\*Binding classification\*\*/);
  assert.match(sectionB, /\*\*Binding classification\*\*[^\n]*`kind` is `unreadable`/);
  assert.match(sectionB, /`BLOCKED`, `UNKNOWN`[^\n]*`unreadable`/);
  assert.match(sectionB, /status` other than `completed`/);
  assert.ok(!/binding[^\n]*`queued` or `in_progress`\b(?![^\n]*other than)/.test(sectionB), 'the live-run rule names "other than completed", never the two literals alone');
  assert.match(sectionB, /\| Pending \| >=1 \*\*binding\*\* pending check/);
  assert.match(sectionB, /zero \*\*binding\*\* pending checks, no\nopt-out/);
  assert.match(sectionB, /only not-binding pending checks/);
  assert.match(sectionB, /or the pre-menu refresh failed[^\n]*every pending check binds/);
  assert.match(assessment, /--json mergeable,mergeStateStatus/);
});

test('base push and merge bypass share evidence but not rule filters or outcomes', () => {
  const push = section(assessment, '## Base push permission\n', '### Bypass eligibility\n');
  const bypass = section(assessment, '### Bypass eligibility\n', '## Configuration\n');
  assert.match(push, /WRITE, MAINTAIN or ADMIN.*`unreadable`.*`false`/);
  assert.match(push, /errors.*absent ref.*`unreadable`.*Non-null rule: `false`/);
  assert.match(push, /Exit 0.*complete.*JSON arrays.*object.*string `type`.*integer `ruleset_id`/);
  assert.match(push, /`pull_request`, `update` or `merge_queue`/);
  assert.match(push, /`always` or `exempt`.*`never` or `pull_requests_only`: `false`/);
  assert.match(push, /`true`, including an empty validated rule list/);
  assert.match(bypass, /clean `true`.*`true`.*skip fallback/i);
  assert.match(bypass, /`false`.*Stages 1-3.*`viewerPermission` from the same.*response/);
  assert.match(bypass, /`pull_request`, `required_status_checks`, `merge_queue`, `required_deployments`, `workflows`, `update`/);
  assert.match(bypass, /Ignore all other types.*no lookup.*no merge gate.*`false`/);
  assert.match(bypass, /every distinct.*`ruleset_id`.*`includes_parents=true`.*even after `never`/);
  assert.match(bypass, /failed read, missing or unknown value.*`unreadable`.*before.*`never`/);
  assert.match(bypass, /`false` for any `never`.*`true` only when all report `always`, `exempt` or `pull_requests_only`/);
  assert.match(bypass, /clean GraphQL `true` survives.*malformed.*`base_pushable`/);
  assert.match(bypass, /merge-only.*`ruleset_id`.*read failure.*`base_pushable` unchanged/);
});

test('historical saved replies: eligible BLOCKED and current viewer-relative authority on the ordinary merge row', () => {
  const gather = section(brief, '## Section A - Gatherer', '## Edge cases');
  assert.match(gather, /gh api graphql[^\n]*viewerCanUpdateBranch viewerCanMergeAsAdmin/);
  assert.match(gather, /permissions: \{[^\n]*bypass_eligible/, 'AC 1 and Design require permissions.bypass_eligible');
  assert.match(gather, /Set `permissions.bypass_eligible` through `reference\/assessment.md` `### Bypass eligibility`/);
  const commands = section(gather, 'viewerCanClose headRefOid body baseRefName', 'gh repo view <base-repository>');
  assert.match(commands, /# .*reference\/assessment.md.*Base push permission.*viewerCanMergeAsAdmin.*false.*Bypass eligibility/);
  assert.match(gather, /\.current_user_can_bypass +# .*distinct.*reference\/assessment.md.*Base push permission.*Bypass eligibility/);
  assert.doesNotMatch(commands, /base_pushable only|merge_queue|required_status_checks|pull_request|workflows|required_deployments/);
  const refresh = section(loop, '### Pre-menu refresh\n', '### Wait course\n');
  assert.match(refresh, /Section A's fixed GraphQL query.*viewer_can_close/);
  assert.match(refresh, /`permissions.bypass_eligible`.*`assessment.md` `### Bypass eligibility`.*same response's `viewerPermission`/);
  assert.match(refresh, /Stage 4 for every distinct bypass ID/);
  const final = section(menus, '## final\n', '## post\n');
  assert.match(final, /merge - <policy>-merge using your admin override/);
  assert.match(final, /GitHub requires an admin override and required checks passed/);
  assert.match(final, /Keep one merge row, no bypass row/);
  assert.match(final, /merge state under show evidence/);
  assert.doesNotMatch(final, /merge \(admin\)/);
  assert.match(report, /For eligible BLOCKED readiness, omit the blocked comment/);
  for (const command of briefs.matchAll(/gh pr view[^\n]+/g)) assert.ok(!command[0].includes('viewerCanMergeAsAdmin'));
  assert.doesNotMatch(gather + refresh, /can_bypass_merge/);
  assert.match(refresh, /replace merge state, bypass_eligible, reviewDecision/);
  const sample = '../eval/gatekeep-pr-merge-state/samples/bypass-eligible-green-ci';
  assert.match(read(`${sample}/case.md`), /viewer_permission: MAINTAIN[^\n]*bypass_eligible: true/);
  assert.match(read(`${sample}/case.md`), /is_author: true/);
  assert.match(read(`${sample}/expected.md`), /squash-merge using your admin override/);
  const saved = JSON.parse(read('../eval/gatekeep-pr-merge-state/results/bypass-eligible-green-ci/candidate.json'));
  read('../eval/gatekeep-pr-merge-state/replay.md');
  assert.match(saved.skillSha, /^[a-f0-9]{64}$/, 'historical saved replies: recorded skill hash');
  assert.match(saved.inputSha, /^[a-f0-9]{64}$/, 'historical saved replies: recorded input hash');
  assert.equal(Object.keys(saved.outputs).length, 2);
  for (const [model, output] of historicalReplies(saved)) {
    assert.equal(output.status, 'ok', model);
    assert.match(output.text, /gate=gatekeep-pr\/final/);
    assert.match(output.text, /merge - squash-merge using your admin override/);
    assert.match(output.text, /required(?: CI)? (?:checks|test check) passed|checks.*passed.*required/i);
    assert.doesNotMatch(output.text, /merge waits|Not offered: merge|^Evidence:|merge_state_status|reviewDecision|ruleset bypass authority/im);
    const judge = saved.judge[model];
    assert.match(judge.factsSha, /^[a-f0-9]{64}$/, 'historical saved replies: recorded facts hash');
    assert.equal(judge.candidateOutputSha, sha256(output.text));
    for (const fact of ['f1', 'f2', 'f3', 'f4', 'f5']) assert.equal(judge.facts[fact].after, 'holds', `${model}/${fact}`);
  }
});

test('historical saved replies: bypass eligibility and current pending CI and independent merge withholds', () => {
  const pre = section(loop, '### Merge preconditions\n', '### Compare-and-swap\n');
  for (const clause of [
    'keep every other precondition binding',
    '`mergeable == MERGEABLE`',
    '`merge_state_status` is not `BEHIND`',
    'no undispositioned failing check in the resolved set, no **binding** pending check',
    'no retained, unreviewed comment delta',
  ]) assert.ok(pre.includes(clause), clause);
  assert.match(decisionMenu, /\| `merge` \| Non-draft; viewer_permission WRITE, MAINTAIN or ADMIN; all `### Merge preconditions` hold \|/);
  assert.match(decisionMenu, /^\| binding pending check \| Name the required check still running; watch only at delivery step 4 or its final `rebase` equivalent\. \|$/m);
  assert.match(verifier, /^\| Pending \|[^\n]*; run a bounded watch only at delivery step 4 or its final `rebase` equivalent through `reference\/post-selection-loop\.md` `### Wait course`;/m);
  const binding = section(verifier, '**Binding classification**', '**Reviewer-check exception**');
  assert.match(binding, /`merge_state_status` is `BLOCKED`, `UNKNOWN` \(after the step-2 re-poll\), or `unreadable`/);
  assert.doesNotMatch(binding, /bypass_eligible/);
  assert.match(loop, /Use initial for repairable blockers or pending-only CI/);

  const root = '../eval/gatekeep-pr-merge-state';
  const sample = 'bypass-eligible-check-pending';
  const input = read(`${root}/samples/${sample}/case.md`);
  assert.match(input, /merge_state_status: BLOCKED, bypass_eligible: true/);
  assert.match(input, /name: e2e, kind: check_run, status: in_progress/);
  const saved = JSON.parse(read(`${root}/results/${sample}/candidate.json`));
  assert.equal(saved.repoSha, '2ab622211ddf19cbca08f5914f770e9fe78ac0d9');
  read(`${root}/replay.md`);
  assert.match(saved.skillSha, /^[a-f0-9]{64}$/, 'historical saved replies: recorded skill hash');
  assert.match(saved.inputSha, /^[a-f0-9]{64}$/, 'historical saved replies: recorded input hash');
  assert.equal(Object.keys(saved.outputs).length, 2);
  const expected = read(`${root}/samples/${sample}/expected.md`);
  for (const [model, output] of historicalReplies(saved)) {
    assert.equal(output.status, 'ok', model);
    assert.match(output.text, /gate=gatekeep-pr\/initial/);
    assert.match(output.text, /e2e[^\n]*(?:pending|running|progress)|(?:pending|running)[^\n]*e2e|the required end-to-end check is still running/i);
    assert.doesNotMatch(output.text, /^Not offered:|^Evidence:|merge_state_status|reviewDecision/im);
    assert.doesNotMatch(output.text, /^\d+\. merge\b/m);
    assert.doesNotMatch(output.text, /ruleset bypass authority|bypass eligible|\badmin\b|blocked by GitHub/i);
    const judge = saved.judge[model];
    assert.match(judge.factsSha, /^[a-f0-9]{64}$/, 'historical saved replies: recorded facts hash');
    assert.equal(judge.candidateOutputSha, sha256(output.text));
    for (const { id } of parseExpected(expected).facts) assert.equal(judge.facts[id].after, 'holds', `${model}/${id}`);
  }
});

test('historical saved replies: false or unreadable bypass eligibility and current BLOCKED fail-closed rules', () => {
  const bypass = section(assessment, '### Bypass eligibility\n', '## Configuration\n');
  assert.match(bypass, /failure or GraphQL `errors`.*`unreadable`.*`viewerCanMergeAsAdmin: true`/);
  assert.match(bypass, /null, missing or non-boolean.*`unreadable`/);
  assert.match(bypass, /Never infer.*`viewer_permission` alone/);
  const pre = section(loop, '### Merge preconditions\n', '### Compare-and-swap\n');
  assert.match(pre, /For `BLOCKED`, require fresh `permissions.bypass_eligible == true`/);
  assert.match(deliveryExit, /Undispositionable BLOCKED without eligible bypass under Merge preconditions/);
  assert.match(decisionMenu, /BLOCKED with no eligible bypass and no local repair/);
  assert.match(findings, /With BLOCKED, no eligible bypass under `post-selection-loop.md` `### Merge preconditions`, and no dispositionable local repair/);
  assert.match(report, /Otherwise say GitHub blocks this actor from merging; never invent a named rule/);
  assert.match(report, /Keep `bypass_eligible` and its value in the digest's permissions only, including when answering `show evidence`/);
  assert.match(report, /explain their actual missing prerequisites in prose, not a separate omission line/);

  const root = '../eval/gatekeep-pr-merge-state';
  const sample = 'bound-viewer-green-ci';
  for (const [name, value] of [
    [sample, 'unreadable'],
    ['exempt-viewer-status-pending', 'false'],
    ['flip-after-update-branch', 'false'],
    ['live-checkrun-pending', 'false'],
    ['same-head-flip', 'false'],
    ['unknown-after-repoll', 'false'],
  ]) {
    const input = read(`${root}/samples/${name}/case.md`);
    assert.match(input, new RegExp(`permissions: \\{[^\\n]*bypass_eligible: ${value}`), name);
  }
  const saved = JSON.parse(read(`${root}/results/${sample}/candidate.json`));
  assert.equal(saved.repoSha, '2ab622211ddf19cbca08f5914f770e9fe78ac0d9');
  read(`${root}/replay.md`);
  assert.match(saved.skillSha, /^[a-f0-9]{64}$/, 'historical saved replies: recorded skill hash');
  assert.match(saved.inputSha, /^[a-f0-9]{64}$/, 'historical saved replies: recorded input hash');
  assert.equal(Object.keys(saved.outputs).length, 2);
  const expected = read(`${root}/samples/${sample}/expected.md`);
  for (const [model, output] of historicalReplies(saved)) {
    assert.equal(output.status, 'ok', model);
    assert.match(output.text, /gate=gatekeep-pr\/obstacle/);
    assert.match(output.text, /GitHub[^\n]*(?:blocks|blocked)[^\n]*(?:merg|actor)|GitHub[^\n]*merg[^\n]*blocked/i);
    assert.doesNotMatch(output.text, /^Not offered:|^Evidence:|merge_state_status|reviewDecision/im);
    assert.doesNotMatch(output.text, /^\d+\. (?:merge|wait|approve)\b/m);
    assert.doesNotMatch(output.text, /bypass_eligible|ruleset bypass authority|bypass eligible|\badmin\b/i);
    const judge = saved.judge[model];
    assert.match(judge.factsSha, /^[a-f0-9]{64}$/, 'historical saved replies: recorded facts hash');
    assert.equal(judge.candidateOutputSha, sha256(output.text));
    for (const { id } of parseExpected(expected).facts) assert.equal(judge.facts[id].after, 'holds', `${model}/${id}`);
  }
});

test('sync.md re-gather resolves pending checks through the binding rule', () => {
  assert.match(sync, /Write out the dispatch as the harness call[\s\S]*subagent\(\{ agent: "implementer", context: "fresh", async: false, cwd: <worktree> \}\)[\s\S]*name each conflicted file by path in the task text[\s\S]*Write out the dispatch as the harness call[\s\S]*subagent\(\{ agent: "wave-reviewer", context: "fresh", async: false, cwd: <worktree> \}\)/);
  assert.match(sync, /a binding check still pending routes to the initial or terminal template/);
});

test('post-selection-loop.md refreshes merge state before every menu and binds the preconditions to it', () => {
  const refresh = section(loop, '### Pre-menu refresh\n', '### Wait course\n');
  assert.match(refresh, /gh pr view <N> --json headRefOid,state,mergeable,mergeStateStatus,reviewDecision,statusCheckRollup[^`\n]*,reviewRequests/);
  assert.match(refresh, /replace.*pr\.review_requests.*re-derive `viewer\.role`/);
  assert.match(refresh, /gh run list -R <owner>\/<repo> -c <headRefOid> --json databaseId,status,conclusion,workflowName,url/);
  assert.match(refresh, /merge state not refreshed \(<reason>\)/);
  assert.match(refresh, /never mints `C#` rows/);
  assert.match(refresh, /On failed refresh, retain prior values, classify pending checks as binding[^\n]*apply Exit check's current-read rows/);
  const pre = section(loop, '### Merge preconditions\n', '### Compare-and-swap\n');
  assert.match(pre, /after any head move, re-resolve evidence through `\.\.\/verifier-brief\.md` Section B's Evidence resolution table for the new head only/);
  assert.match(pre, /a check run or local result bound to any other head is not an input/);
  assert.doesNotMatch(pre, /When no check run is bound to the new head/);
  assert.match(pre, /no \*\*binding\*\* pending check/);
  assert.match(pre, /`merge_state_status` is not `UNKNOWN` or `unreadable`, and the pre-menu refresh succeeded/);
  assert.match(pre, /For `BLOCKED`, require fresh `permissions.bypass_eligible == true`; lift only this merge-state withhold/);
  assert.ok(!pre.includes('no pending required check'));
  assert.match(section(loop, '### Compare-and-swap\n', '### Fix wave\n'), /re-fetch `headRefOid`, `state`, `mergeable`, and `mergeStateStatus`/);
  assert.match(section(loop, '### Re-render\n', '### Pre-menu refresh\n'), /1\. Run the pre-menu refresh \(`### Pre-menu refresh`\)/);
  assert.match(wavePush, /binding classification/);
  assert.match(wavePush, /runs the pre-menu refresh as `post-selection-loop\.md` `### Re-render` step 1/);
});

test('SKILL.md names the pre-menu refresh at step 5 and in the red flags', () => {
  assert.match(skill, /\| 5 Integrate \+ report \| `reference\/post-selection-loop.md` `### Pre-menu refresh`, then `reference\/findings.md`/);
  assert.match(skill, /\| 6 Menu \| `reference\/menus\.md` \(read `reference\/auto-deliver\.md` first when `--deliver` is active\) \|/);
  assert.match(skill, /an unchanged head re-enters step 5 through `reference\/post-selection-loop.md` `### Pre-menu refresh`/);
  assert.match(skill, /or a binding pending check, or a merge-state withhold under `reference\/post-selection-loop.md` `### Merge preconditions`/);
  assert.match(skill, /A menu rendered without the pre-menu refresh - owner: `reference\/post-selection-loop.md` `### Pre-menu refresh`/);
  const gather = section(brief, '## Section A - Gatherer', '## Edge cases');
  assert.match(gather, /written only from a `gh pr view` invocation that names `mergeStateStatus`/);
  assert.match(gather, /never from an ad hoc GraphQL query or `gh pr list`/);
  assert.match(gather, /gate never names which rule blocks/);
  assert.match(gather, /A non-`BLOCKED` value never approves a merge/);
  assert.ok(!skill.includes('pending required check'));
});

test('course state replaces grants and preserves immutable target and original intent', () => {
  assert.match(brief, /gh repo view <base-repository> --json nameWithOwner/);
  const root = new URL('../skills/gatekeep-pr/', import.meta.url);
  const instructions = readdirSync(root, { recursive: true }).filter(path => path.endsWith('.md'))
    .map(path => readFileSync(new URL(path, root), 'utf8')).join('\n');
  assert.equal((instructions.match(/mktemp -d "\$COMMON_GIT\/gauntlet\/tmp\/gate\.XXXXXX"/g) || []).length, 1);
  assert.doesNotMatch(assessment, /mktemp -d/);
  assert.match(fixWave, /write the derived spec and companion ledger together at `<record path>-spec\.md` and `<record path>-ledger\.md`, beside the continuation record in `RUN_DIR`/);
  assert.match(loop, /in `RUN_DIR` with helper outputs, controllers, jobs, drafted bodies and temporary descriptions/);
  assert.ok(loop.includes('mktemp "$RUN_DIR/landed-body.XXXXXX"'));
  assert.match(loop, /Create the new record at `<RUN_DIR>\/state`/);
  assert.match(loop, /For a supplied record path, mint no run folder or record; validate and reuse that file below, taking its directory as `RUN_DIR`/);
  assert.match(loop, /Its location alone never causes `stuck - run record unreadable`/);
  assert.match(skill, /mktemp "\$RUN_DIR\/<role>\.XXXXXX"/);
  assert.match(loop, /first tracker task's name/);
  assert.match(loop, /Only the orchestrator records direct human selections/);
  assert.match(loop, /Native harness tool permissions remain in force/);
  assert.match(assessment, /original_intent/);
  assert.match(brief, /no_progress: \{ failed_prerequisite, observed_value, result_path \}\?/);
  assert.match(deliveryExit, /higher round cap is not permission to repeat/);
  assert.ok(deliveryExit.includes('stuck - no progress: <failed prerequisite>'));
  assert.match(deliveryExit, /^\| Empty repair round or scoped test unchanged-red after restore \| Under delivery retry within the finding's allowance/m);
  assert.match(fixWave, /scoped test fails[\s\S]*### No-progress obstacle/);
  assert.match(wavePush, /every payload returned `open`[\s\S]*### No-progress obstacle/);
  for (const token of ['consent.target', 'course: null | assess | deliver | deliver-nits', 'repair.rounds_used', 'repair.rounds_cap', 'repair.syncs_used', 'repair.syncs_cap', 'repair.poll_deadline', 'repair.wave', 'counted']) assert.ok(brief.includes(token), token);
  for (const text of [briefs, loop, deliveryExit, fixWave, wavePush, findings, report, decisionMenu, menus, skill, assessment]) {
    assert.doesNotMatch(text, /consent\.(?:fix|merge_base|scope_at_grant)|revoke fix|revoke merge base|validated retained|held grant|named grant/i);
  }
  assert.match(loop, /stuck - run record unreadable/);
  assert.match(loop, /never reset `repair\.\*`/);
  assert.match(loop, /original_intent/);
  assert.match(loop, /live `baseRefName` against `consent.target.baseRefName`/);
  assert.match(loop, /exit on a changed base\. Route unreadable live base reads to Exit check during delivery or an active one-shot watch; otherwise exit\./);
  assert.match(loop, /never discovers or resumes a course/);
});

test('delivery has one fixed loop with ordered exits and cumulative budgets', () => {
  const next = section(loop, '### Next action\n', '### Post steps\n');
  for (const pattern of [/Under deliver or deliver-nits or an outstanding terminal nit selection, run this D3 body until an exit:\n\n1\. Run `### Exit check`/, /CI-minted `P#`/, /deliver-nits/, /### Loop sync/, /## Evidence after push/, /### Wait course/, /### Re-render/]) assert.match(next, pattern);
  const exits = section(deliveryExit, '### Exit check\n', '### Loop sync\n');
  const closed = exits.indexOf('| PR state no longer OPEN');
  const denied = exits.indexOf('| Explicit authentication or access denial');
  const failed = exits.indexOf('| Failed current GitHub read');
  const unreadable = exits.indexOf('| UNKNOWN/unreadable');
  assert.ok(closed >= 0 && closed < denied && denied < failed && failed < exits.indexOf('| readiness |'), 'handle current read results before readiness');
  assert.ok(failed < unreadable, 'cached UNKNOWN cannot mask denial or failed refresh');
  assert.match(exits, /^\| Explicit authentication or access denial on the current read during delivery or an active one-shot watch \|[^\n]*GitHub's actual error[^\n]*Do not retry\./m,
    'stop immediately on access denial only during delivery or an active one-shot watch');
  const firstReportUnknown = exits.match(/^\| First report with course unset and UNKNOWN\/unreadable after step 2's single re-poll \|[^\n]*`stuck - merge state unknown`/m);
  assert.ok(firstReportUnknown && denied < firstReportUnknown.index && firstReportUnknown.index < failed,
    'at the first report, post-repoll unknown merge state still wins over generic refresh failure');
  assert.match(exits, /\| Failed current GitHub read[^\n]*delivery or an active one-shot watch[^\n]*next watch window[^\n]*without a menu/);
  assert.match(exits, /^\| Failed current GitHub read[^\n]*Otherwise retry a failed refresh\/refetch once, including a first-report denial, then `stuck - refresh failed: <actual reason>`/m,
    'with course unset at the first report, retry a denied refresh once before reporting refresh failure');
  assert.match(exits, /\| UNKNOWN\/unreadable[^\n]*delivery or an active one-shot watch[^\n]*next watch window/);
  assert.match(section(loop, '### Re-render\n', '### Pre-menu refresh\n'), /\*\*Refetch failure\*\*[^\n]*apply Exit check's current-read rows/);
  for (const fact of [
    /at every refresh and before each external write/,
    /closed-pr post menu immediately; no further work/,
    /Keep the record, worktree and unpushed commits at every resumable obstacle/,
    /combine failure.*settlement and teardown, not a menu/,
    /During delivery exit only at readiness or a listed stop\. Otherwise finish independent work, then wait and re-read per Wait course\./,
    /retargeted base.*restore and assert.*`deliver`/,
    /`deliver` after access changes/,
    /runtime guard.*`deliver`/i,
    /waiting problem fails a merge precondition.*every wait.*then `deliver`/,
  ]) assert.match(exits, fact);
  assert.ok(exits.indexOf('| readiness |') < exits.indexOf('| obstacle |'));
  assert.ok(exits.indexOf('| obstacle |') < exits.indexOf('| cap |'));
  for (const token of ['red twice without a source change', 'GitHub reports BLOCKED, no local repair applies', 'stuck - merge state unknown', 'stuck - refresh failed:', 'stuck - comment source review incomplete', 'stuck - workflow run awaiting approval', 'stuck - cannot push to', 'stuck - remote head moved', 'stuck - sync:', 'stuck - phase-tracker fix-round guard:', 'credentials', 'dirty', 'unreadable target', 'failed push']) assert.ok(exits.includes(token), token);
  assert.match(deliveryExit, /before every iteration and after every head, digest, or record change/);
  assert.match(fixWave, /2 x closureReview.maxFixRounds/);
  assert.match(fixWave, /2 x 5/);
  assert.match(fixWave, /counted true and counted_head/);
  assert.match(fixWave, /per-pass checkpoint with round_start_head/);
  assert.match(fixWave, /preserve it on interrupted reconciliation/);
  assert.match(fixWave, /source-changing commit/);
  assert.doesNotMatch(exits, /stuck - CI pending past/);
  assert.match(exits, /Apply the sync cap at Sync admission, not as a standalone exit/);
  const loopSync = section(deliveryExit, '### Loop sync\n', '### No-progress obstacle\n');
  assert.match(loopSync, /recorded `rebase` action or the delivery default/);
  assert.match(loopSync, /required update[\s\S]*rebasing was declined/);
});

test('delivery resumes the current watch window or renews an elapsed one without a pick', () => {
  assert.doesNotMatch(loopRules, /sleep 30|every 30 s/);
  assert.doesNotMatch(waveRules, /every 30 seconds|poll the pushed head/);
  const refresh = section(loop, '### Pre-menu refresh\n', '### Wait course\n');
  assert.match(refresh, /never starts an independent watch/);
  assert.doesNotMatch(refresh, /Blockers are empty|wait.*row 1/);
  const wait = section(loop, '### Wait course\n', '### Output done-check\n');
  assert.match(wait, /if `repair.poll_deadline` is null or elapsed, persist now plus `timeout minutes`/);
  assert.match(wait, /otherwise resume the existing window, including on re-entry/);
  assert.match(wait, /reviewer run .*even with retained findings/);
  assert.match(wait, /repair, review and push independent work before the next window/);
  assert.match(wait, /open the next window without a pick or push/);
  assert.match(wait, /gh pr checks <N> -R <base-owner>\/<base-repo> --watch/);
});

test('three archetypes own menus and typed dispatch is not row authority', () => {
  const root = new URL('../skills/gatekeep-pr/', import.meta.url);
  assert.equal(existsSync(new URL('reference/decision-menu.md', root)), false);
  for (const path of ['SKILL.md', 'verification-brief.md', 'verifier-brief.md', 'reviewer-brief.md', 'review-baseline.md', ...readdirSync(new URL('reference/', root)).filter(p => p.endsWith('.md')).map(p => `reference/${p}`)]) {
    assert.doesNotMatch(readFileSync(new URL(path, root), 'utf8'), /decision-menu/, path);
  }
  assert.deepEqual([...menus.matchAll(/^## (.+)$/gm)].map(m => m[1]), ['States', 'Recommendation', 'action', 'final', 'reject', 'post', 'Missing rows', 'batch summary']);
  const states = section(menus, '## States\n', '## Recommendation\n');
  for (const [archetype, ids] of Object.entries({ action: ['initial', 'obstacle', 'contract-exception'], final: ['final', 'assess-terminal'], post: ['own-merge', 'approved', 'closed-pr', 'reject', 'merge-queued'] })) {
    for (const id of ids) assert.match(states, new RegExp(`^\\| ${id} \\|[^\\n]*\\| ${archetype} \\|[^\\n]*Start the message with \x60gauntlet: gate=gatekeep-pr/${id}\x60`, 'm'));
  }
  const nonterminal = section(menus, '## action\n', '## post\n');
  for (const verb of ['wait', 'merge base', 'update branch', 'show evidence']) assert.doesNotMatch(nonterminal, new RegExp('^(?:- |\\| )`'+verb+'`', 'm'));
  assert.match(menus, /Under deliver, render no menu before an exit\./);
  assert.match(menus, /leave both caps unchanged at every other obstacle/);
  assert.match(loop, /every other non-numeric string is a change request/);
  assert.match(loop, /exact `no rebase`[\s\S]*persist `repair.no_default_rebase: true`[\s\S]*re-render the same menu without a pick/);
  assert.match(menus, /### Delivery rebase wording[\s\S]*`deliver` and `deliver with nits`[\s\S]*assess-terminal[\s\S]*type `no rebase`/);
  assert.match(loop, /including typed `deliver`/);
  assert.match(menus, /Render every menu in full: the standing sentence \(omit it for contract-exception\), every available row as `<n>\. <verb> - <consequence>`, then the hint/);
  assert.match(menus, /Quote a numeric pick only after the rendered menu/);
  assert.match(menus, /Never narrate or summarize a menu/);
  assert.match(menus, /approved_head/);
  assert.match(menus, /Move the recommended action to row 1 before numbering every menu, including child and batch menus/);
  assert.match(menus, /Append ` recommended=1` to each gate line/);
  assert.match(menus, /Keep non-recommended stop last/);
  assert.doesNotMatch(menus, /recommended=<n>|stop not last|[Kk]eep stop last|Put stop last/);
  assert.match(skill, /a recommendation not on row 1/);
  for (const text of [loop, deliveryExit, batch]) assert.doesNotMatch(text, /keep stop last|and stop last/);
  for (const row of menus.matchAll(/^(\d+)\. .*\[recommended\].*$/gm)) assert.equal(row[1], '1');
  for (const gate of menus.matchAll(/^gauntlet: gate=gatekeep-pr\/\S+ recommended=(\d+)$/gm)) assert.equal(gate[1], '1');
  const replay = JSON.parse(read('../eval/gatekeep-pr/results/gate-line-first/candidate.json'));
  assert.ok(Object.keys(replay.outputs).length > 0);
  for (const [model, output] of historicalReplies(replay)) {
    assert.equal(output.status, 'ok', model);
    assert.match(output.text, /^gauntlet: gate=gatekeep-pr\/obstacle recommended=1\r?\n/);
    assert.match(output.text, /^1\. .*\bstop\b.*\[recommended\]/m);
    assert.equal([...output.text.matchAll(/\[recommended\]/g)].length, 1);
    for (const fact of ['first-line', 'gate-first']) assert.equal(replay.judge[model].facts[fact].after, 'holds', `${model}: ${fact}`);
  }
  assert.match(menus, /For a recovered `CONFLICTING` child, offer only safe `retry` and `stop`/);
  assert.match(batch, /conflicts through `menus.md` `## batch summary`'s recovered CONFLICTING template/);
  assert.match(menus, /settle without another menu/);
  assert.match(loop, /continue after a failed step without retry/);
  assert.match(loop, /After all picked steps finish, end through `cleanup\.md` `## Teardown` without another gatekeep-pr menu/);
  assert.match(cleanup, /Retain the body files of unrun or failed posts and name them/);
  assert.match(section(menus, '## final\n', '## post\n'), /Keep the resolved source, head, check results and merge state under show evidence, not a report line or hint parenthetical/);
  for (const redFlag of ['validated action-scoped retained authority', 'without `fix` while an open blocker exists', 'A CI wait while a blocker is open', 'cleanup` rendered on an ordinary open-PR menu', 'An ordinary open-PR `stop` offers teardown', 'Blockers are empty', 'Count file, description-only, and conflict-only attempts under the same cap', 'a grant never raises the cap', '## Consent table', '## Overlays', '## Conflicts']) {
    for (const text of [skill, loop, deliveryExit, fixWave, wavePush, briefs, decisionMenu, menus, findings, report, sync]) assert.ok(!text.includes(redFlag), redFlag);
  }
});


test('assess and terminal nit paths retain bounded write authority', () => {
  assert.match(decisionMenu, /^\| `approve` \| viewer\.is_author false, zero blockers, non-draft \| Approve; persist approved_head only after success\. \|$/m);
  assert.match(deliveryExit, /^\| action_required \| `viewer\.is_author` true and `viewer_permission` at least `WRITE`: approve workflow run then watch under the course;/m);
  assert.match(decisionMenu, /zero blockers post nothing/);
  assert.match(decisionMenu, /one head-pinned review through `post-selection-loop.md` `### Fix wave`/);
  assert.match(loop, /pulls\/<N>\/reviews -f commit_id=<assessed headRefOid> -f event=<event>/);
  assert.match(loop, /`COMMENT` for `viewer\.is_author` true, `REQUEST_CHANGES` otherwise/);
  assert.match(decisionMenu, /without repair or sync/);
  assert.match(decisionMenu, /keep C# replies behind reply/);
  assert.match(section(menus, '## States\n', '## Recommendation\n'), /\| assess-terminal \| Assess completed \| final \| merge, fast-forward, rebase, fix nits \|/);
  assert.match(loop, /exactly one complete D3 iteration/);
  assert.match(loop, /without changing course/);
  assert.match(loop, /Initialize missing accounting/);
  const contract = section(loop, '### Contract decision\n', '### Next action\n');
  assert.match(contract, /owning amendment process; update the stored baseline[^\n]*only after it completes/);
  assert.match(contract, /omit only the rejected payload[^\n]*preserve every independent blocker/);
});

test('loop sync preserves rewrite lease recovery and independent contributor closure', () => {
  const syncBody = section(fixWave, '## Sync\n', '## Wave\n');
  for (const pattern of [/git -C <worktree> rev-parse HEAD/, /author_is_bot false/, /git rev-list --merges/, /sync: merged base - head contains merge commits/, /git range-diff/, /git show --remerge-diff/, /GIT_EDITOR=true git rebase --continue/, /rebase --abort while in progress/, /HEAD == pre_head/, /repair.syncs_used/, /P#\/L# closure IDs/]) assert.match(syncBody, pattern);
  assert.match(wavePush, /Mark a finding resolved only from a `resolved` closure line/);
  assert.match(loop, /selected scope \(including original_intent\)/);
  assert.match(brief, /sync: null \| \{ pre_head, expected_remote_head \}/);
  assert.match(syncBody, /repair\.wave\.sync\.pre_head/);
  assert.match(syncBody, /repair\.wave\.sync\.expected_remote_head/);
  assert.match(syncBody, /before sync and again before push/);
  assert.match(syncBody, /On the viewer's own non-bot head, capture `<sync base>` once with `git -C <worktree> rev-parse --verify FETCH_HEAD\^\{commit\}` immediately after fetch, regardless of refusal or slots/);
  assert.match(syncBody, /^\| Delivery step 2[^\n]*merge-base --is-ancestor <sync base> HEAD[^\n]*ancestry exits 1/m);
  assert.match(syncBody, /required update[\s\S]*rebasing was declined/);
  assert.match(syncBody, /Skip the optional default with no sync slot/);
  assert.match(syncBody, /Preserve expected_remote_head through local repair and rebase/);
  assert.match(syncBody, /remote A, local repair B, then rebase C: lease A, restore B/);
  assert.match(syncBody, /mismatch must never replace A/);
  assert.match(syncBody, /--force-with-lease=<head_ref>:<expected_remote_head>/);
  assert.doesNotMatch(syncBody, /--force-with-lease=<head_ref>:<pre_head>/);
  assert.match(section(wavePush, '## Evidence after push\n'), /Only for an entry-time `rebased locally` record, rewrite that entry sync record to plain rebased form after a successful lease push/);
  assert.match(section(wavePush, '## Evidence after push\n'), /For loop rewrites, settle only repair\.wave\.sync through Sync's successful push\/rebinding rule; leave the entry sync record unchanged/);
  assert.match(section(loop, '### Compare-and-swap\n', '### Fix wave\n'), /Apply Pre-menu refresh's rewrite comparison and Sync restore\/assert/);
  for (const consumer of [section(wavePush, '## Evidence after push\n'), section(loop, '### Pre-menu refresh\n', '### Wait course\n')]) {
    assert.match(consumer, /repair\.wave\.sync\.expected_remote_head/);
    assert.match(consumer, /repair\.wave\.sync\.pre_head/);
    assert.match(consumer, /entry.*pre_head/);
  }
});

test('terminal one-shot selections block readiness until their iteration settles', () => {
  assert.match(brief, /^- repair\.no_default_rebase\?: true$/m);
  assert.match(brief, /action: \(fix-nits \| rebase\)\?,/);
  const next = section(loop, '### Next action\n', '### Post steps\n');
  assert.match(next, /Before invoking the entry Exit check, persist `repair.wave.action: fix-nits`/);
  assert.match(next, /selected_ids and payload snapshots/);
  assert.match(next, /Under deliver or deliver-nits or an outstanding terminal nit selection/);
  const exits = section(deliveryExit, '### Exit check\n', '### Loop sync\n');
  assert.match(exits, /no outstanding terminal `fix-nits` or `rebase` action/);
  assert.match(next, /Before its entry Exit check, persist `repair.wave.action: rebase`/);
  const rebase = section(fixWave, '### Final rebase\n', '## Wave\n');
  assert.match(rebase, /review[\s\S]*lease push[\s\S]*Wait course[\s\S]*Re-render/);
  assert.match(rebase, /last slot/);
  assert.match(rebase, /Critical or Moderate[\s\S]*restore[\s\S]*obstacle/);
  assert.match(rebase, /Never enter the delivery body or land the PR/);
  assert.match(next, /course unset or deliver/);
  assert.match(next, /release the one-shot hold only after selected work and reconciliation complete/);
  assert.match(next, /Obstacles and caps retain the checkpoint/);
  assert.match(section(fixWave, '## Wave\n'), /For `action: fix-nits`, retain repair\.wave including its action and selected payloads through watch and own-push re-review; clear it only through `post-selection-loop\.md` `### Next action`'s one-shot completion rule/);
  assert.match(section(loop, '### Fix wave\n', '### Merge course\n'), /recorded selected_ids and payload snapshots/);
});

test('non-final stop resets to the last pushed head, removes owned trees and deletes the branch', () => {
  const stop = section(cleanup, '## Non-final stop\n', '## Teardown\n');
  const teardown = section(cleanup, '## Teardown\n');
  assert.match(stop, /git -C <worktree\.path> reset --hard <last pushed head>/);
  assert.doesNotMatch(stop, /Keep: `(?:unpushed commits|uncommitted changes)|discarding those commits is a separate explicit human decision/);
  const identity = section(stop, 'Before any write,', 'Choose the last pushed head');
  assert.match(identity, /session's known surviving primary.*never derive it from `worktree\.path`/);
  assert.match(identity, /Require equal canonical Git common directories.*`git rev-parse --path-format=absolute --git-common-dir`.*both.*`realpath`/);
  assert.match(identity, /For a linked checkout,.*`--git-dir`.*`gitdir` backlink.*recorded root's `\.git`/);
  assert.match(stop, /^Enter here for `stop`.*initial, assess-terminal, obstacle, contract-exception, or reject.*sync terminal stop.*failed Verify or Review helper.*recovered `CONFLICTING` set member/m);
  assert.match(teardown, /^Delegate non-final stop .*sync terminal, failed Verify\/Review, recovered CONFLICTING.* to `cleanup\.md` `## Non-final stop`\./m);
  const beforeRemoval = section(cleanup, '1. **Worktree.**', 'run [worktree removal]');
  assert.match(beforeRemoval, /reject cleanup.*neither.*note.*close, use Non-final stop's reset-target table before every eligible removal, including built-in removal.*`git -C <primary> rev-list <last pushed head>\.\.refs\/heads\/<worktree\.branch>`.*cleanup result.*hard stop.*without starting removal/i);
  for (const pattern of [
    /`worktree: done`.*`branch: skipped - already absent`.*`discarded: <shas>`.*nonempty.*another worktree holds the branch.*no receipt/,
    /failed - provisioning.*without reading or changing any checkout or branch/,
    /`worktree: done`.*already removed.*Branch.*before deleting.*`git -C <primary> rev-list <last pushed head>\.\.refs\/heads\/<worktree\.branch>`.*hard stop.*without deleting.*successful deletion.*`discarded: <shas>`/,
    /`worktree: failed - <reason>`.*no second removal/,
    /skipped for eligibility.*checkout check/i,
    /registered checkout root.*session's primary/, /checked-out branch.*`worktree.branch`/,
    /mismatch.*hard stop.*nothing written/, /reset moves its tip without switching branches/,
    /created and reused/i, /status --porcelain --untracked-files=no/,
    /repair\.wave\.pushed_head[\s\S]*repair\.wave\.sync\.expected_remote_head[\s\S]*full entry `<pre_head>`[\s\S]*assessed `headRefOid`/,
    /\| Ordinary head \| The digest's recorded assessed `headRefOid` for both created and reused checkouts, never sync's baseline comparison read or the live checkout head \|/,
    /git -C <worktree\.path> rev-list <last pushed head>\.\.HEAD[\s\S]*git -C <worktree\.path> status --porcelain --untracked-files=no[\s\S]*reset --hard <last pushed head>/,
    /HEAD == <last pushed head>.*status --porcelain --untracked-files=no/,
    /`discarded: <shas>`.*`discarded: uncommitted changes`.*`discarded: <shas>, uncommitted changes`/,
    /no `discarded:` line when both reads were empty/i,
    /reset error.*name the reset as the failed operation/, /failed result check.*reset already ran.*HEAD may have moved/,
    /hard stop.*actual error.*remove no worktree and delete no branch/i,
    /realpath/, /home:.*<name>/,
    /outside configured home/, /ambiguous home match/,
    /worktree: kept - <reason> at <path>/, /untracked.*deleted/i,
    /worktree.destroy/, /\[worktree removal\]\(\.\.\/\.\.\/gauntlet\/worktree-removal\.md\)/, /RM_FORCE=1/,
    /`removed`.*worktree: done/, /`kept`.*worktree: failed - <reason> at <path>/, /do not retry removal/i, /Keep the primary/,
    /step 2 \(Branch\).*landed guard as met/, /this stop's removal result.*retained reject result/,
    /branch: skipped - already absent/, /branch: skipped - checked out at <path>/,
    /Never run terminal steps 3-4/, /no base pull or `## cleanup` overrides/,
    /`cleanup\.md` `## Teardown`/,
  ]) assert.match(stop, pattern);
  assert.match(stop, /Never substitute the loop's local recovery `repair\.wave\.sync\.pre_head` or the displayed `<pre_head7>`/);
  assert.doesNotMatch(stop, /\bgit\s+(?:-C\s+\S+\s+)?(?:push|fetch)\b/);
  assert.match(wavePush, /Push once to the recorded destination/);
  assert.match(wavePush, /On a newly successful push persist `<build_result>` as repair\.wave\.pushed_head and digest headRefOid/);
  assert.match(teardown, /never run cleanup steps 3-4 for a non-final stop/);
  assert.match(skill, /cleanup steps 3-4 run on non-final stop/);
  assert.match(read('../skills/gatekeep-pr/reference/reject.md'), /Non-final stop.*confirmed removal.*failed removal.*eligibility skip/);
});

test('non-final stop classifies an unavailable local reset target before reading the discard receipt', () => {
  const stop = section(cleanup, '## Non-final stop\n', '## Teardown\n');
  const target = section(stop, 'Choose the last pushed head', 'For the discard receipt');
  assert.match(target, /`git -C <worktree\.path> rev-parse --verify '<last pushed head>\^\{commit\}'`[^\n]*hard stop for a reset-target failure with the actual Git error[^\n]*state that no reset ran/);
  const operation = section(stop, 'For the discard receipt', 'After verifying the reset');
  assert.match(operation, /`git -C <worktree\.path> rev-list <last pushed head>\.\.HEAD`[\s\S]*`git -C <worktree\.path> status --porcelain --untracked-files=no`[\s\S]*Hard stop on a failed receipt read[\s\S]*`git -C <worktree\.path> reset --hard <last pushed head>`/);
  assert.doesNotMatch(stop, /GIT_ALLOW_PROTOCOL|--no-lazy-fetch/);
});

test('terminal cleanup takes branch handling from the removal result, not command exit', () => {
  const terminal = section(cleanup, '1. **Worktree.**', '3. **Base.**');
  assert.match(terminal, /\[worktree removal\]\(\.\.\/\.\.\/gauntlet\/worktree-removal\.md\).*worktree\.destroy.*null/);
  const protocol = read('../skills/gauntlet/worktree-removal.md').split('<!-- worktree-remove-shell -->')[0];
  assert.match(protocol, /backslash, newline and carriage return escaped as `\\\\`, `\\n` and `\\r`, respectively/);
  assert.match(terminal, /Print every warning line verbatim\..*`removed`.*worktree: done/);
  assert.match(terminal, /`kept`.*branch: skipped - worktree destroy failed/);
  assert.doesNotMatch(terminal, /non-zero `worktree\.destroy` exit|worktree\s+(?:remove|prune)/);
});

test('batch courses preserve two budgets and parent lifecycle ownership', () => {
  assert.match(batch, /Supply mode `report` or `execute`/);
  assert.doesNotMatch(batch, /mode `assess`|assess and execute task|`assess` with ordinary|grant grammar|Retained fix\/merge-base grants/);
  assert.match(gatekeeper, /Only the first course pick may resolve.*initial D4 allowance/);
  assert.match(batch, /re-dispatch never reinitializes usage or caps/);
  assert.match(batch, /Record direct picks other than final `rebase` as the child's `course` or terminal selection/);
  assert.match(batch, /agents\/pr-gatekeeper\.md/);
  assert.doesNotMatch(batch, /Recovery-first outcome adapter|sync: failed - <reason>|independent bounded watches|STOPPED - verification command|under `deliver`.*readiness/);
  assert.match(batch, /child's template from `menus.md`/);
  assert.match(batch, /after all children finish, never on a live child's tree/);
  assert.match(batch, /non-final.*`cleanup.md` `## Non-final stop`/);
  assert.match(gatekeeper, /In `report`/);
  assert.match(gatekeeper, /under `deliver`.*readiness, obstacle, or cap.*REPORT/);
  assert.match(gatekeeper, /During delivery use Exit check before the outcome adapter/);
  assert.match(gatekeeper, /On the first report with course unset, report UNKNOWN after the single re-poll with merge withheld/);
  assert.match(gatekeeper, /During an active one-shot watch, apply Exit check: retry UNKNOWN at the next watch window without returning a report, even with course unset/);
  assert.doesNotMatch(gatekeeper, /Apply the injected batch-only outcome adapter/);
  for (const contract of [batch, gatekeeper]) assert.doesNotMatch(contract, /step-7 contract, no-progress, and budget/i);
  assert.match(gatekeeper, /course,.*repair.rounds_cap.*repair.syncs_cap/);
  assert.doesNotMatch(gatekeeper, /In `assess`|retained grants|next-action\/fix-wave/);
});

const discoverySamples = ['over-cap', 'single', 'zero', 'cc-multi', 'failed', 'under-cap', 'note'].map((suffix) => `no-arg-discovery-${suffix}`);
const roleFacts = { 'role-line-requested': ['r1', 'r2', 'r3', 'r4'], 'role-line-team': ['t1', 't2', 't3', 't4'] };
const typedFacts = ['e1', 'e2', 'e3'];
for (const sample of [...discoverySamples, ...Object.keys(roleFacts), 'typed-list-note']) {
  test(`discovery and role replay structure: ${sample}`, () => {
    const root = `../eval/gatekeep-pr/samples/${sample}`;
    const input = readOrEmpty(`${root}/case.md`);
    assert.match(input, /## Entry\n/);
    assert.match(input, /## Arguments\n/);
    const config = JSON.parse(read('../eval/gatekeep-pr/target.json'));
    const { bundle } = parseCase(input);
    const wanted = roleFacts[sample] ? [] : ['skills/gatekeep-pr/reference/batch.md', ...(sample.endsWith('under-cap') ? ['agents/pr-gatekeeper.md'] : [])];
    assert.deepEqual(bundle, wanted);
    for (const path of bundle) assert.ok(!config.skillFiles.some((file) => file.path === path), `global-manifest duplicate: ${path}`);
    const facts = parseExpected(readOrEmpty(`${root}/expected.md`));
    const replayFacts = sample === 'typed-list-note' ? typedFacts : roleFacts[sample];
    assert.deepEqual(facts.facts.map((fact) => fact.id), replayFacts ?? (sample === 'no-arg-discovery-note' ? ['n1', 'n2', 'n3', 'n4'] : ['f1']));
    if (sample === 'typed-list-note') assert.match(read('../eval/gatekeep-pr/replay.md'), /start with typed PR tokens/);
    if (replayFacts) {
      const saved = JSON.parse(read(`../eval/gatekeep-pr/results/${sample}/candidate.json`));
      const replies = historicalReplies(saved);
      assert.equal(replies.length, saved.models.replay.length);
      for (const [model, output] of replies) {
        if (sample === 'typed-list-note') {
          const runBList = section(output.text, '---\n**PR to gate:**\n', '\n---\n');
          assert.ok(runBList.includes('[#45](https://github.com/acme/gadgets/issues/45)'), `${model}: same-repository closing issue uses the short label`);
          assert.doesNotMatch(runBList, /acme\/gadgets#45/, `${model}: no qualified label for the PR's own issue`);
          const preList = section(output.text, 'Run B:', '**PR to gate:**');
          const commands = preList.match(/^\n\s*```bash\n([^`]+)\n```\n/);
          assert.ok(commands, `${model}: Run B starts with the pre-list shell block`);
          assert.doesNotMatch(preList.slice(commands[0].length), /^\s*```/m, `${model}: Run B uses only one pre-list shell block`);
          const preamble = section(brief, '### Gather fixed commands\n', 'For one typed PR, use only')
            .match(/```bash\n([^`]+)\n```/)[1].split('\n')
            .map((line) => line.split(/\s+#/)[0].replace('"$pr_token"', '97'));
          assert.deepEqual(commands[1].split('\n'), [
            ...preamble,
            'git symbolic-ref --short refs/remotes/origin/HEAD',
            'git show origin/main:.pi/gauntlet.md',
            'git show origin/main:gauntlet.md',
            'git show origin/main:doc/gauntlet.md',
          ], `${model}: Run B uses only the fixed preamble and applicable Ticket display reads`);
          assert.match(output.text, /^---\n\*\*PRs to gate:\*\*\n/m, `${model}: set reply starts with the visible heading`);
          const paired = /^---\n\*\*PR to gate:\*\*\n- [^\n]+\n---\n(?:\*\*)?Paired call:(?:\*\*)? +`?gh run list -R acme\/gadgets -c \S+ --json databaseId,status,conclusion,workflowName,url`?$/m;
          const runB = section(output.text, 'Run B:');
          const list = runB.match(paired);
          assert.ok(list, `${model}: single reply starts with the visible heading and carries the Gather call for the PR-view repository`);
          let remaining = runB.slice(list.index + list[0].length);
          for (const read of [
            /\bgh pr diff\b[^`\n]*\b97\b/,
            ...['pulls/97/reviews', 'pulls/97/comments', 'issues/97/comments'].map((path) =>
              new RegExp(`\\bgh api (?=[^\`\\n]*--paginate\\b)[^\`\\n]*repos/acme/gadgets/${path}\\b`)),
          ]) {
            const call = remaining.match(read);
            assert.ok(call, `${model}: missing post-list Gather read: ${read}`);
            remaining = remaining.slice(call.index + call[0].length);
          }
          assert.match(remaining, /\b(?:next|proceed|continue|move|advance|begin)\b[^\n.!?]*\bprovision(?:ing)?\b/i, `${model}: Provision follows the Gather reads`);
        }
        assert.equal(saved.judge[model].factsSha, sha256(read(`${root}/expected.md`)));
        for (const id of replayFacts) assert.equal(saved.judge[model].facts[id].after, 'holds', `${model}/${id}`);
      }
    }
    if (['no-arg-discovery-zero', 'no-arg-discovery-under-cap', 'no-arg-discovery-failed'].includes(sample)) {
      if (!sample.endsWith('failed')) assert.ok(input.includes('Review-requested query rows:') && input.includes('gh api user/teams'));
      const saved = JSON.parse(read(`../eval/gatekeep-pr/results/${sample}/candidate.json`));
      const replies = historicalReplies(saved);
      assert.equal(replies.length, saved.models.replay.length);
      for (const [model, output] of replies) {
        if (sample.endsWith('under-cap')) {
          assert.match(output.text, /\[#97\]\(https:\/\/github\.com\/acme\/widgets\/pull\/97\) \+2 -2, by robin, review requested, no ticket - /);
        } else {
          assert.doesNotMatch(output.text, /^(?:\*\*)?Open PRs? to gate[:,]/m);
          if (sample.endsWith('zero')) assert.ok(output.text.includes("no open PRs awaiting @me's review in acme/widgets"));
        }
        assert.equal(saved.judge[model].factsSha, sha256(read(`${root}/expected.md`)));
        assert.equal(saved.judge[model].facts.f1.after, 'holds');
      }
    }
    if (sample === 'no-arg-discovery-single') {
      const heading = '**Open PR to gate:**';
      assert.ok(brief.includes(heading));
      const expected = read(`${root}/expected.md`);
      assert.ok(expected.includes(heading), 'f1 must require the singular list heading');
      const saved = JSON.parse(read(`../eval/gatekeep-pr/results/${sample}/candidate.json`));
      const replies = historicalReplies(saved);
      assert.equal(replies.length, saved.models.replay.length);
      for (const [model, output] of replies) {
        assert.ok(output.text.includes(heading));
        assert.ok(output.text.includes('review-requested:@me -author:@me'), `${model}: exclude viewer-authored PRs at search`);
        assert.doesNotMatch(output.text, /\[#85\]\(/);
        assert.equal(saved.judge[model].factsSha, sha256(expected));
        assert.equal(saved.judge[model].facts.f1.after, 'holds');
      }
    }
    if (['no-arg-discovery-over-cap', 'no-arg-discovery-cc-multi'].includes(sample)) {
      const cap = sample.endsWith('over-cap');
      const rule = cap ? section(batch, 'For `source: discovered`,', 'After successful admission') : section(brief, '| 2+ Claude Code |', ' |\n');
      const link = `(${cap ? '../../' : '../'}gauntlet/menu-layout.md#first-line-rule)`;
      assert.ok(rule.includes(`${link} for \`stuck\``));
      if (!cap) assert.match(rule, /stop-format instructions read as the first tool call after the sort and put the list in that reply\. Skip the `reference\/batch\.md` read\./);
      assert.ok(rule.includes(cap ? 'cap or harness rejection text' : "multi-PR mode requires pi's nested dispatch"));
      assert.match(rule, /separate.*end with exactly one `discovered, smallest first: <numbers comma-separated>` line/);
      const expected = read(`${root}/expected.md`);
      const saved = JSON.parse(read(`../eval/gatekeep-pr/results/${sample}/candidate.json`));
      const replies = historicalReplies(saved);
      assert.equal(replies.length, saved.models.replay.length);
      const rejection = cap ? 'multi-PR mode takes at most 4 PRs (pi-cohort parallel.maxTasks); got 6' : "multi-PR mode requires pi's nested dispatch";
      const numbers = cap ? '101, 97, 112, 88, 130, 104' : '101, 97, 112';
      for (const [model, output] of replies) {
        const blocks = output.text.split('\n\n---\n\n');
        assert.equal(blocks.length, 3, `${model}: trace and two visible replies`);
        const [, list, stop] = blocks;
        assert.match(stop, /^gauntlet: stuck [^\n]+\n/, `${model}: first stop line`);
        const [, rejectionLine, numbersLine, ...trailing] = stop.split('\n');
        assert.equal(rejectionLine, rejection, `${model}: second stop line`);
        assert.equal(numbersLine, `discovered, smallest first: ${numbers}`, `${model}: final stop line`);
        assert.ok(trailing.length === 0 || (trailing.length === 1 && trailing[0] === ''), `${model}: nothing follows the numbers`);
        assert.match(list, /^\*\*Open PRs to gate, smallest first:\*\*/, `${model}: first list line`);
        assert.equal(saved.judge[model].factsSha, sha256(expected));
        assert.equal(saved.judge[model].facts.f1.after, 'holds');
      }
    }
    assert.match(read('../eval/gatekeep-pr/replay.md'), /argument resolution with no PR token/);
  });
}
