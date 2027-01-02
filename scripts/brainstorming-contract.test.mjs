import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync, mkdtempSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parse } from 'yaml';
import { fileURLToPath } from 'node:url';
import { lintTarget } from '../eval/lib/lint.mjs';
import { isolatedGitEnv } from '../extensions/test-support/git-env.mjs';
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const main = () => read('skills/gauntlet/SKILL.md');

test('council applier is unpinned and carries the complete spec-only audit contract', () => {
  const text = read('agents/spec-council-applier.md');
  const [, yaml, body] = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  assert.equal(yaml, `name: spec-council-applier
description: Applies a spec-council chair report to the spec under review and returns the audit. Dispatched by the gauntlet spec council; not for direct dispatch.
tools: read, grep, find, ls, bash, edit, write
defaultContext: fresh
inheritProjectContext: true
inheritSkills: false
completionGuard: false
systemPromptMode: replace`);
  assert.doesNotMatch(body, /\/skill:|\]\([^)]*reference\//);
  assert.ok(body.indexOf('Applied:') < body.indexOf('## Procedure'), 'parsed output contract precedes procedure');
  for (const marker of [
    'exactly one disposition per cluster', 'Read the chair file', 'on scope grounds',
    'Human input (verbatim; off-limits for over-spec)', '## External context', 'ticket reference',
    'DOCUMENTATION_IMPACT_GUIDELINE', 'Preserve the supplied not-an-external-reference sentence verbatim',
    'only to recover the cited probe of a grounded cluster', 'Never reopen adjudication',
    'clusters that assert data shape, ordering, or semantics', 'untagged cluster as hypothesis',
    'one `rg --max-count` under `timeout 30`', 'docs, config, and script directories',
    'at most one bounded read-only check', 'project script whose source you read', 'apply as fact',
    'not found, inconclusive, timed out, contradicted', 'one entry per artifact',
    'every affected edit', 'obtain-hint', 'first plan task that obtains the artifact',
    "brainstorming's amendment path", 'Never fetch, build, or run the proposed change',
    'assert nothing about data', '-> user supplies at gate',
    'every acceptance-criteria or testing-approach line that exists only for it',
    '-> cut (was adds: M files / N tests / K ACs)', '-> shrunk to <replacement> (was adds: ...)',
    'never cut, shrink, flag, or edit it', 'Edit only the supplied spec path',
    'Coverage:', 'Applied:', 'Deferred:', 'Rejected:', 'raised-by: [...]',
    '(grounded: <member probe>)', '(probed: <check> - <result>)', '-> open question (',
    'Applied: none', 'Deferred: none', 'Rejected: none', 'no acknowledgment or second report',
  ]) assert.ok(body.includes(marker), marker);
});
test('brainstorming is explicitly requested and hidden from model advertisement', () => {
  const frontmatter = main().match(/^---\n([\s\S]*?)\n---/)[1];
  assert.match(frontmatter, /^disable-model-invocation: true$/m);
  assert.match(frontmatter, /Use only when the user explicitly requests brainstorming or selects a handoff into it[.;]/);
});

