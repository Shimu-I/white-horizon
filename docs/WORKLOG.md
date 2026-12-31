# Work log

Read this first. It says what was done last and what is planned next.
It is updated with **every** change to the project.

## Right now
**Last updated:** 2026-12-31

**Last done:** update 023: the database moved to Shimu's new Supabase account (new project, same tables, checked, game points at it). The moving-obstacles work from before a workspace restart was lost; it will be redone as update 024. Before it, update 022: the real database exists and is checked; the game points at it. Before it, update 021: leaderboard, posting a score and anonymous ride stats in the game (fake-network tests only; real database not tested). Before it, update 019: the game rules are now TypeScript, proved identical to before. Before it, update 018: Supabase project made by Shimu; schema and rules written (not run yet). Before it, update 017: decided and wrote down the plan for TypeScript and Vite, then a Supabase database (no Unity). No game code changed. Update 016 before it: start screen with a logo, sharper phone picture; swipe problem on Shimu's phone not yet found.

**Planned next:**
-1. Update 024: moving obstacles + AI retraining, then inventory, then the visible AI, then a new, nicer 3D character (Shimu sent a character prompt; the game has no Three.js, so it will be written for the game's own drawing code; to be agreed first).
0. Shimu tests posting a score and the leaderboard on the web link (T-015). The database is ready (T-014 done by Claude through the connector). **Blocked on Shimu:** allow package downloads (then a new chat) to start U1.6 (TypeScript and Vite). Then the game sends scores (U9). Rules are already TypeScript (U1.6).
1. Fix what Shimu reports from T-012, T-011, T-009 and T-010. (The phone swipe works for her now, T-013.)
2. Keep [GUIDE.md](GUIDE.md) and [POSTS.md](POSTS.md) up to date with every significant update.
3. After package downloads are allowed (new chat): TypeScript rules checked against the recorded rides.

**Waiting on Shimu:**
- T-015: post a score from the phone and the laptop and open Top scores.
- T-014: run the SQL in Supabase and report the result.
- T-012 (start, hearts, creatures, sound, display) and T-011 (tricks) on the laptop and the phone.
- T-009 and T-010, with the drawing speed shown on the pause screen; phone browser.
- Network setting for package downloads ([ROADMAP.md](ROADMAP.md)).
- Open lines of T-005; T-006 on the laptop; T-001.

## History (newest first)

### 023: database moved to the new Supabase account (2026-12-31)
- **Shimu did:** switched the connector to a new Supabase account, asked Claude to check twice, then said yes to creating the project.
- **Claude did:** created `white-horizon-game` (Singapore) in the `white-horizon` organization, applied the schema, checked rights and refusals as the public role (rolled back), advisor clean, pointed the game at it, rebuilt `play.html`.
- **Checked by Claude:** 117 tests pass. **Not tested:** a real post from a browser (T-015, Shimu).
- **Details:** [update 023](updates/023-database-new-account.md)

### 022: real database created and checked (2026-12-19)
- **Shimu did:** connected the Supabase connector (it could only see the BorrowBuddy organization) and said "then create a new".
- **Claude did:** created the free project `white-horizon-game` (Seoul), applied the schema, checked rights and refusals as the public role (rolled back), ran the security advisor (clean), pointed the game at it.
- **Checked by Claude:** 117 tests; browser check with a fake Supabase.
- **Not checked:** a real request from a browser (this workspace cannot reach Supabase); her devices.
- **Details:** [update 022](updates/022-real-database-applied.md)

### 021: leaderboard, posting a score, anonymous ride stats (2026-12-11)
- **Asked by Shimu:** "build this fully", and "a good database and a good framework".
- **Did:** Top scores on the start screen, a Post button after a finished ride, anonymous ride stats (on by default, switch in Settings), all offline-safe. Plain `fetch` to Supabase, rows checked against the same limits as the database.
- **Checked by Claude:** 117 tests; 68 browser checks with a fake Supabase.
- **Not checked:** the real database (SQL not yet run by Shimu), her devices.
- **Details:** [update 021](updates/021-leaderboard-and-ride-stats.md)

### 020: Shimu's reports: phone swipe works, Supabase free limit (2026-12-05)
- **Reported by Shimu:** the phone touch gestures work now (they did not on 2026-12-04). She also said Supabase's free tier is complete: her two free projects are in use.
- **Did:** recorded the swipe result as her report (T-013, U1.23). No game code changed, so the cause is unknown.
- **Not checked:** nothing new; no code changed.
- **Details:** [update 020](updates/020-swipe-report-and-supabase-limit.md)

### 019: the game rules in TypeScript (2026-12-05)
- **Asked by Shimu:** "go" on the plan: a modern stack, no Unity.
- **Did:** the six rules files are typed TypeScript in `src/rules/`, compiled by `tools/compile-rules.js` into the same `game/js` files. CI installs the compiler and checks they are up to date.
- **Checked by Claude:** strict type check, recorded rides unchanged, 106 tests, old-versus-new comparison identical on 240 cases, browser check Passed (57 checks).
- **Not checked:** anything on Shimu's laptop or phone; the CI step (it only runs on GitHub).
- **Details:** [update 019](updates/019-typescript-rules.md)

### 018: Supabase database set up, schema written (2026-12-05)
- **Shimu did:** made the Supabase project `white-horizon` (free, Seoul) and shared the public URL and public key.
- **Claude did:** `database/schema.sql` (tables, row level security, checks) and [DATABASE.md](DATABASE.md).
- **Checked by Claude:** 104 tests (no game code changed). The SQL was **not run** (no Postgres server here).
- **Not checked:** the SQL, any row, the game talking to the database.
- **Details:** [update 018](updates/018-database-schema.md)

### 017: plan for TypeScript, Vite and a database (2026-12-05)
- **Asked by Shimu:** why plain HTML and CSS; she wants a current framework and a database, without Unity.
- **Did:** answered with the trade-offs and wrote the decision, the order and the requirements into [ROADMAP.md](ROADMAP.md) (new stage U9). No game code changed.
- **Found:** `tsc` (TypeScript 7.0.2) is installed here, but npm cannot reach the registry, so Vite and the database client cannot be installed yet.
- **Not checked:** nothing was built, so nothing was tested.
- **Details:** [update 017](updates/017-plan-typescript-and-database.md)

### 016: start screen with a logo, sharper phone picture (2026-12-04)
- **Reported by Shimu (phone screenshots):** swipe gestures do not work; resolution is low; the start screen is not readable and has no logo.
- **Did:** new dark start screen with logo, icon tiles, trophy chip, icon help and a big Start button; phone drawing level "medium" is sharper (1.5 instead of 1.25 pixels per CSS pixel).
- **Checked by Claude:** 104 tests, 57 browser checks, pictures of the menu on a simulated phone.
- **Not checked:** anything on Shimu's devices. **The swipe problem could not be reproduced** on a simulated upright phone, so it is not fixed.
- **Details:** [update 016](updates/016-start-screen-and-phone-sharpness.md)

### 015: gentle start, hearts, snow creatures, sound and display (2026-12-04)
- **Asked by Shimu:** sound and points when collecting; extra-life hearts (3 lives to start); snow creatures; a slower, controllable start; a less wordy game-like display; a learning guide and development posts.
- **Did:** six steps: gentle start, sound, hearts, snowmen and yetis, icon display, [GUIDE.md](GUIDE.md) and [POSTS.md](POSTS.md). AI retrained, rides recorded again.
- **Checked by Claude:** 104 tests, 56 browser checks, pictures.
- **Not checked:** anything on Shimu's laptop or phone; sound on real speakers.
- **Note:** the cloud workspace restarted again during training, so training was started again.
- **Details:** [update 015](updates/015-gentle-start-hearts-creatures-hud.md)

### 014: flips, fairer landings and dramatic touchdowns (2026-12-01)
- **Asked by Shimu:** why crooked landings keep happening; flips in the air; dramatic, real-feeling landings.
- **Found:** about half of all arrow hold times ended in a fall.
- **Did:** letting go straightens the board, backflips and front flips, sketchy and perfect landings, air sign,
  snow, knees, camera and slow motion. AI retrained, rides recorded again.
- **Checked by Claude:** 91 tests, 51 browser checks, pictures.
- **Not checked:** anything on Shimu's laptop or phone.
- **Note:** the cloud workspace restarted once during training, so training was started again.
- **Details:** [update 014](updates/014-tricks-and-landings.md)

### 013: winding trails, splits and corner map (2026-12-01)
- **Asked by Shimu:** a path that is not straight, a map in a bottom corner, a game unlike others.
- **Did:** bending trails with splits, signs, a map, camera that follows, AI retrained on them, rides recorded again.
- **Checked by Claude:** 69 tests, 43 browser checks, many generated trails, pictures; AI measured with 3 seeds.
- **Not checked:** anything on Shimu's laptop or phone.
- **Details:** [update 013](updates/013-winding-trails-and-map.md)

### 012: swipe controls and phone speed (2026-12-01)
- **Reported by Shimu:** web link works on laptop and phone; smooth on the laptop, not on the Huawei Y6 Pro;
  buttons unpleasant; new snowboard and snow look good; wants gestures, a different path and a corner map.
- **Did:** swipe controls, graphics settings, much faster rider drawing, higher finish banner.
- **Checked by Claude:** 63 tests, 40 browser checks, speed comparison on a slowed processor.
- **Not checked:** the real phone.
- **Details:** [update 012](updates/012-swipe-and-speed.md)

### 011: web link published (2026-12-01)
- **Shimu:** switched on GitHub Pages, ran the workflow and sent a screenshot.
- **Result:** run #3 green; run #1 green; run #2 failed (probably before Pages was on).
- **Not checked:** whether the link opens and how it plays.
- **Details:** [update 011](updates/011-web-link-published.md)

### 010: phone controls, recorded rides, web link workflow (2026-12-01)
- **Told by Shimu:** Android phone, MSI consumer laptop.
- **Did:** touch buttons and phone layout, recorded rides, GitHub workflows.
- **Checked by Claude:** 48 tests, 30 browser checks, phone pictures. Package downloads still blocked.
- **Not checked:** a real phone, the GitHub workflow results, the web link.
- **Details:** [update 010](updates/010-phone-and-web-link.md)

### 009: roadmap (2026-11-30)
- **Asked by Shimu:** latest technology, an end-to-end shippable product, an AI / ML portfolio project.
- **Decided by Shimu:** full upgrade, AI / ML engineer, no deadline, laptop and phone.
- **Did:** wrote the roadmap and recorded the decisions.
- **Checked by Claude:** 45 tests passed; package downloads are blocked in this chat.
- **Not checked:** nothing new was built.
- **Details:** [update 009](updates/009-roadmap.md)

### 008: first AI rider, Q-learning (2026-11-30)
- **Asked by Shimu:** are we using machine learning?
- **Did:** Q-learning rider, race and watch modes, training scripts, saved results, ML document.
- **Checked by Claude:** training repeats exactly; measured on unseen mountains with 3 seeds.
- **Not checked:** the AI modes on the Ubuntu laptop.
- **Details:** [update 008](updates/008-q-learning.md)

### 007: bigger game, new board and snow (2026-11-30)
- **Reported by Shimu:** snow effect not real; wants a better board; game too short and simple.
- **Did:** three longer mountains, jumps, spins, ramps, stars, new board, groove, powder, falling snow.
- **Checked by Claude:** 45 tests, 19 browser checks, pictures, software speed comparison.
- **Not checked:** looks, feel and smoothness on the Ubuntu laptop.
- **Details:** [update 007](updates/007-bigger-game.md)

### 006: snow and trees (2026-11-28)
- **Reported by Shimu:** screenshot of the new rider on Ubuntu; asked for better snow and trees.
- **Did:** new snow surface and banks, new pines and rocks, soft shadows, faster forest drawing.
- **Checked by Claude:** 26 tests, browser check and before/after pictures.
- **Not checked:** looks and smoothness on the Ubuntu laptop.
- **Details:** [update 006](updates/006-snow-and-trees.md)

### 005: animated snowboarder (2026-11-27)
- **Reported by Shimu:** the game opens in Brave on Ubuntu; the character looked like square blocks.
- **Did:** new jointed rider, movements, spray, track, shadow, closer camera.
- **Checked by Claude:** 21 tests, browser check and pictures of every pose.
- **Not checked:** the new rider on the Ubuntu laptop.
- **Details:** [update 005](updates/005-animated-rider.md)

### 004: single-file game and merge (2026-11-27)
- **Found:** Shimu's first test failed. The browser received only `index.html`.
- **Did:** added `play.html`; recorded permission to merge; merged into `main`.
- **Checked by Claude:** 15 tests and the browser check of `play.html` alone passed.
- **Not checked:** the fix on the Ubuntu laptop.
- **Details:** [update 004](updates/004-single-file-fix.md)

### 003: core game and work log (2026-11-27)
- **Did:** added this log and `CLAUDE.md`; built slope, rider, steering, speed, obstacles, collisions, score, finish and restart.
- **Checked by Claude:** 11 rule tests and a headless Chromium play check passed.
- **Not checked:** Ubuntu laptop, Firefox, real graphics hardware, how the controls feel to a player.
- **Details:** [update 003](updates/003-core-game.md)

### 002: first upload (2026-11-27)
- **Did:** upload access started working; first commit on `main`; tracker updated on `docs-upload-status`.
- **Checked by Claude:** branches visible on GitHub.
- **Details:** [update 002](updates/002-first-upload.md)

### 001: documentation setup (2026-11-27)
- **Did:** wrote the README and docs folder, cleaned the requirements.
- **Checked by Claude:** links, project name and statuses.
- **Details:** [update 001](updates/001-documentation-setup.md)

## How to add an entry
1. Rewrite **Right now**.
2. Add a new entry at the top of **History**: did, checked, not checked, link to the update file.
