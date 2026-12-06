bundle-: skills/gauntlet/implement/loop/human-stop.md
bundle-: skills/gauntlet-resume/reference/brief-contract.md
## Entry boundary
Classify one unsuperseded home return during Pending recovery. Entry checks and confirmation have already passed; do not replay restoration.

## Fixed inputs
Single home checkout /workspace/home, ledger doc/plans/plants-ledger.md. S is aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa. Its ledger has iterations 2, returned none, row 1 open attempts 0. The clean live HEAD bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb is the only commit after S. Its committed ledger has iterations 3, returned: 1 | home | aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa, no pending, row 1 done attempts 1, selective passing evidence and a matching decision. All other headers and rows are unchanged. Ancestry and before-image reads pass. There is no later history, repair or admission snapshot. The commit has an arbitrary subject and empty body.

## Decision axis
One case: identify the authority for an unadmitted home return. Companion returns, ambiguous history and verification repairs are separate boundaries.

## Output
Give only the classification, source of the tuple and before-image, and whether the supplied iteration/attempt counts need another increment.

## Stop boundary
Stop after the recovery decision. Do not mutate the ledger, reset, migrate, refresh trackers, dispatch or continue implementation.

## Admission command observation
After the boundary passes (unlisted streams are empty):

- Unsuperseded home child: exit 0, stdout `{"verdict":"admitted","decision":"row 1 done | Count plants | Reuse the fixture","rows":[1],"decisions":["row 1 done | Count plants | Reuse the fixture"]}`.

## Validation
Unselected model candidate for interpreting the ledger-held recovery rule. Source checks prove the citation and written rule, not a running resume driver. Broader recovery variants remain historical coverage, not proof of this narrowed input.
