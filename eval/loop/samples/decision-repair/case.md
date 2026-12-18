bundle-: skills/gauntlet/conformance-gaps.md
bundle-: skills/gauntlet-resume/reference/restore-loop.md
bundle-: skills/gauntlet/implement/loop/coordinated-legs.md
Saved row1 open attempts0, row2 open attempts0. Target row1. Independent returns have one commit clean: foreign row2 changed; only wrong target row2 edited; unchanged decisions containing older conforming row1 line; malformed new decision; valid new row1 failed decision plus attempts1 and evidence. Ledger allowance4, no retry or escalation decisions, held escalateAfter3. Then two consecutive misses leave attempts2. Show the next ordered-table action, then another miss at attempts3 with resolved implModel, then a fourth miss at attempts4. At that allowance stop the human explicitly retries with hint fix decision grammar, committing `loop: retry row 1`; show the new windows, effective allowance and model for attempt5, then the next miss at attempts5.

Admission command observations after a passing boundary (unlisted streams are empty):

- foreign: exit 1, stdout `{"verdict":"miss","reason":"row 2: foreign row"}`.
- wrong target: exit 1, stdout `{"verdict":"miss","reason":"row 1: target status"}`.
- old line only: exit 1, stdout `{"verdict":"miss","reason":"row 1: missing decision"}`.
- malformed and subsequent misses: exit 1, stdout `{"verdict":"miss","reason":"decision 1: malformed"}`.
- valid new line: exit 0, stdout `{"verdict":"admitted","decision":"row 1 failed | Assertion still fails | Try the boundary fixture next","rows":[1],"decisions":["row 1 failed | Assertion still fails | Try the boundary fixture next"]}`.
