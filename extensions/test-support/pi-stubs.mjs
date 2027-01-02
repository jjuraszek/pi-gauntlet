const sources = {
  "@earendil-works/pi-ai": `export const StringEnum = (values, options = {}) => ({ values, ...options });`,
  "@earendil-works/pi-coding-agent": `
    import { readFileSync } from "node:fs";
    export class SettingsManager {
      static create(cwd, agentDir = getAgentDir()) { return new SettingsManager(cwd, agentDir); }
      constructor(cwd, agentDir) { this.cwd = cwd; this.agentDir = agentDir; this.errors = []; }
      read(scope, path) {
        try { return JSON.parse(readFileSync(path, "utf8")); }
        catch (error) {
          if (error?.code !== "ENOENT") this.errors.push({ scope, error });
          return {};
        }
      }
      getGlobalSettings() { return this.read("global", this.agentDir + "/settings.json"); }
      getProjectSettings() { return this.read("project", this.cwd + "/.pi/settings.json"); }
      drainErrors() { const drained = this.errors; this.errors = []; return drained; }
    }
    export const getAgentDir = () => process.env.PI_CODING_AGENT_DIR || "/tmp/pi-gauntlet-test-agent";
  `,
  "@sinclair/typebox": `
    const schema = (kind) => (...args) => ({ kind, args });
    export const Type = {
      Object: schema("Object"),
      Optional: schema("Optional"),
      String: schema("String"),
      Boolean: schema("Boolean"),
      Union: schema("Union"),
      Null: schema("Null"),
      Array: schema("Array"),
      Integer: schema("Integer"),
    };
  `,
};

export async function resolve(specifier, context, nextResolve) {
  if (specifier in sources) return { url: `pi-gauntlet-test:${encodeURIComponent(specifier)}`, shortCircuit: true };
  return nextResolve(specifier, context);
}

export async function load(url, context, nextLoad) {
  if (url.startsWith("pi-gauntlet-test:")) {
    const specifier = decodeURIComponent(url.slice("pi-gauntlet-test:".length));
    return { format: "module", source: sources[specifier], shortCircuit: true };
  }
  return nextLoad(url, context);
}
