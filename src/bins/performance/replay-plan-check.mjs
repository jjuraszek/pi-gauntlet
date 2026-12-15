import { isAbsolute } from "node:path";
import { parseArgs } from "node:util";
import { validatePlanWithoutStamp } from "../../../extensions/lib/plan-check.ts";

export async function checkReplayPlan(args) {
  try {
    const { values } = parseArgs({ args, options: {
      spec: { type: "string" }, plan: { type: "string" }, root: { type: "string" },
      "leg-root": { type: "string", multiple: true },
    } });
    const { plan, root, spec } = values;
    if (![plan, root, spec].every(path => path && isAbsolute(path))) throw Error("Expected absolute --plan, --spec and --root");
    const legRoots = new Map();
    for (const binding of values["leg-root"] ?? []) {
      const split = binding.indexOf("=");
      const repo = binding.slice(0, split).toLowerCase();
      const path = binding.slice(split + 1);
      if (split < 1 || !isAbsolute(path) || legRoots.has(repo)) throw Error(`Invalid --leg-root: ${binding}`);
      legRoots.set(repo, path);
    }
    const { status, findings } = await validatePlanWithoutStamp(plan, { root, spec, legRoots });
    return { status, findings };
  } catch (err) {
    return { status: "unavailable", findings: [{ check: "input", line: 0, text: "", reason: err.message }] };
  }
}
