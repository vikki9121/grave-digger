# Asset slots

Every file is listed in `public/assets/assets.json`; the code uses the key, not the path.
Replace a file with one of the same size and layout and it shows up without code changes.
Frames sit side by side in one row. Paths below are inside `public/assets/`.

**`npm run placeholders` overwrites everything in `images/`** (`npm run art` overwrites the hero
atlas), so don't run either after adding your own art without saving a copy.

## Hero: `atlases/hero.png` + `hero.json`

768 x 120: six frames of 128 x 120, facing right, feet on row 118.
Source cut-outs are in `art/hero/`; `npm run art` packs them.

| Frame | Used for now |
|---|---|
| `lean` | idle |
| `walk1` `walk2` `walk3` | running; `walk1` also stands in for jumping and falling |
| `raise` `dig` | shovel swing and digging |

The video had no frames for jump, fall, hurt or death. To add real ones, add the frames to the
atlas and point the animations at them in `createAnimations` in `src/entities/Player.js`.

## Characters

| Key | File | Size | Frames |
|---|---|---|---|
| `blob-yellow` `blob-blue` `blob-red` `blob-green` | `images/blob-*.png` | 64 x 28 | 2 of 32 x 28: walk |
| `rider` | `images/rider.png` | 96 x 40 | 2 of 48 x 40: riding, facing left |
| `reaper` | `images/reaper.png` | 96 x 64 | 2 of 48 x 64: open to hits, shielded |
| `ghost` | `images/ghost.png` | 40 x 48 | 1 |

## Objects

| Key | File | Size |
|---|---|---|
| `tiles` | `images/tiles.png` | 256 x 64: 8 x 2 tiles of 32 x 32 |
| `heart` | `images/heart.png` | 14 x 14 |
| `window` | `images/window.png` | 40 x 48 |
| `door` | `images/door.png` | 24 x 96 |
| `lever` | `images/lever.png` | 28 x 26 |
| `vial` | `images/vial.png` | 14 x 22 |
| `spit` | `images/spit.png` | 12 x 12 |
| `pot` | `images/pot.png` | 14 x 14 |

Tiles, left to right: grass ground, dirt, ledge, soft ground, crypt block, gravestone, cross,
fence; second row: grass tuft, fog, floorboards, brick. Which tiles are solid is set in the map
files (`collides`, `oneWay`, `soft`).

## Backgrounds (repeat sideways)

| Key | Size | Level |
|---|---|---|
| `sky` | 640 x 360 | 1-1 and menus |
| `trees` | 640 x 220 | 1-1 |
| `graves` | 640 x 120 | 1-1 |
| `sky-dusk` | 640 x 360 | 1-2 |
| `houses-far` | 640 x 240 | 1-2 |
| `houses` | 640 x 250 | 1-2 |
| `spiral` | 736 x 736, rotates | 1-3 |
| `wall-house` | 640 x 360 | 2-1 |
| `wall-lab` | 640 x 360 | 3-1 |

## Text

| Key | File | Notes |
|---|---|---|
| `font` + `font-layout` | `images/font.png`, `font.json` | 6 x 8 pixel letters; capitals, digits and `-:?!./` |
| Noto Sans Tamil | `fonts/NotoSansTamil.ttf` | story boxes |

## Sound

**Music (empty slot).** Put your own track in `public/assets/audio/` and add this to `assets.json`:

```json
"music": { "url": "assets/audio/your-track.mp3" }
```

It loops through menus and levels and follows the sound setting. Use only music you have the
rights to.

**Effects** are generated in code, not files. Their pitch, length and volume are the `SOUNDS`
table in `src/systems/Audio.js`: jump, swing, hurt, die, kill, bury, dig, door, lever, vial,
checkpoint, spit, clink, bosshit, win, lose, move, select.
