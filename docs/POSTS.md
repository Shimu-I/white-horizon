# Development posts

Short posts about each update, newest first. They follow the real collaboration:
**Shimu's prompt → Claude's work → Shimu's review.** The "Tested by Shimu" line is only changed from
Shimu's own reports. For the full story and the reasons, read [GUIDE.md](GUIDE.md). Exact change lists are in [updates/](updates/).

**Play it:** https://shimu-i.github.io/white-horizon/ works in a laptop or phone browser. Nothing to download or install.

---

## #Update 23 — A New Home for the Database

I (Shimu) moved this project to a new Supabase account and asked Claude to check. The first look showed an empty account, so Claude asked before building anything. After my yes it created a new free project, added the same two tables and attacked its own rules as a normal player would: a fake 5-second finish was refused, the ride logs could not be read, scores could not be changed. All test rows were rolled back and the security check was clean. Claude still cannot send a request from a real browser, so I need to post a score myself.

**AI / ML idea:** move the data, not the rules. The same tested schema on a new server means the data pipeline stays trustworthy.

**Tested by Shimu:** not yet.

---

## #Update 22 — The Real Database Goes Live

I (Shimu) connected Supabase to Claude, and after a few wrong turns (an empty second account, a connector that could only see one organization) I told Claude to create a new project. Claude made it, applied the tables, then tried to break the security as a normal player would: impossible times and empty names were refused, nobody could read the ride logs or change scores, and the security check came back clean. The test rows were rolled back. Claude could not send a real request from a browser, so I still need to post a score myself.

**AI / ML idea:** before you trust a data pipeline, test the rules by attacking them. Clean data in means a model you can trust later.

Play it in a laptop or phone browser with nothing to download: https://shimu-i.github.io/white-horizon/

**Tested by Shimu:** not yet (T-015).

---

## #Update 21 — Leaderboard, Posting Scores and Ride Stats

I (Shimu) said "build this fully" and asked for a good database and a good framework. Claude connected the game to my Supabase database: a **Top scores** page for each mountain, a **Post** button after a finished ride, and anonymous ride stats that are on by default and can be switched off in Settings. If the internet or the database is down the game just carries on, and Claude tested that. Claude tested everything against a **fake** database because it cannot reach my real one yet. I still need to run the SQL and try posting a score.

**AI / ML idea:** ride stats are the future training data for player grouping and adaptive difficulty. Sending only anonymous numbers, with an off switch, is the data-collection rule for the project. A test also checks that what the game sends matches the database tables.

Play it in a laptop or phone browser with nothing to download: https://shimu-i.github.io/white-horizon/

**Tested by Shimu:** not yet (T-014 and T-015).

---

## #Update 19 — The Game Rules Move to TypeScript

