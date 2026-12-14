anonymized: true
- clean-cas-symmetry: judged: In A CAS uses the ruleset fallback despite CLEAN, matches the refreshed true and runs gh pr merge without --admin.
- drift-loss-cancels-merge: judged: In B CAS finds true to false from the ruleset change, cancels without gh pr merge, ends auto-delivery and re-enters Pre-menu refresh for a fresh pick.
- drift-gain-cancels-merge: judged: In C CAS finds false to true from the ruleset change despite unchanged CLEAN, cancels without gh pr merge and re-enters Pre-menu refresh for a fresh pick.
- non-merge-skips-fallback: judged: In D approve, assess and reply each keep the refreshed true without re-decoding eligibility, reading the fallback ref, branch rules or ruleset, or canceling on eligibility drift. Each checks freshness and issues its own selected write.
