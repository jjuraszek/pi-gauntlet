import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { after, test } from "node:test";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { checkoutOf, checkoutOfSync, parseCheckout, parseCloneUrl, resolveDeclaredSiblings, resolveRepoTargets, gitSync, jjSync, resolveActiveCheckout, resolvePrimaryCheckout, type GitResult } from "./checkout.ts";

const tempDirs: string[] = [];
after(() => { for (const d of tempDirs) rmSync(d, { recursive: true, force: true }); });
const tmp = () => { const d = realpathSync(mkdtempSync(join(tmpdir(), "checkout-test-"))); tempDirs.push(d); return d; };

const out = (lines: string[]): GitResult => ({ code: 0, stdout: lines.join("\n") + "\n" });

test("parseCheckout: primary checkout when git-dir equals common-dir", () => {
  assert.deepEqual(parseCheckout(out(["/repo", "/repo/.git", "/repo/.git"])), { toplevel: "/repo", isPrimary: true });
});

test("parseCheckout: linked worktree when the dirs differ", () => {
  assert.deepEqual(
    parseCheckout(out(["/repo/.worktrees/x", "/repo/.git/worktrees/x", "/repo/.git"])),
    { toplevel: "/repo/.worktrees/x", isPrimary: false },
  );
});

test("parseCheckout: nonzero code or line count other than three -> undefined", () => {
  assert.equal(parseCheckout({ code: 128, stdout: "" }), undefined);
  assert.equal(parseCheckout(out(["/repo", "/repo/.git"])), undefined);
  assert.equal(parseCheckout(out(["/work/mono-pr\n733", "/work/main/.git/worktrees/mono-pr-733", "/work/main/.git"])), undefined);
});

test("checkoutOf: a file path runs git in its dirname", async () => {
  const dir = tmp();
  writeFileSync(join(dir, "spec.md"), "# s\n");
  const cwds: string[] = [];
  const git = (_args: string[], cwd: string): GitResult => { cwds.push(cwd); return out([dir, dir + "/.git", dir + "/.git"]); };
  assert.deepEqual(await checkoutOf(join(dir, "spec.md"), git), { toplevel: dir, isPrimary: true, via: "git" });
  assert.deepEqual(cwds, [dir]);
});

test("checkoutOf: a nonexistent leaf walks up to the nearest existing ancestor", async () => {
  const dir = tmp();
  mkdirSync(join(dir, "doc"));
  const cwds: string[] = [];
  const git = async (_args: string[], cwd: string): Promise<GitResult> => { cwds.push(cwd); return out([dir, dir + "/.git", dir + "/.git"]); };
  await checkoutOf(join(dir, "doc", "specs", "new.md"), git);
  assert.deepEqual(cwds, [join(dir, "doc")]);
});

test("checkoutOf: an existing directory is used as-is", async () => {
  const dir = tmp();
  const cwds: string[] = [];
  await checkoutOf(dir, (_a, cwd) => { cwds.push(cwd); return out([dir, dir + "/.git", dir + "/.git"]); });
  assert.deepEqual(cwds, [dir]);
});

test("gitSync: never throws; nonzero code outside a repo", () => {
  const r = gitSync(["rev-parse", "--path-format=absolute", "--show-toplevel", "--git-dir", "--git-common-dir"], tmp());
  assert.notEqual(r.code, 0);
  assert.equal(typeof r.stdout, "string");
});

test("checkoutOf: falls back to `jj root` when git fails, added workspace is not primary", async () => {
  const dir = tmp();
  mkdirSync(join(dir, ".jj"));
  writeFileSync(join(dir, ".jj", "repo"), "/main/repo/.jj/repo\n"); // pointer file in added workspaces
  const git = (): GitResult => ({ code: 128, stdout: "" });
  const jj = (args: string[], cwd: string): GitResult => {
    assert.deepEqual(args, ["root"]);
    assert.equal(cwd, dir);
    return { code: 0, stdout: dir + "\n" };
  };
  assert.deepEqual(await checkoutOf(join(dir, "doc", "plan.md"), git, jj), { toplevel: dir, isPrimary: false, via: "jj" });
});

test("checkoutOf: jj primary checkout keeps .jj/repo as a directory", async () => {
  const dir = tmp();
  mkdirSync(join(dir, ".jj", "repo"), { recursive: true });
  const git = (): GitResult => ({ code: 128, stdout: "" });
  const jj = (): GitResult => ({ code: 0, stdout: dir + "\n" });
  assert.deepEqual(await checkoutOf(dir, git, jj), { toplevel: dir, isPrimary: true, via: "jj" });
});

test("checkoutOf: git result wins when it resolves, jj is not consulted", async () => {
  const dir = tmp();
  let jjCalled = false;
  const git = (): GitResult => out([dir, dir + "/.git", dir + "/.git"]);
  const jj = (): GitResult => { jjCalled = true; return { code: 0, stdout: "/elsewhere\n" }; };
  assert.deepEqual(await checkoutOf(dir, git, jj), { toplevel: dir, isPrimary: true, via: "git" });
  assert.equal(jjCalled, false);
});

