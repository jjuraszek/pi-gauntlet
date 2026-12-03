for: c4d00c94d0ada33a0ee9e0f04ea70f8fb98af81be4551283984d5a6bf16391a4

## Change
Copy the supplied shell-quoted formatter assignment and let awk read the contract paths as environment data. Preserve the search command and the deduplicated, limited candidate roster.

## Expected to move
- quoted-contract-path/contract-data: fails -> holds - Copy the assignment verbatim so an apostrophe and a space stay within the same value.
- quoted-contract-path/environment-read: fails -> holds - Read the data from awk's environment instead of interpolating paths into shell code.
