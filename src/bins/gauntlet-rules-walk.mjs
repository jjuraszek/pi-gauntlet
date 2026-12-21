#!/usr/bin/env node
import { readFileSync, statSync } from "node:fs";
import { posix } from "node:path";
import { parseArgs } from "node:util";
import { walkRules } from "../../extensions/lib/rules-walk.ts";

const usage = `usage: gauntlet-rules-walk --worktree <dir> [--rev <sha>] [--format lines|json]
  [--path <p> ...] [--paths-file <path>] [--paths-json <path>] [--diff <range>]
  [--existing-rule <p> ...] [--include-overrides] [--include-review] [--include-readme] [--include-entries]
  [--link-from <csv>] [--include-plain-paths] [--exclude-name <name> ...]

Walk the checkout or pinned Git tree from root to each touched directory.
Use one path per line in --paths-file or a JSON array of strings in --paths-json.
Add --include-entries to --format json for source kinds in tier order.
By default follow one documentation
hop from AGENTS.md and CLAUDE.md and print Rules: lines.`;

const guides = ["AGENTS.md", "CLAUDE.md", "ARCHITECTURE.md"];
const profiles = {
  hotfix: {
    flags: ["base-sha"], usage: "[--base-sha <sha>] [--path <p> ...]",
    options: { linkFrom: guides, excludeNames: ["REVIEW.md", "review-baseline.md"], includeOverrides: true },
  },
  "ticket-audit": {
    flags: [], usage: "[--path <p> ...]",
    options: { linkFrom: [...guides, "REVIEW.md"], excludeNames: ["review-baseline.md"], includeReview: true },
  },
  housekeeping: {
    flags: ["rev", "selection-json"], usage: "[--rev <sha>] (--selection-json <file> | --path <p> ...)",
    options: {
      linkFrom: ["REVIEW.md", ...guides, "README.md"], excludeNames: ["review-baseline.md"],
      includeReview: true, includeReadme: true, includePlainPaths: true, includeOverrides: true, includeEntries: true,
    },
  },
};
const tiers = { review: 2, agents: 3, architecture: 4, readme: 4, link: 5, overrides: 6 };

function selectionPaths(file) {
  let selection;
  try {
    selection = JSON.parse(new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(readFileSync(file)));
  } catch (error) {
    throw Error(`Check --selection-json: ${error.message}`);
  }
  if (!Array.isArray(selection?.files) || !Array.isArray(selection.specs)) {
    throw Error("--selection-json requires files and specs arrays");
  }
  return [...new Set(selection.files.concat(selection.specs))];
}

function walkProfile(values) {
  const { profile, worktree, rev, "base-sha": base, "selection-json": selection } = values;
  if (!Object.hasOwn(profiles, profile)) throw Error(`Use --profile ${Object.keys(profiles).join("|")}`);
  const { flags, usage, options } = profiles[profile];
  const allowed = ["profile", "worktree", "path", "help", ...flags];
  for (const flag of Object.keys(values)) {
    if (!allowed.includes(flag)) throw Error(`Cannot use --${flag} with --profile ${profile}`);
  }
  if (values.help) return console.log(`usage: gauntlet-rules-walk --profile ${profile} --worktree <dir> ${usage}`);
  if (!worktree || !statSync(worktree, { throwIfNoEntry: false })?.isDirectory()) {
    throw Error("--worktree must name an existing directory");
  }
  if (base !== undefined && !/^[0-9a-fA-F]+$/.test(base)) throw Error("--base-sha must be a commit SHA");
  if (profile === "housekeeping" && (selection !== undefined) === (values.path.length > 0)) {
    throw Error("Use either --selection-json or one or more --path options");
  }
  const paths = selection === undefined ? values.path : selectionPaths(selection);
  for (const path of paths) {
    const normalized = typeof path === "string" && path && posix.normalize(path);
    if (!normalized || path.includes("\0") || posix.isAbsolute(path) || normalized === ".." || normalized.startsWith("../")) {
      throw Error(`${selection === undefined ? "--path" : "--selection-json"} requires nonempty paths inside --worktree`);
    }
  }

  const diffRange = base === undefined ? undefined : `${base}..HEAD`;
  const result = walkRules({ ...options, worktree, paths, rev, diffRange });
  if (profile === "housekeeping") {
    const { mode, rev, entries, missing, pathsUnresolved } = result;
    const sources = entries.map(entry => ({ tier: tiers[entry.kind], ...entry }));
    return console.log(JSON.stringify({ mode, rev, sources, missing, pathsUnresolved }));
  }

  const hotfix = profile === "hotfix";
  const { rules, overrides, review } = result;
  if (overrides && !rules.includes(overrides)) rules.push(overrides);
  if (review) rules.push(review);
  const label = hotfix ? "Rules" : "Rule";
  const lines = (rules.length ? rules : ["none"]).map(path => `${label}: ${path}`);
  for (const path of result.missing) lines.push(`Missing: ${path}`);
  if (hotfix && result.pathsUnresolved) lines.push("Unresolved: true");
  if (lines.some(line => /[\r\n]/.test(line))) throw Error("Cannot forward multiline paths; use single-line names");
  console.log(lines.join("\n"));
}

function main() {
  const { values } = parseArgs({ options: {
    help: { type: "boolean", short: "h" },
    worktree: { type: "string" }, rev: { type: "string" },
    profile: { type: "string" }, "base-sha": { type: "string" }, "selection-json": { type: "string" },
    format: { type: "string" },
    path: { type: "string", multiple: true, default: [] },
    "paths-file": { type: "string" }, "paths-json": { type: "string" }, diff: { type: "string" },
    "existing-rule": { type: "string", multiple: true },
    "link-from": { type: "string" },
    "include-overrides": { type: "boolean" }, "include-review": { type: "boolean" },
    "include-readme": { type: "boolean" }, "include-plain-paths": { type: "boolean" },
    "include-entries": { type: "boolean" },
    "exclude-name": { type: "string", multiple: true },
  } });
  if (values.profile !== undefined) return walkProfile(values);
  for (const flag of ["base-sha", "selection-json"]) {
    if (values[flag] !== undefined) throw Error(`--${flag} requires --profile`);
  }
  if (values.help) return console.log(usage);
  if (!values.worktree) throw Error("--worktree <dir> is required");
  if (!["lines", "json"].includes(values.format ?? "lines")) throw Error("Use --format lines or --format json");
  const paths = values.path;
  if (values["paths-file"] !== undefined) {
    const text = readFileSync(values["paths-file"], "utf8");
    for (const line of text.split(/\r?\n/)) if (line.trim()) paths.push(line);
  }
  if (values["paths-json"] !== undefined) {
    const selected = JSON.parse(readFileSync(values["paths-json"], "utf8"));
    if (!Array.isArray(selected) || !selected.every(path => typeof path === "string")) {
      throw Error("--paths-json requires a JSON array of path strings");
    }
    for (const path of selected) paths.push(path);
  }
  const result = walkRules({
    worktree: values.worktree, rev: values.rev, paths, diffRange: values.diff,
    existingRules: values["existing-rule"], linkFrom: values["link-from"]?.split(",").map(name => name.trim()),
    includeOverrides: values["include-overrides"], includeReview: values["include-review"],
    includeReadme: values["include-readme"], includePlainPaths: values["include-plain-paths"],
    includeEntries: values["include-entries"], excludeNames: values["exclude-name"],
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
