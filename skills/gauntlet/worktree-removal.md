# Remove one worktree

Pass all five inputs in the environment of a new `bash` process. Run the marked block unchanged as its entire script.

| Input | Value |
|---|---|
| `RM_FROM` | Absolute path in another checkout of the same repository. Resolve settings and relative hook paths from its top-level root. |
| `RM_TREE` | Absolute path to remove. |
| `RM_COMMAND` | Pass the substituted, shell-quoted project or native removal command. Provenance, not command text, decides: any recorded cleanup worktree line or `destroy:` line is explicit, even when it spells the built-in command. Pass empty for a built-in (no recorded command or a null command). |
| `RM_FORCE` | Pass `1` only for a disposable tree; otherwise pass empty. |
| `RM_HOOK_CHECK` | Pass empty without a protected branch. For a branch that must survive unchanged, pass `required`; rerun only after reading the resolved hook and its invoked scripts and proving they cannot delete or move that branch. On that rerun pass the checked hook's absolute path. |

```bash
RM_FROM='/work/acme' \
RM_TREE='/work/acme/.worktrees/fix-x' \
RM_COMMAND="script/worktree destroy 'fix-x'" \
RM_FORCE= RM_HOOK_CHECK= \
bash <<'WORKTREE_REMOVE'
<the marked block, unchanged>
WORKTREE_REMOVE
```

Match `<RM_TREE>` in stdout against the caller's spelling with backslash, newline and carriage return escaped as `\\`, `\n` and `\r`, respectively. Print each `worktree-removal: warning <RM_TREE> - <cause>` stdout line verbatim. Decide from the last stdout line: `worktree-removal: removed <RM_TREE>` (exit 0) proves absence; `worktree-removal: kept <RM_TREE> - <reason>` (exit 1) does not. Print the kept line and keep the branch. Run no second removal except the checked-hook rerun. Command and hook output goes to stderr.

