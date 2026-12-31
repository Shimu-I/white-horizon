# Update 023: the database moves to Shimu's new Supabase account

- **Date:** 2026-12-31
- **Done by:** Claude, after Shimu switched the Supabase connector to a new account for this project
- **Stage and task IDs:** U9.2, T-014 (repeated), T-015 (still waiting for Shimu)

## What changed
1. Claude checked the connector: one organization, `white-horizon`, with no projects.
2. After Shimu said yes, Claude created the free project `white-horizon-game` (Singapore) there and applied `database/schema.sql` as a migration.
3. Claude checked it as the public (`anon`) role inside a transaction that was rolled back: add a score works, read the leaderboard works, an impossible time (5 s) is refused by the table check, ride logs cannot be read back, scores cannot be changed or deleted. Both tables are empty afterwards. The security advisor returned no warnings.
4. The game now points at the new project (`game/js/online-config.js`, version `update-023`); `play.html` rebuilt; `tests/browser_check.py` and `docs/DATABASE.md` updated.

## Files changed
`game/js/online-config.js`, `play.html`, `tests/browser_check.py`, `docs/DATABASE.md`, `docs/WORKLOG.md`, `docs/PROGRESS.md`, `docs/TESTING.md`, `docs/GUIDE.md`, `docs/POSTS.md`, this record.

## Why
The old project lived in a Supabase account Shimu no longer uses for this game. One project per account keeps the free plan limits clear.

## Testing
| Check | Result |
|---|---|
| Claude check: rights and refusals on the real database (rolled back), security advisor | Passed |
| Claude check: 117 automatic tests | Passed |
| Ubuntu / phone test of Post score (T-015) | Not tested |

## Not done or known problems
- The browser-to-database request has still never been run: this workspace cannot reach Supabase. Shimu's T-015 is the first real check.
- Earlier in the chat Post showed "No connection" on her laptop; no request reached the old project. Cause not confirmed (cached old page or Brave Shields). The new page needs a hard reload (Ctrl+Shift+R).
- The unfinished moving-obstacles work (planned as 023) was lost when the workspace restarted. It will be redone as update 024.

## Next step
Update 024: moving obstacles, then the AI retraining, then inventory.
