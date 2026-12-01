# BUILD BRIEF — best-survival-game-20261130-2200: the best survival game in a browser

make.fun bounty: `best-survival-game-20261130-2200` · prize pool $100 over 50 places (judged by an AI pair-wise judge)
Kit (unpacked, read it): `/Users/bonson/bb/work/makefun/work/best-survival-game-20261130-2200-kit/`
Your working directory is the entry repository. **Your job: write an original survival game in `game/`, write the
hand-in program `main.ts`, and make the screenshots show the game at its best.**

## How this bounty is judged (this is the whole game, read it twice)

An AI judge compares entries two at a time. It sees **one contact sheet of your screenshots** (the cover, your first
screenshot by file name, on top; the others small beneath) and **an outline of your source** (each file's path and
size with its first declarations — the names of your files and functions are most of what it sees). It ranks by
these criteria, most important first:

1. **A complete survival game, shown in screenshots of the game itself**: a character on a world with **day and
   night**, **health and hunger readouts**, a **small inventory**, **something gathered** and **something built**,
   and **a threat on screen**. An entry that is not a playable game loses to one that is.
2. **Fun and depth**: gathering that leads to crafting that answers a danger; a day-night rhythm that changes what
   is safe; choices that spend one resource to save another.
3. **Feel and polish**: input that responds, hits and pickups that read instantly, and a camera that shows the
   danger before it arrives.
4. **Look and originality**: a world with weather, light and a mood of its own, creatures you can tell apart, and a
   HUD in the same art as the world. Copying an existing commercial game's names, characters, art, music or levels
   loses to an original one.
5. **Structure**: the outline shows the game's own source split into files with one clear job each, named for what
   they do.

So: ship the features the judge must *see*, and make them readable at a glance when the sheet is shrunk to a small
cell. Labels in the HUD ("HEALTH", "HUNGER", "DAY 3 · DUSK") are your friend: the judge reads the screenshot, not
your code.

## What the repository must look like

```
game/index.html      the page a desktop browser opens (the game)
game/src/*.js        the game's own source, one clear job per file
main.ts              the hand-in program (Node 22): copies game/ and screenshots/ to /output and
                     writes /output/dossier.json with buildDossier from vendor/makefun-game.ts
serve.ts             the kit's static server (keep it; it serves game/ on http://localhost:8080)
vendor/makefun-game.ts   the kit's copy, unchanged (a vendored file, never counted as your source)
screenshots/         3 or 4 real screenshots of your game (PNG or JPEG)
shots.json           the list of screenshots and the query each one is taken at
LICENSE              MIT (keep the kit's)
README.md            a short description of your game (a few lines)
```

The rules in the kit's `RULES.txt` (`/Users/bonson/bb/work/makefun/work/best-survival-game-20261130-2200-kit/RULES.txt`)
are the law; read the sections on the dossier, the screenshots and the entry. Key limits:

- **The game runs offline from static files**: no network request, no CDN, no font from the internet, no build step.
  Plain `game/index.html` plus ES modules it loads with `<script type="module">`. Everything drawn procedurally on a
  canvas is fine and is the safest; images may be tiny local files under `game/` if you want them.
- **The screenshots must be real renders of your own game's code**: 3 or 4 PNG or JPEG files in `screenshots/`, the
  first by name is the cover, each at most 256 KiB, long side at most 1280, short side at least 480 (so 1280x720 or
  960x540 are right). Never edit, composite or borrow them.
- **`main.ts` hands the game in**: it copies `game/` and `screenshots/` to `MAKEFUN_OUTPUT_DIR` (the grader's
  `/output`) and writes `dossier.json` there with `buildDossier` from `vendor/makefun-game.ts`. The gate rebuilds the
  dossier with the same library and compares the two byte for byte, so write it exactly the way the kit's starter
  does at the level of the call and the caps.
- **Everything in `game/` and `main.ts` must be your own writing.** The starter's `game/` and `main.ts` are a
  template to replace, not code to keep: the transcript gate counts only the code the uploaded agent sessions wrote.
  Write the game's source and `main.ts` yourself, from scratch, in your own words. `vendor/makefun-game.ts` is a
  vendored kit file: keep it unchanged (copy it as it is), it is never counted as your source.
- The dossier's source count reads `.html`, `.js`, `.mjs`, `.css`, `.glsl`, `.vert`, `.frag`, `.wgsl` and `.json`
  files under `game/`; split the game into files with clear names, one job each, e.g.
  `game/src/world.js`, `game/src/player.js`, `game/src/daynight.js`, `game/src/weather.js`, `game/src/creatures.js`,
  `game/src/inventory.js`, `game/src/crafting.js`, `game/src/hud.js`, `game/src/render.js`, `game/src/input.js`,
  `game/src/audio.js`, `game/src/main.js`. The outline the judge reads is your file names and your declarations, so
  name things after what they do.

## The game we want (a concrete, judgeable design)

- **The world**: a 2D side-scrolling or top-down world of your own (canvas 2D is the safest), with a camera that
  follows the character. A ground line, sky, parallax layers, and a mood: dusk colours, rain or wind or fog.
- **Day and night**: a visible cycle (a slow sky gradient from day to dusk to night and back, a sun and a moon, and
  the light on the world changing with it). The HUD shows the time of day ("DAY 2 · NIGHT").
