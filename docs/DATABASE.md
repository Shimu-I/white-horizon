# Database (Supabase / Postgres)

**Status:** the schema is **applied** and checked on the real database (update 022). The game uses it (update 021). The browser-to-database request has not been tested yet: this workspace cannot reach Supabase, so Shimu's test T-015 is the first real end-to-end check.

**Which project:** `white-horizon-game`, created on 2026-12-31 by Claude through the Supabase connector, free plan, Singapore, in the new **white-horizon** organization of Shimu's new Supabase account (update 023). Older projects are not used any more and can be deleted or left: `white-horizon-game` in the BorrowBuddy organization (Seoul, update 022), and `white-horizon` (`zeavxfazglbkoqgqfyak`).

## Connection details (public on purpose)
| | |
|---|---|
| Project URL | `https://qmyfbcpzqvysoijaxfrj.supabase.co` |
| Public key | `sb_publishable_rbogL7OjpnqT9FfkGbF63g_wGiGucyF` |
| Region | Southeast Asia (Singapore) (`ap-southeast-1`) |
| Project id | `qmyfbcpzqvysoijaxfrj` |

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

## What was checked on the real database (2026-12-19, by Claude through the connector)
- Row level security is on for both tables.
- The public role (`anon`) has only INSERT on `ride_logs` and INSERT + SELECT on `scores`.
- As `anon`, inside a transaction that was rolled back: a good score was accepted; a 40 s Horizon Peak time and an empty name were refused; a ride log was accepted; ride logs could not be read; update and delete were refused. After the rollback both tables had 0 rows.
- Supabase's security advisor: no warnings.
- Not checked: a real request from a browser with the public key, and anything on Shimu's devices.

## How the schema was applied
Claude applied `database/schema.sql` as one migration (`white_horizon_schema`) with the connector.

## How to apply it by hand (if ever needed)
1. Open the Supabase project, then **SQL Editor**, then **New query**.
2. Paste all of [`database/schema.sql`](../database/schema.sql) and press **Run**.
3. Tell Claude what the result says (a green "Success" or the error text). Claude will not mark it passed without that.
4. Check under **Table Editor** that `scores` and `ride_logs` exist, each showing RLS enabled.

## How the game uses it (update 021)
- `game/js/online.js` talks to the REST interface with plain `fetch`, sending only the `apikey` header.
- **Top scores** reads `scores` for one mountain, best first. **Post** inserts one `scores` row (only after a finished Ride, with a name the player typed). **Ride stats** insert one `ride_logs` row per ride; this is on by default and can be switched off in Settings.
- Every call gives up after 6 seconds and fails quietly. The game never waits for the database.
- The same limits are checked in the browser first, and `tests/online.test.js` reads `database/schema.sql` so the two cannot drift apart.

## Next
Run the SQL (T-014), test posting (T-015), then the ML dashboard reads `ride_logs` with a login of Shimu's.
