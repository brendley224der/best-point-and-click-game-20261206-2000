# The Last Light of Gull Rock

A point-and-click adventure for make.fun's **best-point-and-click-game-20261206-2000**
bounty. You are Wren, the lighthouse keeper's apprentice on Gull Rock island. The
great lamp is dark, the ship *Merryweather* sails in with the storm, and you have
five minutes of storm left to light the lamp.

## How to play

- **Click a hotspot** — Wren walks over and acts at once. Glowing outlines mark
  everything usable; hover to see the verb (`Talk to`, `Open`, `Search`, `Unlock`…).
- **Talk to Captain Beak**, the gull in the sailor's cap. He remembers everything
  you have done and his hints change after each step.
- **Collect three tools**: the Brass Key (supply crate), the Oil Can (rowboat),
  the Flint Striker (keeper's cottage).
- **Click an inventory object, then click where to use it** — key on the
  lighthouse door, oil on the great lamp, flint on the filled lamp.
- **Win** by lighting the lamp before the storm clock runs out; **lose** if the
  storm closes in first. `M` mutes the sound, `Esc` dismisses dialogue.

## The game

- One painted scene (canvas, no image files): dusk sky, restless sea, the striped
  Gull Rock lighthouse, the keeper's cottage, and the *Merryweather* far out.
- A second scene inside the lamp room, with the great lamp, the keeper's logbook
  and the stairs down.
- Tasks `0/4` and a storm clock in the HUD; a dialogue bar with a speaker name;
  an inventory strip at the bottom.
- Synthesized WebAudio blips and chimes — no audio files, no network requests.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to `/output` and writes
`/output/dossier.json` with the vendored `vendor/makefun-game.ts` library.

## Layout

- `game/index.html` — the page (one canvas, one module script)
- `game/src/main.js` — game loop, scaling, click wiring
- `game/src/config.js` — stage size, hotspot layout, tasks, items
- `game/src/state.js` — progress, inventory, storm clock, win/lose
- `game/src/dialogue.js` — Captain Beak's memory: lines that change as you play
- `game/src/puzzles.js` — hotspot actions and "use item on" logic
- `game/src/input.js` — clicks, hover, walk-to-then-act
- `game/src/render.js` — the painted scenes, HUD, dialogue bar, inventory strip
- `game/src/audio.js` — synthesized sound effects (WebAudio)
- `game/src/shots.js` — `?shot=` scenes for the screenshots, played by the real rules
- `screenshots/` — 4 real renders of the game (cover first)
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `main.ts` — the hand-in program (Node 22, standard library only)

## License

MIT — see `LICENSE`.
