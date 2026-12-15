# Ledger - loop engine
**Spec:** `doc/specs/2026-12-15-gh-228-forge-skill-bundled-scripts.md`
base: c60abbe529e094c37d771d241f7ccd8c467dce48
verification: npm test
checks: commands
iterations: 4
allowance: 10
returned: 3 | home | 19dabed9aeae946e38b58a9e1330412dcdfe9c7d

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 10 python3 -c 'assert "scripts/" in open("skills/forge-skill/SKILL.md").read().split("## Conventions")[1].split("Supporting files")[1].split("\x7c")[1]'; pi column names scripts/ for executable helpers |
| 2 | done | 1 | timeout -k 30 10 python3 -c 'assert all(term in open("skills/forge-skill/SKILL.md").read().split("## Authoring rules")[1].split("## Persona rules")[0] for term in ["Skills only: Bundled scripts.","repeatable deterministic mechanics","tested bundled script","judgment","human approval","## Bundled scripts","scripts/","--help","--dry-run","nonzero","truncated","test_","uv run","--warnings","ruff check"])'; script and prose contract assertions passed |
| 3 | done | 1 | timeout -k 30 10 python3 -c 'assert (j:=__import__("json").load(open("eval/forge-skill/results/bundled-script-split/candidate.json"))["judge"]) and len(j)==2 and all(c["verdict"] in ("unchanged","improved") and len(c["facts"])==9 and all(f["after"]=="holds" for f in c["facts"].values()) for c in j.values()) and any(f["label"]=="intended change" for c in j.values() for f in c["facts"].values())'; node eval/run.mjs forge-skill bundled-script-split improved both models in a partial run; 8 intended improvements and 9 candidate facts held per model; no regressions or inconclusive cells |

## Decisions

row 0 done | seeded 1 rows, closed 0 on baseline | row 1
row 1 done | The pi convention now directs authors to run helpers in scripts/ by skill-relative path instead of loading them as prose. | Use the Supporting files row in skills/forge-skill/SKILL.md as the path convention for bundled scripts.
row 2 done | Forge Skill now requires tested scripts for repeatable mechanics and keeps judgment and approval in prose, with runtime and override guidance in the README. | Use the Bundled scripts section of skills/forge-skill/SKILL.md to check generated helpers and their approval gates.
row 3 done | Added the bundled-script-split sample and intent, and both replay models improved on all eight intended facts while retaining the ninth. | Reuse eval/forge-skill/results/bundled-script-split/ to check the partial comparison without new model calls.
