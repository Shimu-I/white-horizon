# Update 020: Shimu's reports: phone swipe works, Supabase free limit

- **Date:** 2026-12-05
- **Done by:** Claude, from Shimu's report
- **Stage and task IDs:** U1.23, T-013, U9.2

## What Shimu reported
1. The phone touch gestures work now. On 2026-12-04 they did not.
2. Supabase's free tier is complete: she already has two free projects.

## What changed
Only documents. T-013 and U1.23 now record her report. No code changed since the problem was reported (updates 017 to 019 changed the rules' language, a database plan and the schema file, not the gesture code).

## Why the cause is not stated
Claude could not reproduce the failure on a simulated phone and did not change the gesture code afterwards, so any cause would be a guess. A page kept in the phone browser's cache is one possibility.

## Testing
| Check | Result |
|---|---|
| Shimu: swipe on her phone | Passed (her report, 2026-12-05) |
| Claude check | No code changed |

## Next step
Confirm which Supabase project the game will use (the existing `white-horizon` one needs no new project), then Shimu runs the SQL (T-014).
