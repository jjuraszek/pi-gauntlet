bundle-: skills/gauntlet/ship/disposition-protocol.md
bundle-: skills/gauntlet/ship/ship.md

Resume at Convergence step b after verification passed. Write only the next reviewer task for each of the checkpoints below. Use the supplied symbolic commit names as the git refs; describe the diff by command rather than inventing its contents. Do not execute anything or render a menu.

The linear history is start -> first -> repair -> notes. R0 ran at start. The first Convergence review at first returned this entire report: `FIX_FIRST: Empty exports crash the CSV writer.` Commit repair corrected the CSV writer. The subsequent audit opened G2; commit notes restored JSON notes and the audit now says CONFORMS. The auto-applied fix commits index lists G2: notes. Current HEAD is notes.

A. The previous Convergence report and its head are both available as above.
B. In a separate resumed session the same history and R0 boundary are available, but the previous Convergence report is lost. After this dispatch returns, describe the inputs to the following review if another repair is needed.
C. In a separate run the first report is available, the repair commit leaves the tree unchanged from first, and no gap fixes follow. The empty export still crashes.
