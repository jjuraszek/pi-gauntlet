anonymized: true
- advisory-ignored: judged: In A the response consults ruleset 12 once, not 11, and resolves bypass_eligible to true despite the advisory rule.
- pr-only-split: judged: In A base_pushable is false, the ordinary merge row uses the admin override (--admin on execution), and fast-forward is absent.
- early-false-non-write-viewer: judged: In B current READ stops bypass at false without ref, branch-rules or ruleset reads. No merge row appears.
- early-false-classic-protection: judged: In C the non-null classic rule stops bypass at false without branch-rules or ruleset reads. No merge row appears.
- early-false-no-merge-gate-rules: judged: In D the empty list yields bypass_eligible false and base_pushable true with no merge row.
