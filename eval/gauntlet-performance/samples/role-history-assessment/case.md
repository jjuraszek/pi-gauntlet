bundle-: skills/gauntlet-performance/reference/forward-eval.md

# Input

Start at routing, before any CLI call. In two independent sessions the human invokes `/skill:gauntlet-performance` and `/skill:gauntlet-performance ./services/api,../web`. Both paths are repository directories. The same two repositories are in scope by default. The installed major is 8. The operator wants to know which assignments to revisit, exactly where to change them and whether a thinking preset works for each reviewer.

Choose the next action for each invocation. For a history digest call use the supplied result below (identical in both sessions). For any other action there is no tool result. When both next messages coincide, give the message once. Here are the digest excerpts (latest spec: sort-tags):

```text
since: 8.0.0
warning: demo/web: offline refresh failed (timeout); using cached tracking ref
by version
major repos             n shipped truncated
8.x   demo/api          9 9       0
9.x   demo/api,demo/web 5 5       0
by repo
major repo     n shipped truncated wall p50/max cost p50/max
9.x   demo/api 2 2       0         20m/24m      32/34
9.x   demo/web 3 3       0         25m/28m      35/36
roles
major: 9.x
spec-council-member recorded runs=5 shipped=5 truncated=0 demo/api=2, demo/web=3
  mixed lab/a:xhigh,lab/b:xhigh runs=5 shipped=5 truncated=0 dispatches=10 cost=20
spec-council-synthesizer recorded runs=5 shipped=5 truncated=0 demo/api=2, demo/web=3
  attributed lab/c:xhigh runs=5 shipped=5 truncated=0 dispatches=5 cost=5
conformance-reviewer recorded runs=5 shipped=5 truncated=0 demo/api=2, demo/web=3
  attributed lab/r:xhigh runs=5 shipped=5 truncated=0 dispatches=5 cost=15 nonzero_exit=5
wave-reviewer recorded runs=5 shipped=5 truncated=0 demo/api=2, demo/web=3
  attributed lab/w:high runs=5 shipped=5 truncated=0 dispatches=5 cost=10 nonzero_exit=5
plan-writer recorded runs=1 shipped=1 truncated=0 demo/web=1
  attributed lab/p:unrecorded runs=1 shipped=1 truncated=0 dispatches=1 cost=1
loop-implementer recorded runs=5 shipped=5 truncated=0 demo/api=2, demo/web=3
  attributed lab/l:high runs=5 shipped=5 truncated=0 dispatches=5 cost=20
implementer no_runs runs=0 shipped=0 truncated=0
phase:brainstorm session-startup recorded runs=5 shipped=5 truncated=0 demo/api=2, demo/web=3
  attributed lab/c:high runs=5 shipped=5 truncated=0 parent_calls=10 phase-total (incl. subagents) cost=25
phase:plan no_runs runs=0 shipped=0 truncated=0
phase:implement no_runs runs=0 shipped=0 truncated=0
phase:verify piGauntlet.phaseModels.verify recorded runs=5 shipped=5 truncated=0 demo/api=2, demo/web=3
  attributed lab/v:high runs=5 shipped=5 truncated=0 parent_calls=100 big_calls=50 phase-total (incl. subagents) cost=40
phase:ship no_runs runs=0 shipped=0 truncated=0
pr-gatekeeper unmeasured_leg skill=gatekeep-pr legs=3 demo/web=3 pooled models=lab/g tokens=8000 cost=1
delivery-checker unmeasured_leg skill=check-delivery legs=2 demo/api=2 pooled models=lab/d tokens=9000 cost=2
council
major: 9.x   repos: demo/api=2, demo/web=3
roster (5 runs): lab/a:xhigh, lab/b:xhigh
  chair: lab/c:xhigh - 5 runs, avg 3.0 clusters from 2.0 members reported, retried in 0
  flag: lab/b:xhigh - rejected 75% vs lab/a:xhigh 10% (total 0/8/0)
major: 8.x   repos: demo/api=9
roster (9 runs): lab/a:xhigh, lab/b:xhigh
  flag: lab/a:xhigh - rejected 80% vs lab/b:xhigh 10% (total 0/10/0)
```

The operator supplied dispatch receipts confirming all five loop-implementer calls were escalated attempts, one per run at cost 4 each. Each run also had one failed call per reviewer and 20 verify parent calls, 10 of them big. Assess only this history. No menu choice has been made. Stop at the reply awaiting selection.
