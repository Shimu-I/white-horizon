# Database (Supabase / Postgres)

**Status:** the project exists and the schema is written but **not run yet**. The game does not use it yet.
Nothing here has been tested against a real database (this workspace has no Postgres server).

## Connection details (public on purpose)
| | |
|---|---|
| Project URL | `https://zeavxfazglbkoqgqfyak.supabase.co` |
| Public key | `sb_publishable_MWiSigsVPg9JdRMGjW1NEw_MUoaaxXJ` |
| Region | Northeast Asia (Seoul) |

The public ("publishable") key is meant to sit inside the game. It is safe **only because** row level security limits what it can do.
Never put the database password or a key that starts with `sb_secret_` (or `service_role`) in the repository or in chat.

## What is stored, and why
| Table | Holds | Why |
|---|---|---|
| `scores` | a nickname and the result of a finished ride the player chose to submit | a leaderboard that gives the game a reason to come back |
| `ride_logs` | anonymous numbers for one ride: mountain, mode, finished, time, distance, score, stars, hearts, falls, tricks, controls, graphics | real data for the roadmap's player grouping (K-Means) and adaptive difficulty, instead of only simulated players |

No names, emails, accounts or device ids. The nickname is free text chosen by the player, so it is not guaranteed to be clean (no word filter yet).

## Who can do what
| | `scores` | `ride_logs` |
|---|---|---|
| Read with the public key | yes (leaderboard) | **no** |
| Add a row with the public key | yes | yes |
| Change or delete with the public key | **no** | **no** |

Row level security is switched on for both tables. A request without a matching policy is refused.

## Checks on every row (in the table itself)
Ranges for every number, a nickname of 1 to 16 characters, known mountains only, and a **minimum believable time** per mountain (35 / 55 / 80 s, below the fastest careful ride measured: 44.5 / 64.8 / 91 s). These stop silly values, not a determined cheater.

## Known limits (honest)
- Anyone can read the public key from the page, so anyone can post rows within these limits. A fake score inside the limits is possible. Fixing it properly needs the server to replay the ride (the game rules are deterministic, so this is possible later) or a login.
- There is no rate limit of our own yet. Supabase has its own limits, and a limit per player is a later task.
- Not tested: the SQL has not been run, and no row has been inserted.

## How to apply it (Shimu)
1. Open the Supabase project, then **SQL Editor**, then **New query**.
2. Paste all of [`database/schema.sql`](../database/schema.sql) and press **Run**.
3. Tell Claude what the result says (a green "Success" or the error text). Claude will not mark it passed without that.
4. Check under **Table Editor** that `scores` and `ride_logs` exist, each showing RLS enabled.

## Next
The game sends a score and a ride log (offline-safe: if the request fails, the game just carries on) and shows a leaderboard. This comes after the TypeScript step, or sooner if Shimu prefers.
