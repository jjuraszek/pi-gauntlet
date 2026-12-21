import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const fence = /(?:^|\n)[ \t]*(?:`{3,}|~{3,})/;

test("wording owns unfenced output and coverage keeps its literal checklist", () => {
  const wording = read("skills/gatekeep-pr/SKILL.md").split("## Wording rules\n")[1].split("## Red flags")[0];
  assert.match(wording, /Keep output unfenced/);
  assert.match(wording, /Preserve these exceptions verbatim:.*coverage.*heading and checkbox rows/s);
  const loop = read("skills/gatekeep-pr/reference/post-selection-loop.md");
  const merge = loop.split("### Merge course\n")[1].split("### Re-render")[0];
  assert.doesNotMatch(merge, fence);
  assert.ok(Buffer.byteLength(loop) < 50000);
  assert.match(merge, /\(findings\.md#ac-outcomes\)/);
  assert.match(loop.split("### Pre-menu refresh\n")[1], /assessment\.md#prior-delivery/);
  for (const line of ["## AC coverage", "- [ ] <row 1 text verbatim> - covered", "- [ ] <row 3 text verbatim> - deferred per spec to <ref>"]) {
    assert.ok(merge.includes(line), line);
  }
});

test("ship lists only outstanding work and the gate attributes each share", () => {
  const ship = read("skills/gauntlet/ship/ship.md");
  assert.ok(ship.includes("- [ ] <row text verbatim> - partial (<share>); deferred: <ref>"));
  assert.match(ship, /Omit `delivered:` rows and final.*`; delivered:`/);
  assert.match(read("skills/gauntlet/commit-message.md"), /`in-scope \(partial\):`.*only.*share/);
  const gate = (name) => read(`skills/gatekeep-pr/reference/${name}.md`);
  assert.match(gate("assessment"), /disposition appendix.*locator/);
  assert.match(gate("assessment"), /exactly one trailer.*one reference.*exit 1.*trailer: "invalid".*ref: "".*blocking `gap`/i);
  const prior = gate("assessment").split("### Prior delivery\n")[1].split("## Helpers")[0];
  assert.match(prior, /reselection.*Pre-menu refresh/);
  assert.match(gate("assessment"), /node "\$SKILL_DIR\/scripts\/prior-delivery\.mjs" parse.*--spec-dir/);
  assert.match(prior, /node "\$SKILL_DIR\/scripts\/prior-delivery\.mjs" verify -- .*BASE_REPO.*baseRefName/);
  assert.match(prior, /merge-base --is-ancestor.*ahead_by == 0/);
  assert.match(read("skills/gatekeep-pr/reviewer-brief.md"), /`delivered per spec`.*`partial`.*`in-scope \(partial\):`/);
  const outcomes = gate("findings").split("## AC outcomes\n")[1].split("**Claims.**")[0];
  for (const label of ["partial (<share>; deferred to <ref>)", "covered (<share>; prior by <prior ref>)", "delivered per spec by <ref>"]) {
    assert.ok(outcomes.includes(label), label);
  }
  assert.match(outcomes, /`gap`.*`prior_verified`/);
  assert.match(gate("report"), /`delivered per spec`.*`prior by <prior ref>`/);
  assert.match(gate("menus"), /verbatim ticket row.*partial/);
  assert.match(gate("menus"), /exact squash diff.*prior delivery/);
});

test("prior delivery accepts pull URLs only on github.com", () => {
  for (const [host, status] of [["github.com", 0], ["gitlab.example", 1]]) {
    const url = `https://${host}/acme/widgets/pull/1`;
    const result = spawnSync(process.execPath, ["skills/gatekeep-pr/scripts/prior-delivery.mjs", "parse"], {
      input: `delivered: ${url}`, encoding: "utf8",
    });
    assert.equal(result.status, status, url);
    assert.equal(JSON.parse(result.stdout).ref, status === 0 ? url : "");
  }
});

test("saved reports, menus and posted payloads have no code fences", () => {
  for (const sample of ["plain-report", "plain-payloads"]) {
    const candidate = JSON.parse(read(`eval/gatekeep-pr/results/${sample}/candidate.json`));
    assert.equal(Object.keys(candidate.outputs).length, 2);
    for (const [model, output] of Object.entries(candidate.outputs)) {
      assert.equal(output.status, "ok", `${sample}: ${model}`);
      assert.doesNotMatch(output.text, fence, `${sample}: ${model}`);
      for (const [id, fact] of Object.entries(candidate.judge[model].facts)) {
        assert.equal(fact.after, "holds", `${sample}: ${model}: ${id}`);
      }
      if (sample === "plain-payloads") {
        assert.equal(Object.keys(candidate.judge[model].facts).length, 5);
        assert.match(output.text, /^## AC coverage$/m);
        for (const line of [
          "- [ ] Export includes a header row. - covered",
          "- [ ] Schedule nightly exports. - deferred per spec to acme/widgets#46",
          "- [ ] Stream large exports. - deviates per spec: buffer CSV in memory",
        ]) assert.ok(output.text.includes(line), `${model}: ${line}`);
      }
    }
  }
});
