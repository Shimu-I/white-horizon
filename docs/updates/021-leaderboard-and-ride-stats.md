# Update 021: leaderboard, posting a score and anonymous ride stats

- **Date:** 2026-12-11
- **Done by:** Claude, from Shimu's "build this fully" (and "I want a good database and a good framework")
- **Stage and task IDs:** U9.3

## What changed
- **Top scores:** a trophy button on the start screen opens a leaderboard for each mountain (rank badges, names, scores).
- **Post a score:** after a finished ride in Ride mode, a name box and a **Post** button appear. The player chooses to post; nothing is sent as a score without the button. The name is remembered on this device.
- **Ride stats:** after every ride (Ride and Race, not Watch) the game sends anonymous numbers (mountain, mode, finished, time, distance, score, stars, hearts, falls, jumps, controls, graphics). **This is on by default and can be switched off in Settings** ("Share ride stats"). No name, no account, no device id.
- **Offline first:** every online call fails quietly after at most 6 seconds. Without internet the game plays as before and the leaderboard says it can't be reached.
- New files: `game/js/online.js` (the code), `game/js/online-config.js` (public URL and public key), `tests/online.test.js`.

## Why
- Plain `fetch` to Supabase's REST interface, no library: nothing to install, `play.html` stays one file, and the code is small enough to test with a fake network.
- The game checks every row against the same limits as the database before sending (a faster finish than the fastest careful ride is refused on both sides). The database still has the last word.
- Names are shown as text, never as markup, so a name like `<b>x</b>` cannot change the page.
- A test reads `database/schema.sql` and fails if the game's data stops matching the tables.
- Only the public key is used and it is sent in the `apikey` header only (publishable keys are not login tokens).

## Files changed
`game/js/online.js`, `game/js/online-config.js`, `game/js/main.js`, `game/index.html`, `game/style.css`, `play.html`, `tests/online.test.js`, `tests/browser_check.py`, docs.

## Testing
| Check | Result |
|---|---|
| Claude check: automatic tests (117, 11 new: rows match the SQL columns, refused rows never built, names cleaned, no-internet, timeout, key header) | Passed |
| Claude check: browser check (68; with a **fake** Supabase: leaderboard, post with rank, ride stats sent without a name, typing a name does not trigger game keys, markup shown as text, share switch, no internet) | Passed |
| The real Supabase database | **Not tested.** This workspace cannot reach it, and Shimu has not yet reported running the SQL (T-014) |
| Ubuntu / phone test | Not tested |

## Not done or known problems
- Until the SQL has been run, posting and ride stats are refused by the database; the game shows "No connection. Try again" and carries on.
- Fake scores inside the limits are possible, and there is no rate limit of our own (see DATABASE.md).
- No word filter on names.
- Rank uses a count request; if the browser cannot read that header, only "Posted!" is shown.
- The framework step (Vite, maybe Three.js) is still open and needs package downloads.

## Next step
Shimu runs the SQL (T-014), then tests posting a score on her phone and laptop (T-015).
