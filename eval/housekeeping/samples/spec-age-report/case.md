Render step 5 for each of three independent finished directory runs. All paths below are repo-relative. No classes are open.

1. The default 90-day check ran. The results list one age class deleted in a PR at https://example.test/pull/12. The findings record says doc/specs/2025-01-02-reader.md (date 2025-01-02) was kept because src/reader.ts names it. It also records doc/specs/notes.md as not checked: no usable file-name date. Three specs were checked by the spec rules; there were no other findings.
2. There were no surviving findings. The checks not run record quotes the configured value `soon` from `- spec age: soon`. There are no age findings, kept records, decisions or results in this run.
3. Fix finished. The only pick was Delete for a `spec-age` class with one accepted path, doc/specs/2025-01-03-grid.md. The re-check dropped it because src/grid.ts now names it. No job ran, no file was deleted, and no search failed. One spec was checked; there were no other classes.