test("checkoutOf: undefined when neither git nor jj resolves", async () => {
  const fail = (): GitResult => ({ code: 1, stdout: "" });
  assert.equal(await checkoutOf(join(tmp(), "x.md"), fail, fail), undefined);
});

test("jjSync: never throws; nonzero code outside a jj repo", () => {
  const r = jjSync(["root"], tmp());
  assert.notEqual(r.code, 0);
  assert.equal(typeof r.stdout, "string");
});

test("checkoutOfSync: git wins without consulting jj", () => {
  const dir = tmp();
  let jjCalled = false;
  const git = (): GitResult => out([dir, dir + "/.git", dir + "/.git"]);
  const jj = (): GitResult => { jjCalled = true; return { code: 0, stdout: "/elsewhere\n" }; };
  assert.deepEqual(checkoutOfSync(dir, git, jj), { toplevel: dir, isPrimary: true, via: "git" });
  assert.equal(jjCalled, false);
});

test("checkoutOfSync: falls back to `jj root` when git fails", () => {
  const dir = tmp();
  mkdirSync(join(dir, ".jj", "repo"), { recursive: true });
  const git = (): GitResult => ({ code: 128, stdout: "" });
  const jj = (): GitResult => ({ code: 0, stdout: dir + "\n" });
  assert.deepEqual(checkoutOfSync(join(dir, "doc", "specs"), git, jj), { toplevel: dir, isPrimary: true, via: "jj" });
});

test("checkoutOfSync: undefined when neither git nor jj resolves", () => {
  const fail = (): GitResult => ({ code: 1, stdout: "" });
  assert.equal(checkoutOfSync(join(tmp(), "x.md"), fail, fail), undefined);
});

test("resolveActiveCheckout: rejects missing path, file path, and non-repo directory", () => {
  const dir = tmp();
  const file = join(dir, "a.txt");
  writeFileSync(file, "hi\n");
  const fail = (): GitResult => ({ code: 128, stdout: "" });
  assert.equal(resolveActiveCheckout(join(dir, "missing"), fail, fail), null);
  assert.equal(resolveActiveCheckout(file, fail, fail), null);
  assert.equal(resolveActiveCheckout(dir, fail, fail), null);
});

test("resolveActiveCheckout: resolves git branch, detached HEAD as null, and plain jj workspace", () => {
  const dir = tmp();
  const gitBranch = (branchOut: string) => (args: string[]): GitResult => {
    if (args[0] === "rev-parse") return out([dir, join(dir, ".git", "worktrees", "wt"), join(dir, ".git")]);
    if (args[0] === "branch") return { code: 0, stdout: branchOut };
    return { code: 1, stdout: "" };
  };
  assert.deepEqual(resolveActiveCheckout(dir, gitBranch("feat/x\n")), { path: dir, branch: "feat/x", isPrimary: false });
  assert.deepEqual(resolveActiveCheckout(dir, gitBranch("\n")), { path: dir, branch: null, isPrimary: false });

  const jjDir = tmp();
  mkdirSync(join(jjDir, ".jj"));
  writeFileSync(join(jjDir, ".jj", "repo"), "/main/.jj/repo\n");
  const failGit = (): GitResult => ({ code: 128, stdout: "" });
  const okJj = (): GitResult => ({ code: 0, stdout: jjDir + "\n" });
  assert.deepEqual(resolveActiveCheckout(jjDir, failGit, okJj), { path: jjDir, branch: null, isPrimary: false });
});

test("resolvePrimaryCheckout: uses canonical toplevel for primary (including separate git dir), porcelain for linked, and non-repo fallback", () => {
  const primary = tmp();
  const linked = tmp();
  for (const gitDir of ["/var/git-meta/repo", ".git"]) {
    const primaryGit = (args: string[], cwd: string): GitResult => {
      if (args[0] === "rev-parse") return out([`${primary}/.`, gitDir, gitDir]);
      if (args[0] === "branch" && cwd === primary) return { code: 0, stdout: "trunk\n" };
      return { code: 1, stdout: "" };
    };
    assert.deepEqual(resolvePrimaryCheckout(primary, primaryGit), { path: primary, branch: "trunk" }, gitDir);
  }

  const linkedGit = (args: string[], cwd: string): GitResult => {
    if (args[0] === "rev-parse") return out([linked, "/meta/worktrees/wt", "/meta"]);
    if (args[0] === "worktree" && args[1] === "list") return { code: 0, stdout: `worktree ${primary}\nHEAD abc\nbranch refs/heads/develop\n\nworktree ${linked}\n` };
    if (args[0] === "branch" && cwd === primary) return { code: 0, stdout: "develop\n" };
    return { code: 1, stdout: "" };
  };
  assert.deepEqual(resolvePrimaryCheckout(linked, linkedGit), { path: primary, branch: "develop" });

  const plainDir = tmp();
  const fail = (): GitResult => ({ code: 128, stdout: "" });
  assert.deepEqual(resolvePrimaryCheckout(plainDir, fail, fail), { path: plainDir, branch: null });
});

