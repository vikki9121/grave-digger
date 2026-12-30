# Grave Digger

Browser 2D pixel action-platformer. Plan and milestones: `docs/specs/2026-12-30-grave-digger-design.md`.

**Rule: keep the game playable after every change.**

## Stack
Phaser 3, Vite, plain JavaScript (ES modules), Arcade physics with a fixed timestep, Vitest.
Do not change the stack or add a dependency without asking.

## Commands
- `npm run dev` – play locally
- `npm test` – unit tests
- `npm run build` – output to `dist/`
- `npm run art` – rebuild the hero atlas from `art/hero/`
- `npm run placeholders` – redraw stand-in art (overwrites `public/assets/images/`)

Maps are Tiled JSON in `public/assets/tilemaps/` with layers `background`, `terrain`, `props`,
`foreground`, `objects`. Tiles use the properties `collides`, `oneWay` and `soft`.

## Conventions
- Game-feel numbers live in `src/config.js`, with a comment when not obvious.
- Keep functions small. Pure logic goes in Phaser-free modules so it can be tested.
- Asset files are listed in `public/assets/assets.json`; code refers to keys, not paths.
- Ask before deleting files. Commit after each milestone.
- No commercial music or song lyrics. The hero art comes from the reference video (the owner confirmed permission).

## Testing
After every milestone, run the `game-tester` subagent (`.claude/agents/game-tester.md`) and fix what it
confirms before reporting the milestone done.
