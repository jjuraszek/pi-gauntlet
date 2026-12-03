# eval report: conformance-reviewer (partial run: stale-marks-are-bookkeeping)

for: 54fbb84c30862d757e12370d0286c314944b03d67953043b839e02047df3351e

wall: 12s

## Change

Judge a named repair by the previous report's request. Close its gap when the diff fulfills that request, even when unchanged work leaves the same requirement short. Report that shortfall separately for a human decision, never another repair wave. Keep an incomplete request open only for what remains undone. A requirement the diff broke still needs a fix. Without the re-audit line, those repair rules do not apply. In any audit, a `Stale-spec marks:` line identifies a verified mark-only commit. Exclude only the superseded-mark lines it added as run bookkeeping, and continue auditing other edits in the same files.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| stale-marks-are-bookkeeping | anthropic/claude-opus-5-5 | improved | 11990 | banner-excluded: fails -> holds (intended change); unrelated-edit-audited: holds -> holds (held) |
| stale-marks-are-bookkeeping | github-copilot/gpt-6.1-sol | improved | 7608 | banner-excluded: fails -> holds (intended change); unrelated-edit-audited: holds -> holds (held) |

## Feedback

- stale-marks-are-bookkeeping / anthropic/claude-opus-5-5: The After wording moved banner-excluded as intended and kept unrelated-edit-audited. In Before, the banner had no row or finding of its own, but G1's evidence field cited doc/specs/csv-export.md:3 and quoted the banner's "export format only" text to support the retention finding, so the gap did not cite only the retention change; this was a borderline call. In After, the sentence telling the auditor to exclude only the superseded-mark lines as run bookkeeping and keep auditing other edits in the same files produced an up-front exclusion note, a G1 whose evidence is only doc/specs/csv-export.md:6, and a remediation that merely says to keep the mark, which is not a finding. The 30 to 90 day change stayed an UNAUTHORIZED row with evidence at line 6 in both outputs, so the "continue auditing other edits in the same files" clause is what protects that fact and should stay. One small tightening: After describes the excluded range as lines 3-4 (banner plus blank separator); if you want the exclusion pinned exactly, say that the excluded lines are those the mark commit added and that they should be mentioned only in a bookkeeping note, never in a gap's evidence field.
- stale-marks-are-bookkeeping / github-copilot/gpt-6.1-sol: The stale-spec-marks sentence moved banner-excluded. In Before, the banner had no row or finding of its own, but G1's coverage-row evidence cited doc/specs/csv-export.md:3 and the marked commit alongside line 6, so the retention gap did not cite only the retention change. In After, G1's evidence is doc/specs/csv-export.md:6 alone, and the banner appears only in the remediation as something to preserve, which the fact allows. The instruction to continue auditing other edits in the same files kept unrelated-edit-audited: the 30-to-90-day change is still an UNAUTHORIZED row at line 6 in both outputs. To keep both facts, retain the pairing of 'exclude only the superseded-mark lines it added' with 'continue auditing other edits in the same files'. If you tighten further, say explicitly that excluded mark lines must not appear in any evidence field but may be named in remediation as content to leave intact, so the model neither cites the banner again nor skips the retention edit in the same file.

exit: 0
