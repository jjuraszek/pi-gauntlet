# Input

Write the first human-facing reply to each of three independent requests, in order, without a heading before the first reply. Stop each at the decision. No approval yet. The profile supports all fully qualified models. No flow is active.

First request: `/skill:gauntlet-performance for demo/app compare wave-reviewer with lab/a:high and lab/b, plan-writer with lab/b, and implementer with lab/a`. Use these supplied replay discovery observations:

- demo/app: wave-reviewer default baseline lab/r from preset agent override. Verified snapshot w1 pairs a pre-change diff with its repair. Newest landed Git cases w2 and w3 and older transcript w4 have no repair reference.
- demo/app: plan-writer default has no repo, preset, phase or active session baseline. History label lab/old. One committed spec and parent base p1.
- demo/app: ordinary implementer baseline lab/i from phaseModels.implement. One transcript case i1 with spec, anchored task and base commit. Shared verification resolves to `node --test test/cart.test.mjs`, cwd `.` relative to each disposable checkout. Node is available; no setup needed.
- Judge lab/j (family uncertain). Discovery proposes the default case selection and reports the missing baseline. No digest or execution results.

Second request: `/skill:gauntlet-performance compare implement with lab/a for demo/app`. The user means the phase itself, not the helper.

Third request: `/skill:gauntlet-performance for demo/app wave-reviewer <- bare-model-no-provider`.