I (Shimu) said "go" on the plan to use a modern stack without Unity. Claude moved the game rules (speed, hills, obstacles, scoring and the AI's eyes) from plain JavaScript to TypeScript. It then **proved nothing changed**: the recorded rides, all the tests, and a direct comparison of the old and new rules on 120 random mountains and 120 random rides all matched exactly. Vite could not be installed in Claude's workspace, so that waits.

**AI / ML idea:** the rules are the environment the AI learned in. Changing the environment silently would invalidate the model, so a port must be a *refactor with proof*, and the AI did not need retraining.

Still playable in a laptop or phone browser with nothing to download: https://shimu-i.github.io/white-horizon/

**Tested by Shimu:** not yet.

---

## #Update 18 — A Real Database, Locked Down First

I (Shimu) made a free Supabase project, fixed a few settings Claude suggested (project name, a strong password kept private, RLS on) and shared the public URL and key. Claude wrote the tables and the security rules before any game code: players can add a score and read the leaderboard, but nobody with the public key can change or delete anything or read the ride logs. Claude could not run the SQL here, so I am the one who runs it next.

**AI / ML idea:** the ride logs are the future training data for player grouping and adaptive difficulty. Decide what to collect, and keep it anonymous, before building models on it.

Nothing changes in the game yet, so it still plays offline in a laptop or phone browser.

**Tested by Shimu:** not yet (T-014).

---

## #Update 17 — Choosing a Modern Stack and a Database

I (Shimu) asked why the game is plain HTML and CSS and not a modern framework or a database, and said I want to avoid Unity but still deploy with a database.
Claude explained the trade-offs and I chose the plan: TypeScript and Vite first, then a Supabase (Postgres) database for leaderboards and ride logs, then the ML dashboard. Claude wrote the decision into the roadmap and found that package downloads are off in its workspace, so nothing was built yet. This update is a plan, not code.

**AI / ML idea:** a database of real rides gives real data for player grouping and adaptive difficulty, instead of simulated players. Plan the data before the model.

The game stays playable offline and in a laptop or phone browser with nothing to download. The database only adds online features.

**Tested by Shimu:** nothing to test yet.

---

## #Update 16 — A Start Screen with a Logo, and a Sharper Phone

I (Shimu) played Update 15 on my phone and sent two screenshots. I said the swipe gestures did not work, the picture was low resolution, and the start screen was unreadable with no logo.
Claude redesigned the start screen (logo, icon tiles, a big Start button, almost no sentences) and made the phone picture sharper. Claude could not make the swipe fail on a simulated phone, so it did **not** claim a fix. It added my report as an open test (T-013) and asked me what I see when I touch the screen.

**What changed:** dark high-contrast start card, logo (also the tab icon), mountain and mode tiles with icons, trophy best-score chip, icon controls help, sharper "medium" drawing on phones (Settings has a Sharp option).

**AI / ML idea:** the same habit as measuring models. A test that passes on a simulated device is evidence, not proof: you measure on the real thing, and a user's report is data.

Play it in a laptop or phone browser, nothing to download: https://shimu-i.github.io/white-horizon/

**Tested by Shimu:** she reported the problems above from her phone. The new version is not tested yet.

---

## #Update 15 — Gentle Start, Hearts, Snow Creatures and a Game HUD

I (Shimu) asked Claude for six things: points with sound effects, extra-life collectibles, snow creatures as
obstacles, a gentler start where I control my speed, a less wordy and more game-like screen, and this learning guide.
Claude implemented them in six steps, checking after each one. I review and test the result next (test T-012).

**What changed**
- **Gentle start:** you push off at about 9 km/h and the downhill pull builds up over 6 seconds. Tuck (up) speeds you up, brake (down) slows you. After a fall you also start gently again.
- **Sound:** a star "ding" that climbs in pitch for a streak, a heart jingle, landing thumps, a perfect-landing chime, crash sounds and a finish tune. They are made from simple tones, so there are no sound files and it still works offline. **M** or the button mutes.
- **Hearts:** you start with 3 lives and can reach 5. Hearts sit on the rich side of each split and a few lie just off the free route. A heart with full lives gives 100 points.
- **Snow creatures:** snowmen (every mountain) and big yetis (Rock Ridge and Horizon Peak). They face you and sway. A hop does not clear them, a ramp jump does.
- **Display:** a trophy score box on top, then stars, a clock and hearts for lives, a speed bar and a progress bar. The result screen is icons and one big score.

**How it works:** the rules (speed, hearts, creatures) are in `simulation.js` and `world.js`; sound, drawing and the display are separate, so a sound bug can never change your score.

**AI / ML in this update:** because the game changed (a new start, new obstacles), the AI's practice no longer matched the game, so it was **retrained** and measured again on unseen mountains with 3 seeds and the same baselines. This is *distribution shift*: change the environment and the agent must learn again. The "Improving" stage moved to a point chosen in advance (30,000 runs), not to wherever looked best.

**Tested by Shimu:** not yet.

---

## #Update 14 — Flips and Fair Landings

I asked why I kept getting "Crooked landing", why I could not flip in the air, and for real snowboarder-style
landings. Claude measured it first: about half of all arrow hold times ended in a fall. Claude fixed it, and I
reported what felt wrong afterwards (still to come for this version, test T-011).

**What changed:** letting go straightens the board; ↓ is a backflip, ↑ a front flip, ← → spin; landings are Perfect, Clean, Sketchy or a fall; big landings throw snow, shake the camera and slow time a little; a sign says "Ready to land".

**AI / ML:** the game rules changed on purpose, so the AI was retrained and "recorded rides" (golden tests) were re-recorded.

**Tested by Shimu:** not yet.

---

## #Update 13 — Winding Trails, Splits and a Corner Map

I asked for a path that is not straight and a map in a bottom corner, so the game is not like others. Claude built bending
trails that split around forest (one side richer), a map, a camera that follows, and retrained the AI. I have not yet reported on it (T-010).

**AI / ML:** the AI now sees where the trail leads, not only obstacles. A new baseline that only follows the trail shows that following bends is not enough; the learned part is dodging obstacles.

**Tested by Shimu:** not yet.

---

## #Update 12 — Swipe Controls and Phone Speed

I reported that the web link works on laptop and phone, but the Huawei Y6 Pro was not smooth and the buttons felt bad, and I asked for gestures. Claude measured the phone problem (the rider was rebuilt slowly every picture), made drawing about 12 times faster, and added swipe controls and graphics settings.

**AI / ML:** none in the game; the "measure before optimising" habit is the same one used for ML results.

**Tested by Shimu:** not yet (T-009).

---

## #Update 11 — The Web Link Is Live

I switched on GitHub Pages and ran the workflow, then sent a screenshot. The game now opens from **https://shimu-i.github.io/white-horizon/** in a browser on a laptop or phone, without downloading anything. I confirmed it works on both.

**Tested by Shimu:** yes, the link opens on laptop and phone (T-008).

---

## #Update 10 — Phone Controls, Recorded Rides and the Web Workflow

I said my phone is Android and my laptop is a normal MSI. Claude added touch buttons, recorded rides to protect the rules, and GitHub Actions that run the tests and publish the web link.

**AI / ML concept:** *regression protection.* Recorded rides are golden tests: if a rule changes by accident, a ride changes and the test fails.

**Tested by Shimu:** partly: the buttons work on the phone but felt unpleasant (T-007).

---

## #Update 9 — The Roadmap

I asked for the latest technology and a shippable, end-to-end AI / ML portfolio project. I chose a full upgrade, AI / ML engineer, no deadline, laptop and phone. Claude wrote the roadmap and recorded the decisions. No game code changed.

**AI / ML concepts planned:** PPO, randomized mountains, adaptive difficulty, player clustering, a dashboard.

---

## #Update 8 — The First AI Rider (Q-learning)

I asked "aren't we using ML knowledge in here?". Claude built a Q-learning rider, with **Watch the AI** and **Race the AI** modes, training scripts, saved seeds and results, and a document with the limitations.

**AI / ML concepts:** reinforcement learning, state / action / reward, exploration vs exploitation, mirrored experience, baselines and unseen test mountains.

**Tested by Shimu:** not yet (T-006).

---

## #Update 7 — A Bigger Game, New Board and Snow

I tested the game and said the board should be better, the snow effect not real, and the game too short and simple. Claude added three longer mountains, jumps, spins, ramps, stars, a new snowboard, snow spray and a groove in the snow.

**Tested by Shimu:** partly: the board and snow look good, stars and finishing work (T-005).

---

## #Update 6 — Better Snow and Trees

I asked for improvements to the snow and the trees. Claude added shaded snow, drifts, four kinds of pine and three rocks.

---

## #Update 5 — A Real-Looking Rider

I said the character was just a few square blocks. Claude built a jointed, rounded snowboarder with riding, turning, tucking, braking, falling and finishing movements.

---

## #Update 4 — One File That Opens Anywhere

My Ubuntu test showed the multi-file game did not load properly. Claude made `play.html`, the whole game in one file, and I gave Claude permission to push, pull and merge. The lesson: test where the player is.

**Tested by Shimu:** yes, it opens from `play.html`.

---

## #Update 3 — The Core Game

Claude built the first playable game from the requirements I gave: a 3D slope, steering, tuck, brake, trees, rocks, lives, score and a finish line, plus automatic tests and the work log.

---

## #Update 2 — The First Upload

I connected my GitHub to Claude. Claude uploaded the first files to the repository.

---

## #Update 1 — Documents and Setup

I asked Claude to read my requirements file and to create a docs folder that records every update, how to run the game, a progress tracker (including whether I tested it) and a short README. Claude did that and fixed the project name to **White Horizon**.

**AI / ML concept:** the requirements already named Q-learning, PPO, procedural generation, adaptive difficulty, clustering and a dashboard. The roadmap turns them into stages.