test("resolveActiveCheckout, checkoutOfSync, checkoutOf, and resolvePrimaryCheckout preserve literal newlines in worktree paths", async () => {
  const base = tmp();
  const primary = join(base, "primary\nrepo");
  mkdirSync(primary);
  const runGit = (cwd: string, ...args: string[]) =>
    execFileSync("git", ["-C", cwd, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
  runGit(primary, "init", "-q");
  runGit(primary, "-c", "user.email=t@example.com", "-c", "user.name=t", "commit", "-q", "--allow-empty", "-m", "init");
  const primaryBranch = runGit(primary, "branch", "--show-current");
  const worktree = join(base, "mono-pr\n733");
  runGit(primary, "worktree", "add", "-q", worktree, "-b", "feat/nl");
  const canonicalPrimary = realpathSync(primary);
  const canonicalWorktree = realpathSync(worktree);

  assert.deepEqual(checkoutOfSync(canonicalWorktree), { toplevel: canonicalWorktree, isPrimary: false, via: "git" });
  assert.deepEqual(await checkoutOf(canonicalWorktree, gitSync), { toplevel: canonicalWorktree, isPrimary: false, via: "git" });
  assert.deepEqual(resolveActiveCheckout(canonicalWorktree), {
    path: canonicalWorktree,
    branch: "feat/nl",
    isPrimary: false,
  });
  assert.deepEqual(resolvePrimaryCheckout(canonicalWorktree), {
    path: canonicalPrimary,
    branch: primaryBranch,
  });
});


test("clone URLs preserve the checkout name but compare by host and full namespace", () => {
  for (const host of ["ssh://git@Host:22/", "http://Host/", "https://Host/", "git://Host/", "git@Host:", "Host:"]) {
    assert.deepEqual(parseCloneUrl(`${host}Team/Sub/Other.git/`), { name: "Other", identity: "host/team/sub/other" });
  }
  for (const bad of ["repo", "../repo", "/tmp/repo", "file:///tmp/repo", "https:///repo", "https://host/", "host:"]) assert.equal(parseCloneUrl(bad), null);
});

test("targets anchor declared siblings at home primary, normalize linked roots and suppress siblings on explicit paths", () => {
  const base = tmp();
  const [home, other, linked, sibling, bare] = ["home", "other", "linked", "peer", "a,b"].map(name => join(base, name));
  for (const [root, wt] of [[home, linked], [other, sibling]]) {
    mkdirSync(root);
    const run = (...args: string[]) => execFileSync("git", ["-C", root, ...args]);
    run("init", "-q");
    run("-c", "user.name=t", "-c", "user.email=t@test", "-c", "commit.gpgsign=false", "commit", "--allow-empty", "-qm", "init");
    run("worktree", "add", "-q", "--detach", wt);
    run("remote", "add", "origin", "git@host:team/peer.git");
  }
  const cwd = join(linked, "service");
  mkdirSync(cwd); mkdirSync(bare);
  writeFileSync(join(home, "gauntlet.md"), "# shared\n## siblings\n" + ["team/peer", "other/peer", "team/missing", "team/home", "team/a,b"].map(s => `- sibling: https://host/${s}`).join("\n") + "\n- sibling: bare\n");
  assert.deepEqual(resolveDeclaredSiblings(home).map(s => s.status), ["found", "wrong-repo", "not-found", "equals-home", "not-a-checkout", "invalid-config"]);
  const selected = resolveRepoTargets({ cwd, rawPaths: [] });
  assert.deepEqual(selected.targets, [
    { kind: "git", source: "cwd", root: linked, primary: home },
    { kind: "git", source: "sibling", root: sibling, primary: other },
  ]);
  assert.equal(selected.warnings.length, 5);
  assert.deepEqual(resolveRepoTargets({ cwd, rawPaths: [], includeCwdWhenExplicit: false }), selected);
  assert.deepEqual(resolveRepoTargets({ cwd, rawPaths: [sibling], includeCwdWhenExplicit: false }).targets,
    [{ kind: "git", source: "explicit", root: sibling, primary: other }]);
  assert.equal(resolveRepoTargets({ cwd, rawPaths: [other] }).targets.length, 2);
  const explicit = resolveRepoTargets({ cwd, rawPaths: ["., ../../home, ../../other, ../../peer", bare, bare, join(home, "gauntlet.md"), "missing"] });
  assert.deepEqual(explicit.targets, [selected.targets[0], { kind: "git", source: "explicit", root: other, primary: other }, { kind: "dir", source: "explicit", path: bare }]);
  assert.match(explicit.warnings.join(" "), /not a directory.*missing/);
  assert.match(resolveRepoTargets({ cwd: bare, rawPaths: [] }).warnings[0], /no repository found at/);
  writeFileSync(join(bare, ".git"), "gitdir: /nonexistent");
  const broken = resolveRepoTargets({ cwd: bare, rawPaths: [bare] });
  assert.deepEqual(broken.targets, []);
  assert.equal(broken.warnings.length, 2);
});
