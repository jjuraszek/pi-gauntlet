#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { walkRules } from "../../extensions/lib/rules-walk.ts";

const usage = `usage: gauntlet-rules-walk --worktree <dir> [--rev <sha>] [--format lines|json]
  [--path <p> ...] [--paths-file <path>] [--diff <range>] [--existing-rule <p> ...]
  [--include-overrides] [--include-review] [--include-readme]
  [--link-from <csv>] [--include-plain-paths] [--exclude-name <name> ...]

Walk the checkout or pinned Git tree from root to each touched directory.
Use one path per line in --paths-file. By default follow one documentation
hop from AGENTS.md and CLAUDE.md and print Rules: lines.`;

function main() {
  const { values } = parseArgs({ options: {
    help: { type: "boolean", short: "h" },
    worktree: { type: "string" }, rev: { type: "string" },
    format: { type: "string", default: "lines" },
    path: { type: "string", multiple: true, default: [] },
    "paths-file": { type: "string" }, diff: { type: "string" },
    "existing-rule": { type: "string", multiple: true },
    "link-from": { type: "string" },
    "include-overrides": { type: "boolean" }, "include-review": { type: "boolean" },
    "include-readme": { type: "boolean" }, "include-plain-paths": { type: "boolean" },
    "exclude-name": { type: "string", multiple: true },
  } });
  if (values.help) return console.log(usage);
  if (!values.worktree) throw Error("--worktree <dir> is required");
  if (!["lines", "json"].includes(values.format)) throw Error("Use --format lines or --format json");
  const paths = values.path;
  if (values["paths-file"] !== undefined) {
    const text = readFileSync(values["paths-file"], "utf8");
    for (const line of text.split(/\r?\n/)) if (line.trim()) paths.push(line);
  }
  const result = walkRules({
    worktree: values.worktree, rev: values.rev, paths, diffRange: values.diff,
    existingRules: values["existing-rule"], linkFrom: values["link-from"]?.split(",").map(name => name.trim()),
    includeOverrides: values["include-overrides"], includeReview: values["include-review"],
    includeReadme: values["include-readme"], includePlainPaths: values["include-plain-paths"],
    excludeNames: values["exclude-name"],
  });
  if (values.format === "json") return console.log(JSON.stringify(result));
  if (result.pathsUnresolved) console.log("Rules: root only - paths unresolved");
  for (const path of result.rules) console.log(`Rules: ${path}`);
  for (const path of result.missing) console.log(`Rules: missing: ${path}`);
  for (const label of ["Overrides", "Review", "Readme"]) {
    const key = label.toLowerCase();
    if (key in result) console.log(`${label}: ${result[key] ?? "none"}`);
  }
}

try {
  main();
} catch (error) {
  console.error(`gauntlet-rules-walk: ${error.message}`);
  process.exitCode = 1;
}
