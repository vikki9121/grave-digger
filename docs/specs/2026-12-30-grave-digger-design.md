# Grave Digger: design and milestone plan

Source brief: `Claude Code Prompt - Grave Digger Game.md`. Where this file and the brief differ, this file records the change.

## Intent

A browser 2D pixel action-platformer, dark but funny, built around digging graves and burying blob enemies. Demo of five levels, playable on desktop and phone, published on GitHub Pages, itch.io and a portfolio site.

**Done means:** all five levels can be finished start to end, 60 FPS in desktop Chrome, playable on a mid-range phone, no console errors.

**Not in scope:** commercial music, song lyrics as dialogue, the video's crowded-graveyard finale, online features.

## Changes from the brief

- **Hero:** uses the look and artwork from the reference video (you told me you have permission to use it), not a new design. The name stays `Digger`.
- **Music and text:** unchanged from the brief. No song, and dialogue is newly written.

## Approach

The brief fixes the stack: Phaser 3, Vite, plain JavaScript, Arcade physics, Tiled JSON maps, Vitest. I see no reason to change it, so there is no engine choice to make. The one real choice is the hero art:

| Option | Trade-off |
|---|---|
| **A. Video cut-outs, stand-ins for missing poses (picked)** | Looks like the video at once. Some animations are stiff until more frames exist. |
| B. Coloured-box placeholders first | Cleanest to build, but the hero appears late. |
| C. My redrawn sprite | Smooth animation, but you found it not close enough. |

Everything other than the hero starts as generated placeholder art, listed in `assets.json` so real art drops in without code changes.

## Folder structure

```
index.html, package.json, vite.config.js
src/
  main.js, config.js
  scenes/    Boot, Preload, Splash, Menu, LevelSelect, Game, UI, Pause,
             LevelComplete, GameOver, Credits
  entities/  Player, Enemy, Boss, Projectile, Pit
  systems/   Input, Dialogue, Timer, Score, SaveData, Audio, Camera, Debug
  data/      dialogue.json, levels.json, enemies.json
public/assets/  assets.json, atlases/, tilemaps/, audio/, fonts/
tests/       score, timer, save data
.github/workflows/deploy.yml
ASSETS.md, README.md, CLAUDE.md
```

## Game rules I've filled in

These are my proposals. The brief doesn't settle them.

- **Health:** 3 lives, 3 hits each. Running out of time costs a life.
- **Size:** 640x360 screen, 32px tiles, hero about 96px tall (collision box smaller than the art).
- **Digging:** hold for 0.6s on soft ground. Up to 2 open pits. Hold beside a pit to fill it. The hero can jump out of their own pit.
- **Kills:** shovel kill 100 points, buried 300. Bosses can't be buried.
- **Scooter riders:** a chase wave at the end of level 1-2.
- **Ghost:** appears in 1-3 and 2-1 to reveal hidden platforms.
- **3-1 meter puzzle:** DISEASE rises over time. Flip gravity to reach cure vials. A full CURE meter opens the exit, and a full DISEASE meter costs a life.
- **Maps:** I write them as Tiled-format JSON, so you can open and edit them in Tiled.
- **Site paths:** relative, so one build works on GitHub Pages and itch.io without knowing the repo name.

## Hero animations

| Animation | From the video | Until better art exists |
|---|---|---|
| idle | lean | |
| run | walk1-3 | walk frames played faster |
| jump, fall | none | a single walk frame |
| swing | raise, dig | two-frame chop |
| dig | dig, raise | |
| hurt, death | none | flash red, tip over and fade |

The cut-outs sit in `docs/sketches/extracted/`. Milestone 1 tidies their edges, shrinks them and packs them into an atlas.

## Milestones

Each ends with the game running, a commit, and a short note on what to test. I wait for your OK before the next.

1. **Scaffold:** git repository, Vite and Phaser, pixel-perfect scaling, hero moving and jumping (coyote time, jump buffer, variable height), smooth camera, gray-box level, debug overlay on `` ` ``, `CLAUDE.md`.
2. **World:** Tiled map loading, collision, parallax background, HUD.
3. **Combat:** shovel swing, yellow blob, kills, timer, lives, respawn, unit tests.
4. **Dig-a-grave:** pits, burying, filling.
5. **Dialogue:** typewriter boxes, English and Tamil, render test for Tamil.
6. **Level 1-1:** graveyard, reaper boss, level-complete and game-over screens.
7. **Levels 1-2 and 1-3:** blue, red and green blobs, riders, ghost, window thrower, spiral section.
8. **Levels 2-1 and 3-1:** interior, gravity flip, meter puzzle.
9. **Shell and polish:** splash, menus, level select, pause, settings, credits, touch and gamepad, save data, mute, generated sound effects, screen shake, particles, hit-stop.
10. **Ship:** performance pass on a phone, build, GitHub Actions deploy, itch.io notes, portfolio snippet, `README.md`, `ASSETS.md`.

## Permissions I'll need along the way

- **Libraries:** Phaser, Vite and Vitest are named in the brief, so approving this plan covers installing them.
- **Fonts:** a pixel font and Noto Sans Tamil have to be downloaded. I'll ask with names and sizes at milestone 2.
- **Publishing:** I'll ask before creating a GitHub repository or pushing anything.

## Left to me

Tile layouts, enemy speeds and jump tuning (kept in `config.js`), placeholder art, sound effect generation and internal code structure.