- **Health and hunger**: two readouts that move on the HUD. Hunger falls over time and health falls when hunger hits
  zero (and when something hits you). Eating restores health.
- **A small inventory**: 4 to 6 slots with item icons drawn on the canvas (procedural shapes are fine), a count per
  slot, and the keys or numbers that use them. Keys 1..4 select a slot.
- **Something gathered**: berries, wood, stone — pick them up with a key (E or Space); the pickup reads instantly (a
  little burst, the item flying to the inventory, a sound of your own making if you add WebAudio).
- **Something built**: a campfire (craft with F: costs wood, keeps the night cold and the creatures away) and a wall
  or a trap (costs stone). The built thing is visible in the world.
- **A threat**: creatures that come for you, more and bolder at night: a shambling "Gloom" (slow, harmless-looking)
  and a fast "Stalker" that only moves in the dark. They are drawn so they can be told apart at a glance, and the
  camera shows them coming before they arrive: a warning edge glow, a distant silhouette, a minimap, or an off-screen
  arrow.
- **Choices that spend one resource to save another**: the campfire costs wood, so you either burn wood to keep the
  night safe, or keep the wood and eat the berries you gathered; berries heal but you get hungry again; a "flare"
  costs health (or hunger) to scare the Stalkers away.
- **Feel**: instant response to the keys, a hit flash, floating text ("+2 berries", "-12"), a day counter, a game-over
  screen with the number of nights survived, and a restart key.
- **Sound**: optional, but WebAudio beeps drawn from oscillators are cheap and add polish. Keep it off by default with
  a mute key (M) so a screenshot never depends on audio.

## The shots (the judge only sees these)

Make your game able to pose itself for a screenshot, so the shots are reproducible: when the page is opened with
`?shot=<name>&seed=<n>`, the game sets up that exact scene and renders it (no animation needed, or the animation
frozen) — e.g. `?shot=start` (the character at dawn on the world, HUD full, nothing built yet), `?shot=play` (mid
game: the campfire burning, berries in the inventory, a Gloom approaching, dusk light), `?shot=night` (night, the
Stalker closing in, the health bar low), `?shot=end` (the game-over screen with the nights survived). Choose the
four shots that show the most of what the judge is told to look for. Put them in `shots.json`:

```json
[
  { "name": "1-dawn.jpg", "query": "?shot=start&seed=7" },
  { "name": "2-dusk.jpg", "query": "?shot=play&seed=7" },
  { "name": "3-night.jpg", "query": "?shot=night&seed=7" },
  { "name": "4-dawn-again.jpg", "query": "?shot=end&seed=7" }
]
```

The names sort: the cover is the first by name. Keep each file under 256 KiB (JPEG quality around 80 is enough).

**You do not have to take the screenshots yourself** — the person driving this session takes them with a browser
from your running game, in this order: start the server, open each `query` in a desktop browser at 1280x720 and save
the image. So your job is to make those URLs render the right scene, and to say in your last message what each query
should show. Make sure the scene is fully drawn by the time the page settles (a short `await` before the first paint
is enough; no external font or image may be needed for the first frame).

## How to work on it (the site reads this session)

- Work in this one session, without stopping: say what you will do, then do it.
- Write the files with the **editor tools** (Write, Edit, patch), not with a shell heredoc (`cat >`).
- **Every line of `game/` and `main.ts` is your own**: do not copy the starter's game, do not copy code from
  elsewhere, do not reuse another entry's files. The site matches your entry's files against your tool calls.
- After the game runs, **edit the files again in a separate step** (a second write or edit after you have seen the
  first result), then commit: the site wants the final content to come from at least two messages that write or edit
  the files.
- Test it yourself: `node serve.ts --port 8080` serves `game/` (the kit's server, keep it), then open
  http://localhost:8080/ in a browser. You may not have a browser tool, so at minimum check that every module parses
  (`node --check` on each file) and that the game code has no obvious reference to a missing file or an undefined
  function. Say in your last message which URLs show what.
- Keep the repository root to: `main.ts`, `serve.ts`, `LICENSE`, `README.md`, `shots.json`, `game/`, `vendor/`,
  `screenshots/`. Scratch files go to `/tmp`, never into the repository. `BUILD-BRIEF.md` is removed before the final
  commit.
- Finish with `git add -A && git commit -m "feat: a survival game for the bounty"` and report, in your last message:
  the files you wrote, what each `?shot=` shows, and how to serve and play it.

## Order of work

1. Read `RULES.txt` (the kit) and the starter's `main.ts` (to see how the hand-in is written and what `buildDossier`
   wants), and the starter's `game/src/*.js` (to see the layout, the module loading and the `?shot=` idea — then
   write your own, do not keep theirs).
2. Write, in your own words, the design of your game: the world, the loops, the entities, the HUD, the pose queries.
3. Write the code: `game/index.html` and `game/src/*.js`, your own code, one job per file.
4. Write `main.ts` yourself (the hand-in) and keep `vendor/makefun-game.ts` as the kit ships it.
5. Check it: `node --check` on every file, serve it, and read your own code once more for missing pieces (an
   undefined function, a missing sprite, a canvas that never clears).
6. Improve it in a second editing step, then commit.
