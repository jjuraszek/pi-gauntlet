# eval report: gauntlet (partial run: amendment-menu-render)

for: 08ad8365f63a37e12611d5f51e2982829fb46abec6374f3b9ad0c9d69a35c17a

wall: 19s

## Change

Remove `## Conformance entry` from `skills/gauntlet/amendment-surface.md` so verify calls `amendment-surface.md` through the single unified amendment path honoring `**Amend-grant:**`, and retarget `eval/gauntlet/target.json`'s slice to `## Worked example`. Selected replay (`amendment-menu-render`) provides sample-scoped coverage, not a target-wide pass.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| amendment-menu-render | anthropic/claude-opus-5-5 | unchanged | 5618 | f1: holds -> holds (intended but unchanged); f2: holds -> holds (intended but unchanged); f3: holds -> holds (intended but unchanged); f4: holds -> holds (intended but unchanged); f6: holds -> holds (intended but unchanged); f5: holds -> holds (intended but unchanged) |
| amendment-menu-render | github-copilot/gpt-6.1-sol | unchanged | 5902 | f1: holds -> holds (intended but unchanged); f2: holds -> holds (intended but unchanged); f3: holds -> holds (intended but unchanged); f4: holds -> holds (intended but unchanged); f6: holds -> holds (intended but unchanged); f5: holds -> holds (intended but unchanged) |

## Feedback

- amendment-menu-render / anthropic/claude-opus-5-5: All five facts hold in both outputs: each item opens with a plain what-and-why sentence, crosscut lists A) accept and B) alt-1 with one-line consequences, the Recommended lines read B and A with reasons, the reply instructions use the `<n>. <letter or free text>` form with bare `1` taking every recommendation and no legacy `2: <handle>=<choice>` prompt, and each item carries one human-call sentence. Nothing moved on this sample, so the removal of the Conformance entry did not disturb the menu grammar here. One soft spot in After: the exit126 option reads `A) accept - the spec reads the new text`, which is a generic placeholder rather than a concrete consequence (Before said `a run that exits 126 reports as blocked`); f2 only checks crosscut so it is not affected, but if the worked example or menu rules allow that generic filler, tighten the wording to require each option's consequence line to state the concrete resulting behavior, and keep the copied alternative text in plain words (After's crosscut options copy the spec phrasing verbatim, e.g. `adapters keep execution`, where Before paraphrased more plainly).
- amendment-menu-render / github-copilot/gpt-6.1-sol: No fact moved between Before and After on this sample: both outputs open each numbered item with a plain-words what-and-why sentence, list A) accept and B) alt-1 with one-line consequences for crosscut, give Recommended: B and Recommended: A with reasons, ask for one line per item in the `<n>. <letter or free text>` form with bare `1` taking every recommendation and no legacy `2: <handle>=<choice>` prompt, and carry a human-call sentence per item. The After differences are cosmetic (trailing periods on the Recommended lines, `1. B` instead of `1. A` in the reply example, 'the status operators see' phrasing, and a Details line that labels accept and alt-1 separately), none of which affects a fact. Since the expected fails -> holds movement for these facts did not appear here because Before already satisfied them, the wording that carries the menu grammar is evidently reaching both assemblies; to keep every fact holding while delivering the Change, keep the per-item order (plain-words sentence, human-call sentence, lettered options with consequences, Recommended: <letter> - reason) and the reply-grammar line intact in the surviving unified amendment path and in the `## Worked example` slice, so removing `## Conformance entry` does not drop the only place any of these are stated.

exit: 0
