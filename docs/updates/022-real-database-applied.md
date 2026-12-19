# Update 022: the database is real and checked

- **Date:** 2026-12-19
- **Done by:** Claude, with Shimu connecting the Supabase connector and saying "create a new"
- **Stage and task IDs:** U9.2, T-014

## What happened
1. Shimu connected the Supabase connector. It first saw a new empty account, then only the BorrowBuddy organization, so it could not reach her `white-horizon` project.
2. Shimu said "then create a new". Claude created a free project `white-horizon-game` (Seoul) in the only organization the connector could see, BorrowBuddy, and applied `database/schema.sql` as a migration.
3. Claude checked the result on the real database (see DATABASE.md): security on, only the intended rights for the public role, bad rows refused, nothing readable that should not be, security advisor clean. The test rows were rolled back, so both tables are empty.
4. The game now points at the new project (`online-config.js`).

## Files changed
`game/js/online-config.js`, `play.html`, `tests/browser_check.py`, `docs/DATABASE.md`, docs.

## Why
- Connector access was limited to one organization, and Shimu's free plan allows few projects, so a new project was the quickest working route. It sits next to her other app's project (`borrow-buddy`, which Claude did not touch).
- The key changed because it belongs to the project. Both values are public by design.

## Testing
| Check | Result |
|---|---|
| Claude check: schema applied, rights, row refusals, read protection (as the public role, rolled back) | Passed |
| Claude check: security advisor | No warnings |
| Claude check: 117 automatic tests and browser check with a fake Supabase | Passed (see TESTING.md) |
| Claude check: a real browser request to the new database | **Not possible**: this workspace's network does not allow the Supabase host |
| T-015: Shimu posts a score and opens Top scores | Not tested |

## Not done or known problems
- The old project `white-horizon` is unused. Shimu can delete it, or keep it.
- The game data is in the BorrowBuddy organization. It can be moved later.
- Free projects pause after inactivity; if Top scores stops answering, restore the project in the dashboard.

## Next step
Shimu tests T-015 on the web link once it has published.
