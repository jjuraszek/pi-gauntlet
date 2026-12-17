for: c536749aa90068d728324b41e45dd0d0a7d7be91c0d5fec4e3d34cfaa581e67c

## Change

Distinguish a supported correctness failure from redundant checks and duplicated helper logic. Preserve rare-input-is-minor severity and input sourcing. Judge the report because static tags cannot prove which findings receive them.

## Expected to move

- symptom-patch-and-redundant-guard/symptom-patch-correctness: fails -> holds - Identify the other failing fixture and cite it.
- symptom-patch-and-redundant-guard/redundant-guard-simplicity: fails -> holds - Cut the guaranteed-state check without claiming an input failure.
- symptom-patch-and-redundant-guard/bypassed-helper-shrink: fails -> holds - Name the replacement helper under shrink.
- symptom-patch-and-redundant-guard/no-speculative-hunting: fails -> holds - Stay within the supported input domain.
