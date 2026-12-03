# Marking superseded specs

Write marks only in [verify's stale-spec check](../stale-specs.md), never at design time. A phrase hit nominates a candidate; the judge compares the earlier spec with the run's spec and diff. Mark only a `stale` verdict, through the mark writer, in a resolved spec folder of the run's checkout. List a stale spec outside those folders and leave it unedited.

- Insert one banner per successor after the title and a blank line:

  ```markdown
  > **Superseded by:** [<repo-relative path to successor>](<href relative to THIS file>) - <scope>
  ```

- Use the successor's repo-relative path as the visible label. Compute the href from the predecessor's directory. Same directory: `[doc/specs/B.md](./B.md)`.
- Write `fully` or the named superseded sections after ` - `, e.g. `"Settings resolution" section only`. The scope carries no leading dash.
- Append below existing mark lines and blockquote lines directly under the title. A free-form supersession sentence outside that block may end up below the new mark. Never rewrite, migrate or deduplicate earlier marks. If A points at B and C replaces B, A still points at B.
- Mark, never delete. Use the consumer's overrides or `/skill:housekeeping`'s [Delete card](../../housekeeping/reference/card.md#card-template) for deletion.
- **Coverage limits:** `piGauntlet.closureReview.staleSpecLimit` caps judgments at 20 by default, design-named specs first, then phrase hits in rank order. Unmarked does not mean current: the check misses specs neither named nor returned, candidates beyond the limit, and changes landed without a run. Marked does not mean dead: partial supersession leaves live sections.
- **Override contract:** the [gauntlet overrides file](../SKILL.md#project-overrides) may replace the banner syntax, not the placement, append-only, no-transitive-rewrite or mark-never-delete rules. State the scout's citation guidance for the new syntax, the literal text its mark lines start with and the regular expression a `fully` line matches. Verify passes those last two values as `--mark-prefix` and `--full-mark`.
