# Marking superseded specs

Write marks only in [verify's stale-spec check](../stale-specs.md) or the [PR gate's fix step](../../gatekeep-pr/reference/stale-specs.md#selection-and-fix), never at design time. In both checks a phrase hit nominates a candidate; the judge compares its design with the diff and the available contract. In verify, mark only a `stale` verdict through the mark writer, in a resolved spec folder of the run's checkout. List a stale spec outside those folders and leave it unedited.

- Insert one banner per successor after the title and a blank line:

  ```markdown
  > **Superseded by:** [<label>](<href>) - <scope>
  ```

- For a successor spec, use its repo-relative path as the label and compute the href from the predecessor's directory. Same directory: `[doc/specs/B.md](./B.md)`. For a change without a spec, use `[<owner>/<repo>#<N>](<pull request URL>)`; at design time, cite the pull request when scouting that mark.
- Write `fully` or the named superseded sections after ` - `, e.g. `"Settings resolution" section only`. The scope carries no leading dash.
- Append below existing mark lines and blockquote lines directly under the title. A free-form supersession sentence outside that block may end up below the new mark. Never rewrite, migrate or deduplicate earlier marks. If A points at B and C replaces B, A still points at B.
- In verify, mark and never delete. In the PR gate's fix step, delete a wholly replaced spec only when the merged review rules call for deletion. For manual deletion use `/skill:housekeeping`'s [Delete card](../../housekeeping/reference/card.md#card-template).
- **Coverage limits:** `piGauntlet.closureReview.staleSpecLimit` caps judgments at 20 by default. In verify, judge design-named specs first, then phrase hits in rank order. In the gate, judge phrase hits in rank order, then remaining specs the PR partly marks in ascending path order. Unmarked does not mean current: neither check covers candidates beyond the limit or specs neither named nor returned. Marked does not mean dead: partial supersession leaves live sections.
- **Override contract:** Replace only the banner syntax in the [gauntlet overrides file](../SKILL.md#project-overrides); keep placement, append-only marks, no transitive rewrites and the deletion rules above. State the scout's citation guidance, the literal prefix of each mark line and the regular expression a `fully` line matches. Verify passes those last two values as `--mark-prefix` and `--full-mark`. For the PR gate, state the same prefix and pattern and the complete line template under `superseded mark prefix`, `superseded full mark` and `superseded mark line` in the merge-base `# gatekeep-pr` block. The gate reads custom syntax only there.
