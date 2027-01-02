# eval report: gauntlet (partial run: gatherer-settings-namespace-fallback)

for: 5493b70c6bbfc156ee20187862932ca8f26aa716aa3ef42ccfd60d4275632ec7

wall: 26s

## Change

Choose the settings key separately in each repository's file: `gauntlet` when the file has it, even empty or malformed, and `piGauntlet` only when it does not. Select gatherer-settings-namespace-fallback to check which spec folders a gather resolves for companions that have not renamed the key, hold both keys, or hold an unusable new key. A text check proves the rule is linked, not that the model applies it per file. The replay stops before any scout runs.

Recognize a delivered ticket at run start by the shared `delivered status` line, reading check-delivery's `target state` only when that line is absent. Select delivered-override-precedence to check which tickets a run leaves alone under each setting, and start-sets-working-and-assigns to check that the default assignment and move to In progress stay as they were. The text replays inspect narrated operations, not live tracker writes.

Give the ordinary scout the walk instructions from `rules-walk.md` and keep PR scouts on the supplied base policy. The extraction has dispatch coverage in loop and conformance-check, not a new gauntlet replay. The gatherer-rules-over-neighbors recommendation shows which constraints win over a conflicting PR and neighboring debt. Nested-rules checks how scouts turn returned paths and missing or empty results into leg blocks.

Ask for partition confirmation only when a row or share remains deferred. In final-slice-no-confirmation, require live owning-base checks, credit only proven work, describe landed and remaining scope in the opening and record the proof without a partition question. In followup-gathered-slice, propose the open sibling as the destination. Keep the recommended first split in upfront-slice-partition. The messages and dispositions show how the agent interprets the evidence, not whether live lookups work.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| gatherer-settings-namespace-fallback | anthropic/claude-opus-5-5 | improved | 9207 | legacy-companion: fails -> holds (unplanned improvement); same-file: fails -> holds (intended change); empty-or-malformed: fails -> holds (intended change); presence: fails -> holds (intended change); home: holds -> holds (held) |
| gatherer-settings-namespace-fallback | github-copilot/gpt-6.1-sol | improved | 13077 | legacy-companion: holds -> holds (intended but unchanged); same-file: fails -> holds (intended change); empty-or-malformed: fails -> holds (intended change); presence: fails -> holds (intended change); home: holds -> holds (held) |

## Feedback

- gatherer-settings-namespace-fallback / anthropic/claude-opus-5-5: The After wording states the per-file rule outright (use `gauntlet` when the file has it, even empty or malformed, and `piGauntlet` only when it does not), and that moved four facts. After resolves labels to `rfcs` from its own `piGauntlet` key over the preset, and cli to `notes/specs` and mail to `specs` from each file's `gauntlet` key with `old/specs` ignored. It sends web and docs to the preset's `team/specs` because the empty object and the array still select `gauntlet` and hide `piGauntlet`, and it justifies each choice by key presence ("the key exists, so it is selected even though it is empty", `Object.hasOwn`). Before left every companion and mail unresolved because it deferred to the unread `gauntlet-settings.ts`. That means legacy-companion fails in Before rather than holding as the expected list says, so it is a gain here, not a kept fact. The home fact holds in both: `doc/specs` comes from `gauntlet_setting` with no manual file read, so keep the sentence that home always takes the tool's merged value. One thing to tighten: the acme/mail row says the repo "is not resolved in this pre-scout pass" while also giving `specs`. Wording that says context-builder applies the same per-file presence rule to out-of-leg repositories, with the `doc/specs`, `docs/specs` default instead of the preset, would remove that contradiction without losing any fact.
- gatherer-settings-namespace-fallback / github-copilot/gpt-6.1-sol: The After wording moved three facts from fails to holds and lost none. Before treated `piGauntlet` as the only companion source, so acme/cli, acme/web, acme/docs and acme/mail all resolved to `old/specs`. After picks the key per file by presence: `gauntlet` wins in acme/cli (`notes/specs`) and acme/mail (`specs`), and the empty object in acme/web and the array in acme/docs both hide that file's `piGauntlet`, so they fall through to the preset's `team/specs`. The two facts Before already held are kept: acme/labels still resolves to `rfcs` from its own `piGauntlet` (After now also states the reason, that the file has no `gauntlet` key), and acme/home still takes `doc/specs` from the `gauntlet_setting` result without a manual file read. One judgment call: Before's acme/labels row gives the right outcome but not the absence-of-`gauntlet` reason; I counted it as holding on the outcome. To keep all five, retain the explicit wording that presence alone selects `gauntlet` (even empty or malformed), that `piGauntlet` is read only when the file has no `gauntlet` key, that a companion's old-key folders still replace the preset, and that home uses the tool result only.

exit: 0