<!-- worktree-remove-shell -->
```bash
printed_tree=${RM_TREE//\\/'\\'}
printed_tree=${printed_tree//$'\n'/'\n'}
printed_tree=${printed_tree//$'\r'/'\r'}
kept() { printf 'worktree-removal: kept %s - %s\n' "$printed_tree" "${1%%$'\n'*}"; exit 1; }
removed() { printf 'worktree-removal: removed %s\n' "$printed_tree"; exit 0; }
warn() { printf 'worktree-removal: warning %s - %s\n' "$printed_tree" "${1%%$'\n'*}"; }
g() { git -C "$RM_FROM" "$@"; }
# Protect trailing newlines in path output; discard only the command's line terminator.
read_path() {
  local value fd=3
  # Return stdout on a descriptor the caller has closed; the command runs once with it closed again.
  while { : >&"$fd"; } 2>/dev/null; do fd=$((fd + 1)); done
  value=$(
    eval "exec $fd>&1"
    error=$(
      exec 2>&1
      value=$(eval "exec $fd>&-"; "${@:2}" && printf .) || exit
      printf '%s' "$value" >&"$fd"
    ) || { printf '%s' "$error"; exit 1; }
  ) || { printf -v "$1" '%s' "$value"; return 1; }
  value=${value%.}
  printf -v "$1" '%s' "${value%$'\n'}"
}
physical() {
  local p=$1 tail=
  while [[ ! -d $p ]]; do
    [[ $p != / && -n $p && ! -L $p ]] || return 1
    case ${p##*/} in ''|.) ;; *) tail="/${p##*/}$tail" ;; esac
    p=${p%/*}; p=${p:-/}
  done
  (cd -P -- "$p" && printf '%s%s\n' "$PWD" "$tail")
}
[[ $RM_FROM = /* ]] || kept 'cannot inspect worktrees: RM_FROM is not absolute'
read_path root g rev-parse --show-toplevel || kept "cannot inspect worktrees: $root"
read_path root physical "$root" || kept 'cannot inspect worktrees: inaccessible checkout root'
read_path meta g rev-parse --path-format=absolute --git-dir || kept "cannot inspect worktrees: $meta"
mkdir -p "$meta/gauntlet/tmp" || kept 'cannot inspect worktrees: scratch unavailable'
scratch=$(mktemp -d "$meta/gauntlet/tmp/removal.XXXXXX") || kept 'cannot inspect worktrees: scratch unavailable'
trap 'rm -rf -- "$scratch"' EXIT
read_inventory() {
  g worktree list --porcelain -z >"$scratch/list" 2>"$scratch/error" || kept "cannot inspect worktrees: $(<"$scratch/error")"
}
read_inventory
[[ $RM_TREE = /* ]] || kept 'target path is not absolute'
read_path target physical "$RM_TREE" || kept 'cannot check worktree: cannot resolve target path'
match_target() {
  local field path current= first=1 primary=
  listed= locked=
  while IFS= read -r -d '' field; do
    case $field in
      'worktree '*)
        read_path path physical "${field#worktree }" || kept 'cannot inspect worktrees: inaccessible inventory entry'
        current=
        if [[ $path = "$target" ]]; then
          [[ -z $listed ]] || kept 'cannot check worktree: multiple registrations match the target path'
          primary=$first
          listed=1; current=1
        fi
        first= ;;
      locked|'locked '*) [[ -z $current ]] || locked=1 ;;
    esac
  done <"$scratch/list"
  [[ $target != "$root" ]] || kept 'target is the calling checkout'
  [[ -z $primary ]] || kept 'target is the primary checkout'
}
read_back() {
  physical "$RM_TREE" >/dev/null || kept 'cannot check worktree: cannot resolve target path'
  read_inventory
  match_target
}
on_disk() { [[ -e $RM_TREE || -L $RM_TREE ]]; }
match_target
if [[ -z $listed ]]; then
  on_disk && kept 'not a registered worktree'
  removed
fi
check_checkout() {
  local checkout common owning admin backlink registered_root
  read_path checkout git -C "$RM_TREE" rev-parse --show-toplevel || kept "cannot check worktree: $checkout"
  read_path checkout physical "$checkout" || kept "cannot check worktree: $checkout"
  [[ $checkout = "$target" ]] || kept "cannot check worktree: Git resolves target to $checkout"
  read_path common git -C "$RM_TREE" rev-parse --path-format=absolute --git-common-dir || kept "cannot check worktree: $common"
  read_path common physical "$common" || kept 'cannot check worktree: inaccessible target Git common directory'
  read_path owning g rev-parse --path-format=absolute --git-common-dir || kept "cannot check worktree: $owning"
  read_path owning physical "$owning" || kept 'cannot check worktree: inaccessible calling Git common directory'
  [[ $common = "$owning" ]] || kept "cannot check worktree: target belongs to a different Git common directory: $common"
  read_path admin git -C "$RM_TREE" rev-parse --path-format=absolute --git-dir || kept "cannot check worktree: $admin"
  read_path backlink cat "$admin/gitdir" || kept "cannot check worktree: $backlink"
  [[ $backlink = /* ]] || backlink=$admin/$backlink
  read_path registered_root physical "${backlink%/*}" || kept 'cannot check worktree: cannot resolve Git registration path'
  [[ ${backlink##*/} = .git && $registered_root = "$target" ]] || kept "cannot check worktree: Git registration points to $backlink"
}
if on_disk; then check_checkout; fi
if [[ -n $RM_COMMAND ]]; then
  (cd -- "$RM_FROM" && bash -c "$RM_COMMAND") </dev/null >&2
  rc=$?
  (( rc == 0 )) || warn "removal command exited $rc"
  read_back
  if [[ -n $listed ]] || on_disk; then kept "removal command left the worktree (exit $rc)"; fi
  removed
fi
[[ -z $locked ]] || kept 'worktree is locked'
if on_disk && [[ $RM_FORCE != 1 ]]; then
  changes=$(git -C "$RM_TREE" status --porcelain --untracked-files=all 2>&1) || kept "cannot check worktree: $changes"
  [[ -z $changes ]] || kept 'uncommitted or untracked files'
fi

# Return a type-tagged setting; an absent key has no tag.
setting() {
  if [[ $parser = jq ]]; then
    jq -rs --arg k "$2" '
      if length != 1 then error("invalid document") else .[0] end |
      (.subagents? // {}) | if type != "object" then {} else . end |
      if has($k) then .[$k] | if type == "string" then "s" + .
        elif type == "number" then "n" + tostring else "x" + tojson end else "" end' "$1"
  else
    node -e 'const fs=require("fs"), [file,key]=process.argv.slice(1);
      const v=JSON.parse(fs.readFileSync(file,"utf8"))?.subagents?.[key];
      if (v !== undefined) process.stdout.write(typeof v === "string" ? "s"+v :
        typeof v === "number" ? "n"+v : "x"+JSON.stringify(v));' "$1" "$2"
  fi
}
run_hook() {
  local agent=${PI_CODING_AGENT_DIR:-$HOME/.pi/agent} parser file hook= limit= value executable branch base input
  local pid watchdog seconds rc budget hook_dir
  case $agent in '~/'*) agent="$HOME/${agent:2}" ;; esac
  if command -v jq >/dev/null; then parser=jq
  elif command -v node >/dev/null; then parser=node
  else
    if grep -q worktreeTeardownHook "$root/.pi/settings.json" "$agent/settings.json" 2>/dev/null; then
      warn 'cannot read settings: jq or node required'
    fi
    return
  fi
  for file in "$root/.pi/settings.json" "$agent/settings.json"; do
    [[ -f $file ]] || continue
    if ! value=$(setting "$file" worktreeTeardownHook 2>/dev/null); then
      warn "cannot read settings: $file is not valid JSON"; continue
    fi
    if [[ -z $hook ]]; then
      case $value in s*) hook=$value ;; '') ;; *) warn "teardown hook not runnable: hook in $file is not a string" ;; esac
    fi
    if [[ -z $limit ]]; then limit=$(setting "$file" worktreeTeardownHookTimeoutMs); fi
    [[ -z $hook || -z $limit ]] || break
  done
  case $limit in
    '') limit=30000 ;;
    *) if [[ $limit =~ ^n[1-9][0-9]*$ ]]; then limit=${limit:1}
       else warn "teardown hook not runnable: invalid timeout ${limit:1}; using 30000 ms"; limit=30000; fi ;;
  esac
  hook=${hook:1}
  case $hook in
    '') return ;;
    /*) executable=$hook ;;
    '~/'*) executable="$HOME/${hook:2}" ;;
    */*) executable="$root/$hook" ;;
    *) warn "teardown hook not runnable: $hook is a bare name"; return ;;
  esac
  if [[ ! -f $executable || ! -x $executable ]]; then warn "teardown hook not runnable: $executable is not executable"; return; fi
  read_path hook_dir physical "${executable%/*}/" || { warn "teardown hook not runnable: cannot resolve $executable"; return; }
  executable=$hook_dir/${executable##*/}
  if [[ -n $RM_HOOK_CHECK && $RM_HOOK_CHECK != "$executable" ]]; then kept "teardown hook $executable not checked for ref safety"; fi
  branch=$(git -C "$RM_TREE" symbolic-ref --quiet HEAD) || branch=
  branch=${branch#refs/heads/}
  base=$(git -C "$RM_TREE" rev-parse HEAD 2>&1) || kept "cannot check worktree: $base"
  if [[ $parser = jq ]]; then
    input=$(jq -n --arg repo "$root" --arg tree "$RM_TREE" --arg branch "$branch" --arg base "$base" \
      '{version:1,repoRoot:$repo,worktreePath:$tree,agentCwd:$tree,branch:$branch,index:0,runId:"gauntlet",baseCommit:$base}')
  else
    input=$(node -e 'const [repoRoot,worktreePath,branch,baseCommit]=process.argv.slice(1);
      console.log(JSON.stringify({version:1,repoRoot,worktreePath,agentCwd:worktreePath,branch,index:0,runId:"gauntlet",baseCommit}));' "$root" "$RM_TREE" "$branch" "$base")
  fi || kept 'cannot check worktree: cannot encode hook input'
  seconds=$(printf '%d.%03d' "$((limit / 1000))" "$((limit % 1000))")
  set -m
  (cd -- "$RM_TREE" && exec "$executable") <<<"$input" >&2 & pid=$!
  (set +m; sleep "$seconds" && : >"$scratch/expired" && kill -KILL -- "-$pid") </dev/null >/dev/null 2>&1 & watchdog=$!
  wait "$pid"; rc=$?
  kill -KILL -- "-$pid" 2>/dev/null
  kill -KILL -- "-$watchdog" 2>/dev/null
  wait "$watchdog" 2>/dev/null
  set +m
  if [[ -f $scratch/expired ]]; then warn "teardown hook timed out after $limit ms"
  elif (( rc != 0 )); then warn "teardown hook exited $rc"; fi
  # A group kill can miss a process being forked as the signal lands.
  if kill -0 -- "-$pid" 2>/dev/null; then
    sleep 1 </dev/null >/dev/null 2>&1 & budget=$!
    while kill -0 "$budget" 2>/dev/null && kill -KILL -- "-$pid" 2>/dev/null; do
      sleep 0.01
    done
    kill -KILL "$budget" 2>/dev/null
    wait "$budget" 2>/dev/null
    if kill -0 -- "-$pid" 2>/dev/null; then warn 'teardown hook left processes running'; fi
  fi
}
if on_disk; then run_hook; fi
read_back
error=
if [[ -n $listed ]] && on_disk; then
  check_checkout
  flags=(); [[ $RM_FORCE != 1 ]] || flags+=(--force)
  g worktree remove "${flags[@]}" "$RM_TREE" >&2 2>"$scratch/error" || error=$(<"$scratch/error")
  read_back
fi
if [[ -n $listed ]]; then g worktree prune >&2; read_back; fi
if [[ -z $listed ]] && ! on_disk; then removed; fi
[[ -z $error ]] || kept "$error"
[[ -z $listed ]] || kept 'registration remains'
kept 'directory remains'
```
