import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { test } from "node:test";
import { lintGateContract } from "./gate-contract-lint.mjs";

const file = "skills/demo/SKILL.md";
const menu = "skills/gauntlet/menu-layout.md";
const fence = (text, lang = "text") => `\`\`\`${lang}\n${text}\n\`\`\``;
const gate = "gauntlet: gate=demo/review";
const row = `| demo/review | gate | ${file} | ## Review | N. rows |`;
const question = `| demo/ask | question | ${file} | ## Ask | free |`;
const contract = (rows = row + "\n" + question) => `# Contract\n## Gates\n| gate id | kind (gate/question) | rendering file | site | layout |\n|---|---|---|---|---|\n${rows}\n## Terminals\n| skill | ending | report site | line |\n|---|---|---|---|\n| demo | done ok | ${file} § ## End | gauntlet: done ok |\n## Reading a reply\n`;
const body = `# Demo\n[menu](../gauntlet/menu-layout.md)\n## Review - choices\n${fence(gate + "\nChoose.")}\n## Ask\nStart the message with \`gauntlet: question\`.\n## End\n${fence("gauntlet: done ok")}`;
function fixture(overrides = {}) {
  const root = mkdtempSync(join(tmpdir(), "gate-contract-"));
  const files = { "doc/gate-contract.md": contract(), [file]: body, [menu]: "gauntlet: gate=demo/review\ngauntlet: question\ngauntlet: done ok\ngauntlet: stuck reason\n[A-Za-z0-9.-]+", "README.md": "[contract](doc/gate-contract.md)", "AGENTS.md": "[contract](doc/gate-contract.md)", ...overrides };
  for (const [path, text] of Object.entries(files)) {
    if (text === null) continue;
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}
test("valid inventory and direct CLI", () => {
  const root = fixture();
  assert.deepEqual(lintGateContract(root), []);
  assert.equal(execFileSync(process.execPath, ["scripts/gate-contract-lint.mjs", root], { encoding: "utf8" }), "");
});
test("run gate, question and ending inventory matches the renderers and their callers", () => {
  const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
  const rows = read("doc/gate-contract.md").split("\n").filter((line) => line.includes("| skills/gauntlet/"));
  const cells = rows.map((line) => line.split("|").slice(1, -1).map((cell) => cell.trim()));
  const ids = cells.filter(([, kind]) => ["gate", "question"].includes(kind)).map(([id]) => id);
  assert.deepEqual(ids, Object.entries({
    brainstorm: "understand-the-idea understand-the-idea present-the-design cut-question relatedness-before-provisioning user-review-gate user-review-gate human-batch human-batch",
    plan: "step-6-contract-questions",
    implement: "stop-note human-stop discard-authorization",
    verify: "step-6",
    ship: "step-4 carried-open carried-open pr-subject-row-1 option-5 delivery-check",
    gauntlet: "step-3 detached-head",
  }).flatMap(([owner, labels]) => labels.split(" ").map((label) => `${owner}/${label}`)));
  assert.deepEqual(cells.filter(([owner]) => owner === "ship").map((row) => row.at(-1)),
    ["done pr-created", "done merged", "done kept", "done discarded", "done pushed", "stuck"].map((ending) => `gauntlet: ${ending}`));
  assert.match(read(menu), /`gauntlet: gate=ship\/step-4`/);
  assert.match(read("extensions/phase-tracker.ts"), /gauntlet: gate=verify\/step-6"/);
  assert.deepEqual(lintGateContract("."), []);
});
test("second-pass delivery markers match their inventory sites", async (t) => {
  const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
  const secondPass = "skills/check-delivery/reference/second-pass.md";
  const source = read(secondPass);
  const inventory = read("doc/gate-contract.md").split("\n");
  const rows = inventory.filter((line) => line.includes(`| ${secondPass}`));
  const cells = rows.map((line) => line.split("|").slice(1, -1).map((cell) => cell.trim()));
  const reducedInventory = inventory.filter((line) => !line.startsWith("|") || rows.includes(line) || /^\| (?:gate id|skill|---)/.test(line)).join("\n");
  const lint = (content) => lintGateContract(fixture({ "doc/gate-contract.md": reducedInventory, [file]: null, [secondPass]: content }));
  const id = "check-delivery/confirmation-gate";
  const marker = `gauntlet: gate=${id}`;
  assert.deepEqual(lint(source), []);
  const sections = source.split(/^## /m);
  for (const [heading, literal, layout] of [
    ["Final settlement", "gauntlet: done final"],
    ["Final prompt", `${marker} recommended=1`, "N. rows, recommended=1"],
    ["Entry menu", `${marker} recommended=1`, "N. rows, optional recommended=1"],
  ]) {
    await t.test(heading, () => {
      const site = `## ${heading}`;
      let diagnostic = `gate ${id}`;
      if (layout) {
        assert.deepEqual(cells.filter((row) => row[3] === site), [[id, "gate", secondPass, site, layout]]);
      } else {
        const terminal = cells.find(([owner, , report]) => owner === "check-delivery" && report === `${secondPass} § ${site}`);
        assert.equal(terminal?.[3], literal);
        diagnostic = `terminal check-delivery/${terminal[1]}`;
      }
      const section = sections.find((text) => text.startsWith(`${heading}\n`));
      const instruction = `Start the message with \`${literal}\``;
      assert.ok(section?.includes(instruction), `${site}: ${instruction}`);
      const withInstruction = (replacement) => source.replace(section, section.replace(instruction, replacement));
      if (layout?.includes("optional")) {
        assert.match(section, /omit the recommendation and `recommended=1`/);
        assert.deepEqual(lint(withInstruction(`Start the message with \`${marker}\``)), []);
      }
      assert.deepEqual(lint(withInstruction("Start the message with the report")),
        [`${diagnostic} not found at ${secondPass} ${site}`]);
    });
  }
});
test("table and site parse failures name the row", () => {
  for (const rows of [row.replace("| N. rows |", "|"), row.replace("demo/review", "demo/bad_id"), row.replace(file, "skills/missing.md"), row.replace("## Review", "## Missing"), row + "\n" + row]) {
    assert.match(lintGateContract(fixture({ "doc/gate-contract.md": contract(rows) })).join("\n"), /doc\/gate-contract.md:\d+.*parse error/);
  }
});
test("shared gate and question sites and repeated ids at distinct sites", () => {
  const rows = row + "\n" + row.replace("demo/review", "demo/recovery") + "\n" + question + "\n" + question.replace("demo/ask", "demo/other") + "\n" + question.replace("demo/ask", "demo/third") + "\n" + row.replace("## Review", "## Second");
  const content = body.replace("## Ask", `${fence("gauntlet: gate=demo/recovery")}\n## Ask`) + `\n## Second\n${fence(gate)}`;
  assert.deepEqual(lintGateContract(fixture({ "doc/gate-contract.md": contract(rows), [file]: content })), []);
});
function lintSharedMenus(render, violations) {
  const rows = [row, row.replace("demo/review", "demo/recovery"), question].join("\n");
  const content = body.replace("## Ask", `${fence("gauntlet: gate=demo/recovery")}\n${render}\n## Ask`);
  const diagnostics = lintGateContract(fixture({ "doc/gate-contract.md": contract(rows), [file]: content }));
  assert.equal(diagnostics.length, violations.length, render);
  const firstLine = content.slice(0, content.indexOf(render)).split("\n").length;
  for (const [line, reason] of violations) {
    const location = `${file}:${firstLine + render.split("\n").indexOf(line)}`;
    const diagnostic = diagnostics.find((d) => d.match(/^.+?:\d+/)?.[0] === location);
    assert.ok(diagnostic, `${location} missing from ${diagnostics}`);
    for (const label of ["## Review", "demo/review", "demo/recovery"]) assert.ok(diagnostic.includes(label), diagnostic);
    assert.match(diagnostic, reason);
  }
}
test("rejects bare numbered menu fence in N. rows gate", () => {
  for (const lang of ["", "text", "Markdown", "MD"]) {
    lintSharedMenus(fence("\n1. approve\n2. decline", lang), [["```" + lang, /separator/i]]);
  }
});
test("rejects merged ordered-list menu restarts inside N. rows menu fence", () => {
  for (const findings of [
    "1. A\n2. B\n", "1. A\n2. B", "1. Finding", "1. Finding\n   detail\n",
    "1. Finding\nPick one:", "1. Finding\n   Pick one:", "1. Finding\n   detail\nWhat next?",
  ]) {
    lintSharedMenus(fence(`Findings:\n${findings}\n1. approve\n2. decline`), [["1. approve", /merge|restart/i]]);
  }
  lintSharedMenus(fence("1. Finding\n\n1. approve\n2. decline"), [["```text", /separator/i], ["1. approve", /merge|restart/i]]);
  lintSharedMenus(fence("Findings:\n1. Finding\n   detail\n1. approve"), [["1. approve", /merge|restart/i]]);
  lintSharedMenus(fence("Findings:\n1. Finding\n   ~~~\n   detail\n   ~~~\n\n1. approve\n2. decline", "markdown"), [["1. approve", /merge|restart/i]]);
  lintSharedMenus(fence("Findings:\n1. Finding\n1. approve\n   the proposed write\n2. decline"), [["1. approve", /merge|restart/i]]);
});
test("accepts separated menu fences, nested and lazy lists, partial row snippets, and code fences", () => {
  const options = "1. approve\n2. decline";
  const renders = ["Pick one:", "What next?", "---", "Findings:\n1. A\n\nPick one:",
    "Findings:\n1. Outer\n   1. Inner\n\n---", "Findings:\n1. First\n1. Second\n\nPick one:",
    "Findings:\n1. A\n  ~~~\ndetail\n  ~~~", "Findings:\n1. A\n   ~~~\n   detail\n   ~~~\nPick one:",
    "Findings:\n1. Outer\n\n   1. Inner\n1. Next\n\nPick one:", "Findings:\n1. A\n\n---", "Findings:\n1. A\n\n- Summary"];
  lintSharedMenus([
    ...renders.map((prefix) => fence(`${prefix}\n${options}`)),
    fence("3. append"), fence("Example:\n3. not a list after prose\n\n" + options),
    fence(options, "bash"), fence(options, "javascript"),
    fence("Example:\n~~~\n1. A\n\n1. B\n~~~\nPick one:\n" + options),
  ].join("\n"), []);
  assert.deepEqual(lintGateContract(fixture({ [file]: body.replace("## Ask", `## Ask\n${fence(options)}`) })), []);
});
test("heading slices ignore fenced headings, include children, and stop at peers", () => {
  for (const [name, content, valid] of [
    ["nested", body.replace(fence(gate + "\nChoose."), `### Child\n${fence(gate)}`), true],
    ["fenced heading", body.replace("Start the message with", `${fence("## Acceptance criteria")}\nStart the message with`), true],
    ["peer", body.replace(fence(gate + "\nChoose."), `## Peer\n${fence(gate)}`), false],
  ]) assert.equal(lintGateContract(fixture({ [file]: content })).length === 0, valid, name);
});
test("literal position and template counts", () => {
  for (const [name, render, layout, valid] of [
    ["two marked", fence(gate) + "\n" + fence(gate), "templates=2", true],
    ["one unmarked", fence(gate) + "\n" + fence("Choose"), "templates=2", false],
    ["three marked", [fence(gate), fence(gate), fence(gate)].join("\n"), "templates=2", false],
    ["prose", `Start the message with \`${gate}\`.`, "free", true],
    ["midparagraph sentence", `Choose an option. Start the message with \`${gate}\`.`, "free", true],
    ["post-menu message", `Each post-menu message starts with \`${gate} recommended=1\`.`, "free", true],
    ["post-menu different sentence", `Each post-menu message starts with a greeting. Explanation: \`${gate}\`.`, "free", false],
    ["list instruction", `- Start the message with \`${gate}\`.`, "free", true],
    ["table instruction", `| Ask | Start the message with \`${gate}\`. |`, "free", true],
    ["different sentence", `Start the message with a greeting. Explanation: \`${gate}\`.`, "free", false],
    ["quote", `Explanation: \`${gate}\`.`, "free", false],
    ["late", fence("Choose\n" + gate), "free", false],
    ["blank", fence("\n" + gate), "free", true],
  ]) {
    const root = fixture({ "doc/gate-contract.md": contract(row.replace("N. rows", layout) + "\n" + question), [file]: body.replace(fence(gate + "\nChoose."), render) });
    assert.equal(lintGateContract(root).length === 0, valid, name);
  }
  assert.match(lintGateContract(fixture({ [file]: body.replace("Start the message with", "Quote") })).join("\n"), /gate demo\/ask not found/);
  assert.deepEqual(lintGateContract(fixture({ [file]: body.replace("Start the message with `gauntlet: question`.", fence("gauntlet: question")) })), []);
  assert.ok(lintGateContract(fixture({ [file]: body.replace("gauntlet: done ok", "Report first.\ngauntlet: done ok") })).includes(`terminal demo/done ok not found at ${file} ## End`));
  assert.deepEqual(lintGateContract(fixture({ [file]: body.replace(fence("gauntlet: done ok"), "Start the message with `gauntlet: stuck`.") , "doc/gate-contract.md": contract().replace("done ok", "stuck reason").replace("gauntlet: done ok", "gauntlet: stuck") })), []);
});
test("reverse scan covers only skills and exempts questions and menu-layout", () => {
  for (const kind of ["gate=demo/unknown", "done other", "stuck reason"]) {
    const diagnostics = lintGateContract(fixture({ "skills/demo/example.md": `Example \`gauntlet: ${kind}\`` }));
    assert.deepEqual(diagnostics, [`skills/demo/example.md:1 gauntlet: ${kind.split(" ")[0]} not in doc/gate-contract.md`]);
  }
  const extraGate = body.replace("## Ask", `${fence("gauntlet: gate=other/review")}\n## Ask`);
  assert.match(lintGateContract(fixture({ [file]: extraGate })).join("\n"), /gate=other\/review not in doc\/gate-contract.md/);
  assert.deepEqual(lintGateContract(fixture({ "skills/demo/example.md": "gauntlet: question", "doc/example.md": gate, "eval/example.md": gate, "extensions/example.md": gate, "CHANGELOG.md": gate, [file]: body + "\n" /* examples inside inventoried slice are allowed */ + `Explanation \`${gate}\`` })), []);
});
test("resolving citations, public links and all rule kinds and charset", () => {
  for (const [path, content, message] of [
    [file, body.replace("../gauntlet/", "../../gauntlet/"), `${file}: no resolving menu-layout citation`],
    ["README.md", "contract", "doc/gate-contract.md not linked from README.md"],
    ["AGENTS.md", "[contract](missing.md)", "doc/gate-contract.md not linked from AGENTS.md"],
    ...["gate", "question", "done", "stuck"].map((kind) => [menu, ["gate", "question", "done", "stuck"].filter((k) => k !== kind).map((k) => `gauntlet: ${k}`).join("\n") + "\n[A-Za-z0-9.-]+", `menu-layout.md: missing line kind ${kind}`]),
    [menu, "gauntlet: gate\ngauntlet: question\ngauntlet: done\ngauntlet: stuck", "menu-layout.md: missing charset [A-Za-z0-9.-]+"],
  ]) assert.ok(lintGateContract(fixture({ [path]: content })).includes(message), message);
});
test("missing contract and terminal placement fail; CLI prints diagnostics one per line", () => {
  const root = fixture({ "doc/gate-contract.md": null });
  assert.deepEqual(lintGateContract(root), ["doc/gate-contract.md: missing contract"]);
  const result = spawnSync(process.execPath, ["scripts/gate-contract-lint.mjs", root], { encoding: "utf8" });
  assert.equal(result.status, 1);
  assert.equal(result.stderr, "doc/gate-contract.md: missing contract\n");
  assert.ok(lintGateContract(fixture({ [file]: body.replace("gauntlet: done ok", "unmarked") })).includes(`terminal demo/done ok not found at ${file} ## End`));
});
