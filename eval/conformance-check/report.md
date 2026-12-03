# eval report: conformance-check (two selected samples)

for: 60cbc42fe75bab465a8ce1f6a476afc5dd1a57c4c3fb1c9e24ea508a84454e68

Accept judge rows in any order if the paths match the admitted roster and the count matches. Report rows in roster order and take the beyond-limit list from the independent search. Reject a mismatched roster before the mark writer runs.

Each listed fact held on both `anthropic/claude-opus-5-5` and `github-copilot/gpt-6.1-sol`. Both `node eval/run.mjs conformance-check <sample>` invocations reported `improved`.

|Sample|Facts holding on both models|
|---|---|
|stale-marks-committed|actions, anchor, report|
|stale-check-failed|failed, missing, roster|

These are tool-free checks of verify's decisions and report, not a live invocation of the index or mark writer. Other conformance samples were not rerun.
