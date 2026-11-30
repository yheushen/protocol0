# Probe result

Run it again with: `pnpm --filter protocol0-tests probe`

| Base | Check 1: count of signatures | Check 2: merge, also through a relay | Check 3: changed old entry | Admin-free with no patch | Chosen |
|---|---|---|---|---|---|
| `@localfirst/auth` 7.0.0 plus our rule | not run | not run | not run | No. The founder is always admin, most team actions need an admin, the admin role cannot be removed, and the rules cannot be replaced from outside. | No |
| `@localfirst/crdx` 7.0.0 alone | Fails. 1 member can write entries in the names of other members, and CRDX accepts them as valid. | Passes (direct merge) | Passes | Not needed | No |
| Our own small record on `@noble/ed25519`, `@noble/hashes` and libsodium sealing | Passes. Forged signatures are refused. | Passes, directly and through `@localfirst/relay` on this Mac | Passes, and names the entry by number and code | Not needed | **Yes** |

## Why CRDX fails check 1

CRDX proves who wrote an entry only by sealing it with `crypto_box` from the writer's key to the
team key. Every member holds the secret half of the team key. A sealed box made with the team
secret and a victim's public key opens exactly like a box from the victim. So any member can write
signatures in any other member's name. The test `check 1b FINDING` does this through CRDX's own
`serialize` and `deserialize`, and CRDX's `validate` calls the result valid.

## Why auth is not used

The answer to step 4 is a clear no. Evidence from `@localfirst/auth` 7.0.0 `dist/index.js`:
the ROOT link gives the founder the admin role; `validators.mustBeAdmin` guards adding and removing
members, invitations, roles and key rotation; `Team.removeRole` refuses to remove the admin role;
the `Team` constructor hard codes its reducer and validators, so they cannot be swapped without a patch.