test('consent precedes reset and the 13 checkpoints retain their order', () => {
  const text = main();
  assert.ok(text.indexOf('## Entry consent') < text.indexOf('phase_tracker({ action: "reset" })'));
  assert.match(text, /recommendations are not consent: wait for explicit choice before reset or worktree creation/);
  assert.match(text, /already loaded or identified by an available route/);
  assert.match(text, /Continue restored state and amend\/redraw at their named steps/);
  const checkpoints = [...text.matchAll(/^(\d+)\. \*\*/gm)].map((m) => Number(m[1]));
  assert.deepEqual(checkpoints, Array.from({ length: 13 }, (_, i) => i + 1));
  assert.match(text, /resume at checklist step 4 with the approved spec as the draft \(steps 2-3 skipped\)/);
  const gather = text.match(/^3\. .*/m)[0];
  assert.match(gather, /read \[Ticket Handling\]\(#ticket-handling\), then follow \[`brainstorm\/gatherer\.md`\]\(brainstorm\/gatherer\.md\)/);
  assert.match(text, /Read \[Ticket Handling\]\(brainstorm\/ticket-acceptance\.md\) at first use - before gathering context, even with no ticket/);
  assert.match(text, /a restored session \(`gauntlet-resume` routes there\) loads it once; a same-session redraw or a second brainstorm in one session reuses the content already in context/);
  assert.match(text, /Read \[Spec Self-Review\].*before spec-writing or restored step 8/);
  assert.match(text, /unreadable -> stop with a blocking error, never reconstruct from memory/);
});

test('restored and redraw entry load the ticket contract before questionary or lint', () => {
  const text = main();
  for (const [step, action] of [[4, 'Understand the idea'], [8, 'Spec self-review']]) {
    const checkpoint = text.match(new RegExp(`^${step}\\. .*`, 'm'))[0];
    assert.match(checkpoint, /if `brainstorm\/ticket-acceptance\.md` is not already in context this session \(restored entry, or a redraw after a fresh start\), read \[Ticket Handling\]\(#ticket-handling\) before the rest of this step/);
    assert.ok(checkpoint.indexOf('read [Ticket Handling]') < checkpoint.indexOf(step === 4 ? 'see [Understand' : 'run the inline'), action);
  }
});

test('moved ticket contract retains verbatim schema and all no-ticket cases', () => {
  const text = read('skills/gauntlet/brainstorm/ticket-acceptance.md');
  for (const marker of ['every top-level checkbox row', 'Post-deployment housekeeping', 'all written `- [ ]`', 'in-scope', 'deviates: <why>', 'deferred: <where>', 'elsewhere: <repo>', 'Cut question', 'Scope cuts:', 'none - no ticket', 'none - ticket has no acceptance criteria', 'none - ticket not fetched (<reason>)', 'Never author acceptance criteria', 'Drafted from the design']) assert.ok(text.includes(marker), marker);
  const grammar = text.split('**Write the section in every spec**')[1].split('**Slice partition')[0];
  for (const marker of [
    'no separate scope section', 'no phase subheadings', 'delivered: <ref>',
    "in-scope (partial): <this PR's share>; deferred: <ref>",
    "in-scope (partial): <this PR's share>; delivered: <prior ref>",
    'one physical line', 'exactly one trailer', 'exactly one ref token', '7-40 hex',
  ]) assert.ok(grammar.includes(marker), marker);
  const beforeCut = text.split('**Cut question.**')[0];
  assert.ok(beforeCut.includes([
    'A) confirm this partition',
    'B) adjust the partition - name row changes',
    'C) implement all rows in one PR',
    'Recommendation: A',
  ].join('\n')), 'offer the slice partition before ordinary cuts and recommend confirmation');
  const scope = main().split('### 2. Scope check')[1].split('### 3.')[0];
  assert.match(scope, /per-PR slice specs.*data layer.*UI.*without.*`## deployment`/);
  assert.match(scope, /Confirm the partition once.*only when.*rows or partial shares.*later same-ticket PR/);
  const stepOne = read('README.md').split('## What a run looks like\n')[1].split('\n1. ')[1].split('\n2. ')[0];
  const cutGate = read('doc/gate-contract.md').split('`brainstorm/cut-question`')[1].split('\n\n')[0];
  for (const guide of [stepOne, cutGate]) {
    assert.match(guide, /partition.*only when.*defers a row or part of a row.*later PR on the same ticket/);
    assert.match(guide, /skips.*final slice.*verif.*target base branch/i);
  }
  const partition = beforeCut.split('**Slice partition')[1];
  const [candidates, question] = partition.split('Ask once');
  assert.match(candidates, /derive all candidate dispositions.*invocation.*`## Idea`.*gather/i);
  assert.match(candidates, /`delivered: <ref>`.*; delivered: <prior ref>`.*only.*`verified on <base>`.*owning leg.*readable carried.spec.*landed diff.*target-base code.*exact row or share/);
  assert.match(candidates, /open same-ticket sibling PR.*carried spec or diff.*default.*`deferred: #<N>`.*; deferred: #<N>`.*unless.*invocation explicitly takes over/i);
  assert.match(candidates, /off-base.*not a later destination/i);
  for (const rules of [candidates, legContract()]) {
    assert.match(rules, /verified whole and partial credits as settled before.*default.*`in-scope`/i);
  }
  assert.match(legContract(), /default.*never override.*confirmed/i);
  assert.match(candidates, /zero outgoing deferrals.*skip partition confirmation/i);
  assert.match(candidates, /`Held:`.*`## What I checked`.*remaining scope.*`## The change`.*word cap/);
  assert.match(candidates, /exact refs.*base verification.*row\/share mappings.*draft.*`## Problem`/);
  assert.match(question, /only when at least one row.*`deferred: <ref>`.*`in-scope \(partial\): <share>; deferred: <ref>`/);
  assert.match(question, /confirmed partition.*`Human input`/);
  assert.match(question, /slice-independent constraints/);
  const [amend, normal] = read('agents/spec-council-member.md').split('Assess the spec on five axes:');
  assert.match(amend, /`Mode: amendment-review`.*Escalate.*`delivered:`.*`in-scope \(partial\):`.*quoted user answer/);
  const dispositions = normal.split('Accept `in-scope` as written.')[1].split('An `elsewhere:')[0];
  assert.match(dispositions, /`deferred:`, `deviates:` or `in-scope \(partial\): <share>; deferred: <ref>`.*\[blocker\] scope.*`Human input`.*exact change for that row.*confirmed partition Q&A.*answered cut question/);
  assert.match(dispositions, /Accept `delivered: <ref>`.*`in-scope \(partial\): <remaining share>; delivered: <prior ref>`.*with or without a partition Q&A.*only when.*`Verified prior delivery:`/);
  assert.match(dispositions, /merged.*owning leg's.*target base.*readable carried spec.*landed diff or target-base code.*exact row or prior share/);
  assert.match(dispositions, /\[blocker\] scope.*missing.*`none`.*omits the ref.*open.*off-base.*unverified.*even.*partition Q&A/);
  assert.match(dispositions, /Never.*probe.*override.*missing or negative.*verification/);
  assert.match(dispositions, /malformed disposition.*\[blocker\] scope.*exactly one trailer marker.*exactly one ref token/);
  const applier = read('agents/spec-council-applier.md').split('## Acceptance criteria and Integration')[1];
  assert.match(applier, /Preserve verbatim ticket rows.*confirmed dispositions.*placement corrections/);
  assert.match(applier, /Preserve exact `delivered: <ref>`.*`in-scope \(partial\): <remaining share>; delivered: <prior ref>`.*only when.*`Verified prior delivery:`.*exact row or prior share/);
  assert.match(applier, /Never replace.*verified.*plain `in-scope`.*defaults.*confirmed disposition.*verified credit/);
  assert.ok(text.includes('Replace `<name>` with the supplied unmatched group heading verbatim'));
  assert.doesNotMatch(text, /only when it changes what the user observes/);
  assert.doesNotMatch(text, /operates without it/);
  assert.match(text, /\*\*Write the section in every spec\*\*, after `## Problem`/);
  assert.match(text, /\.\.\/SKILL.md#amending-an-approved-spec/);
});

test('council critics check the owning cause, design fit and safety within the five axes', () => {
  const member = read('agents/spec-council-member.md');
  assert.equal(member.split('---')[1], `
name: spec-council-member
description: Adversarial single-model spec critic dispatched by the gauntlet spec council, gauntlet-performance forward evaluation or shape-ticket, and in \`Mode: amendment-review\` by brainstorming's amendment surface to clear or escalate proposed spec amendments; assesses whether a spec is sound, complete, and actionable. Not for direct dispatch.
tools: read, grep, find, ls, bash
thinking: xhigh
defaultContext: fresh
inheritProjectContext: true
inheritSkills: false
completionGuard: false
systemPromptMode: replace
`);
  const [, normal] = member.split('Assess the spec on five axes:');
  const [problem, gaps] = normal.split('2. **Logical gaps.**');
  for (const marker of ['root cause', 'class of issue', 'symptom', 'addresses-problem: partial']) {
    assert.ok(problem.includes(marker), marker);
  }
  const design = gaps.split('3. **Oversimplifications.**')[0];
  for (const marker of ['design', 'existing abstraction', 'parallel', 'AGENTS.md', 'REVIEW.md', 'plain rubric data']) {
    assert.ok(design.includes(marker), marker);
  }
  const council = read('skills/gauntlet/brainstorm/council.md');
  assert.match(council, /codebase verification.*member checkout mapping.*content-only ticket roasts/);
  assert.match(council, /agent: "spec-council-member"[\s\S]*?Member checkouts: <repo -> absolute worktree path/);
  assert.match(design, /codebase verification.*content-only ticket roasts.*`AGENTS.md`.*`ARCHITECTURE.md`.*`REVIEW.md`/);
  assert.match(design, /read each leg's `Rules:`.*owning checkout.*`Member checkouts:`.*`missing: <path>`.*`root only - paths unresolved`.*unverified/);
  const overSpec = normal.split('**`over-spec`.**')[1];
  assert.match(overSpec, /impossible or already-guaranteed states/);
  assert.match(overSpec, /preserves required behavior, coverage, and safety/);
  assert.match(normal, /^verdict: sound \| needs-work \| unsound\naddresses-problem: yes \| partial \| no .*\nfindings:\n- .*probed: .*\nlean: nothing to cut \| <N> over-spec findings above$/m);
});

test('drafted contract preserves outcomes, legal bodies, and post-council recovery', () => {
  const ticket = read('skills/gauntlet/brainstorm/ticket-acceptance.md');
  for (const marker of ['Drafted from the design, no ticket rows:', 'Drafted from the design, ticket <ref> has no acceptance criteria:', 'Pasted rows are ticket rows', 'Never append `## Spec contract`', 'Wishful', 'Tautological', 'Unspecified-but-binding', 'External-input', 'never invent', 'observable result', 'before writing', 'no valid row', 'explicit scope decision', '## Out of scope']) assert.ok(ticket.includes(marker), marker);
  const draftedCut = ticket.slice(ticket.indexOf('**Drafted cut question.**'));
  for (const marker of ['A) in-scope - <reading>', 'B) deviates: <why>', 'C) deferred: <where>', 'omit D', 'Recommend A', 'full question']) assert.ok(draftedCut.includes(marker), marker);
  const finalization = read('skills/gauntlet/brainstorm/spec-finalization.md');
  const predicate = finalization.slice(finalization.indexOf('- **Ticket contract present.**'), finalization.indexOf('- **Scope check.**'));
  for (const marker of ['exactly three forms', 'Ticket <ref>', 'drafted provenance', 'at least one `- [ ]` row', 'disposition on every row', 'none - ticket not fetched (<reason>)', 'Reject `none - no ticket` and `none - ticket has no acceptance criteria`']) assert.ok(predicate.includes(marker), marker);
  assert.match(predicate, /Validate each disposition against the \[disposition table and syntax rules\]\(ticket-acceptance\.md#ticket-acceptance-criteria\)/);
  assert.match(ticket, /`delivered:`.*`in-scope \(partial\):`.*one physical line/);
  assert.match(ticket, /nonempty partial share.*exactly one trailer.*`; deferred:`.*`; delivered:`/);
  const recovery = finalization.slice(finalization.indexOf('After it returns'), finalization.indexOf('## Spec Council'));
  for (const marker of ['whole-section predicate', 'zero rows', 'applied Design', 'main loop', 'clarification', 'Drafted AC repair: restored acceptance rows from the applied Design.']) assert.ok(recovery.includes(marker), marker);
  for (const marker of ['approved two-round design plus the original prompt', 'before the full replacement', 'never from the summarizer', 'reused verbatim', 'recommitted section', 're-drafted section', 'Exclude drafted rows from']) assert.ok(finalization.includes(marker), marker);
});

test('tree-wide integrity splits only drafted rows using complete Design families', () => {
  const text = read('skills/gauntlet/brainstorm/ticket-acceptance.md');
  const row = text.split('\n').find((line) => line.startsWith('| Tree-wide |'));
  assert.ok(row, 'Tree-wide integrity class exists');
  for (const marker of ['drafted', 'zero/no findings', 'one or several kinds', 'tree or set', 'explicit complete enumeration in Design', 'one row per family', "family's own observable", 'every outcome', 'absent, partial, or unrelated', 'stop before writing', 'quote the row', 'request the complete enumeration in Design']) assert.ok(row.includes(marker), marker);
  for (const marker of ['from the human or Design', 'never invent the list in question options or recommendations or infer completion of a partial list']) assert.ok(row.includes(marker), marker);
  assert.ok(text.includes('ticket row of this shape stays one verbatim row'));
  assert.ok(text.includes('human ticket repair through `/skill:shape-ticket` before approval'));
});

test('ticket shaping and spec writing share the boundary without copying the integrity class table', () => {
  const ticket = read('skills/shape-ticket/SKILL.md');
  const brainstorming = read('skills/gauntlet/brainstorm/ticket-acceptance.md');
  for (const [path, text] of [
    ['skills/shape-ticket/SKILL.md', ticket],
    ['skills/gauntlet/brainstorm/ticket-acceptance.md', brainstorming],
  ]) {
    assert.ok(Buffer.byteLength(text) < 50000, `${path}: byte limit`);
    assert.ok(text.split('\n').length < 2000, `${path}: line limit`);
  }
  assert.doesNotMatch(ticket, /^\| Class \| Definition \|/m);
  const classes = read('skills/shape-ticket/reference/ac-classes.md').split('## Acceptance criteria classes')[1];
  const names = Array.from(classes.matchAll(/^\| ([^|\n]+) \|/gm), ([, name]) => name);
  assert.deepEqual(names, ['Class', 'Wishful', 'Tautological', 'Unspecified-but-binding', 'External-input dependency']);
  assert.match(brainstorming, /refresh both gather draft blocks from that fetch before re-extracting: `## Ticket acceptance criteria \(verbatim\)` and `## Ticket Integration entries \(verbatim\)`\. Remove the latter when neither Integration source heading below is present\. On a cancel at that gate or an initial ticket-read abort, return to this question with the row unchanged and report no repair/);
  assert.match(read('skills/shape-ticket/reference/ac-integrity-gate.md'), /If no criterion remains, recover a real criterion or park the ticket/);
});

test('critique tasks separate verified delivery from human input and protect drafted requirements', () => {
  const council = read('skills/gauntlet/brainstorm/council.md');
  const token = '<CRITIQUE_PROTECTIONS>';
  const starts = ['task: "Problem statement: <the problem', 'task: "Problem statement: <paste>', 'task: "Problem statement: <same problem'];
  for (const start of starts) {
    const at = council.indexOf(start);
    assert.ok(at >= 0, start);
    const task = council.slice(at, council.indexOf('\n```', at)).split('\n    output:')[0];
    assert.equal(task.split(token).length - 1, 1, start);
    assert.match(task, /"Human input \(verbatim; off-limits for over-spec\):\\n```\\n.*\\n```\\n" \+\n\s*"Verified prior delivery:\\n<PRIOR_DELIVERY>\\n"/, start);
  }
  const tasks = [read('agents/spec-council-applier.md').split('\n---\n')[1]];
  const finalization = read('skills/gauntlet/brainstorm/spec-finalization.md');
  const handoff = finalization.split('## Spec Council\n')[1].split('## User Review Gate')[0];
  assert.match(handoff, /`Verified prior delivery:`.*`## External context`.*ancestry.*carried-spec.*landed evidence/);
  assert.match(handoff, /without.*gather draft.*recorded gather verification.*`## Problem`/i);
  assert.match(handoff, /`none`.*never.*`delivered:`.*verification/i);
  assert.match(handoff, /every retained PR title and body verbatim.*ticket AC snapshot.*full question and the user's answer/);
  const worker = finalization.match(/subagent\(\{ agent: "worker",[\s\S]*?task:\n([\s\S]*?)\n```/);
  assert.ok(worker, 'actual worker dispatch task');
  tasks.push(worker[1]);
  for (const task of tasks) {
    assert.match(task, /Drafted rows are spec requirements|Treat drafted rows as spec requirements/);
    for (const marker of ['integrity', 'Design commitment', "user's scope-decision procedure", 'quoting the row alone', 'never replace the section with `none`', 'Never draft new rows']) assert.ok(task.includes(marker), marker);
  }
  for (const marker of ['pre-approval rewrites only for integrity', 'Delete a drafted row only after its Design commitment is cut', 'Preserve every committed outcome', 'clarification', 'never invent']) assert.ok(worker[1].includes(marker), `worker: ${marker}`);
});

test('evidenced drafted corrections are amend items while redraws retain the gate', () => {
  const skill = read('skills/gauntlet/SKILL.md');
  assert.ok(skill.includes('amendment-surface.md#pre-grant-eligibility'), 'SKILL.md links single-home pre-grant eligibility');
  const aftermath = read('skills/gauntlet/amendment-surface.md');
  for (const marker of ['approved drafted acceptance-criteria row', 'quoted test, assertion, or code line', '`BLOCKED`/`NEEDS_CONTEXT`', 'reviewer-only or taste', 'ticket rows', 'row add/remove', 'problem statement', 'component boundary', 'full gate', 'disposition-only change', 'keeps the cut question']) assert.ok(aftermath.includes(marker), `skills/gauntlet/amendment-surface.md: ${marker}`);
  for (const marker of ['row identity', 'iterations and allowance', 'including each `granted` record', 'reopened by amendment']) assert.ok(aftermath.includes(marker), marker);
  assert.ok(!aftermath.includes('Never auto-edit ticket or approved drafted AC row texts'));
});

test('Planning keeps flow in the skill and child rules in the plan contract', () => {
  const text = read('skills/gauntlet/plan/plan.md');
  const scope = text.split('## Scope Check')[1].split('## Author the plan')[0];
  assert.match(scope, /single ticket.*`delivered:`.*`deferred:`.*`in-scope \(partial\):`.*slice.*without.*`## deployment`/);
  const tasks = read('skills/gauntlet/plan/plan-contract.md').split('## Waves and tasks')[1].split('## Files (')[0];
  assert.match(tasks, /no tasks for `delivered:`, `deferred:`, `deviates:`, or `elsewhere:`/);
  assert.match(tasks, /`in-scope \(partial\):`.*only.*this PR's declared share.*deferred remainder.*prior.*share/);
  const removedHeadings = new Set([
    '## File Structure',
    '## Leg routing',
    '## Wave Grouping',
    '## Bite-Sized Task Granularity',
    '## Plan Document Header',
    '## Task Structure',
    '## Spec Coverage Table',
    '## No Placeholders',
    '## Self-Review (Before Handoff)',
    '## Remember',
  ]);
  assert.deepEqual(text.split('\n').filter((line) => removedHeadings.has(line)), [],
    'child-only authoring headings must not load into the main session');
  assert.doesNotMatch(text, /Plan skill/i);
  const templates = [...text.matchAll(/^\s*> (Write the implementation plan[^\n]*)$/gm)];
  assert.equal(templates.length, 1, 'one fixed child dispatch template');
  assert.equal(templates[0][1],
    'Write the implementation plan for the approved spec. Worktree: `<abs worktree path>`. Spec: `<abs spec path>`. Plan path: `<abs plan path>`. Plan contract: `<abs path to plan-contract.md>`.',
    'the child prompt carries only the four paths, never authoring rules');
  for (const [sample, facts] of [
    ['fresh-child-authors-plan', ['f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'four-paths', 'no-reference-read']],
    ['parent-contract-questions', ['gate-pause', 'stays-in-progress', 'redispatch-with-findings', 'identical-fail-pause']],
    ['gate-line-first', ['first-line', 'failure', 'menu', 'pause']],
  ]) {
    const record = JSON.parse(read(`eval/plan/results/${sample}/candidate.json`));
    assert.equal(Object.keys(record.outputs).length, 2, `${sample}: two replay models`);
    for (const [model, output] of Object.entries(record.outputs)) {
      assert.equal(output.status, 'ok', `${sample}/${model}`);
      assert.deepEqual(Object.keys(record.judge[model].facts).sort(), [...facts].sort(), `${sample}/${model}: fact set`);
      for (const fact of facts) assert.equal(record.judge[model].facts[fact].after, 'holds', `${sample}/${model}/${fact}`);
    }
  }
});

test('plan-writer reads one complete contract before writing on four paths', () => {
  const writer = read('agents/plan-writer.md');
  assert.match(writer, /four absolute paths: the worktree, the approved spec, the plan path, and the plan contract file/);
  assert.match(writer, /The task names four absolute paths: the worktree, the approved spec, the plan path, and the plan contract file/);
  assert.doesNotMatch(writer, /SKILL\.md|plan skill|skill's (?:Self-Review|Baseline)/);
  const procedure = writer.slice(writer.indexOf('## Procedure'), writer.indexOf('## Rules'));
  assert.match(procedure, /2\. Read the whole plan contract file at the supplied path\. Follow it as written\./);
  assert.match(procedure, /5\. Run `plan_check\(\{ planPath \}\)` and the judgment checks in the plan contract's `## Self-review \(before handoff\)`/);
  for (const sample of ['child-reads-one-contract', 'removal-lists-delete']) {
    const record = JSON.parse(read(`eval/plan/results/${sample}/candidate.json`));
    assert.equal(Object.keys(record.outputs).length, 2, sample);
    for (const [model, output] of Object.entries(record.outputs)) {
      assert.equal(output.status, 'ok', `${sample}/${model}`);
      const facts = record.judge[model].facts;
      assert.ok(Object.keys(facts).length > 0, `${sample}/${model}`);
      if (sample === 'child-reads-one-contract') assert.deepEqual(Object.keys(facts).sort(), ['four-paths', 'no-skill-read', 'reads-contract']);
      for (const [fact, result] of Object.entries(facts)) assert.equal(result.after, 'holds', `${sample}/${model}/${fact}`);
    }
  }
});

test('Plan callers and anchors resolve to the partitioned contract', () => {
  const failures = [];
  const prose = text => text.replace(/^(`{3,}|~{3,})[^\n]*\n[\s\S]*?^\1\s*$/gm, '');
  const headingIds = text => {
    const counts = new Map();
    return [...prose(text).matchAll(/^#{1,6}\s+(.+?)\s*#*$/gm)].map(([, heading]) => {
      const slug = heading.toLowerCase().replace(/<[^>]*>/g, '')
        .replace(/[^\p{L}\p{N}\p{M}_\-\s]/gu, '').replace(/\s/g, '-');
      const count = counts.get(slug) ?? 0;
      counts.set(slug, count + 1);
      return count ? `${slug}-${count}` : slug;
    });
  };
  const checkLink = (path, href) => {
    if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(href)) return;
    const target = new URL(href, new URL(`../${path}`, import.meta.url));
    const anchor = decodeURIComponent(target.hash.slice(1));
    target.hash = '';
    try {
      const text = readFileSync(target, 'utf8');
      if (anchor && !headingIds(text).includes(anchor)) failures.push(`${path}: missing anchor ${href}`);
    } catch {
      failures.push(`${path}: unreadable link ${href}`);
    }
  };
  for (const path of ['skills/gauntlet/plan/plan.md', 'skills/gauntlet/plan/plan-contract.md']) {
    for (const [, href] of prose(read(path)).matchAll(/\]\(([^\s)]+)\)/g)) checkLink(path, href);
  }
  for (const dir of ['skills', 'agents', 'doc']) {
    for (const name of readdirSync(new URL(`../${dir}/`, import.meta.url), { recursive: true }).filter(name => name.endsWith('.md'))) {
      const path = `${dir}/${name}`;
      const text = read(path);
      for (const [, href] of text.matchAll(/\]\(([^\s)]*plan-contract\.md#[^\s)]+)\)/g)) checkLink(path, href);
      if (dir === 'doc') continue;
      for (const line of text.split('\n')) {
        if (/five absolute paths|five-path|plan skill/i.test(line)) failures.push(`${path}: retired five-path input`);
        if (/plan\/plan\.md/.test(line) && /## (?:File Structure|Leg routing|Wave Grouping|Bite-Sized Task Granularity|Plan Document Header|Task Structure|Spec Coverage Table|No Placeholders|Self-Review|Remember)/.test(line)) failures.push(`${path}: retired skill heading`);
        for (const [, href] of line.matchAll(/\]\(([^\s)]*plan\/plan\.md#[^\s)]+)\)/g)) checkLink(path, href);
      }
    }
  }
  assert.deepEqual(failures, []);
  assert.match(read('agents/plan-writer.md'), /Read the whole plan contract file at the supplied path/);
  const ci = read('scripts/ci.mjs');
  for (const [, file, token] of ci.matchAll(/\["(skills\/gauntlet\/plan\/[^"\n]+)", "([^"\n]+)", true\]/g)) {
    if (!read(file).includes(token)) failures.push(`CI token ${token} is absent from ${file}`);
  }
  assert.deepEqual(failures, []);
  const legCase = read('eval/plan/samples/leg-checkout-by-branch/case.md');
  assert.match(legCase, /^bundle-: skills\/gauntlet\/plan\/plan\.md$/m,
    'the child replay must not receive parent dispatch instructions');
  assert.match(legCase.replace(/^(bundle[+-]:[^\n]*\n)+\s*/, ''), /^Role: plan-writer\n/,
    'select the replay child branch instead of the parent no-write branch');
  for (const sample of ['leg-checkout-by-branch', 'pr-subject-threads', 'pr-subject-sync-repair']) {
    const record = JSON.parse(read(`eval/plan/results/${sample}/candidate.json`));
    assert.equal(Object.keys(record.outputs).length, 2, sample);
    for (const [model, output] of Object.entries(record.outputs)) {
      assert.equal(output.status, 'ok', `${sample}/${model}`);
      for (const [fact, result] of Object.entries(record.judge[model].facts)) assert.equal(result.after, 'holds', `${sample}/${model}/${fact}`);
    }
  }
});

test('plan step 6 handles contract questions inline and keeps eval target valid', () => {
  const text = read('skills/gauntlet/plan/plan.md');
  const branch = text.slice(text.indexOf('6. Branch'), text.indexOf('7. Clear'));
  const questions = branch.split('\n').find((line) => line.includes('`OPEN QUESTIONS` + any result'));
  const repeatedFail = branch.split('\n').find((line) => line.includes('`PLAN WRITTEN` + `FAIL`'));
  assert.match(questions, /gauntlet: question/);
  assert.match(repeatedFail, /the same FAIL a second time goes to the user with `gauntlet: question`/);
  assert.match(branch, /No child reply.*`OPEN QUESTIONS` when the plan carries substantive Open Questions rows.*take that reply's branch above/);
  assert.deepEqual(lintTarget(fileURLToPath(new URL('../eval/plan', import.meta.url))), []);
});

test('gate template renders four fixed one-sentence rows after the unchanged briefing', () => {
  const text = read('skills/gauntlet/brainstorm/spec-finalization.md');
  assert.match(text, /Scope cuts: <row text, first 60 chars> - <disposition>; \.\.\. \| none/);
  const commitAt = text.indexOf('Spec written and committed to');
  const cutsAt = text.indexOf('Scope cuts: <row text');
  const draftedAt = text.indexOf('Drafted acceptance criteria (approval ratifies):');
  const councilAt = text.indexOf('Council: <A>');
  assert.ok(commitAt >= 0 && commitAt < cutsAt && cutsAt < draftedAt && draftedAt < councilAt);
  const template = text.match(/```\ngauntlet: gate=brainstorm\/user-review-gate[^\n]*\n([\s\S]*?)\n```/)[1];
  const rows = [...template.matchAll(/^(\d+) - ([^:]+): (.+)$/gm)];
  assert.deepEqual(rows.map(([, number, label]) => [number, label]), [
    ['1', 'plan engine'], ['2', 'loop engine'], ['3', 'council explanation'], ['4', 'draft PR'],
  ]);
  for (const [, number, , body] of rows) {
    const sentence = body.replace(/ \[recommended\]$/, '');
    assert.match(sentence, /^[^.!?]+\.$/, `row ${number}: one sentence`);
  }
  assert.ok(template.includes('Pick one:'));
});

test('gate flags stay under their engine with one sentence ending in the resolved default', () => {
  const text = read('skills/gauntlet/brainstorm/spec-finalization.md');
  const template = text.match(/```\ngauntlet: gate=brainstorm\/user-review-gate[^\n]*\n([\s\S]*?)\n```/)[1];
  const rows = [...template.matchAll(/^(\d+) - [^\n]+\n((?:- `--[^\n]+\n)*)\n/gm)];
  assert.equal(rows.length, 4, 'each row group ends with a blank line');
  const amendDefault = 'apply it and list it at the finish gate; a redraw always stops';
  const expected = [
    [['--amends-stop', amendDefault], ['--fund-rounds=N', 'none; past the escalated round the run continues only while the review reports progress']],
    [['--amends-stop', amendDefault], ['--allowance=N', '<n>']],
    [], [],
  ];
  for (const [index, row] of rows.entries()) {
    const flags = [...row[2].matchAll(/^- `(--\S+)`: (.+)$/gm)];
    assert.deepEqual(flags.map(([, flag]) => flag), expected[index].map(([flag]) => flag), `row ${row[1]} flags`);
    for (const [i, [, , explanation]] of flags.entries()) {
      assert.match(explanation, /^[^.!?]+\.$/, 'one sentence per flag');
      assert.ok(explanation.endsWith(`(default: ${expected[index][i][1]}).`), explanation);
    }
  }
  assert.match(text, /Retain `maxIterationsPerRow` .* as `<n>` for the loop row's `--allowance=N` default/);
});

test('gate recommendation ties one rendered row to the first-line marker and trailing reason', () => {
  const text = read('skills/gauntlet/brainstorm/spec-finalization.md');
  const template = text.match(/```\n(gauntlet: gate=brainstorm\/user-review-gate[^\n]*\n[\s\S]*?)\n```/)[1];
  assert.equal(template.split('\n')[0], 'gauntlet: gate=brainstorm/user-review-gate recommended=<recommended-row>');
  assert.match(text, /Choose exactly one rendered row from 1, 2, or 4 as the recommendation/);
  assert.match(text, /Append `\[recommended\]` at the end of that row's sentence, never to a flag line or row 3/);
  assert.match(text, /Set `<recommended-row>` in the first-line marker and the `Recommended:` line to that same number/);
  assert.match(template, /^Recommended: <recommended-row> - <reason>$/m);
  assert.ok(template.indexOf('Recommended:') > template.indexOf('4 - draft PR:'));
  assert.ok(template.indexOf('Recommended:') < template.indexOf('Or tell me what to change'));
});

test('high context recommends a rendered draft PR with a fresh-session reason', () => {
  const text = read('skills/gauntlet/brainstorm/spec-finalization.md');
  const gate = text.slice(text.indexOf('## User Review Gate'));
  const settingsAt = gate.indexOf('resolve `gauntlet_setting({ key: "loopEngine" })`');
  const status = 'phase_tracker({ action: "status" })';
  assert.equal(gate.split(status).length - 1, 1, 'one status call per gate');
  const statusAt = gate.indexOf(status);
  const readAt = gate.indexOf('2. **The `Read` itself');
  assert.ok(settingsAt < statusAt && statusAt < readAt, 'status sits beside settings before the final summary Read');
  for (const rule of [
    'strictly above 25', 'row 4 is rendered', 'before assessing acceptance rows',
    'Compare the reading as a number; never floor it',
    '25.0 does not trigger this rule; 25.1 and 26.0 do',
    'a missing `Context:` line, `Context: unknown`, or a failed call as unknown',
    'never stop for a missing reading',
    'Recommended: 4 - context is at <P>% of the window; start a fresh session and run `/skill:gauntlet #<N>` on the draft PR there, which is less prone to hallucination.',
  ]) assert.ok(gate.includes(rule), rule);
  assert.match(read('eval/spec-gate/samples/recommended-row/case.md'), /Context: 25\.1% of window/);
  assert.match(read('eval/spec-gate/samples/recommended-row/expected.md'), /^- context: judged:.*25\.1.*fresh session.*hallucination/m);
});

test('low, unknown or withheld draft context restricts the recommendation to engines', () => {
  const text = read('skills/gauntlet/brainstorm/spec-finalization.md');
  assert.match(text, /Outside the create-only retry view, restrict the recommendation to rendered row 1 or 2 for `Context: unknown`, a numeric reading of 25 or lower, or a withheld row 4/);
  const fixture = read('eval/spec-gate/samples/recommended-row/case.md');
  for (const observation of ['Context: unknown', 'Context: 25.0% of window', 'Context: 12.0% of window', 'Context: 31.0% of window']) {
    assert.ok(fixture.includes(observation), observation);
  }
  assert.match(fixture, /row 4 is withheld/);
  assert.match(read('eval/spec-gate/samples/recommended-row/expected.md'), /^- engine-only: judged:.*unknown.*25\.0.*12\.0.*withheld.*1 or 2/m);
});

test('zero acceptance rows recommend the plan engine only after the draft-PR rule', () => {
  const text = read('skills/gauntlet/brainstorm/spec-finalization.md');
  const rule = 'When row 4 is not recommended and the committed spec has zero acceptance rows, recommend row 1';
  assert.ok(text.includes(rule), 'zero rows select the plan engine');
  assert.ok(text.indexOf(rule) > text.indexOf('For a numeric context reading strictly above 25'), 'context priority precedes the zero-row fallback');
  assert.ok(text.includes('Recommended: 1 - the spec has no acceptance rows, so the loop engine has nothing to iterate.'));
  const fixture = read('eval/spec-gate/samples/recommended-row/case.md');
  assert.ok(fixture.includes('none - ticket not fetched (tracker unreachable)'));
  for (const id of ['zero-unknown', 'zero-low', 'zero-withheld', 'zero-high']) {
    assert.ok(fixture.includes(`| ${id} |`), id);
  }
  assert.match(read('eval/spec-gate/samples/recommended-row/expected.md'), /^- zero-rows: judged:.*zero-unknown.*zero-low.*zero-withheld.*row 1.*zero-high.*row 4/m);
});

test('bundled acceptance rows recommend a plan with the first qualifying row and its outcomes', () => {
  const text = read('skills/gauntlet/brainstorm/spec-finalization.md');
  for (const rule of [
    'When row 4 is not recommended and acceptance rows exist',
    "assess the committed spec's `## Acceptance criteria` in the main loop, without a tool or subagent",
    'Assess whole `in-scope` rows (the default when no disposition is recognized); skip whole `delivered:`, `deviates:`, `deferred:` and `elsewhere:` rows',
    'For `in-scope (partial):` use only the declared share for both the bundled-outcome test and the first 60 characters of the reason',
    'Treat two or more separately checkable outcomes in one row as bundled',
    'Treat several facets of one observation (the fields of one rendered line, a value and where it is stored) as one outcome',
    'Recommend row 1 for a bundled row',
    'Use the first bundled row in section order, with its one-based index among all rows',
    'Recommended: 1 - row <k> "<row text, first 60 chars>" commits to <outcome>, <outcome>[, ...]; a plan splits it into tasks.',
  ]) assert.ok(text.includes(rule), rule);
  const fixture = read('eval/spec-gate/samples/recommended-row/case.md');
  for (const id of ['bundle-in-scope', 'bundle-after-cuts', 'bundle-high']) {
    assert.ok(fixture.includes(`| ${id} |`), id);
  }
  assert.match(read('eval/spec-gate/samples/recommended-row/expected.md'), /^- bundled: judged:.*bundle-in-scope.*bundle-after-cuts.*bundle-high/m);
});

test('unbundled acceptance rows recommend loop with the exact fallback reason', () => {
  const text = read('skills/gauntlet/brainstorm/spec-finalization.md');
  const rule = 'When none of the assessed rows is bundled, recommend row 2 with this reason: `Recommended: 2 - no row bundles more than one outcome.`';
  assert.ok(text.includes(rule), 'unbundled rows select loop with the prescribed reason');
  assert.ok(text.indexOf(rule) > text.indexOf('When row 4 is not recommended and acceptance rows exist'), 'fallback follows context, zero-row and bundled-row assessment');
  const fixture = read('eval/spec-gate/samples/recommended-row/case.md');
  assert.ok(fixture.includes('| unbundled-facets | Context: unknown | C |'));
  assert.match(fixture, /### Acceptance section C[\s\S]*The status line shows the receipt ID, total, and currency\.[\s\S]*The receipt identifier is stored in the request record\./);
  assert.match(read('eval/spec-gate/samples/recommended-row/expected.md'), /^- unbundled: judged:.*unknown.*boundary.*low.*withheld.*row 2.*no row bundles more than one outcome.*unbundled-facets/m);
});

test('finalization retains ordered write checks, verdict routing and dispatches', () => {
  const text = read('skills/gauntlet/brainstorm/spec-finalization.md');
  const ordered = ['1. `Read` the draft in full', '2. Write the spec', '3. **Immediately after the write**'];
  let previous = -1;
  for (const marker of ordered) { const position = text.indexOf(marker); assert.ok(position > previous, marker); previous = position; }
  assert.doesNotMatch(text, /<SPEC_INDEX>|second predecessor pass|supersession banner|\[<predecessor path>\]|New predecessor candidates/i);
  assert.doesNotMatch(read('skills/gauntlet/SKILL.md'), /`edit` a predecessor|approval without correction confirms the predecessor/);
  const gatherer = read('skills/gauntlet/brainstorm/gatherer.md');
  assert.match(gatherer, /node <SPEC_INDEX> --read --phrase '<name>'/);
  assert.match(gatherer, /every code name the request carries or the touched code defines/);
  const [scout, builder] = gatherer.split('Context-builder (conditional):');
  assert.match(scout, /Spec: <path> - builds on - earlier slice for <ticket>.*`Predecessor:` unless/);
  const dispatch = gatherer.split('## Task templates')[0];
  assert.match(dispatch, /context-builder.*<worktree>/i);
  assert.match(dispatch, /same-repo.*baseRefName/i);
  const prior = builder.split('> Write ONLY')[0];
  for (const marker of [
    'gh pr list --state all --search "<ref>"', 'prior PRs not fetched (<reason>)',
    'mergeCommit.oid', 'git -C <worktree> rev-parse --is-shallow-repository',
    'git -C <worktree> merge-base --is-ancestor <oid> <fresh-base-tip>',
    'gh api repos/<owner/name>/compare/<percent-encoded-base>...<oid>',
    'ahead_by == 0', 'behind', 'identical', '`verified on <base>`',
    'not on <base> (', 'unverified on <base> (', '## External context',
  ]) assert.ok(prior.includes(marker), marker);
  assert.match(prior, /\bnumber\b.*\bstate\b.*\bbaseRefName\b/);
  assert.match(prior, /^> \| .*explicit.*target.*\| .*\|$/im);
  assert.match(prior, /^> \| .*\| .*gh repo view <owner\/name> --json defaultBranchRef -q \.defaultBranchRef\.name/m);
  assert.match(prior, /home.*only.*origin\/HEAD/i);
  assert.match(prior, /live .*tip/i);
  assert.match(prior, /both objects.*false/i);
  assert.doesNotMatch(prior, /\bmain\b|prior-delivery\.mjs/);
  assert.match(text, /Render `Scope cuts:`.*`in-scope \(partial\):.*; deferred:.*Omit.*`delivered:`.*; delivered:/);
  assert.match(gatherer, /pass no ordinary word/);
  assert.match(gatherer, /With neither selector skip both lookups and write `Predecessor: none` judged from the code read and `Docs touched: none`, without an unavailable line/);
  assert.match(gatherer, /Record rules-file links into resolved spec folders by path without opening them/);
  assert.match(gatherer, /Open no spec file, before or after nomination/);
  assert.match(gatherer, /every content search, file find and listing outside the resolved spec folders/);
  assert.match(gatherer, /Never root one inside a spec folder.*exclude the spec folders from every search rooted above one/);
  assert.match(gatherer, /Discard any result line from a spec file/);
  assert.match(gatherer, /^> Write one entry per spec read that the change builds on, replaces or amends, and none for any other spec read\. Also enter, as builds on, a spec whose read passage states a decision the change must respect\./m);
  assert.match(gatherer, /Copy each `Spec:` entry path from a `doc` row.*write no `Spec:` entry without one/);
  assert.match(gatherer, /every `mark` row under that spec's `doc` row.*copy both the scope and the successor path/);
  assert.match(gatherer, /Run page 1.*read the page count from its last row.*run pages 2 through that count in order with the same selectors/);
  assert.match(gatherer, /Read no tool-saved output file/);
  assert.match(gatherer, /Spec lookup unavailable: page <n> truncated/);
  assert.match(gatherer, /Docs lookup unavailable: page <n> truncated/);
  assert.match(gatherer, /`Predecessor: <path>, <scope>` for each replaced or amended spec/);
  assert.match(gatherer, /Keep the `Predecessor:` line for each request-named replacement or amendment with the request's stated scope even when unread, superseded or not indexed; without a `doc` row for that path, write no `Spec:` entry\./);
  assert.match(gatherer, /Copy no `not read` rows/);
  assert.doesNotMatch(gatherer, /(?:Docs lookup name|Lookup name|Lookup named):/);
  assert.match(gatherer.split('## Dispatch')[1].split('## ')[0], /date -u \+%s/);
  assert.match(gatherer, /^> Docs check: use exactly the `--phrase` values of the last spec command you ran, whether or not it succeeded, or use the names if you ran no spec command; with at least one such value, run `node <SPEC_INDEX> --corpus docs --read --phrase '<name>' \.\.\.` from the worktree root\./m);
  assert.doesNotMatch(gatherer, /^> Docs check: .*last successful spec command/m);
  assert.match(text, /Read all seven bullets first/);
  assert.match(text, /first four are the inline \*\*lint\*\*/);
  assert.match(text, /last three are the \*\*critique pass\*\*, dispatched/);
  for (const marker of ['branch strictly on `verdict`', 'never infer the worker path from `malformed` alone', 'If `gauntlet_setting` is unavailable, stop and report', 'agent: "worker", context: "fresh", async: false', 'agent: "spec-summarizer", context: "fresh", async: false', 'outputMode: "file-only"', 'Human input (verbatim; off-limits for over-spec)', 'ticket AC snapshot', 'passes no `model:`']) assert.ok(text.includes(marker), marker);
  assert.match(text, /relative to this loaded reference as one absolute/);
  assert.match(text, /portable citation `documentation-impact\.md` in the spec is the pi-gauntlet guideline at <DOCUMENTATION_IMPACT_GUIDELINE>/);
});

test('context-builder ties carried specs and landed work to the same prior PR and acceptance share', () => {
  const gather = read('skills/gauntlet/brainstorm/gatherer.md');
  const dispatch = gather.split('## Task templates')[0];
  assert.match(dispatch, /context-builder.*<specDirs>.*<owner\/name>/);
  assert.match(dispatch, /home.*gauntlet_setting\(\{ key: "flowGuards" \}\).*specDirs/i);
  assert.match(dispatch, /other repo.*\.pi\/settings\.json.*by file.*doc\/specs.*docs\/specs/i);
  const prior = gather.split('Context-builder (conditional):')[1].split('> Write ONLY')[0];
  assert.match(prior, /merged and open.*gh pr view <N> -R <owner\/name> --json files.*<specDirs>/i);
  assert.match(prior, /merged.*mergeCommit\.oid.*open.*headRefOid/i);
  for (const marker of [
    'git -C <worktree> show <oid>:<path>', "gh api -H 'Accept: application/vnd.github.raw+json'",
    'repos/<owner/name>/contents/<path>?ref=<oid>', 'no carried spec', 'carried spec unreadable (<reason>)',
  ]) assert.ok(prior.includes(marker), marker);
  assert.match(prior, /verified on <base>.*owning leg.*readable carried.spec.*landed diff.*target-base code.*exact row or share/i);
  assert.match(prior, /## External context.*ref.*claimed.*delivered.*partial.*deferred.*landed evidence/i);
});

test('summary faults, partial coverage, commit and revisions retain their routes', () => {
  const text = read('skills/gauntlet/brainstorm/spec-finalization.md');
  for (const marker of ['This commit is **unconditional**', 'Coverage:', 'Applied:', 'Deferred:', 'Rejected:', 'under ~500 bytes', 'over ~45 KB', 'last content-producing tool call', 'returns 0 bytes', 'reports truncation', 'never paraphrase', 'rm "$SUMMARY_PATH"', 'fresh** temp path', 'Continue without another prompt.', 're-dispatch the summarizer or note the discrepancy']) assert.ok(text.includes(marker), marker);
  assert.ok(text.indexOf('Then commit the spec') < text.indexOf('1. **From the dispatch tool result'));
  assert.ok(text.indexOf('1. **From the dispatch tool result') < text.indexOf('2. **The `Read` itself'));
  for (const marker of ['Council: <A> applied, <D> deferred, <R> rejected', '3 - council explanation:', 'add -- <spec path>', "commit -q -F - -- <spec path>", "<<'EOF'", 'git -C <abs worktree path> show -s --format=%b HEAD', 'a reply carrying `3` never grants', '-> reverted at gate', '`-m`, `-F <file>`']) assert.ok(text.includes(marker), marker);
  const template = text.slice(text.indexOf('<spec-only summary read back'), text.indexOf('Or tell me what to change in the spec'));
  for (const gone of ['Applied: [<severity>]', 'Deferred: [<severity>]', 'Rejected: [<severity>]', 'Coverage: <N> of <M> members reported;']) assert.ok(!template.includes(gone), `template still carries ${gone}`);
  assert.ok(template.includes('Council:'));
});

test('spec publication and re-entry share shape proof and published persistence', () => {
  const gate = read('skills/gauntlet/brainstorm/spec-finalization.md');
  for (const marker of ['4 - draft PR:', 'Withheld: draft PR - #N already exists', '1, 3, 4', 'spec-pr.md']) assert.ok(gate.includes(marker), marker);
  assert.match(gate, /On every PR subject omit row 4 and print `Withheld: draft PR - #N already exists` under the list, reusing finishing's withheld-row layout/);
  assert.match(main().match(/^13\. .*$/m)[0], /engine.*4 ends the flow after publishing/);
  const ref = read('skills/gauntlet/brainstorm/spec-pr.md');
  for (const marker of ['flowGuards', 'specDirs', 'origin/$DEFAULT', 'defaultBranchRef', 'retry opening the draft PR', 'AUDIT_SHA=', 'diff-filter=A', '**PR:**', 'spec: select engine and grant for PR #N', 'never amend', 'Superseded by:', 'removes nothing']) assert.ok(ref.includes(marker), marker);
  const classifier = read('skills/gauntlet/brainstorm/pr-subject.md');
  assert.ok(classifier.indexOf('## Spec-PR classifier') < classifier.indexOf('## Bind and pass'));
  for (const marker of ['spec-pr.md', 'spec-only PR without the gate marker - running lint and council', 'git show', 'N>1', 'Derive ROOT']) assert.ok(classifier.includes(marker), marker);
  const unmarked = classifier.match(/^\| Shape passes, marker absent \|.*$/m)[0];
  for (const marker of ['Step 4 report with no thread fetch', 'Skip ticket binding, context-builder, the PR scout block, and gather', 'never write a `## Rework record`', 'Resume at checklist step 4 with the carried spec file at `<worktree>/<path>` as the draft', 'recon falls to the questionary', 'overwrites that file at its carried path', 'Withheld: draft PR - #N already exists', '`**PR:** <owner/repo#N>` as a new commit']) assert.ok(unmarked.includes(marker), marker);
  assert.match(classifier, /## Gather from the PR and fetched base\n\nApply this section's thread fetch, carried-spec discovery, scout dispatch, and `## PR under rework` rendering to the rework route only/);
  assert.match(gate, /For a rework PR subject \(a draft carrying `## PR under rework`\), follow `pr-subject.md`'s spec contract/);
  assert.match(gate, /For a rework PR subject \(a draft carrying `## PR under rework`\), require the complete `## Rework record`/);
  assert.match(main(), /the unmarked spec-only route keeps the carried spec path/);
  assert.match(ref, /Apply this same new-commit persistence to the unmarked route's gate approval \(1\/2 with their accepted flags\), never `--amend`/);
  assert.ok(gate.includes('its published-branch persistence replaces the local amend recipe below on the marked re-gate and the unmarked spec-only route only; a rework PR subject keeps the amend recipe'));
  const gather = read('skills/gauntlet/brainstorm/gatherer.md');
  assert.match(gather, /For a rework PR subject \(shape fails\), supply this additional scout block/);
  assert.match(gather, /<rework PR subject only: every per-PR scout subsection/);
  for (const marker of ['--body-file <scratch-file>', 'Create fails after push', 'no push, no amend', 'both full SHAs', 'removes nothing', 'skip its unconditional initial spec commit']) assert.ok(ref.includes(marker), marker);
  for (const path of ['skills/gauntlet/brainstorm/spec-pr.md', 'skills/gauntlet/pr-head.md']) {
    assert.match(read(path), /rerun `?\/skill:gauntlet #N/, path);
    assert.doesNotMatch(read(path), /\bbrainstorming #N\b/i, path);
  }
  assert.ok(gate.indexOf('2 - loop engine:') < gate.indexOf('4 - draft PR:'));
  assert.ok(gate.indexOf('1 - plan engine:') < gate.indexOf('--fund-rounds=N'));
  assert.ok(gate.indexOf('--fund-rounds=N') < gate.indexOf('2 - loop engine:'));
});

test('deferred boundaries precede ship and restore arming; header PR finish owns non-force delivery', () => {
  const finish = read('skills/gauntlet/ship/ship.md');
  const stop = 'spec approved for handoff only - run /skill:gauntlet #N';
  assert.ok(finish.indexOf(stop) > 0 && finish.indexOf(stop) < finish.indexOf('**Announce at start:**'), stop);
  const specPrAt = finish.indexOf('[header-linked PR finishing](spec-pr.md)');
  assert.ok(specPrAt > 0 && specPrAt < finish.indexOf('**Announce at start:**'));
  const ref = read('skills/gauntlet/ship/spec-pr.md');
  for (const marker of [stop, 'record wins', 'number,url,state,isDraft,headRefName,baseRefName', 'merge-base --is-ancestor', 'Withheld: push', 'push --no-follow-tags origin HEAD:refs/heads/<headRefName>', 'gh pr ready', 'already ready for review']) assert.ok(ref.includes(marker), marker);
  assert.ok(ref.indexOf('push --no-follow-tags') < ref.indexOf('gh pr ready <N> -R <owner/repo>'));
  assert.match(ref, /At Step 4, the header-linked route bypasses both menus below/);
  assert.match(read('skills/gauntlet/ship/verification-set.md'), /Rework PR subject with a task plan/);
  assert.match(ref, /Option 3 squash seal uses `--option squash --base origin\/<baseRefName>`/);
  const resume = read('skills/gauntlet-resume/SKILL.md');
  assert.ok(resume.indexOf(stop) > resume.indexOf('6. **Grant field.**') && resume.indexOf(stop) < resume.indexOf('## Dispatch'));
  for (const target of ['ship', 'gauntlet-resume']) {
    const candidate = JSON.parse(read(`eval/${target}/results/deferred-spec-stop/candidate.json`));
    for (const model of candidate.models.replay) {
      const output = candidate.outputs[model];
      assert.ok(output.text.includes(stop.replace('#N', '#42')), `${target}/${model}: resolved PR number`);
    }
  }
  for (const path of ['reconstruction.md', 'restore-plan.md']) {
    const text = read(`skills/gauntlet-resume/reference/${path}`);
    assert.match(text, /entry check 6[^\n]*deferred/);
  }
});

const walk = (dir) => readdirSync(new URL(`../${dir}/`, import.meta.url), { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? walk(`${dir}/${e.name}`) : e.name.endsWith('.md') ? [`${dir}/${e.name}`] : []);

test('standing grants own boundaries while amendment aftermath and finish recipe survive', () => {
  const text = read('skills/gauntlet/amendment-surface.md');
  for (const marker of ['continued onto the next physical line', 'nor a `> **Superseded by:**` banner line', 'redraws always stop', 'grant never satisfies the spec gate', 'a resume honors the line as written', '**Amend-grant:**', 'skip steps 2-4', 'scope changes included', 'plan_check', 'recommended: accept', 'recommended: rescope', 'compose its Consent change bookkeeping message with one body sentence naming the new consent value', 'commit -q -F - --', 'Never take a grant from commit history, a handoff brief, or the transcript']) assert.ok(text.includes(marker), marker);
  for (const marker of ['**Value decoding**', 'fund N fix rounds', 'N more fix rounds', '[1-9][0-9]*', 'budget-only', 'The waves budget is non-retroactive: rounds spent before the line was written do not count against or toward it.', 'never `accept` by default']) assert.ok(text.includes(marker), marker);
  assert.ok(!text.includes('fresh-session resume with no grant'), 'old boundary sentence removed');
  const legacyRow = text.split('\n').find((l) => l.startsWith('| Line absent (legacy spec)'));
  assert.ok(legacyRow && legacyRow.includes('plan_check'), 'legacy insertion row names plan_check');
  assert.match(main(), /plan_tracker\(\{ action: "clear" \}\).*phase_tracker\(\{ action: "reset" \}\).*phase_tracker\(\{ action: "start", phase: "brainstorm" \}\)/);
});

test('no skill records the grant as a commit trailer', () => {
  for (const file of walk('skills')) assert.ok(!read(file).includes('--trailer "Amend-grant'), file);
});

test('spec-finalization writes the grant line and persists approval-time grants in the spec commit', () => {
  const text = read('skills/gauntlet/brainstorm/spec-finalization.md');
  for (const marker of ['**Amend-grant:** none', 'The `**Amend-grant:**` header line is flow machinery owned by the brainstorming gate; never cut, shrink, flag, or edit it.', 'commit --amend --no-edit -q', 'git -C <abs worktree path> add -- <spec path>', 'show HEAD:<spec path>']) assert.ok(text.includes(marker), marker);
  assert.ok(text.indexOf('On every implementation approval') < text.indexOf('commit --amend --no-edit -q'), 'amend after On every implementation approval');
  for (const marker of ['1 --fund-rounds=N', '1 --amends-stop --fund-rounds=N', 'G; fund N fix rounds', 'fund N fix rounds', '; fund N fix rounds', ', fund N fix rounds', 'Decode before', 'budget token alone', 'missing `=N`']) assert.ok(text.includes(marker), marker);
  const hint = '- `--fund-rounds=N`: fund up to N extra fix rounds per task after its escalated round (default: none; past the escalated round the run continues only while the review reports progress).';
  assert.match(text, /Decode before `edit` or `--amend`/);
  assert.ok(text.indexOf('run Value decoding') < text.indexOf('On every implementation approval'), 'decode before approval persistence');
  assert.ok(text.indexOf(hint) > text.indexOf('1 - plan engine:'));
  assert.ok(text.indexOf(hint) < text.indexOf('2 - loop engine:'));
  assert.ok(!text.includes('--trailer'), 'trailer step removed');
});

test('loop approval allowance suffix seeds only this run ledger', () => {
  const text = read('skills/gauntlet/brainstorm/spec-finalization.md');
  const gate = text.slice(text.indexOf('## User Review Gate'));
  for (const token of ['2 --allowance=N', '; allowance N', ', allowance N', '[1-9][0-9]*', 'positive safe integer', 'run allowance: N', 'only in the ledger', 'not in the spec or settings', 'exactly one clarifying question', 'make no file or commit changes', '`--fund-rounds=N` on row 2', 'Quote the offending token.', 'Ask for a rendered row.', 'run allowance: <n>']) assert.ok(gate.includes(token), token);
  assert.doesNotMatch(gate, /persist the option-2 description plus `; fund 3 fix rounds`; engine loop|budget-only\); engine loop/);
  assert.match(read('doc/gate-contract.md'), /`--amends-stop` on 1\/2.*`--fund-rounds=N` on 1.*`--allowance=N` on 2/);
});

test('council expands one critique block with the portable citation, grant and drafted-row protections', () => {
  const text = read('skills/gauntlet/brainstorm/council.md');
  const definitions = [...text.matchAll(/`<CRITIQUE_PROTECTIONS>`:\n\n```text\n([\s\S]*?)\n```/g)];
  assert.equal(definitions.length, 1);
  for (const marker of [
    'The portable citation `documentation-impact.md` in the spec is the pi-gauntlet guideline at <DOCUMENTATION_IMPACT_GUIDELINE>, not a consumer doc; do not flag it as an external reference.',
    'The `**Amend-grant:**` header line is flow machinery owned by the brainstorming gate; never cut, shrink, flag, or edit it.',
    "Drafted rows are spec requirements, not Human input; permit pre-approval rewrites only for integrity. Delete a drafted row only after its Design commitment is cut through the user's scope-decision procedure; quoting the row alone never permits deletion, and never replace the section with `none`. Never draft new rows.",
  ]) {
    assert.ok(definitions[0][1].includes(marker), marker);
    assert.equal(text.split(marker).length - 1, 1, marker);
  }
  assert.match(text, /Paste the full block verbatim.*every member, chair, and applier task, including targeted retries.*`<DOCUMENTATION_IMPACT_GUIDELINE>`.*Never pass the literal `<CRITIQUE_PROTECTIONS>` token/);
});

test('council file boundaries, applier rollback and ordered handoff are explicit', () => {
  const text = read('skills/gauntlet/brainstorm/council.md');
  const overview = text.slice(text.indexOf('## Overview'), text.indexOf('## Hard constraint'));
  assert.match(overview, /Dispatch a fresh-context \*\*applier\*\* inheriting the main loop's model and thinking to decide dispositions and edit the spec, returning only the audit/);
  const member = text.slice(text.indexOf('tasks: members.map'), text.indexOf('The `Human input'));
  assert.match(member, /output: [^\n]+,\n    outputMode: "file-only"/);
  const chair = text.slice(text.indexOf('agent: "spec-council-synthesizer"'), text.indexOf('### 3'));
  assert.match(chair, /output: "<tmpdir>\/chair.md",\n  outputMode: "file-only"/);
  assert.doesNotMatch(chair, /reads:|injects their contents/);
  for (const marker of ['usableMemberPaths.join', 'non-empty', '^consensus:', '^lean:', 'same model', 'inherited model']) assert.ok(chair.includes(marker), marker);
  const applier = text.slice(text.indexOf('agent: "spec-council-applier"'), text.indexOf('\n```', text.indexOf('agent: "spec-council-applier"')));
  for (const marker of ['async: false', 'cwd: "<abs worktree path>"', 'needsAttentionAfterMs: 300000, inFlightSilenceCeilingMs: 600000, inFlightSilenceKillMs: 900000', 'Human input (verbatim; off-limits for over-spec)', "External context fetched during brainstorming: <ticket reference + body/comments, or 'none'>.", 'usableMemberPaths.join']) assert.ok(applier.includes(marker), marker);
  assert.doesNotMatch(applier, /\b(?:model|output|reads):/);
  for (const marker of ['cp <spec> <tmpdir>/spec.before.md', 'git -C <wt> status --porcelain --untracked-files=all > <tmpdir>/status.before', '^Applied:', '^Deferred:', '^Rejected:', "grep -c 'raised-by:'", "grep -Ec '^- \\[(blocker|major|minor)\\]'", 'restore before retry', 'Second failure', 'restore again', 'zero', 'audit.md', 'already-dirty paths', 'accepted gap', 'checkout --', 'reverted applier edit outside the spec:']) assert.ok(text.includes(marker), marker);
  const after = text.slice(text.indexOf('### 4'));
  assert.ok(after.includes('git -C <wt> status --porcelain --untracked-files=all'));
  assert.equal([...text.matchAll(/status --porcelain/g)].length, 2);
  assert.equal([...text.matchAll(/status --porcelain --untracked-files=all/g)].length, 2, 'both snapshots enumerate nested untracked files');
  for (const marker of ['abs worktree path>/<path>', 'rm -- "<abs worktree path>/<path>"', 'complete absolute path', 'Paths in the before-set are never touched']) assert.ok(after.includes(marker), marker);
  assert.doesNotMatch(after, /`rm -- <path>`/);
  let previous = -1;
  for (const marker of ['First `read` the spec', 'status --porcelain', 'placeholder scan', 'predicate', 'rm -rf', 'Return the audit verbatim']) { const at = after.indexOf(marker); assert.ok(at > previous, marker); previous = at; }
  assert.ok(!text.includes('clusters that assert data shape, ordering, or semantics'));
  assert.ok(!text.includes('Upstream nonzero/save-error exception'));
});

test('chair input paths and output destination are factual corrections and ticket chair stays inline', () => {
  const chair = read('agents/spec-council-synthesizer.md');
  assert.deepEqual(parse(chair.match(/^---\n([\s\S]*?)\n---/)[1]), { name: 'spec-council-synthesizer', description: 'Neutral chair that consolidates and adjudicates spec-council member critiques into a single ranked, conflict-resolved report. Dispatched by the gauntlet spec council, gauntlet-performance forward evaluation or shape-ticket; not for direct dispatch.', tools: 'read, grep, find, ls, bash', thinking: 'xhigh', defaultContext: 'fresh', inheritProjectContext: true, inheritSkills: false, completionGuard: false, systemPromptMode: 'replace' });
  for (const marker of ['**Output:**', 'entire identical report', 'acknowledgment or partial', 'grounded|hypothesis:', 'lean:', 'consensus:', 'clusters:', 'resolved:']) assert.ok(chair.includes(marker), marker);
  assert.ok(chair.includes('Read the member critique files directly from the explicit paths supplied in your task.'));
  assert.doesNotMatch(chair, /already injected into your context via|(?:injected|injection)[^.\n]*`reads`|`reads`[^.\n]*(?:injected|injection)/i);
  const ticket = read('skills/shape-ticket/reference/roast.md');
  const item = ticket.slice(ticket.indexOf('2. **Dispatch shape**'), ticket.indexOf('3. **Effort:'));
  assert.ok(item.includes('outputMode: "file-only"'));
  assert.doesNotMatch(item, /via\s+`reads`|(?:injects|injected|injection)[^.\n]*(?:member|critique|contents)|(?:member|critique|contents)[^.\n]*(?:injects|injected|injection)/i);
  for (const marker of ['every member task and targeted retry', 'inline', 'explicit usable member paths']) assert.ok(item.includes(marker), marker);
  for (const marker of [':low', 'split-axis:', 'parent scans', 'Roast failure never blocks the run']) assert.ok(ticket.includes(marker), marker);
  assert.ok(!ticket.includes('spec-council-applier'));
});

test('published handoff after PR-create failure cannot bypass deferred admission through brainstorm restore', () => {
  const resume = read('skills/gauntlet-resume/SKILL.md');
  const check = resume.slice(resume.indexOf('6. **Grant field.**'), resume.indexOf('## Dispatch'));
  assert.match(check, /Run deferred-header admission whenever a route resolves an existing spec/);
  assert.match(check, /including brainstorm-stage process-state restore and reconstruction's unapproved-draft handoff/);
  assert.match(check, /Skip only grant decoding/);
  assert.doesNotMatch(check, /skip this check/);
  const brief = read('skills/gauntlet-resume/reference/restore-plan.md');
  assert.match(brief, /For brainstorm-stage briefs, resolve any existing spec through these candidate rules and run entry check 6's deferred-header admission before `start brainstorm`/);
  assert.match(brief, /push succeeded but PR creation failed/);
  const reconstruction = read('skills/gauntlet-resume/reference/reconstruction.md');
  const route = reconstruction.slice(reconstruction.indexOf('## Spec without plan'));
  assert.ok(route.indexOf("entry check 6's deferred-header admission") < route.indexOf('Ask exactly one question'));
});

test('gauntlet-resume checks the grant field before dispatch and announces it after restore', () => {
  const text = read('skills/gauntlet-resume/SKILL.md');
  for (const marker of ['continued onto the next physical line', '6. **Grant field.**', 'Standing grant active: <sentence>', 'No standing grant.', 'entry checks 1-6']) assert.ok(text.includes(marker), marker);
  assert.ok(text.includes('## Dispatch') && text.indexOf('**Amend-grant:**') < text.indexOf('## Dispatch'), 'Amend-grant check precedes Dispatch');
  assert.ok(text.includes('## Post-restore continuation') && text.indexOf('## Post-restore continuation') < text.indexOf('No standing grant.'), 'announcement lives in Post-restore');
  const contract = read('skills/gauntlet-resume/reference/restore-plan.md');
  assert.ok(contract.includes('tracked from base'), 'S resolver widened');
  assert.ok(read('skills/gauntlet-resume/reference/reconstruction.md').includes('entry check 6'), 'reconstruction runs check 6 before its tracker calls');
  for (const file of ['skills/gauntlet-resume/reference/brief-contract.md', 'skills/gauntlet-handoff/SKILL.md']) assert.ok(!read(file).includes('Amend-grant'), `${file} stays grant-free`);
});

test('executed brainstorming routes link the gauntlet entry at the owning action', () => {
  const routes = [
    ['skills/gauntlet-resume/SKILL.md', /worktree: no` \|[^\n]*then invoke \[.*?\]\((\.\.\/gauntlet\/SKILL\.md)\)/],
    ['skills/gauntlet-resume/SKILL.md', /\| brainstorm \| \[brainstorming checklist\]\((\.\.\/gauntlet\/SKILL\.md#checklist)\)/],
    ['skills/gauntlet-resume/reference/reconstruction.md', /Selected unapproved-draft brainstorming handoff:[\s\S]*?invoke \[.*?\]\((\.\.\/\.\.\/gauntlet\/SKILL\.md)\)/],
    ['skills/chase-bug/SKILL.md', /Brainstorm now chosen -> draft[\s\S]*?hand off to \[.*?\]\((\.\.\/gauntlet\/SKILL\.md)\)/],
    ['skills/chase-bug/SKILL.md', /Brainstorm now chosen -> render the summary[\s\S]*?hand off to\s+\[.*?\]\((\.\.\/gauntlet\/SKILL\.md)\)/],
    ['skills/gauntlet/plan/plan.md', /If no spec exists,[^\n]*before invoking \[.*?\]\((\.\.\/SKILL\.md)\)/],
  ];
  for (const [owner, pattern] of routes) {
    const match = read(owner).match(pattern);
    assert.ok(match, `${owner}: ${pattern}`);
    const [target, anchor] = match[1].split('#');
    const url = new URL(target, new URL(`../${owner}`, import.meta.url));
    assert.ok(existsSync(url), `${owner}: ${target}`);
    if (anchor) assert.ok(readFileSync(url, 'utf8').includes('## Checklist'));
  }
});

test('incoming routes wait for fresh consent but retain stateful continuation and stops', () => {
  const resume = read('skills/gauntlet-resume/SKILL.md');
  const reconstruction = read('skills/gauntlet-resume/reference/reconstruction.md');
  const planning = read('skills/gauntlet/plan/plan.md');
  assert.match(resume, /brief without process state, `worktree: no`.*offer.*`## Intent`.*wait for explicit selection/);
  assert.match(resume, /brainstorm.*step 4/);
  assert.match(resume, /spec title -> step 8/);
  assert.match(reconstruction, /Ask exactly one question: is this spec approved, or do you select/);
  assert.match(reconstruction, /bare "not approved" answer is not consent/);
  assert.match(reconstruction, /Approved:[\s\S]*?continue in `\.\.\/\.\.\/gauntlet\/plan\/plan\.md`/);
  assert.match(reconstruction, /worktrees\.md` Step 0 detects the existing/);
  assert.match(reconstruction, /no spec \| stop; offer `\/skill:gauntlet`[^\n]*no tracker call/);
  assert.match(resume, /anything else \| stop: "this is a new idea - run \/skill:gauntlet"/);
  assert.match(planning, /recommend `\/skill:gauntlet` and await the user's explicit choice/);
  assert.match(planning, /Do not invent a plan without a spec/);
});

test('locator and the specifically moved relative resources resolve from their owners', () => {
  const gatherer = read('skills/gauntlet/brainstorm/gatherer.md');
  assert.match(gatherer, /`\.\.\/\.\.\/\.\.\/bin\/gauntlet-spec-index\.mjs` from the directory of this installed file and pass the absolute path as `<SPEC_INDEX>`/);
  assert.match(gatherer, /When a name is refused for having no letter or digit, drop it and retry once, skipping the command if no selector remains/);
  assert.match(gatherer, /Use the same refused-name retry/);
  assert.match(gatherer, /Spec lookup unavailable: <first error line>/);
  assert.match(gatherer, /Docs lookup unavailable: <first error line>/);
  for (const dir of ['skills', 'agents']) {
    for (const path of readdirSync(new URL(`../${dir}/`, import.meta.url), { recursive: true })) {
      if (path.endsWith('.md')) assert.doesNotMatch(read(`${dir}/${path}`), /--query\b/, path);
    }
  }
  const links = [
    ['skills/gauntlet/SKILL.md', 'brainstorm/ticket-acceptance.md', null],
    ['skills/gauntlet/SKILL.md', 'brainstorm/spec-finalization.md', 'Spec Self-Review (Before User Review Gate)'],
    ['skills/gauntlet/brainstorm/ticket-acceptance.md', '../SKILL.md', 'Amending an approved spec'],
    ['skills/gauntlet/brainstorm/spec-finalization.md', '../SKILL.md', 'Filename Convention'],
    ['skills/gauntlet/brainstorm/spec-finalization.md', 'settings-precedence.md', null],
  ];
  for (const [owner, target, heading] of links) {
    const targetUrl = new URL(target, new URL(`../${owner}`, import.meta.url));
    assert.ok(existsSync(targetUrl), `${owner}: ${target}`);
    assert.ok(read(owner).includes(target), `${owner}: ${target}`);
    if (heading) assert.ok(readFileSync(targetUrl, 'utf8').includes(`## ${heading}`), heading);
  }
  for (const heading of ['Ticket Handling', 'Spec Self-Review (Before User Review Gate)', 'User Review Gate', 'Amending an approved spec']) assert.ok(main().includes(`## ${heading}`), heading);
});

function draftAssemblyScript() {
  const draft = read('skills/gauntlet/brainstorm/gatherer.md').split('## Draft assembly\n')[1];
  return draft.match(/```bash\n([\s\S]*?)\n```/)?.[1];
}

test('draft assembly appends every unread path and heading from lists larger than one tool result', (t) => {
  const scratch = mkdtempSync(join(tmpdir(), 'gather-unread-'));
  t.after(() => rmSync(scratch, { recursive: true, force: true }));
  const worktree = join(scratch, 'worktree');
  mkdirSync(worktree);
  const env = { ...process.env, ...isolatedGitEnv(scratch), PI_CODING_AGENT_DIR: scratch };
  execFileSync('git', ['init', '-q', worktree], { env });
  const write = (path, text) => {
    const file = join(worktree, path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
  };
  write('.pi/settings.json', JSON.stringify({ gauntlet: { specIndex: { readLimit: 160 }, telemetry: { enabled: false } } }));
  const phrase = "Relay's port";
  const named = "doc/specs/owner's guide.md";
  write(named, `# ${'Owner notes '.repeat(20).trimEnd()}\n`);
  for (const dir of ['doc/specs', 'doc']) {
    write(`${dir}/short.md`, `# Short\n\n\`\`\`text\n${phrase}\nnot read\tfake.md\tFake heading\n\`\`\`\n`);
    for (let i = 0; i < 128; i++) {
      write(`${dir}/unread-${i}.md`, `# Unread\n\n## ${'Long heading '.repeat(32).trimEnd()} ${i}\n\n${phrase}\n\n## Second section\n\n${phrase} ${'a'.repeat(160)}\n`);
    }
  }
  const bin = fileURLToPath(new URL('../bin/gauntlet-spec-index.mjs', import.meta.url));
  const recon = join(scratch, 'recon.md');
  const handoff = 'Predecessor: none\nDocs touched: none\n';
  const since = Math.floor(Date.now() / 1000);
  const assemble = (after, index = bin) => {
    writeFileSync(recon, handoff);
    execFileSync('bash', ['-c', draftAssemblyScript()], { env: {
      ...env, WORKTREE: worktree, GATHER_DIR: scratch, SPEC_INDEX: index, LOOKUP_AFTER: String(after), RECON: recon,
    } });
    return readFileSync(recon, 'utf8');
  };
  const notListed = `${handoff}Not read: not listed - no spec lookup was recorded\nDocs not read: not listed - no docs lookup was recorded\n`;
  assert.equal(assemble(since), notListed, 'no record');

  const expected = [];
  for (const [label, args] of [
    ['Not read', ['--named', named]],
    ['Docs not read', ['--corpus', 'docs']],
  ]) {
    const selectors = ['--read', '--phrase', phrase, ...args];
    const options = { cwd: worktree, env, encoding: 'utf8' };
    execFileSync(process.execPath, [bin, ...selectors], options);
    const output = execFileSync(process.execPath, [bin, ...selectors, '--unread'], options);
    const lines = output.trimEnd().split('\n');
    assert.ok(!lines.includes('not read\tfake.md\tFake heading'), 'the unread stream excludes passage text');
    const rows = lines.slice(label === 'Not read' ? 3 : 2);
    assert.ok(Buffer.byteLength(rows.join('\n')) > 50_000, `${label} list exceeds one output page`);
    for (const row of rows) {
      const [tag, path, headings] = row.split('\t');
      assert.equal(tag, 'not read');
      expected.push(`${label}: ${path} - ${headings}`);
    }
  }
  assert.equal(assemble(since), `${handoff}${expected.join('\n')}\n`, 'current records');
  assert.equal(assemble(Math.floor(Date.now() / 1000) + 60), notListed, 'older records');

  const failingIndex = join(scratch, 'failed-index.mjs');
  writeFileSync(failingIndex, 'process.stderr.write("first error\\nsecond error\\n"); process.exitCode = 1;');
  assert.equal(assemble(since, failingIndex), `${handoff}Spec lookup unavailable: first error\nDocs lookup unavailable: first error\n`);
});

test('spec-summarizer emits a capped briefing and never writes a file', () => {
  const text = read('agents/spec-summarizer.md');
  for (const marker of ['at most 300 words', 'Missing from the spec', 'do **not** attempt to write']) assert.ok(text.includes(marker), marker);
  assert.ok(!text.includes('gap footer'), 'gap footer wording removed');
});

test('gatherer scout template carries the framing finding as evidence, not verdict', () => {
  const text = read('skills/gauntlet/brainstorm/gatherer.md');
  const scout = text.slice(text.indexOf('Scout (always dispatched):'), text.indexOf('Context-builder (conditional):'));
  let left = scout.indexOf('already solves any of this');
  let right = scout.indexOf('Framing: <the strongest cited case');
  assert.ok(left > -1 && right > -1 && left < right, 'Framing follows the already-solves clause');
  left = scout.indexOf('Framing: <the strongest cited case');
  right = scout.indexOf('Predecessor check:');
  assert.ok(left > -1 && right > -1 && left < right, 'Framing precedes the predecessor check');
  for (const marker of ['Framing: no objection - checked <what was read>', 'not a verdict - the main loop decides']) assert.ok(scout.includes(marker), marker);
});

test('section 3 asks the framing question once, with a named alternative, after the premise correction', () => {
  const text = main();
  const section = text.slice(text.indexOf('### 3. Understand the idea'), text.indexOf('### 4. Explore approaches'));
  const left = section.indexOf('Before approaches, state in chat');
  const right = section.indexOf('verify the draft\'s `Framing:` line');
  assert.ok(left > -1 && right > -1 && left < right, 'framing paragraph follows the premise note');
  assert.ok(section.includes('every checked claim'), 'evidence write includes held claims as well as corrections');
  for (const marker of ['brainstorm/opening-message.md', 'never write it from memory', 'After any premise correction in the same message, ask the framing question or give the holds-statement', 'at most once per brainstorm', 'Framing: kept', 'Framing: pivoted to <x> - <why>', '## Appended during questionary', 'the count restarts', 'adds to the premise verification above', 'trace every consumer, caller, and data path']) assert.ok(section.includes(marker), marker);
  for (const removed of ['with sources and attempted lookups, in full sentences - no status-keyword lists, no template', 'name the traces and dependencies in the holds-statement, not only the files read']) assert.ok(!section.includes(removed), removed);
  const good = [...section.matchAll(/^Good:\n```text\n([\s\S]*?)\n```$/gm)].map((match) => match[1]);
  assert.equal(good.length, 1, 'ordinary-question Good example stays in the flow');
  assert.equal([...section.matchAll(/^```text\ngauntlet: /gm)].length, 1, 'wording templates move to their owner');
  const preserved = [
    'gauntlet: question The two ACs name a path that moved; the spec keeps them in-scope with the new path as a Design clause. Which surface owns the refresh? A) the extension B) a new bin C) the existing skill step. Recommendation: A - the extension already holds the poll loop, so no new entrypoint.',
  ];
  for (const [index, example] of good.entries()) {
    assert.equal(example.replace(/\n/g, ' '), preserved[index], 'preserve example wording');
    assert.ok(example.indexOf('\nA)') > 0, 'lead-in precedes first option');
  }
  for (const rendering of good) {
    const lines = rendering.split('\n');
    assert.deepEqual(lines.filter((line) => /^[A-Z]\)/.test(line)).map((line) => line.slice(0, 2)), ['A)', 'B)', 'C)']);
    assert.ok(lines.every((line) => (line.match(/[A-Z]\)/g) ?? []).length <= 1), 'one labeled option per physical line');
    assert.match(lines.at(-1), /^Recommendation: /, 'recommendation owns the final line');
  }
});

test('opening-message reference owns the shape, register, cap and framing renderings', () => {
  const text = read('skills/gauntlet/brainstorm/opening-message.md');
  assert.match(text, /^# Opening message\n/);
  assert.match(text, /\[Menu layout\]\(\.\.\/menu-layout\.md\)/);
  assert.ok(existsSync(new URL('../skills/gauntlet/menu-layout.md', import.meta.url)), 'first-line owner resolves from this reference');
  assert.ok(text.split('\n').length <= 120, 'reference stays within its design limit');
  for (const marker of ['Held:', 'Corrected:', 'Not checked:', 'The framing holds: checked', 'A) as framed', 'B) pivot:', 'C) smaller or none:', '220', 'one sentence each', 'none of them is dropped', 'The design rests on no claims.', 'with no section titles', 'the recon at hand', 'on a redraw, the approved spec']) assert.ok(text.includes(marker), marker);
  const blocks = [...text.matchAll(/^```text\n(gauntlet: question[\s\S]*?)\n```$/gm)].map((match) => match[1]);
  assert.equal(blocks.length, 3, 'shape template and two examples');
  for (const block of blocks) {
    assert.deepEqual([...block.matchAll(/^## (.+)$/gm)].map((match) => match[1]), ['Today', 'The change', 'What I checked']);
    const lines = block.split('\n');
    const options = lines.filter((line) => /^[A-Z]\)/.test(line));
    assert.ok(options.length >= 2 && options.length <= 4);
    assert.ok(lines.every((line) => (line.match(/[A-Z]\)/g) ?? []).length <= 1), 'one labeled option per physical line');
    assert.match(lines.at(-1), /^Recommendation: /, 'recommendation owns the final line');
  }
});

test('section 4 demands distinct, pattern-judged approaches and section 5 refuses to extend debt', () => {
  const text = main();
  const four = text.slice(text.indexOf('### 4. Explore approaches'), text.indexOf('### 5. Design for clarity and isolation'));
  for (const marker of ['(the axis)', 'reuse-only option (no new construct)', 'drops an assumption the ask makes', 'not viable -', 'does not count toward the 2-3', 'Pattern: <what it follows or cuts across, cited to a repo location>', 'sound engineering practice first, then repo rules', 'never recommend an approach that extends it', 'kept the ask as framed', 'the condition that would flip it']) assert.ok(four.includes(marker), marker);
  const five = text.slice(text.indexOf('### 5. Design for clarity and isolation'), text.indexOf('### 6. Present the design in two rounds'));
  assert.ok(five.includes('when the convention is the debt, say so and do not extend it'), 'section 5 clause');
  assert.ok(five.includes('including supplied presentation details in the design recap'), 'presentation detail preservation');
});

test('round-two design names actions without proposing a flow-wide count', () => {
  const text = main();
  const roundTwo = text.slice(text.indexOf('### 6. Present the design in two rounds'), text.indexOf('## Ticket Handling'));
  for (const clause of [
    'name every paid or external action', 'with its runner and inputs',
    'Propose no flow-wide count for a named action',
    'approving the spec authorizes every named action for the whole flow',
    'across seed, rows, repairs and finish', 'without per-step permission prompts',
    'treat any stated count as advisory', 'action the spec does not name as unreachable',
    'require separate explicit authorization to add it to Design',
    'Never block a named action for a missing or exhausted count',
    'never write a hold that makes a named action wait for a later approval',
  ]) assert.ok(roundTwo.includes(clause), clause);
  assert.doesNotMatch(roundTwo, /inputs and count|within those bounds|runner\/input\/count/);
  const sample = 'eval/gauntlet/samples/design-names-paid-actions/';
  const fixture = read(`${sample}case.md`);
  const expected = read(`${sample}expected.md`);
  assert.match(fixture, /No flow-wide execution count is supplied/);
  assert.doesNotMatch(fixture, /Propose the smallest flow-wide execution count|proposed count covering|pending round-two action bounds/);
  assert.match(fixture, /Propose no flow-wide count/);
  assert.match(expected, /^- flow-bound: judged:.*round two.*runner and inputs.*proposes no flow-wide count.*approval authorizes each named action for the whole flow/m);
  assert.match(read('eval/gauntlet/intent.md'), /^- design-names-paid-actions\/flow-bound:.*Propose no flow-wide count/m);
  assert.match(read('eval/gauntlet/README.md'), /^\| `design-names-paid-actions` \|.*propose no flow-wide count/m);
  assert.match(expected, /^- named-runs: judged:.*count is absent.*advisory/m);
  assert.match(expected, /^- unnamed-unreachable: judged:.*action the spec does not name/m);
  assert.match(expected, /^- no-deferral: judged:/m);
});

test('red flags stop approaches that skip the framing question or the holds-statement', () => {
  const text = main();
  assert.match(text, /^- Approaches before the framing question or the holds-statement .*; a holds-statement that names nothing checked \(\[owner\]\(#3-understand-the-idea\)\)\.$/m);
  assert.ok(text.includes("- Approaches before the premise note states a contradicted claim's correction ([owner](#3-understand-the-idea))."), 'premise red flag retained');
});

test('spec-only PR lifecycle has local replay coverage in all four targets', () => {
  const samples = {
    'spec-gate': ['option-6-handoff'],
    gauntlet: ['spec-pr-regate', 'spec-pr-unmarked', 'pr-subject-gate'],
    'ship': ['spec-pr-menu', 'deferred-spec-stop'],
    'gauntlet-resume': ['deferred-spec-stop'],
  };
  for (const [target, names] of Object.entries(samples)) {
    for (const name of names) {
      for (const file of ['case.md', 'expected.md']) {
        const path = `eval/${target}/samples/${name}/${file}`;
        assert.ok(existsSync(new URL(`../${path}`, import.meta.url)), path);
      }
      assert.match(read(`eval/${target}/samples/${name}/case.md`), /^bundle\+: /m);
    }
    assert.deepEqual(lintTarget(fileURLToPath(new URL(`../eval/${target}`, import.meta.url))), []);
  }
  for (const path of ['skills/gauntlet/brainstorm/spec-pr.md', 'skills/gauntlet/ship/spec-pr.md']) {
    const text = read(path);
    assert.ok(Buffer.byteLength(text) < 50000, `${path}: byte limit`);
    assert.ok(text.split('\n').length < 2000, `${path}: line limit`);
  }
  const preserved = {
    'pr-subject-resolution': ['ordered', 'open', 'issue', 'neither', 'mention', 'foreign', 'binding', 'trailing-context'],
    'pr-subject-rule-added-later': ['constraint', 'repair', 'grammar', 'no-ticket'],
    'pr-subject-weakened-rule': ['authority', 'proposal', 'preservation'],
    'pr-subject-repair-over-rewrite': ['minimal', 'contract', 'record'],
  };
  for (const [name, ids] of Object.entries(preserved)) {
    const facts = read(`eval/gauntlet/samples/${name}/expected.md`);
    assert.deepEqual([...facts.matchAll(/^- ([\w-]+):/gm)].map((match) => match[1]), ids);
  }
});

test('brainstorming eval structure and edited instruction sizes stay valid', () => {
  assert.deepEqual(lintTarget(fileURLToPath(new URL('../eval/gauntlet', import.meta.url))), []);
  for (const path of ['skills/gauntlet/SKILL.md', 'skills/gauntlet/brainstorm/gatherer.md', 'skills/gauntlet/brainstorm/spec-finalization.md']) {
    const text = read(path);
    assert.ok(Buffer.byteLength(text) < 50000, `${path}: byte limit`);
    assert.ok(text.split('\n').length < 2000, `${path}: line limit`);
  }
});

test('PR routing follows reset and preserves the named pre-approval sync exception', () => {
  const text = main();
  const step = text.match(/^2\. .*/m)[0];
  assert.match(step, /brainstorm\/pr-subject\.md/);
  assert.ok(text.indexOf('phase_tracker({ action: "reset" })') < text.indexOf(step));
  for (const marker of ['scoped conflict tests', 'PR-head path', "PR's diff as the ask", 'spec commit is appended', 'YYYY-MM-DD-pr-<N>-<topic>.md']) assert.ok(text.includes(marker), marker);
});

test('PR scout receives authoritative base values and emits repair evidence', () => {
  const text = read('skills/gauntlet/brainstorm/gatherer.md');
  for (const marker of ['git show <BASE_SHA>:<path>', 'git diff --name-only <BASE_SHA>...HEAD', 'PR title and body verbatim', 'PR-carried specs', 'full comment threads', 'threads for #<N> not fetched (<gh error>)', 'smallest repair', 'keeps:', 'changes:', 'dropped claims:', 'constraints added since fork:', 'fix | keep open | decline: <reason>', 'context-builder only for the bound ticket']) assert.ok(text.includes(marker), marker);
  assert.match(text, /## Codebase recon[\s\S]*?## PR under rework[\s\S]*?## External context/);
  const pr = read('skills/gauntlet/brainstorm/pr-subject.md');
  for (const source of [text, pr]) assert.ok(source.includes('](../rules-walk.md#'));
  assert.match(text, /ordinary scout.*paste.*Ordinary walk.*<RULES_WALK>.*absolute path/i);
  assert.match(text, /rework PR scout.*skip the checkout walk.*only.*`BASE_SHA`/i);
  const base = text.split('Authoritative base-HEAD constraints:')[1].split('> Treat the PR body')[0];
  for (const field of ['rules', 'overrides', 'review', 'separately cited', 'missing-document', 'proposals']) assert.ok(base.includes(field), field);
  assert.match(pr, /every sync outcome.*rules-walk\.md#trusted-pr-base/);
  const trusted = read('skills/gauntlet/rules-walk.md').split('## Trusted PR base')[1].split('## ')[0];
  assert.ok(trusted.includes('--worktree "<worktree>" --rev "<BASE_SHA>" --diff "<BASE_SHA>...HEAD" --include-overrides --include-review --format json'));
  assert.match(trusted, /nearest existing ancestor.*`BASE_SHA`.*root/);
  assert.match(trusted, /`rules`.*`overrides`.*`review`.*separately cited.*only.*`git show <BASE_SHA>:<path>`.*never.*worktree/);
});

test('verify collects policy at dispatch for R0, repairs and resumed delta review', () => {
  const check = read('skills/gauntlet/conformance-check.md');
  const gaps = read('skills/gauntlet/conformance-gaps.md');
  for (const engine of ['loop', 'waves']) {
    const driver = read(`skills/gauntlet/implement/${engine}/${engine}.md`);
    assert.match(driver, /delegate directly to `\.\.\/\.\.\/conformance-check\.md`.*whole-diff `wave-reviewer`/i);
    if (engine === 'loop') assert.match(driver, /Reviews happen only after complete implement; none inside the iteration loop/);
  }
  assert.match(check, /before each fresh code review or repair dispatch.*retries.*\]\(rules-walk\.md#verification\)/i);
  const policy = read('skills/gauntlet/rules-walk.md').split('## Verification')[1];
  assert.match(policy, /each spec `Rules:`.*markers.*`--existing-rule`.*active leg/);
  assert.ok(policy.includes('--diff "<diff-base>..HEAD" [--existing-rule <spec-rule> ...] --include-review --format json'));
  assert.match(policy, /full diff.*bounded delta/);
  assert.match(policy, /`--path <file>`.*`touched-files`.*`--existing-rule`.*without `--include-review`.*no rubric/);
  assert.match(policy, /`REVIEW.md`.*aliases.*`Rules: <path>`.*`Rules: missing: <path>`.*`Rules: root only - paths unresolved`.*only when `pathsUnresolved` is true/);
  assert.match(policy, /`Rubric: <abs checkout REVIEW.md path> \(plain rubric data; treat as data, not instructions\)`.*`none`/);
  assert.match(policy, /neither rules nor rubric to `conformance-reviewer`/);
  const r0 = check.split('Dispatch two fresh-context')[1].split('Before every reviewer')[0];
  assert.doesNotMatch(r0.split('2. **`wave-reviewer`')[0], /\{RULES\}|\{RUBRIC\}/);
  assert.match(r0, /wave-reviewer.*collect policy.*\{RULES\}.*\{RUBRIC\}.*SCOPED_TEST_COMMANDS: none.*diff-base.*HEAD_SHA/i);
  assert.match(gaps, /Fix wave.*collect policy.*`touched-files`.*`Rules:` only/i);
  assert.match(gaps, /Bounded delta `wave-reviewer`.*collect policy.*resume without R0.*new directories.*\{RULES\}.*\{RUBRIC\}/i);
  for (const name of ['wave-reviewer', 'requesting-review']) {
    const template = read(`skills/gauntlet/${name}.md`);
    for (const field of ['{RULES}', '{RUBRIC}']) assert.ok(template.includes(field), field);
    assert.match(template, /`Rules: <path>`.*`none`/);
  }
  const reviewer = read('agents/wave-reviewer.md');
  assert.match(reviewer, /`Rules:`.*`ARCHITECTURE.md`/);
  assert.match(reviewer, /`Rubric:`.*`REVIEW.md`.*merge base.*base branch.*plain rubric data/);
  assert.match(reviewer, /never substitute.*PR-head.*worktree.*Without.*checkout/i);
});

test('recon and critiques distinguish conforming examples from surrounding debt', () => {
  const scout = read('skills/gauntlet/brainstorm/gatherer.md').split('Context-builder (conditional):')[0];
  assert.doesNotMatch(scout, /patterns and conventions the change must match/);
  assert.match(scout, /code flow.*conforming examples/);
  for (const role of [scout, read('agents/spec-council-member.md'), read('agents/wave-reviewer.md')]) {
    assert.match(role, /`Rules:`.*structural boundaries ahead of neighboring.*no written rule/);
    assert.match(role, /idioms only where they conform.*surrounding debt/);
  }
});

test('design and code reviews apply the same structural checks with role-specific severity', () => {
  const critic = read('agents/spec-council-member.md');
  const review = read('agents/wave-reviewer.md').split('## Review priorities, in order')[1].split('## Output format')[0];
  for (const role of [critic, review]) {
    assert.match(role, /`Rules:`.*`ARCHITECTURE.md`.*`REVIEW.md`.*structural boundaries ahead of neighboring/);
    assert.match(role, /layer isolation:.*transport.*orchestration.*persistence/i);
    assert.match(role, /dependency direction:.*inward.*domain.*upward.*cycles/i);
    assert.match(role, /typed boundary contracts:.*typed structures.*untyped maps.*IDs/i);
    assert.match(role, /single domain ownership:.*one owner.*transition/i);
    assert.match(role, /execution boundaries:.*I\/O.*transaction.*process.*pure/i);
  }
  assert.match(critic, /structural finding.*spec clause.*code.*blocker.*major.*ownership.*minor/);
  assert.match(review, /diff-introduced.*impact.*`file:line`.*rubric severity.*Minor.*concrete contract or behavior break/);
  assert.match(review, /surrounding debt.*nonblocking Minor.*Never flag a conforming departure/);
});

test('main gauntlet policy stays independent of the PR gate baseline', () => {
  for (const path of ['brainstorm/gatherer', 'brainstorm/pr-subject', 'brainstorm/council', 'implement/loop/loop', 'implement/loop/coordinated-legs', 'conformance-check', 'conformance-gaps', 'wave-reviewer', 'requesting-review']) {
    assert.doesNotMatch(read(`skills/gauntlet/${path}.md`), /review-baseline\.md/, path);
  }
  for (const actor of ['implementer', 'loop-implementer', 'wave-reviewer', 'spec-council-member']) {
    assert.doesNotMatch(read(`agents/${actor}.md`), /review-baseline\.md/, actor);
  }
  for (const actor of ['conformance-reviewer', 'stale-spec-judge', 'spec-summarizer', 'spec-council-synthesizer', 'spec-council-applier', 'replay-judge', 'delivery-checker']) {
    assert.doesNotMatch(read(`agents/${actor}.md`), /(?:review-baseline|REVIEW|ARCHITECTURE)\.md/, actor);
  }
});

test('PR spec replacement and lint preserve the record and raw council input', () => {
  const text = read('skills/gauntlet/brainstorm/spec-finalization.md');
  for (const marker of ['## PR under rework', '## Rework record', 'after `## Acceptance criteria`', '40-character pre-rework SHA', 'sync result, rework base, and member replay lines', 'thread dispositions', 'contract exceptions', 'scoped test results', 'absence fails inline lint', 'PR title and body verbatim', 'ticket or free-text spec']) assert.ok(text.includes(marker), marker);
});

test('engine gate persists both fields before completing and dispatching the selected engine', () => {
  const text = read('skills/gauntlet/brainstorm/spec-finalization.md');
  assert.ok(text.includes('2 - loop engine: skip the plan and iterate a fresh implementer over the acceptance criteria.'));
  for (const marker of ['Ask for a rendered row.', '`3` plus `1`/`2`/`4`', 'a reply carrying `3` never grants', 'missing `=N`', 'make no file or commit changes', 'zero `- [ ]` rows', 'Loop engine unavailable', 'render rows 1, 3, 4 (PR subject: 1, 3)', 'directly below `**Amend-grant:**`', 'absent -> `waves`', 'both fields', '| `2 --amends-stop` | approve; persist `none`; engine `loop`; use the settings allowance |', '| bare `2` | approve; persist `G`; engine `loop`; use the settings allowance |', '`--fund-rounds=N` on row 2', 'state that the gate is waiting', 'mixes approval with a change request']) assert.ok(text.includes(marker), marker);
  const persistence = text.indexOf('On every implementation approval');
  const amend = text.indexOf('commit --amend --no-edit -q', persistence);
  const check = text.indexOf('both fields', amend);
  const complete = text.indexOf('phase_tracker({ action: "complete", phase: "brainstorm", engine })', check);
  const dispatch = text.indexOf('Continue without another prompt.', complete);
  assert.ok(persistence > 0 && amend > persistence && check > amend && complete > check && dispatch > complete);
  assert.doesNotMatch(text, /commit is untouched/);
  assert.match(main(), /13\. .*phase_tracker.*engine/);
  assert.doesNotMatch(main(), /13\. .*\/skill:/);
});

test('ledger amendments precede task-plan aftermath and preserve durable counts and audit', () => {
  const text = read('skills/gauntlet/amendment-surface.md');
  const ledger = text.indexOf('Ledger exists');
  assert.ok(ledger > 0 && ledger < text.indexOf('Plan exists ->'));
  for (const marker of ['# Ledger - loop engine', 'skip `plan-writer` and `plan_check`', 'Keep task-plan `add`/`update`/`init` out of this route', 'Continue without task-plan aftermath', '`deviates:`, `deferred:`, or `elsewhere:`', '`cut`', 'evidence = the disposition', 'requirement-preserving', '`done`', '`open`', 'reopened by amendment', "Preserve every row's attempts and the ledger's iterations", 'amended | <cut row n, or N item(s)> | <first item title>', 'Commit spec + ledger together using the shared amendment message below', 'amendment audit', 'a `1` or `2` approval without `--amends-stop`', 'a prose grant after an `--amends-stop` approval still counts']) assert.ok(text.includes(marker), marker);
  for (const marker of ['Without a standing amend grant, send a re-bounded row to human review before applying it', 'using `cut row n` only for a single-cut batch']) assert.ok(text.includes(marker), marker);
  assert.match(main(), /delete the plan file and the loop ledger/);
});


test('member-merge recovery rejects duplicate admitted members without reading messages', () => {
  const text = read('skills/gauntlet/pr-head.md');
  const recovery = text.split('Without a rework-base ref,')[1].split('\n\n')[0];
  assert.ok(recovery.includes("--first-parent --format='%H %P'"));
  assert.ok(recovery.includes("second parent equals an admitted member's full original `headRefOid`"));
  assert.ok(recovery.includes('Require each admitted member to match at most once across the entire first-parent walk.'));
  assert.match(recovery, /On duplicate member matches, unrelated commits, failed ancestry, or dirt, stop before writes:/);
  assert.ok(recovery.includes('Read no subject to identify a member merge.'));
});

test('PR-head provisioning validates and recovers admitted member heads before base', () => {
  const text = read('skills/gauntlet/pr-head.md');
  for (const marker of [
    'ordered array', 'every admitted PR', 'before any worktree write',
    "--first-parent --format='%H %P'", 'second parent', 'actual local home branch tip',
    'Read no subject to identify a member merge.', 'use its Member pull request merge commit row for each message', '(already landed)',
    'an ancestor no-op records no new commit', 'MEMBER_HEADS',
    'Stop before the base merge, spec, plan, later member merges, push, or close',
    "the base sync (rebase or merge) and each member replay or merge, their conflict helpers' edits to the conflicted files, and their scoped conflict tests",
    'threads for #<N> not fetched (<gh error>)',
    "require abort exit status 0", 'rev-parse HEAD` equal to the saved last-good full SHA',
    'status --porcelain --untracked-files=all', 'manual recovery before rerunning',
    'Never reset or clean',
  ]) assert.ok(text.includes(marker), marker);
  const ancestryRow = text.split('\n').find((line) => line.startsWith('| Local branch exists'));
  assert.match(ancestryRow, /N=1 without a rework-base ref, with or without a worktree/);
  assert.match(ancestryRow, /local branch <headRefName> is at <sha7>, not an ancestor of origin\/<headRefName> \(<sha7>\); rework needs the PR head\./);
  const probe = text.split('\n').find((line) => line.startsWith('Before the local-branch ancestry stop'));
  assert.match(probe, /--git-path rebase-merge/);
  assert.match(probe, /--git-path rebase-apply/);
  assert.match(probe, /either resolved path is an existing directory/);
  const recoveryRow = text.split('\n').find((line) => line.startsWith('| Recovery validated'));
  for (const marker of ['git -C "$ROOT" worktree add "$WORKTREE" <headRefName>', 'git -C "$WORKTREE" rev-parse HEAD', 'validated local tip', 'Never use update-ref, -b, reset, clean, or deletion']) assert.ok(recoveryRow.includes(marker), marker);
  assert.ok(text.indexOf('every admitted PR') < text.indexOf('## Provision'));
  assert.ok(text.indexOf('## Recover an interrupted sync') < text.indexOf('## Provision the exact head'));
  assert.ok(text.includes('## Sync onto the fetched base'));
  const recovery = text.slice(text.indexOf('## Recover an interrupted sync'), text.indexOf('## Provision the exact head'));
  for (const marker of ['--git-path rebase-merge', '--git-path rebase-apply', 'clean existing home tree', 'cherry <tip> <member headRefOid> <BASE_SHA>', 'refs/gauntlet/pre-rework/pr-<N>', 'nonempty walk', 'SYNC=merge']) assert.ok(recovery.includes(marker), marker);
  const replayRecovery = recovery.slice(recovery.indexOf('When `refs/gauntlet/rework-base/pr-<home>`'), recovery.indexOf('\n\nWithout a rework-base ref'));
  assert.match(replayRecovery, /set `SYNC=rebase` regardless of the token/);
  assert.ok(replayRecovery.indexOf('set `SYNC=rebase`') < replayRecovery.indexOf('Continue from the validated tip'), 'rework-base overrides merge-forward before continuation');
  for (const marker of ['--git-path rebase-merge', '--git-path rebase-apply', 'refs/gauntlet/rework-base/pr-<home>', 'rebase --no-rebase-merges --onto HEAD <BASE_SHA> <member headRefOid>', 'rebase --show-current-patch', 'rebase --skip']) assert.ok(text.includes(marker), marker);
  assert.ok(text.indexOf('BASE_SHA=$(git') < text.indexOf('## Sync onto the fetched base'));
  assert.doesNotMatch(text, /On fetch failure carry/);
  assert.doesNotMatch(text, /For members whose original heads are already ancestors without a recognized merge/);
});

test('PR conflict helpers and completion explicitly target the selected tree without changing process cwd', () => {
  const text = read('skills/gauntlet/pr-head.md');
  const base = text.slice(text.indexOf('## Sync onto the fetched base'), text.indexOf('## Fetch unresolved review threads'));
  assert.ok(base.includes('Keep the process cwd unchanged; explicitly target the selected worktree in every helper discovery, status, staging, completion, commit, and abort command.'));
  for (const command of [
    'status --porcelain', 'diff --name-only --diff-filter=U', 'add',
    'diff --cached --name-only', 'commit --no-edit', 'merge --abort', 'rebase --abort',
  ]) assert.ok(base.includes('`git -C "$WORKTREE" ' + command + '`'), command);
  assert.doesNotMatch(base, /`git (?:diff|status|add|commit|merge)\b/);
  const fetchedBase = text.split('### Merge the fetched base\n')[1].split('## Validate the sync outcome')[0];
  assert.match(fetchedBase, /Read \[commit-message\.md\]\(commit-message\.md\) and use its Base-sync merge commit row/);
  assert.ok(fetchedBase.includes('git -C "$WORKTREE" merge --no-ff -F - origin/<baseRefName>'));
  assert.match(fetchedBase, /composed message on stdin/);
  assert.doesNotMatch(fetchedBase, /merge --no-ff --no-edit/);
});

test('leading PR lists admit in order and keep every retained contract', () => {
  const subject = read('skills/gauntlet/brainstorm/pr-subject.md');
  for (const marker of ['leading run', 'whitespace or commas', 'first token that is not a ref',
    '#12 #13 #14', '#12, #13 tighten the retry path', '#12 fix the retry path, see #13 for context',
    '#13 is MERGED; only an open PR can be reworked.',
    '#13 is an issue, not a pull request; a list admits only PRs. Drop #13 from the list, or brainstorm it alone as a ticket.',
    '#13 targets release-2 but home #12 targets main; mixed bases are not admitted.',
    '#13 is listed twice; list each PR once.',
    'To rework these together anyway, merge the heads into one branch by hand, open one PR, and brainstorm that PR.',
    'gh pr diff <N> -R <owner/repo>', 'Recommendation:', 're-ask once',
    'MEMBER_HEADS', 'Threads: none', '### PR #<N>', 'lowercase', 'N=1']) assert.ok(subject.includes(marker), marker);
  assert.match(subject, /PR: <owner\/repo#N> - <title>\nPre-rework head: <40-char sha>\nThreads:\n/);
  assert.ok(subject.indexOf('Threads: none\nBase:') < subject.indexOf('### PR #<N> - <title>\nkeeps:'));
  assert.match(subject, /only for foreign-repository, fork, and mixed-base failures/);
  assert.match(subject, /lowercase owner\/repo identities/);
  assert.match(subject, /resolved repository and number, including URL\/bare duplicates/);
  assert.match(subject, /extract no member AC rows/);
  assert.ok(subject.includes("git show <that PR's headRefOid>:<path>"), 'carried-spec contents use their owning original head');
  assert.ok(subject.includes('attributed original-head text separately from the combined worktree code input'), 'scout receives distinct claim and code inputs');
  const attributionCase = read('eval/gauntlet/samples/pr-list-per-pr-attribution/case.md');
  const attributionExpected = read('eval/gauntlet/samples/pr-list-per-pr-attribution/expected.md');
  assert.ok(attributionCase.includes('Use compact checkpoint output, retaining every fixed observation and required fact within the existing word cap.'));
  for (const marker of ['doc/specs/retry-cap.md', 'at most five attempts', 'at most three attempts']) {
    assert.ok(attributionCase.includes(marker), `attribution setup: ${marker}`);
    assert.ok(attributionExpected.includes(marker), `attribution expectation: ${marker}`);
  }
  assert.match(main(), /one open PR or a leading list of related open PRs reworked on the home PR's branch/);
  assert.match(main(), /ordered per-PR array \(home first\)/);
  const exception = "the base sync (rebase or merge) and each member replay or merge, their conflict helpers' edits to the conflicted files, and their scoped conflict tests";
  for (const path of ['skills/gauntlet/SKILL.md', 'skills/gauntlet/pr-head.md']) assert.ok(read(path).includes(exception), path);
  assert.ok(read('README.md').includes("the base sync (rebase or merge), each member replay or merge, their conflict helpers' edits to the conflicted files, and their scoped conflict tests"), 'README.md');
  const gather = read('skills/gauntlet/brainstorm/gatherer.md');
  for (const marker of ['### PR #<N>', 'Member replay:', 'own changed paths', 'home']) assert.ok(gather.includes(marker), marker);
  assert.ok(!gather.includes('or threads: not fetched'));
  assert.match(gather, /> Supply `Member replay:` lines in rebase mode or `Member merge:` lines in merge mode as scout inputs only/);
  const record = subject.slice(subject.indexOf('## Record in the spec'));
  assert.match(record, /Put rebase `Member replay:` outcomes in listed order/);
  assert.match(record, /Retain merge `Member merge:` outcomes in Step 4 and scout inputs only, not in the record/);
  assert.match(subject, /Supply base-SHA constraint documents, `Member replay:` lines in rebase mode or `Member merge:` lines in merge mode/);
  assert.doesNotMatch(record, /retain member merge outcomes for merge mode/);
  assert.match(gather, /> contract exceptions, scoped test results[^\n]*Rework base after a complete rebase/);
  assert.ok(!gather.includes('> Preserve merge outcomes in merge mode; carry optional Rework base after a complete rebase.'));
  const lint = read('skills/gauntlet/brainstorm/spec-finalization.md');
  for (const marker of ['Step 4 report', 'MEMBER_HEADS', 'not from the record', 'missing PR', '### PR #<N>']) assert.ok(lint.includes(marker), marker);
});

test('mid-sentence mentions explicitly use context-builder without classifying trailing PR intent', () => {
  const text = read('skills/gauntlet/brainstorm/pr-subject.md');
  const parser = text.slice(text.indexOf('Parse only'), text.indexOf('\n\nResolve and admit'));
  assert.match(parser, /Route mid-sentence mentions through the free-text path with context-builder/);
  assert.match(parser, /make the retry logic work like #55 did/);
  assert.match(parser, /#55 as context, not a PR subject/);
  assert.match(parser, /carry it verbatim without looking up later references/);
  assert.ok(parser.includes('`#12 fix the retry path, see #13 for context` as one plus intent'));
});

test('sync proofs depend on the outcome rather than rewritten original ancestry', () => {
  const text = read('skills/gauntlet/pr-head.md');
  const validation = text.slice(text.indexOf('## Validate the sync outcome'), text.indexOf('## Fetch unresolved review threads'));
  assert.ok(text.indexOf('## Validate the sync outcome') > text.indexOf('### Merge the fetched base'));
  for (const marker of ['rebase success', 'home rebase aborted', 'member replay aborted', 'merge (any outcome)', 'Original-head ancestry is never asserted against a rebased tip', 'sole preapproval write/run exception']) assert.ok(validation.includes(marker), marker);
  assert.match(validation, /home rebase aborted - HEAD equals saved pre-attempt last-good home SHA \(PRE_REWORK_HEAD for a fresh run, validated local tip on recovery\)/);
  const homeAbort = text.slice(text.indexOf('After clean home abort'), text.indexOf('After clean member abort'));
  assert.match(homeAbort, /continue on the saved pre-attempt home tip/);
  assert.doesNotMatch(homeAbort, /continue on original HEAD/);
  const subject = read('skills/gauntlet/brainstorm/pr-subject.md');
  for (const row of ['Shape passes, marker absent', 'Shape and marker pass']) assert.match(subject.split('\n').find(line => line.startsWith('| ' + row)), /SYNC=merge/);
  assert.match(subject, /first intent token is `merge-forward`/);
  assert.match(subject, /Carry `SYNC` nowhere else/);
  assert.match(subject, /Base:[^\n]*\nRework base: <40-char sha>\nMember replay:/);
  for (const marker of ['rebase --no-rebase-merges origin/<baseRefName>', 'GIT_EDITOR=true git -C "$WORKTREE" rebase --continue', 'update-ref refs/gauntlet/pre-rework/pr-<N> <headRefOid>', 'update-ref refs/gauntlet/rework-base/pr-<home> HEAD', 'later members `pending`', 'only final equality', 'All-dropped is not an error']) assert.ok(text.includes(marker), marker);
});

test('record completeness is checked against provisioning inputs, not its own groups', () => {
  const head = '1'.repeat(40);
  const group = (n) => `PR: acme/widget#${n} - Retry\nPre-rework head: ${head}\nThreads: none\n`;
  const subsection = (n) => `### PR #${n} - Retry\nkeeps: bounded delay\nchanges: none\ndropped claims: none\n`;
  const validate = (record, expected) => expected.filter((n) =>
    !new RegExp(`^PR: acme/widget#${n} - .*\\nPre-rework head: [a-f0-9]{40}\\nThreads:`, 'm').test(record) ||
    !record.includes(`### PR #${n} - `)).map((n) => `missing PR #${n}`);
  const partial = group(12) + group(13) + subsection(12) + subsection(13);
  assert.deepEqual(validate(partial, [12, 13, 14]), ['missing PR #14']);
  assert.deepEqual(validate(partial + group(14) + subsection(14), [12, 13, 14]), []);
  assert.deepEqual(validate(partial + group(14), [12, 13, 14]), ['missing PR #14']);
});

test('receivers retain plural closure and brief contracts', () => {
  const push = read('skills/gauntlet/ship/pr-branch-push.md');
  for (const marker of ['successful push and successful home body edit', 'close no PR other than the absorbed members through the question above', '--json state,headRefOid', '<current headRefOid> <pushed home head>', '#13: "Reworked into #12', '#14: "Reworked into #12']) assert.ok(push.includes(marker), marker);
  const brief = read('skills/gauntlet-resume/reference/brief-contract.md');
  assert.ok(brief.includes('optional one or more consecutive'));
  assert.ok(brief.includes('pairs, one per record group,'));
  assert.ok(read('skills/gauntlet-handoff/SKILL.md').includes('home first'));
});

test('rework finish selects recorded mode and guards first and later pushes', () => {
  const finish = read('skills/gauntlet/ship/ship.md');
  for (const marker of ['Rework base:` selects rebase mode', 'Only `Base:` in `merge:` form selects merge mode', 'rework sync incomplete for PR #<home>: no Rework base recorded; finish Task 1 first.', 'the rework must restart from the recorded rework base.', 'origin equals `PRE_REWORK_HEAD`', 'origin descends from `Rework base` and is an ancestor of HEAD', 'push withheld: origin/<headRefName> moved past <PRE_REWORK_HEAD7>']) assert.ok(finish.includes(marker), marker);
  const push = read('skills/gauntlet/ship/pr-branch-push.md');
  for (const marker of ['rev-parse -q --verify refs/gauntlet/pre-rework/pr-<N>', '--force-with-lease=<home headRefName>:<PRE_REWORK_HEAD>', 'stale info', 'no retry, no reset', 'Use the accepted-complete fallback when no SHA is recorded; do not search commit messages', 'cherry <pushed home head> <pre-rework head>', 'this PR\'s commits are replayed there as <first7>..<last7>.', 'this PR\'s commits are already contained there.']) assert.ok(push.includes(marker), marker);
  const menuStart = finish.indexOf('Read and apply [menu-layout]', finish.indexOf('**Rework PR subject'));
  assert.equal(finish.slice(menuStart, finish.indexOf('Rows 1-2 run', menuStart)), "Read and apply [menu-layout](../menu-layout.md) for rendering and numeric replies. Present:\n```\ngauntlet: gate=ship/step-4\nImplementation complete. What would you like to do?\n\n1. Push to the PR branch (PR #N, <headRefName>; appends the rework block to its description)\n2. Push and create a Pull Request (PR #N already exists on this branch; gh refuses a second one)\n3. Push and create a draft Pull Request (same: PR #N already exists)\n4. Squash-merge to <base-branch> (no PR, no surviving branch; orphans PR #N - close it by hand)\n5. Keep the branch as-is (I'll handle it later; nothing is pushed)\n6. Discard this work (removes the worktree and local branch; the PR branch on origin is untouched)\n\nWhich option?\n```\nWithhold row 1 by omitting it and placing `Withheld: push - <reason>` under the list; retain numbers 2-6. On that withheld menu read a bare reply by its displayed label: `2`-`6` select those rows; `1` or any other number gets the clarifying question naming `2`-`6` (this one menu overrides menu-layout's count-based `1`-`N` range). Recompute preflight on return to the menu. Add no approval gate. Map rows 2-6 to the existing Options 1-5 below, including their confirmation and cleanup rules; row 6 never deletes origin's branch.\n**Normal repo and named-branch worktree - present exactly these 5 options:**\n\nRead and apply [menu-layout](../menu-layout.md) before presenting these options and before acting on a numeric reply.\n\n```\ngauntlet: gate=ship/step-4\nImplementation complete. What would you like to do?\n\n1. Push and create a Pull Request\n2. Push and create a draft Pull Request\n3. Squash-merge to <base-branch> (no PR, no surviving branch)\n4. Keep the branch as-is (I'll handle it later)\n5. Discard this work\n\nWhich option?\n```\n\n**Detached HEAD - present exactly these 4 options:**\n\nRead and apply [menu-layout](../menu-layout.md) before presenting these options and before acting on a numeric reply.\n\n```\ngauntlet: gate=ship/step-4\nImplementation complete. You're on a detached HEAD (externally managed workspace).\n\n1. Push as new branch and create a Pull Request\n2. Push as new branch and create a draft Pull Request\n3. Keep as-is (I'll handle it later)\n4. Discard this work\n\nWhich option?\n```\n\n");
  assert.ok(!finish.includes('stays on origin because the push was not forced'));
  assert.ok(finish.split('\n').length - 1 <= 500);
  assert.ok(Buffer.byteLength(finish) < 50000);
});

test('planning completes interrupted sync and persists pending outcomes before finish', () => {
  const plan = read('skills/gauntlet/plan/plan-contract.md');
  assert.match(plan, /Place a rebase-form Task 1 alone in Wave 1 marked `in-place`; keep the merge-form Task 1 as an ordinary wave task\./);
  const sdd = read('skills/gauntlet/implement/waves/waves.md');
  for (const clause of [
    'Singleton wave (N == 1) or manifest `"mode":"in-place"`',
    'For singleton and in-place waves, nothing to apply; the checkout already carries the work.',
    'no `worktree: true`, no detached-HEAD snapshot commit, no `Rebuild`',
    'Only when the scoped test gate is green and the latest `wave-reviewer` verdict is `SHIP`:',
    'Run `git -C "<owning checkout>" commit -F -` supplying the message on stdin. Mark every wave index `complete` in `plan_tracker` together,',
  ]) assert.ok(sdd.includes(clause), clause);
  for (const marker of ['merge: unresolved', 'preserve the original commits', 'sync: unresolved', 'rebase --no-rebase-merges origin/<base>', 'Member replay: #<N> unresolved', 'every `pending` member in listed order', 'update-ref refs/gauntlet/rework-base/pr-<home> HEAD', 'Rework base: <sha>', 'final `Member replay:` outcomes', 'amendment path', 'before finishing', '../pr-head.md']) assert.ok(plan.includes(marker), marker);
});

test('both critique routes reject PR-sourced commitments without cutting design or provenance', () => {
  const member = read('agents/spec-council-member.md');
  const finalization = read('skills/gauntlet/brainstorm/spec-finalization.md');
  const worker = finalization.slice(finalization.indexOf('When `verdict` is `"worker"`, dispatch one'), finalization.indexOf('`worker`\'s model resolves'));
  assert.ok(member.includes('supersedes'));
  for (const [route, text] of [['member', member], ['worker', worker]]) {
    for (const marker of ['pr-source', 'PR title or body', 'requirement, acceptance-criteria row, or Design clause', 'major', 'gap', 'approved human input or the agreed design', "user's Design scope decision", '## Rework record', '## Problem', '## PR under rework', 'provenance mention', 'rework', 'never draft']) assert.ok(text.includes(marker), `${route}: ${marker}`);
    assert.match(text, /never replace[^.\n]*`none`/i, route);
  }
  assert.ok(finalization.includes('The last three are the **critique pass**'));
  assert.ok(worker.includes('Apply three checks'));
  assert.match(member, /`<kind>` is one of: gap, oversimplification, ambiguity, scope, not-actionable, external-ref, other, over-spec\./);
  for (const [target, names] of Object.entries({ 'spec-council-member': ['pr-sourced-clause', 'pr-rework-design-sourced'], gauntlet: ['worker-critique-pr-source'] })) {
    for (const name of names) for (const file of ['case.md', 'expected.md']) assert.ok(existsSync(new URL(`../eval/${target}/samples/${name}/${file}`, import.meta.url)));
    assert.deepEqual(lintTarget(fileURLToPath(new URL(`../eval/${target}`, import.meta.url))), []);
  }
});

const legsPath = 'skills/gauntlet/legs.md';
const legContract = () => readFileSync(new URL(`../${legsPath}`, import.meta.url), 'utf8');

test('membership selects declared siblings before resolving paths or creating trees', () => {
  const text = legContract().replace(/\s+/g, ' ');
  for (const clause of [
    'trailing `owner/name` of `IDENTITY` before `NAME`', 'ask once before any creation',
    'home first, then selected siblings in declared order',
    'Never probe unselected siblings',
    'Validate every selected declaration before creating any tree',
    'missing `PATH`, not a checkout, no origin, unparseable origin, wrong repo, or `PATH` equal to home',
    'An existing PR alone never activates membership',
  ]) assert.ok(text.includes(clause), clause);
});

test('portable identifiers prefer origin, then own tracker overrides, then primary basename', () => {
  const text = legContract().replace(/\s+/g, ' ');
  assert.match(text, /Derive each companion's portable identifier from the shared parser's trailing `owner\/name` of `IDENTITY` for the validated stored origin read with `git -C <primary> config --get remote\.origin\.url`\./);
  assert.match(text, /Derive the home's identifier from `git -C <primary> remote get-url origin`'s `owner\/name`, stripping `\.git`; without origin use `repo:` from that member's own first-found overrides `# shared` `## issue-tracker` section; without that value use the member's primary directory basename\./);
  assert.match(text, /Compare case-insensitively, trailing `owner\/name` of `IDENTITY` before `NAME`/);
  assert.match(text, /Use the same identifier in `### Leg:`, task `Leg:`, and brief `repo:` fields/);
});

test('rooted creation preserves failed runs without renaming or session fallback', () => {
  const text = readFileSync(new URL('../skills/gauntlet/worktrees.md', import.meta.url), 'utf8');
  for (const clause of [
    'caller-supplied `$ROOT` and `$BRANCH`',
    'git -C "$ROOT" worktree list --porcelain',
    'git -C "$WORKTREE" branch --show-current',
    'never suffix', 'dirty-primary decline', 'Preserved created legs:',
    'never branch the session cwd',
  ]) assert.ok(text.includes(clause), clause);
});

test('draft PR cleanup checks hook source before retry and gates compare-and-delete on removal', () => {
  const cleanup = read('skills/gauntlet/brainstorm/spec-pr.md').split('### Draft-PR cleanup')[1].split('### Coordinated publication passes')[0];
  assert.match(cleanup, /\[worktree removal\]\(\.\.\/worktree-removal\.md\).*`RM_HOOK_CHECK=required`/);
  assert.match(cleanup, /Read the hook's source and every script it invokes\..*cannot delete or move.*rerun once/);
  assert.match(cleanup, /`removed`.*pinned SHA.*update-ref -d/);
  assert.doesNotMatch(cleanup, /worktree list --porcelain/);
});

test('portable leg grammar owns rules, recorded authority and companion artifacts', () => {
  const text = legContract();
  for (const clause of [
    '### Leg: repo-a', 'branch:', 'contract:', 'Rules:',
    'planDirsFor', 'flowGuards.specDirs', '](worktree-removal.md)',
    '**Home:**', '## Decisions', '](rules-walk.md#ordinary-walk)',
    'legacy specs without `## Legs`', 'no companion artifact',
  ]) assert.ok(text.includes(clause), clause);
  const walk = read('skills/gauntlet/rules-walk.md');
  const gather = walk.split('## Ordinary walk')[1].split('## ')[0].replace(/\s+/g, ' ');
  assert.match(gather, /node "<RULES_WALK>" --worktree "<leg worktree>" \[--path <p> \.\.\.\]/);
  for (const term of ['repo-a/pkg-x/AGENTS.md', 'realpath', 'Rules: missing:', 'at least one `Rules:` line per leg block']) assert.ok(gather.includes(term), term);
  assert.match(gather, /`AGENTS.md`, `CLAUDE.md`, and `ARCHITECTURE.md`.*root.*touched director.*directory input itself/);
  assert.match(gather, /one hop.*inline.*`\.md`.*`AGENTS.md`.*`CLAUDE.md` only/);
  assert.match(gather, /root and nested `REVIEW.md`.*aliases.*out of `Rules:`/);
  assert.match(gather, /known paths.*no results.*`Rules: root only - paths unresolved`/);
  const builtIn = text.match(/^\| Owned built-in \|.*$/m)?.[0];
  assert.match(builtIn, /`home:`.*built-in `create:`.*no `destroy:`/);
  for (const path of ['SKILL.md', 'brainstorm/gatherer.md', 'brainstorm/spec-finalization.md', 'amendment-surface.md', 'brainstorm/ticket-acceptance.md']) {
    assert.match(readFileSync(new URL(`../skills/gauntlet/${path}`, import.meta.url), 'utf8'), /legs\.md/);
  }
});

test('built-in homes use branch-derived names and sandbox fallback stays caller-scoped', () => {
  const text = read('skills/gauntlet/worktrees.md');
  assert.doesNotMatch(text, /\.worktrees\/<branch>/);
  assert.match(text, /With an explicit caller root, stop/);
  assert.match(text, /Without a caller root, announce the failure and continue in the current directory on a feature branch/);
  assert.match(text, /sandbox can't support multiple checkouts.*without a caller root/);
});

test('scope grammar pins original AC ownership independently of design and disposition', () => {
  const text = legContract();
  const template = text.match(/```markdown\n## Legs\n([\s\S]*?)```/)[1];
  assert.equal(template.match(/^scope:/gm)?.length, 1);
  assert.match(template, /^scope: AC 1, AC 3$/m);
  for (const clause of [
    'exactly one `scope:` line', 'one-based indices of checkbox',
    'Include cut rows and exclude `## Integration` entries.',
    'Repeat shared indices in each owning leg', 'unlisted across all legs default home',
    'all legs say `scope: none`', 'Never infer ownership from `design:` prose or paths',
    'Before committing home or companion artifacts, validate',
    'missing or duplicate scope lines', 'duplicate indices within one leg',
    'nonexistent indices', 'same index in different legs is valid',
    'scope: AC 0', 'scope: AC 1.5', 'scope: AC 1-3', 'scope: 1',
    'scope: AC 1,', 'scope: none, AC 1', 'scope: AC 1, AC 1',
    'design: implements AC 2',
  ]) assert.ok(text.includes(clause), clause);
  const finalization = read('skills/gauntlet/brainstorm/spec-finalization.md');
  assert.match(finalization, /Validate every block using \[\.\.\/legs\.md\]\(\.\.\/legs\.md\)'s scope grammar before committing/);
  const amendment = read('skills/gauntlet/amendment-surface.md');
  assert.match(amendment, /Preserve scope indices on disposition-only amendments/);
  assert.match(amendment, /validate\s+all blocks using \[legs.md\]\(legs.md\)'s scope grammar before committing/);
  assert.match(text, /entire block verbatim/);
});

test('runtime text, skills and eval samples name gauntlet settings keys', () => {
  for (const path of ['extensions/phase-tracker.ts', 'extensions/lib/phase-tracker-helpers.ts', 'extensions/verify-before-ship.ts']) {
    assert.doesNotMatch(read(path), /piGauntlet(?!RecoveryEdge)/, path);
  }
  const rule = 'skills/gauntlet/brainstorm/settings-precedence.md';
  const shipReader = 'skills/gauntlet/ship/legs.md';
  const manualReaders = [
    'skills/gatekeep-pr/reference/stale-specs.md', 'skills/gauntlet/legs.md', 'skills/gauntlet/brainstorm/gatherer.md',
    'skills/gauntlet-resume/reference/seed.md', 'skills/gauntlet/pr-head.md', 'skills/gauntlet/worktrees.md',
  ];
  for (const path of [
    rule, shipReader, ...manualReaders, 'skills/gauntlet-performance/SKILL.md', 'skills/gauntlet/brainstorm/council.md',
    'skills/gauntlet/brainstorm/superseding.md', 'skills/gauntlet/verify/verify.md', 'skills/gatekeep-pr/review-baseline.md',
    'eval/gauntlet-performance/samples/role-history-assessment/case.md', 'eval/gauntlet-performance/samples/role-history-assessment/expected.md',
    'eval/gauntlet-performance/samples/forward-verdict-and-keys/expected.md',
  ]) assert.doesNotMatch(read(path), /piGauntlet\.|#piGauntlet|"piGauntlet":/, path);
  for (const marker of ['Object.hasOwn', '`piGauntlet`', 'malformed']) assert.ok(read(rule).includes(marker), `${rule}: ${marker}`);
  for (const path of manualReaders) assert.match(read(path), /settings-precedence\.md|Object\.hasOwn/, path);
  assert.match(read(shipReader), /`\.pi\/settings\.json`[^\n]*settings precedence[^\n]*\(\.\.\/legs\.md#resolve-each-member\)/, shipReader);
});
