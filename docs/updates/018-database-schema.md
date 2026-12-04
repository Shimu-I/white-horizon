# Update 018: database set up on Supabase (schema written, not run)

- **Date:** 2026-12-05
- **Done by:** Shimu (made the Supabase project) and Claude (schema and documents)
- **Stage and task IDs:** U9.2

## What changed
Shimu made the Supabase project `white-horizon` (free, Seoul) and shared the public URL and public key. Claude wrote `database/schema.sql` (tables `scores` and `ride_logs`, row level security, checks on every number) and [DATABASE.md](../DATABASE.md). The game does not use the database yet.

## Files changed
`database/schema.sql`, `docs/DATABASE.md`, `docs/ROADMAP.md`, `docs/WORKLOG.md`, `docs/PROGRESS.md`, `docs/TESTING.md`, `docs/GUIDE.md`, `docs/POSTS.md`, this record.

## Why
- Public key plus row level security: the key is visible in any web game, so safety must come from the database rules, not from hiding the key.
- Ride logs have no select policy, so nobody can read other players' data with the public key.
- Checks live in the table so they apply however a row arrives.

## Testing
| Check | Result |
|---|---|
| Claude check: automatic tests (104) | Passed (no game code changed) |
| Claude check: the SQL | **Not run**: this workspace has `psql` but no Postgres server |
| Shimu: run the SQL in the Supabase SQL Editor | Not yet |

## Not done or known problems
The game does not send or show anything yet. Fake scores inside the limits are possible. No rate limit of our own.

## Next step
Shimu runs the SQL (test T-014) and reports the result.
