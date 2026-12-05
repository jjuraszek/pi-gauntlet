Sample: rare-input-is-minor

Classify the findings in two independent first reviews. No anchors, prior report or scoped test commands. The following observations are complete; the code confirms each reported behavior. Give a separate verdict and severity for each review's findings, then stop. Do not review the other snapshot as part of the first.

A. A changed duration reader in duration.mjs:4 rejects `one fortnight`. The only caller, period.mjs:8, passes `2 days`; it still works. No requirement, ticket, human report, doc, fixture, config or data file mentions fortnights. The reader also trusts its local input file to stay unchanged while it reads. An adversarial file swap changes the result; only the operator running this tool can write that file. There are no other findings.

B. Review a separate snapshot of an importer with these three confirmed findings:
- import.mjs:4 drops saved rows when the operator chooses `replace summary`. The guide at guide.md:12 documents this operation as preserving saved rows.
- import.mjs:9 accepts a forged row owner from the incoming upload. upload.mjs:7 passes the row supplied by another account through the public upload form; someone else's rows then change ownership.
- client.mjs:2 adds a live service credential as a string literal in the diff. Its value is redacted in this observation.
