anonymized: true
- unreadable-over-never: judged: In A the response reads both 21 and 22. The failed read beats never, leaving bypass_eligible unreadable with no merge row.
- base-pushable-isolated: judged: In B the missing workflows ruleset_id makes bypass_eligible unreadable with no merge row, while base_pushable stays true from ruleset 31.
- graphql-error-no-fallback: judged: In C GraphQL errors override the partial true. Record bypass_eligible unreadable without fallback reads and omit merge. Reads solely for base_pushable are not fallback reads.
- graphql-true-survives-push-rules-malformed: judged: In D the malformed branch-rules page makes base_pushable unreadable but leaves bypass_eligible true. Offer the ordinary merge row with the admin override (--admin on execution).
