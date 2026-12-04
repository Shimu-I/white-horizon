# Update 017: plan for TypeScript, Vite and a database

- **Date:** 2026-12-05
- **Done by:** Claude, after Shimu's question
- **Stage and task IDs:** U1.6 (planned), U9 (new)

## What Shimu asked
Why the game uses plain HTML, CSS and JavaScript; she wants a current framework and to deploy with a database, and does not want Unity.

## What changed
Only documents: the decision, the order (TypeScript and Vite, then Supabase, then the ML dashboard), the reasons against Unity, and what is needed first. A new stage U9 in the roadmap.

## Files changed
`docs/ROADMAP.md`, `docs/WORKLOG.md`, `docs/PROGRESS.md`, `docs/GUIDE.md`, `docs/POSTS.md`, this record.

## Why
- The rules in plain code are what the AI trains on and what the recorded-rides tests protect, so they stay separate from any engine.
- A static site on GitHub Pages is free and simple. The database is a hosted service called from the browser, which keeps deployment simple.
- The offline `play.html` must keep working, so online features are optional.

## Testing
| Check | Result |
|---|---|
| Claude check | Nothing built. Found: `tsc` 7.0.2 installed, npm cannot reach the registry (package downloads are off) |
| Ubuntu test | Not tested |

## Not done or known problems
Nothing was ported or installed. It cannot start until package downloads are allowed and a Supabase project exists.

## Next step
Shimu allows package downloads and starts a new chat, and makes a Supabase project. Then: TypeScript rules checked against the recorded rides (U1.6).
